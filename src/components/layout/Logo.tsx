import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  tone?: "light" | "dark";
  className?: string;
  compact?: boolean;
  /** Render both versions and cross-fade between them when `tone` changes (used by the header). */
  crossfade?: boolean;
};

const ALT = "Anchorstone Capital Ltd";

function Mark({ suffix, alt, className }: { suffix: "white" | "blue"; alt: string; className: string }) {
  return (
    <>
      <Image src={`/brand/logo_mono_${suffix}.png`} alt={alt} width={420} height={545} priority sizes="40px" className={`h-10 w-auto sm:hidden ${className}`} />
      <Image
        src={`/brand/logo_full_${suffix}.png`}
        alt={alt}
        width={1202}
        height={775}
        priority
        sizes="96px"
        className={`hidden w-auto sm:block ${className}`}
      />
    </>
  );
}

/**
 * Brand logo. Full lockup from `sm` up; the A/C monogram below that if the lockup is too wide.
 * `tone="dark"` = white logo for navy backgrounds. Never recoloured or stretched.
 */
export function Logo({ tone = "light", className = "", compact = false, crossfade = false }: LogoProps) {
  const height = compact ? "sm:h-12" : "sm:h-14";
  if (!crossfade) {
    const suffix = tone === "dark" ? "white" : "blue";
    return (
      <Link href="/" className={`inline-flex items-center ${className}`}>
        <Mark suffix={suffix} alt={ALT} className={height} />
      </Link>
    );
  }
  // Both logos stacked: the blue one sets the size, the white one fades in over it.
  const fade = "transition-opacity duration-(--motion-fast) ease-(--motion-ease)";
  return (
    <Link href="/" aria-label={ALT} className={`relative inline-flex items-center ${className}`}>
      <span className={`inline-flex items-center ${fade} ${tone === "dark" ? "opacity-0" : "opacity-100"}`}>
        <Mark suffix="blue" alt="" className={height} />
      </span>
      <span aria-hidden="true" className={`absolute inset-0 inline-flex items-center ${fade} ${tone === "dark" ? "opacity-100" : "opacity-0"}`}>
        <Mark suffix="white" alt="" className={height} />
      </span>
    </Link>
  );
}
