import Image from "next/image";
import type { SiteImage } from "@/content/images";

/**
 * A soft photo behind a section's content. Place it as the first child of a `relative isolate overflow-hidden`
 * section. The photo fades out toward the content side so text stays readable.
 */
export function SectionBackdrop({
  image,
  side = "right",
  opacity = 0.14,
  className = "",
}: {
  image: SiteImage;
  side?: "left" | "right";
  opacity?: number;
  className?: string;
}) {
  const mask = side === "right" ? "linear-gradient(to left, #000 15%, transparent 85%)" : "linear-gradient(to right, #000 15%, transparent 85%)";
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 ${side === "right" ? "right-0" : "left-0"} -z-10 w-full lg:w-3/5 ${className}`}
      style={{ opacity, maskImage: mask, WebkitMaskImage: mask }}
    >
      <Image
        src={image.src}
        alt=""
        fill
        sizes="(min-width: 1024px) 60vw, 100vw"
        placeholder="blur"
        blurDataURL={image.blurDataURL}
        className="object-cover"
      />
    </div>
  );
}
