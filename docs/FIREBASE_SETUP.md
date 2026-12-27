# Firebase compatibility

KrishiHaat uses Better Auth for current email/password login, Google sign-in, sessions and password recovery. Follow the [Better Auth guide](BETTER_AUTH_SETUP.md) for setup.

The repository retains Firebase packages and a legacy server authorization path from the original scaffold. A production Better Auth deployment does not require a Firebase Admin service account. Keep any credentials used for a legacy deployment in its server environment.
