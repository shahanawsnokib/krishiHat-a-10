import { Sprout } from "lucide-react";

export function TableThumbnail({ image }: { image?: string }) {
  const safeSource = image && (/^https:\/\//i.test(image) || /^\/(?![\/\\])/.test(image));
  return (
    <span aria-hidden="true" className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
      <Sprout className="size-5" />
      {safeSource && (
        // Use browser loading for user-provided images and retain the icon if loading fails.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" loading="lazy" referrerPolicy="no-referrer" className="absolute inset-0 size-full object-cover" onError={(event) => { event.currentTarget.hidden = true; }} />
      )}
    </span>
  );
}
