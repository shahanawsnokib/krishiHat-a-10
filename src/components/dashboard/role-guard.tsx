"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/dashboard/dashboard-ui";
import { useDemo } from "@/lib/demo-store";
import { dashboardPath } from "@/lib/demo-logic";
import type { Role } from "@/types/demo";

// This controls the demo UI only. A real API must enforce authorization.
export function RoleGuard({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const { user } = useDemo();

  // The enclosing dashboard shell handles the signed-out view. Do not show
  // dashboard content until a sample account has been selected.
  if (!user) return null;

  // If the selected sample account has a different role, send them to their
  // own workspace instead of rendering these role-specific components.
  if (user.role !== role) {
    return (
      <Panel title="This workspace is not available for your role">
        <Button asChild>
          <Link href={dashboardPath(user.role)}>Go to your dashboard</Link>
        </Button>
      </Panel>
    );
  }

  return <>{children}</>;
}
