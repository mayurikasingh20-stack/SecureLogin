# Secure Login

Secure Login is a React frontend and ASP.NET Core API for account registration, login, and authenticator-based two-factor authentication.

## Requirements

- .NET SDK 10
- Node.js and npm
- MongoDB

## Configure the API

The JWT signing key is intentionally not stored in the repository. For local development, set it with .NET User Secrets:

```powershell
dotnet user-secrets set "Jwt:Secret" "<base64-encoded random 32-byte key>" --project backend
```

For other environments, provide the `Jwt__Secret` environment variable. Configure MongoDB with the `MongoDB` settings in `backend/appsettings.json` or environment variables.

## Run locally

Start the API from the repository root:

```powershell
dotnet run --project backend
```

Start the frontend in a separate terminal:

```powershell
cd frontend
npm install
npm run dev
```
