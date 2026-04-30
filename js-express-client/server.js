require('dotenv').config();
const express = require('express');
const session = require('express-session');
const { Issuer, generators } = require('openid-client');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: false }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false
}));

let oidcClient;

async function getClient() {
  if (oidcClient) return oidcClient;
  const issuer = await Issuer.discover(process.env.OIDC_ISSUER);
  oidcClient = new issuer.Client({
    client_id: process.env.OIDC_CLIENT_ID,
    client_secret: process.env.OIDC_CLIENT_SECRET,
    redirect_uris: [process.env.OIDC_REDIRECT_URI],
    response_types: ['code']
  });
  return oidcClient;
}

function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

app.get('/', (req, res) => {
  res.render('home', { user: req.session.user });
});

app.get('/login', async (req, res, next) => {
  try {
    const client = await getClient();
    const state = generators.state();
    const nonce = generators.nonce();
    req.session.state = state;
    req.session.nonce = nonce;
    const url = client.authorizationUrl({
      scope: 'openid profile email',
      state,
      nonce
    });
    res.redirect(url);
  } catch (err) {
    next(err);
  }
});

app.get('/auth/redirect', async (req, res, next) => {
  try {
    const client = await getClient();
    const params = client.callbackParams(req);
    const tokenSet = await client.callback(process.env.OIDC_REDIRECT_URI, params, {
      state: req.session.state,
      nonce: req.session.nonce
    });
    const claims = tokenSet.claims();
    req.session.user = claims;
    req.session.tokens = {
      id_token: tokenSet.id_token,
      access_token: tokenSet.access_token,
      expires_at: tokenSet.expires_at
    };
    res.redirect('/profile');
  } catch (err) {
    next(err);
  }
});

app.get('/profile', requireLogin, (req, res) => {
  res.render('profile', { user: req.session.user, tokens: req.session.tokens });
});

app.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send(`<h2>Error</h2><pre>${err.stack}</pre>`);
});

app.listen(PORT, () => console.log(`JavaScript client running at http://localhost:${PORT}`));
