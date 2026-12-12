/* eslint-disable @next/next/no-img-element */
import { imageUrl } from "@/lib/format";
import { Logo } from "./logo";

export function CardImage({
  path,
  alt,
  className = "",
}: {
  path: string | null;
  alt: string;
  className?: string;
}) {
  const url = imageUrl(path);
  if (!url) {
    return (
      <div
        className={`grid aspect-[63/88] w-full place-items-center rounded-lg bg-soft text-center ${className}`}
      >
        <div className="flex flex-col items-center gap-2 px-3 opacity-60 grayscale">
          <Logo size={26} />
          <span className="text-xs text-muted">Kein Bild</span>
        </div>
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      className={`aspect-[63/88] w-full rounded-lg bg-soft object-cover ${className}`}
    />
  );
}
