import { DemoAuth } from "@/components/demo-auth";
export const metadata = { title: "Log in" };
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return <DemoAuth mode="login" nextPath={next} />;
}
