import { DemoAuth } from "@/components/demo-auth";
export const metadata = { title: "Create account" };
export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  return (
    <DemoAuth
      mode="register"
      initialRole={role === "operator" ? "operator" : "buyer"}
    />
  );
}
