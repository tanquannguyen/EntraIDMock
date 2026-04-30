# Mock Microsoft Entra ID Server

This is a local mock OIDC provider that simulates Microsoft Entra ID login.

It supports:

- OIDC discovery endpoint
- Authorization code flow
- Token endpoint
- JWKS endpoint
- RS256 signed ID tokens
- Mock login page

## Run

```bash
npm install
npm start
```

Open:

```text
http://localhost:8081
```

## Mock tenant and endpoints

Tenant ID:

```text
mock-tenant
```

Issuer:

```text
http://localhost:8081/mock-tenant/v2.0
```

OIDC metadata:

```text
http://localhost:8081/mock-tenant/v2.0/.well-known/openid-configuration
```

JWKS:

```text
http://localhost:8081/mock-tenant/discovery/v2.0/keys
```

## Mock users

Use this email on the mock login page:

```text
tan@example.com
```

No password is required.

## Registered mock clients

JavaScript client:

```text
client_id: mock-js-client-id
client_secret: mock-js-client-secret
redirect_uri: http://localhost:3000/auth/redirect
```

Java client:

```text
client_id: mock-java-client-id
client_secret: mock-java-client-secret
redirect_uri: http://localhost:8080/login/oauth2/code/azure
```
