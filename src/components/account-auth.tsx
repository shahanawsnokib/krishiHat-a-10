"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveAuthNotice } from "@/components/auth-notice";
import { authClient, requestProtectedApi } from "@/lib/auth-client";
import { districts } from "@/lib/demo-data";

export function AccountAuth({ register = false, initialRole = "buyer", nextPath }: {
  register?: boolean;
  initialRole?: "buyer" | "operator";
  nextPath?: string;
}) {
  const [role, setRole] = useState(initialRole);
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [busy, setBusy] = useState(false);
  const session = authClient.useSession();
  const safeNext = nextPath && /^\/(?:ai-assistant|batches\/[a-zA-Z0-9-]+|dashboard(?:\/[a-zA-Z0-9-]+)*|payment\/(?:success|fail|cancel)\?order=[a-fA-F0-9]{24})$/.test(nextPath)
    ? nextPath
    : undefined;

  function dashboardFor(role?: string | null) {
    if (role === "operator") return "/dashboard/operator";
    if (role === "admin") return "/dashboard/admin";
    return "/dashboard/user";
  }

  async function signInWithGoogle() {
    setError("");
    setBusy(true);
    try {
      const callbackURL = new URL(safeNext || "/dashboard/user", window.location.origin).href;
      const { error: googleError } = await authClient.signIn.social({ provider: "google", callbackURL });
      if (googleError) setError("Google sign-in is unavailable. Use email and password.");
    } catch {
      setError("Could not start Google sign-in. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPasswordError("");
    setBusy(true);
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email")).trim();
    const password = String(fields.get("password"));
    try {
      if (register && (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password))) {
        setPasswordError("Use at least 6 characters, with an uppercase and lowercase letter.");
        return;
      }
      const result = register
        ? await authClient.signUp.email({
            email, password, name: String(fields.get("name")).trim(),
            requestedRole: role === "buyer" ? "user" : "operator", district: String(fields.get("district")), phone: String(fields.get("phone")).trim(),
            ...(role === "operator" ? { farmName: String(fields.get("group")).trim() } : {}),
          })
        : await authClient.signIn.email({ email, password });
      if (result.error) {
        setError(result.error.message || "Could not sign in. Try again.");
        return;
      }
      const profile = await requestProtectedApi("/api/users/me");
      if (!profile.ok) {
        setError("Could not open your account. Please sign in again.");
        return;
      }
      saveAuthNotice(register ? "Account created." : "Signed in successfully.");
      window.location.assign(safeNext || dashboardFor(result.data?.user.role));
    } catch {
      setError("Could not reach the sign-in service. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="site-container py-14">
      <section className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-6 sm:p-9">
        <h1 className="display-type text-3xl font-bold">{register ? "Create an account" : "Welcome back"}</h1>
        {session.isPending ? <p className="mt-5" role="status">Checking your session…</p>
          : session.data?.user && !session.data.user.disabled
            ? <Button className="mt-5" asChild><Link href={safeNext || dashboardFor(session.data?.user.role)}>Continue to your dashboard</Link></Button>
            : <>
                <form className="mt-6 space-y-4" onSubmit={submit}>
                  {register && <>
                    <label className="block space-y-2 text-sm font-medium">Full name
                      <Input name="name" autoComplete="name" required maxLength={120} />
                    </label>
                    <label className="block space-y-2 text-sm font-medium">Phone
                      <Input name="phone" type="tel" autoComplete="tel" required maxLength={16} />
                    </label>
                    <label className="block space-y-2 text-sm font-medium">Account type
                      <select className="h-11 w-full rounded-xl border border-border bg-background px-3"
                        value={role} onChange={event => setRole(event.target.value === "operator" ? "operator" : "buyer")}>
                        <option value="buyer">User (Buyer)</option>
                        <option value="operator">Farmer group</option>
                      </select>
                    </label>
                    {role === "operator" && <label className="block space-y-2 text-sm font-medium">Farmer group name
                      <Input name="group" required maxLength={120} />
                    </label>}
                    <label className="block space-y-2 text-sm font-medium">District
                      <select name="district" defaultValue="Dhaka" className="h-11 w-full rounded-xl border border-border bg-background px-3">
                        {districts.map(district => <option key={district}>{district}</option>)}
                      </select>
                    </label>
                  </>}
                  <label className="block space-y-2 text-sm font-medium">Email
                    <Input name="email" type="email" autoComplete="email" required />
                  </label>
                  <label className="block space-y-2 text-sm font-medium">Password
                    <Input name="password" type="password" autoComplete={register ? "new-password" : "current-password"}
                      aria-invalid={Boolean(passwordError)} aria-describedby={passwordError ? "password-error" : undefined} required />
                    {passwordError && <span id="password-error" className="block text-sm text-red-700">{passwordError}</span>}
                  </label>
                  {!register && (
                    <Link className="inline-block text-sm font-medium text-primary underline" href="/forgot-password">Forgot password?</Link>
                  )}
                  {error && <p role="alert" className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-red-700 px-4 py-3 text-sm text-white shadow-lg">{error}</p>}
                  <Button type="submit" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Log in"}</Button>
                </form>
                <Button type="button" variant="outline" disabled={busy} className="mt-4 w-full" onClick={signInWithGoogle}>Continue with Google</Button>
                <Link className="mt-6 inline-block text-sm font-medium text-primary underline" href={(register ? "/login" : "/register") + (safeNext ? `?next=${encodeURIComponent(safeNext)}` : "")}>
                  {register ? "Already have an account? Log in" : "New to KrishiHaat? Create an account"}
                </Link>
              </>}
      </section>
    </main>
  );
}
