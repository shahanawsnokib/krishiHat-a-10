# Firebase Authentication setup

## Firebase Console

1. Open the [Firebase Console](https://console.firebase.google.com/) and select your KrishiHaat project, or create one.
2. In Project settings, register a Web app. Copy its web configuration to the matching `NEXT_PUBLIC_FIREBASE_*` entries in `client/.env.local`. Start from `client/.env.example` if needed.
3. Under Authentication, enable Email/Password and Google. For Google sign-in, add the client host under Authorized domains, including `localhost` for local testing and the deployed hostname when available.
4. Use the same Firebase project for the web app and Express API. For local Express development, store the service-account JSON outside the repository and set only its absolute path in `Server/.env`.

## Environment mapping

| Firebase web field | Client variable |
| --- | --- |
| `apiKey` | `NEXT_PUBLIC_FIREBASE_API_KEY` |
| `authDomain` | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` |
| `projectId` | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| `appId` | `NEXT_PUBLIC_FIREBASE_APP_ID` |
| `storageBucket` | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` |
| `messagingSenderId` | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` |

Set `FIREBASE_PROJECT_ID` and `GOOGLE_APPLICATION_CREDENTIALS` in `Server/.env`. The latter is a file path. Leave any private key or credential JSON outside client code and Git. Restart Next.js after changing public settings.

## Integration boundary

Client components can call `getFirebaseAuth()` from `@/lib/firebase`. When the sign-in UI is wired, use the signed-in user's Firebase ID token as the bearer token for the Express API. Express verifies the token and gets roles and operator verification from MongoDB. The existing demo sign-in remains browser-local until that integration is wired.

The assignment specifies Better Auth. Confirm with the evaluator before submitting Firebase as a substitute.
