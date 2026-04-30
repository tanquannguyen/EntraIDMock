# Complete Java + JavaScript Entra ID Login Example with Local Mock Entra ID

This ZIP contains a complete local development solution for Microsoft Entra ID / Azure AD login without needing a real tenant ID yet.

## What is included

```text
mock-entra-id-server/       Local mock Microsoft Entra ID / OIDC provider
js-express-client/          JavaScript Express login client
java-springboot-client/     Java Spring Boot login client
```

## Architecture

```text
Browser -> JavaScript Client or Java Client -> Mock Entra ID Server -> App Session
```

The mock server behaves like a lightweight OIDC provider. It has discovery metadata, authorization endpoint, token endpoint, JWKS endpoint, and RS256 signed ID tokens.

## Quick start: JavaScript client

Terminal 1:

```bash
cd mock-entra-id-server
npm install
npm start
```

Terminal 2:

```bash
cd js-express-client
cp .env.example .env
npm install
npm start
```

Open:

```text
http://localhost:3000
```

Click **Login with Mock Entra ID**.

## Quick start: Java client

Terminal 1:

```bash
cd mock-entra-id-server
npm install
npm start
```

Terminal 2:

```bash
cd java-springboot-client
mvn spring-boot:run
```

Open:

```text
http://localhost:8080
```

Click **Login with Mock Entra ID**.

## Mock Entra ID values

Tenant ID:

```text
mock-tenant
```

Issuer:

```text
http://localhost:8081/mock-tenant/v2.0
```

Authorization endpoint:

```text
http://localhost:8081/mock-tenant/v2.0/oauth2/v2.0/authorize
```

Token endpoint:

```text
http://localhost:8081/mock-tenant/v2.0/oauth2/v2.0/token
```

Metadata endpoint:

```text
http://localhost:8081/mock-tenant/v2.0/.well-known/openid-configuration
```

JWKS endpoint:

```text
http://localhost:8081/mock-tenant/discovery/v2.0/keys
```

Mock user:

```text
tan@example.com
```

No password is required for the mock login.

## Mock JavaScript client settings

```env
OIDC_ISSUER=http://localhost:8081/mock-tenant/v2.0
OIDC_CLIENT_ID=mock-js-client-id
OIDC_CLIENT_SECRET=mock-js-client-secret
OIDC_REDIRECT_URI=http://localhost:3000/auth/redirect
SESSION_SECRET=change-this-local-secret
```

## Mock Java client settings

```env
OIDC_ISSUER=http://localhost:8081/mock-tenant/v2.0
OIDC_CLIENT_ID=mock-java-client-id
OIDC_CLIENT_SECRET=mock-java-client-secret
```

Redirect URI:

```text
http://localhost:8080/login/oauth2/code/azure
```

## Switching from mock Entra ID to real Microsoft Entra ID

When you get access to your real tenant, replace:

```text
http://localhost:8081/mock-tenant/v2.0
```

with:

```text
https://login.microsoftonline.com/YOUR_TENANT_ID/v2.0
```

Then replace the mock client IDs and secrets with your real App Registration values.

## Azure App Service notes

Deploy each app separately:

- `js-express-client` -> Azure App Service Node.js runtime
- `java-springboot-client` -> Azure App Service Java runtime
- `mock-entra-id-server` is for local development only, not production

For production, use real Microsoft Entra ID instead of the mock server.

## Production warning

The mock server is only for local development and demos. Do not use it for production authentication.
