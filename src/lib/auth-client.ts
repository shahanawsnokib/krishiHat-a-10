import "client-only";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [jwtClient(), inferAdditionalFields({
    user: {
      role: { type: "string", required: false, input: false },
      isVerified: { type: "boolean", required: false, input: false },
      phone: { type: "string", required: false },
      address: { type: "string", required: false },
      farmName: { type: "string", required: false },
      verified: { type: "boolean", required: false, input: false },
      disabled: { type: "boolean", required: false, input: false },
      requestedRole: { type: "string", required: false },
      district: { type: "string", required: false },
      group: { type: "string", required: false },
    },
  })],
});

export function signOut() {
  return authClient.signOut();
}

export async function requestProtectedApi(path: string, options: RequestInit = {}) {
  if (!/^\/api\/[a-zA-Z0-9/-]+(?:\?[^#]*)?$/.test(path)) {
    throw new Error("Invalid API route.");
  }
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new Error("Sign in to continue.");
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${data.token}`);
  return fetch(path, { ...options, headers });
}
