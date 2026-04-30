# JavaScript Express Entra ID Login Client

This JavaScript app uses `openid-client` and Express sessions.

## Run locally with the mock Entra ID server

1. Start mock server:

```bash
cd ../mock-entra-id-server
npm install
npm start
```

2. Start JavaScript client:

```bash
cd ../js-express-client
cp .env.example .env
npm install
npm start
```

3. Open:

```text
http://localhost:3000
```

## Mock configuration

- Issuer: `http://localhost:8081/mock-tenant/v2.0`
- Client ID: `mock-js-client-id`
- Client secret: `mock-js-client-secret`
- Redirect URI: `http://localhost:3000/auth/redirect`

## Switch to real Microsoft Entra ID later

Update `.env`:

```env
OIDC_ISSUER=https://login.microsoftonline.com/YOUR_TENANT_ID/v2.0
OIDC_CLIENT_ID=YOUR_REAL_CLIENT_ID
OIDC_CLIENT_SECRET=YOUR_REAL_CLIENT_SECRET
OIDC_REDIRECT_URI=http://localhost:3000/auth/redirect
```

Add this redirect URI in Entra App Registration:

```text
http://localhost:3000/auth/redirect
```

For Azure App Service, use:

```text
https://YOUR-NODE-APP.azurewebsites.net/auth/redirect
```
