# Better Auth setup

Express serves Better Auth under `/api/auth` using the existing MongoDB connection and the `users` collection. New accounts default to buyer. The API reads role, verification and disabled status from MongoDB when authorizing a request. Better Auth sessions use cookies. Existing Firebase bearer-token routes also continue to work while the UI is migrated.

## Environment

| File | Setting | Purpose |
| --- | --- | --- |
| `Server/.env` | `MONGODB_URI`, `DB_NAME` | Application database |
| `Server/.env` | `BETTER_AUTH_URL` | Express origin, e.g. `http://localhost:5000` |
| `Server/.env` | `BETTER_AUTH_SECRET` | Private random secret of at least 32 characters |
| `Server/.env` | `CLIENT_URL` | Trusted Next.js origin, e.g. `http://localhost:3000` |
| `Server/.env` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional Google OAuth credentials |
| `client/.env.local` | `NEXT_PUBLIC_API_URL` | API prefix, e.g. `http://localhost:5000/api` |

Start the API with `npm run dev` in `Server/`. Check `GET /api/health` for MongoDB and `GET /api/auth/ok` for Better Auth. Use the same hostname spelling for both local origins. For deployment, verify session cookies through a same-site setup before relying on cross-origin login.

For Google OAuth, register the Express callback URL `http://localhost:5000/api/auth/callback/google` for local development. Add the deployed callback later. Keep the client secret on the server.

The client helper is at `src/lib/auth-client.ts`. The existing demo forms still need to call it. Operator onboarding, Better Auth admin provisioning, the assignment's JWT challenge and any existing Firebase account migration need separate implementation. Automatic account linking is disabled.

[Express integration](https://better-auth.com/docs/integrations/express) · [MongoDB adapter](https://better-auth.com/docs/adapters/mongo)
