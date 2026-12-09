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
        className={`grid aspect-[63/88] place-items-center bg-gradient-to-br from-navy-800 to-navy-950 text-center ${className}`}
      >
        <div className="px-3">
          <div className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-full border-2 border-straw/60 text-xs font-black text-straw/80">
            OP
          </div>
          <p className="line-clamp-3 text-xs font-medium text-gray-300">{alt}</p>
        </div>
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      className={`aspect-[63/88] w-full bg-gray-100 object-cover ${className}`}
    />
  );
}
