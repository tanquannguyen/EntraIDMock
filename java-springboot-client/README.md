# Java Spring Boot Entra ID Login Client

This Java app uses Spring Security OAuth2 Client and OIDC.

## Run locally with the mock Entra ID server

1. Start the mock server first:

```bash
cd ../mock-entra-id-server
npm install
npm start
```

2. Start Java app:

```bash
cd ../java-springboot-client
mvn spring-boot:run
```

3. Open:

```text
http://localhost:8080
```

## Mock configuration

- Issuer: `http://localhost:8081/mock-tenant/v2.0`
- Client ID: `mock-java-client-id`
- Client secret: `mock-java-client-secret`
- Redirect URI: `http://localhost:8080/login/oauth2/code/azure`

## Switch to real Microsoft Entra ID later

Set environment variables:

```bash
OIDC_ISSUER=https://login.microsoftonline.com/YOUR_TENANT_ID/v2.0
OIDC_CLIENT_ID=YOUR_REAL_CLIENT_ID
OIDC_CLIENT_SECRET=YOUR_REAL_CLIENT_SECRET
```

Add this redirect URI in Entra App Registration:

```text
http://localhost:8080/login/oauth2/code/azure
```

For Azure App Service, use:

```text
https://YOUR-JAVA-APP.azurewebsites.net/login/oauth2/code/azure
```
