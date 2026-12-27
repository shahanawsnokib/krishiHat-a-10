"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { saveAuthNotice } from "@/components/auth-notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

type Props = { mode: "request" } | { mode: "reset"; token?: string };

export function PasswordRecovery(props: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const request = props.mode === "request";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const fields = new FormData(event.currentTarget);
    try {
      if (props.mode === "request") {
        const email = String(fields.get("email")).trim().toLowerCase();
        const { error: requestError } = await authClient.requestPasswordReset({ email });
        if (requestError) setError(requestError.status === 429
          ? "Too many requests. Wait a few minutes and try again."
          : "Password reset email is currently unavailable. Try again later.");
        else setSent(true);
        return;
      }

      const newPassword = String(fields.get("password"));
      if (newPassword !== fields.get("confirmPassword")) {
        setError("The passwords must match.");
        return;
      }
      if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword)) {
        setError("Use uppercase and lowercase letters in your password.");
        return;
      }
      const { error: resetError } = await authClient.resetPassword({ newPassword, token: props.token });
      if (resetError) {
        setError(resetError.code === "INVALID_TOKEN"
          ? "This link has expired or already been used. Request a new link."
          : "Could not reset your password. Try again or request a new link.");
        return;
      }
      saveAuthNotice("Password updated. Sign in with your new password.");
      router.replace("/login");
    } catch {
      setError("Could not reach the password reset service. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const missingToken = props.mode === "reset" && !props.token;
  return (
    <main className="site-container py-8 sm:py-14">
      <section className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-5 sm:p-9">
        <h1 className="display-type text-3xl font-bold">{request ? "Forgot password?" : "Reset password"}</h1>
        {sent ? (
          <p className="mt-4 text-sm" role="status">If that email has an account, check your inbox or spam folder for a reset link.</p>
        ) : missingToken ? (
          <p className="mt-4 text-sm">This link is missing or expired. <Link className="text-primary underline" href="/forgot-password">Request a new link</Link>.</p>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={submit}>
            {request ? (
              <label className="block space-y-2 text-sm font-medium">
                Email
                <Input name="email" type="email" autoComplete="email" maxLength={254} required />
              </label>
            ) : (
              <>
                <label className="block space-y-2 text-sm font-medium">
                  New password
                  <Input name="password" type="password" autoComplete="new-password" minLength={6} maxLength={128} required />
                </label>
                <label className="block space-y-2 text-sm font-medium">
                  Confirm new password
                  <Input name="confirmPassword" type="password" autoComplete="new-password" minLength={6} maxLength={128} required />
                </label>
              </>
            )}
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full sm:w-auto" disabled={busy}>{busy ? "Please wait…" : request ? "Send reset link" : "Save new password"}</Button>
          </form>
        )}
        {!request && !missingToken && <Link className="mt-5 block text-sm text-primary underline" href="/forgot-password">Request a new link</Link>}
        <Link className="mt-5 inline-block text-sm text-primary underline" href="/login">Back to login</Link>
      </section>
    </main>
  );
}
