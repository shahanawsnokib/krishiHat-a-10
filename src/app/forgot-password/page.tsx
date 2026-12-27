import { PasswordRecovery } from "@/components/password-recovery";

export const metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return <PasswordRecovery mode="request" />;
}
