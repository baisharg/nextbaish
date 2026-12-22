import Image from "next/image";
import type { Dictionary } from "@/app/[locale]/dictionaries";
import { PHOTOS, type PhotoId } from "@/app/data/photos";

/** An event photo with its description in the page's language. */
export function Photo({
  id,
  dict,
  sizes,
  className = "",
}: {
  id: PhotoId;
  dict: Dictionary;
  /** How wide it is shown, as in the `sizes` attribute of an image */
  sizes: string;
  className?: string;
}) {
  return (
    <Image
      src={PHOTOS[id]}
      alt={dict.photos[id]}
      sizes={sizes}
      className={`photo ${className}`}
    />
  );
}
