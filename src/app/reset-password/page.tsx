import { PasswordRecovery } from "@/components/password-recovery";

export const metadata = {
  title: "Reset password",
  referrer: "no-referrer" as const,
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({ searchParams }: {
  searchParams: Promise<{ token?: string | string[]; error?: string }>;
}) {
  const { token, error } = await searchParams;
  return <PasswordRecovery mode="reset" token={!error && typeof token === "string" ? token : undefined} />;
}
