"use client";

import { ProfileView } from "@/components/dashboard/admin";
import { useDemo } from "@/lib/demo-store";

export default function ProfilePage() {
  const { user } = useDemo();
  if (!user) return null;
  return <ProfileView key={user.id} user={user} />;
}
