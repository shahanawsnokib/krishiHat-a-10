# Better Auth and password recovery

Better Auth runs on Express under `/api/auth`. The Next.js API rewrite keeps browser calls on the client origin. The backend reads current roles from MongoDB before allowing protected operations.

| File | Setting |
| --- | --- |
| Server `.env` | `MONGODB_URI`, `DB_NAME`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `CLIENT_URL` |
| Server `.env` | `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for Google OAuth |
| Server `.env` | `RESEND_API_KEY` and `PASSWORD_RESET_FROM` for email recovery |
| Client `.env.local` | `NEXT_PUBLIC_API_URL` ending in `/api` |

Keep one spelling for the local hostname. With the default ports, register `http://localhost:3000/api/auth/callback/google` in Google Cloud for local testing. The deployed callback is `https://krishihaat-client-sigma.vercel.app/api/auth/callback/google`. The original sign-in method stays attached to the account. Automatic account linking is disabled.

Users register as buyers or operators. Operators start unverified. The [admin provisioning command](https://github.com/shahanawsnokib/a-10-server#seed-data-and-administrator-setup) uses an existing account. A user whose role has changed should sign out and sign back in to refresh the client session.

To test password recovery, open **Forgot password?**, enter an address accepted by the configured sender, and check the inbox for **Reset your KrishiHaat password**. After setting a new password, the old sessions are revoked. The API keeps the reset request response generic. See the [operations guide](https://github.com/shahanawsnokib/a-10-server/blob/main/docs/OPERATIONS.md) for delivery and deployment checks.
