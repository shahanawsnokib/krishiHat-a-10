"use client";

import { useState } from "react";
import { Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

export function Photo({
  src,
  alt,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = !src || failedSrc === src;
  return (
    <div className={cn("photo-fallback relative overflow-hidden", className)}>
      {failed ? (
        <div
          className="absolute inset-0 grid place-items-center"
          role="img"
          aria-label={alt}
        >
          <Sprout
            aria-hidden
            className="size-16 text-white/70"
            strokeWidth={1.2}
          />
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          className="absolute h-full w-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      )}
    </div>
  );
}
