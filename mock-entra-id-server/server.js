const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const { generateKeyPair, exportJWK, SignJWT } = require('jose');

const app = express();
const PORT = process.env.PORT || 8081;
const TENANT_ID = process.env.MOCK_TENANT_ID || 'mock-tenant';
const ISSUER = process.env.ISSUER || `http://localhost:${PORT}/${TENANT_ID}/v2.0`;

app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

const clients = {
  'mock-js-client-id': {
    clientSecret: 'mock-js-client-secret',
    redirectUris: ['http://localhost:3000/auth/redirect']
  },
  'mock-java-client-id': {
    clientSecret: 'mock-java-client-secret',
    redirectUris: ['http://localhost:8080/login/oauth2/code/azure']
  }
};

const users = {
  'tan@example.com': {
    sub: 'user-12345',
    oid: '00000000-0000-0000-0000-000000000001',
    name: 'Tan Quan Nguyen',
    preferred_username: 'tan@example.com',
    email: 'tan@example.com',
    roles: ['Admin', 'Recruiter']
  }
};

const codes = new Map();
let privateKey;
let publicJwk;
const kid = 'mock-entra-key-1';

async function initKeys() {
  const keyPair = await generateKeyPair('RS256', { extractable: true });
  privateKey = keyPair.privateKey;
  publicJwk = await exportJWK(keyPair.publicKey);
  publicJwk.kid = kid;
  publicJwk.use = 'sig';
  publicJwk.alg = 'RS256';
}

function validateClient(clientId, redirectUri) {
  const client = clients[clientId];
  return client && client.redirectUris.includes(redirectUri);
}

app.get('/', (req, res) => {
  res.send(`
    <h1>Mock Microsoft Entra ID</h1>
    <p>This is a local development-only OIDC provider.</p>
    <ul>
      <li><a href="/${TENANT_ID}/v2.0/.well-known/openid-configuration">OIDC metadata</a></li>
      <li><a href="/${TENANT_ID}/discovery/v2.0/keys">JWKS</a></li>
    </ul>
  `);
});

app.get(`/${TENANT_ID}/v2.0/.well-known/openid-configuration`, (req, res) => {
  res.json({
    issuer: ISSUER,
    authorization_endpoint: `${ISSUER}/oauth2/v2.0/authorize`,
    token_endpoint: `${ISSUER}/oauth2/v2.0/token`,
    userinfo_endpoint: `${ISSUER}/oidc/userinfo`,
    jwks_uri: `http://localhost:${PORT}/${TENANT_ID}/discovery/v2.0/keys`,
    response_types_supported: ['code'],
    subject_types_supported: ['public'],
    id_token_signing_alg_values_supported: ['RS256'],
    scopes_supported: ['openid', 'profile', 'email'],
    claims_supported: ['sub', 'name', 'email', 'preferred_username', 'oid', 'roles']
  });
});

app.get(`/${TENANT_ID}/discovery/v2.0/keys`, (req, res) => {
  res.json({ keys: [publicJwk] });
});

app.get(`/${TENANT_ID}/v2.0/oauth2/v2.0/authorize`, (req, res) => {
  const { client_id, redirect_uri, response_type, scope, state, nonce } = req.query;

  if (response_type !== 'code') return res.status(400).send('Only response_type=code is supported');
  if (!validateClient(client_id, redirect_uri)) return res.status(400).send('Invalid client_id or redirect_uri');

  res.send(`
    <html>
      <head><title>Mock Entra Login</title></head>
      <body style="font-family:Arial;margin:40px;max-width:600px">
        <h2>Mock Microsoft Entra ID Login</h2>
        <p>This page simulates Microsoft login for local development.</p>
        <form method="POST" action="/${TENANT_ID}/v2.0/oauth2/v2.0/authorize">
          <input type="hidden" name="client_id" value="${client_id}" />
          <input type="hidden" name="redirect_uri" value="${redirect_uri}" />
          <input type="hidden" name="scope" value="${scope || ''}" />
          <input type="hidden" name="state" value="${state || ''}" />
          <input type="hidden" name="nonce" value="${nonce || ''}" />
          <label>Email</label><br/>
          <input name="email" value="tan@example.com" style="padding:8px;width:280px" /><br/><br/>
          <button type="submit" style="padding:10px 18px">Sign in</button>
        </form>
      </body>
    </html>
  `);
});

app.post(`/${TENANT_ID}/v2.0/oauth2/v2.0/authorize`, (req, res) => {
  const { client_id, redirect_uri, state, nonce, email } = req.body;
  if (!validateClient(client_id, redirect_uri)) return res.status(400).send('Invalid client_id or redirect_uri');
  const user = users[email] || users['tan@example.com'];
  const code = uuidv4();
  codes.set(code, { clientId: client_id, redirectUri: redirect_uri, user, nonce, createdAt: Date.now() });
  const target = new URL(redirect_uri);
  target.searchParams.set('code', code);
  if (state) target.searchParams.set('state', state);
  res.redirect(target.toString());
});

app.post(`/${TENANT_ID}/v2.0/oauth2/v2.0/token`, async (req, res) => {
  const { client_id, client_secret, code, redirect_uri, grant_type } = req.body;
  const client = clients[client_id];

  if (grant_type !== 'authorization_code') return res.status(400).json({ error: 'unsupported_grant_type' });
  if (!client || client.clientSecret !== client_secret) return res.status(401).json({ error: 'invalid_client' });
  const auth = codes.get(code);
  if (!auth || auth.clientId !== client_id || auth.redirectUri !== redirect_uri) {
    return res.status(400).json({ error: 'invalid_grant' });
  }
  codes.delete(code);

  const now = Math.floor(Date.now() / 1000);
  const user = auth.user;
  const idToken = await new SignJWT({
    sub: user.sub,
    oid: user.oid,
    name: user.name,
    preferred_username: user.preferred_username,
    email: user.email,
    roles: user.roles,
    nonce: auth.nonce || undefined
  })
    .setProtectedHeader({ alg: 'RS256', kid })
    .setIssuer(ISSUER)
    .setAudience(client_id)
    .setIssuedAt(now)
    .setExpirationTime(now + 3600)
    .sign(privateKey);

  const accessToken = await new SignJWT({
    sub: user.sub,
    scp: 'openid profile email',
    name: user.name,
    email: user.email
  })
    .setProtectedHeader({ alg: 'RS256', kid })
    .setIssuer(ISSUER)
    .setAudience('mock-api')
    .setIssuedAt(now)
    .setExpirationTime(now + 3600)
    .sign(privateKey);

  res.json({
    token_type: 'Bearer',
    scope: 'openid profile email',
    expires_in: 3600,
    ext_expires_in: 3600,
    access_token: accessToken,
    id_token: idToken
  });
});

app.get(`/${TENANT_ID}/v2.0/oidc/userinfo`, (req, res) => {
  res.json(users['tan@example.com']);
});

initKeys().then(() => {
  app.listen(PORT, () => {
    console.log(`Mock Entra ID server running at http://localhost:${PORT}`);
    console.log(`Issuer: ${ISSUER}`);
  });
});
