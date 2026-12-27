"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ShoppingBasket,
  Sprout,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo, loginDemo, updateDemo, demoId } from "@/lib/demo-store";
import { dashboardPath } from "@/lib/demo-logic";
import { districts, demoUsers } from "@/lib/demo-data";
import type { DemoUser } from "@/types/demo";
export function DemoAuth({
  mode,
  initialRole = "buyer",
  nextPath,
}: {
  mode: "login" | "register";
  initialRole?: "buyer" | "operator";
  nextPath?: string;
}) {
  const router = useRouter();
  const { state } = useDemo();
  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState("");
  const [group, setGroup] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [notice, setNotice] = useState(false);
  const register = mode === "register";
  // Allow returning to a harvest details page after demo login, but do not
  // redirect to arbitrary URLs supplied in the query string.
  const safeNext =
    nextPath && /^\/batches\/[a-zA-Z0-9-]+$/.test(nextPath)
      ? nextPath
      : undefined;
  // Choosing an account saves its sample ID locally and navigates to its dashboard.
  function enter(account: DemoUser) {
    loginDemo(account.id);
    router.push(
      account.role === "buyer" && safeNext
        ? safeNext
        : dashboardPath(account.role),
    );
  }
  // Demo registration creates a local record. It does not collect credentials or
  // contact an authentication server. New operators start unverified by design.
  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || (role === "operator" && !group.trim())) return;
    const account: DemoUser = {
      id: demoId(role),
      name: name.trim(),
      role,
      district,
      group: role === "operator" ? group.trim() : undefined,
      verified: role === "buyer",
    };
    updateDemo((current) => ({
      ...current,
      users: [...current.users, account],
      sessionId: account.id,
    }));
    router.push(dashboardPath(role));
  }
  // Show representative seed accounts plus any locally registered demo accounts.
  const accounts = state.users.filter(
    (account) =>
      ["buyer-1", "operator-1", "operator-5", "admin-1"].includes(account.id) ||
      !demoUsers.some((seed) => seed.id === account.id),
  );
  return (
    <section className="site-container py-14">
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-border bg-card md:grid-cols-[0.8fr_1fr]">
        <aside className="flex flex-col justify-between bg-primary p-8 text-white md:p-10">
          <div>
            <Sprout className="size-10 text-accent" />
            <h1 className="display-type mt-8 text-4xl font-bold leading-tight">
              Your harvest journey starts here.
            </h1>
            <p className="mt-4 text-sm leading-7 text-white/75">
              Shop directly from farmer groups, manage your harvest, or explore
              the platform as an administrator.
            </p>
          </div>
          <p className="mt-12 text-sm text-white/70">
            Frontend demonstration · no authentication service connected
          </p>
        </aside>
        <div className="p-6 sm:p-9">
          <h2 className="display-type text-3xl font-bold">
            {register ? "Create a demo account" : "Welcome back"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {register
              ? "Use sample details only. Nothing is sent to a server."
              : "Choose a sample account to explore its role-specific experience."}
          </p>
          {register ? (
            <form className="mt-6 space-y-4" onSubmit={create}>
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">
                  Account type
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {(["buyer", "operator"] as const).map((item) => (
                    <label
                      key={item}
                      className="flex items-center gap-2 rounded-xl border border-border p-3 text-sm"
                    >
                      <input
                        type="radio"
                        name="role"
                        checked={role === item}
                        onChange={() => setRole(item)}
                      />
                      {item === "buyer" ? "Buyer" : "Farmer group"}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="block space-y-2 text-sm font-medium">
                Demo name
                <Input
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Sample name"
                />
              </label>
              {role === "operator" && (
                <label className="block space-y-2 text-sm font-medium">
                  Demo farmer group
                  <Input
                    required
                    value={group}
                    onChange={(event) => setGroup(event.target.value)}
                    placeholder="Sample cooperative"
                  />
                </label>
              )}
              <label className="block space-y-2 text-sm font-medium">
                District
                <select
                  value={district}
                  onChange={(event) => setDistrict(event.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-background px-3"
                >
                  {districts.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              {role === "operator" && (
                <p className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">
                  Operator accounts await admin verification before publishing.
                </p>
              )}
              <Button className="w-full" type="submit">
                Create demo account <ArrowRight className="size-4" />
              </Button>
            </form>
          ) : (
            <div className="mt-6 space-y-2">
              {accounts.map((account) => {
                const Icon =
                  account.role === "admin"
                    ? ShieldCheck
                    : account.role === "operator"
                      ? Sprout
                      : ShoppingBasket;
                return (
                  <button
                    type="button"
                    key={account.id}
                    onClick={() => enter(account)}
                    className="flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 text-left hover:border-primary"
                  >
                    <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-primary">
                      <Icon className="size-5" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold capitalize">
                        {account.role}
                        {account.role === "operator"
                          ? account.verified
                            ? " — verified"
                            : " — pending"
                          : ""}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {account.name}
                        {account.group ? " · " + account.group : ""}
                      </p>
                    </div>
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </button>
                );
              })}
              <Button
                variant="outline"
                className="mt-3 w-full"
                onClick={() => setNotice(!notice)}
              >
                <UserRound className="size-4" /> Real account login
              </Button>
              {notice && (
                <p
                  role="status"
                  className="rounded-xl bg-muted p-3 text-sm text-muted-foreground"
                >
                  Firebase email/password and Google sign-in will be connected
                  in a later phase. No credentials are collected here.
                </p>
              )}
            </div>
          )}
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {register ? "Already have a demo account? " : "New to KrishiHaat? "}
            <Link
              href={register ? "/login" : "/register"}
              className="font-semibold text-primary"
            >
              {register ? "Log in" : "Register"}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
