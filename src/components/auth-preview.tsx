"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AuthPreview({ mode, initialRole = "buyer" }: { mode: "login" | "register"; initialRole?: "buyer" | "operator" }) {
  const [role, setRole] = useState(initialRole);
  const [notice, setNotice] = useState(false);
  const register = mode === "register";
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setNotice(true); }
  return <section className="site-container flex justify-center py-14">
    <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 sm:p-9">
      <h1 className="display-type text-3xl font-bold">{register ? "Create an account" : "Welcome back"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{register ? "Join the farm-to-home community." : "Log in to manage your harvest pre-orders."}</p>
      <form className="mt-7 space-y-4" onSubmit={submit}>
        {register && <>
          <fieldset className="space-y-2"><legend className="text-sm font-medium">I am registering as</legend><div className="grid grid-cols-2 gap-2">
            <label className="flex items-center gap-2 rounded-xl border border-border p-3 text-sm"><input type="radio" name="role" checked={role === "buyer"} onChange={() => setRole("buyer")} /> Buyer</label>
            <label className="flex items-center gap-2 rounded-xl border border-border p-3 text-sm"><input type="radio" name="role" checked={role === "operator"} onChange={() => setRole("operator")} /> Farmer group</label>
          </div></fieldset>
          <label className="block space-y-2 text-sm font-medium">Full name<Input required autoComplete="name" placeholder="Your name" /></label>
          {role === "operator" && <label className="block space-y-2 text-sm font-medium">Farmer group name<Input required placeholder="Name of your cooperative" /></label>}
        </>}
        <label className="block space-y-2 text-sm font-medium">Email<Input required type="email" autoComplete="email" placeholder="you@example.com" /></label>
        <label className="block space-y-2 text-sm font-medium">Password<Input required type="password" minLength={6} autoComplete={register ? "new-password" : "current-password"} placeholder="At least 6 characters" /></label>
        <Button className="w-full" type="submit">{register ? "Create account (preview)" : "Log in (preview)"}</Button>
        {notice && <p role="status" className="rounded-xl bg-muted p-3 text-sm">Authentication is not connected yet. No account was created and your details were not submitted.</p>}
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">{register ? "Already registered? " : "New to KrishiHaat? "}<Link className="font-semibold text-primary" href={register ? "/login" : "/register"}>{register ? "Log in" : "Create an account"}</Link></p>
    </div>
  </section>;
}
