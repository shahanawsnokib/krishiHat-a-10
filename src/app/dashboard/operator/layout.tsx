import { RoleGuard } from "@/components/dashboard/role-guard";

export default function OperatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RoleGuard role="operator">{children}</RoleGuard>;
}
