import type { DemoUser } from "@/types/demo";

export function ProfileAvatar({ user }: { user: Pick<DemoUser, "image" | "name"> }) {
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
  return (
    <span aria-hidden="true" className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-primary text-sm font-bold text-white">
      {initials}
      {/^(https:\/\/)/i.test(user.image ?? "") && (
        // External profile photos are loaded by the browser, without a server-side image proxy.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.image} alt="" referrerPolicy="no-referrer" className="absolute inset-0 size-full bg-primary object-cover" />
      )}
    </span>
  );
}
