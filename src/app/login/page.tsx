import { AccountAuth } from "@/components/account-auth";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return <AccountAuth nextPath={next} />;
}
