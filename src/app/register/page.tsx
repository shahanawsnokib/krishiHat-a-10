import { AccountAuth } from "@/components/account-auth";

export const metadata = { title: "Create account" };

export default async function RegisterPage({ searchParams }: {
  searchParams: Promise<{ role?: string; next?: string }>;
}) {
  const { role, next } = await searchParams;
  return <AccountAuth register nextPath={next} initialRole={role === "operator" ? "operator" : "buyer"} />;
}
