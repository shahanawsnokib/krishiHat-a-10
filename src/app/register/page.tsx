import { AuthPreview } from "@/components/auth-preview";
export const metadata = { title: "Create account" };
export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams;
  return <AuthPreview mode="register" initialRole={role === "operator" ? "operator" : "buyer"} />;
}
