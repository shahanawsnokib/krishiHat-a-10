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

For Google OAuth, register the frontend callback URL `http://localhost:3000/api/auth/callback/google` for local development, and `https://krishihaat-client-sigma.vercel.app/api/auth/callback/google` for production. The Next.js rewrite forwards both requests to Better Auth. Store the Google client ID and secret on Express.

The client uses `src/lib/auth-client.ts` for signup, sign-in, sessions and logout. The Next.js rewrite in `next.config.ts` forwards browser auth requests to Express. The browser uses its own origin for session cookies. Buyer and farmer-group accounts can register. Farmer groups start unverified. Dashboard records are sample data. Better Auth admin provisioning, Firebase account migration are separate tasks. Automatic account linking is disabled.

[Express integration](https://better-auth.com/docs/integrations/express) · [MongoDB adapter](https://better-auth.com/docs/adapters/mongo)

## Protected API calls

The client requests a five-minute JWT from Better Auth and sends it as a bearer token. Express verifies the token, checks that its session is active, and reads the current role from MongoDB. The assignment role `user` maps to the existing Buyer dashboard.
