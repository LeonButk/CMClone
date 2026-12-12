/* eslint-disable @next/next/no-img-element */
import { imageUrl } from "@/lib/format";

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
        className={`grid aspect-[63/88] place-items-center rounded-[3px] border border-line bg-soft px-3 text-center text-xs text-faint ${className}`}
      >
        Kein Bild
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      className={`aspect-[63/88] w-full rounded-[3px] bg-soft object-cover ${className}`}
    />
  );
}
