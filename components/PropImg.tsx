import { imgSrc, imgSrcSet } from "@/lib/format";

/** Pre-sized WebP variants produced at upload time; nginx serves them directly. */
export function PropImg({
  file,
  alt,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  className = "",
  priority = false,
}: {
  file?: string | null;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}) {
  if (!file) return <div className={`bg-sage ${className}`} aria-hidden />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc(file)}
      srcSet={imgSrcSet(file)}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={`object-cover ${className}`}
    />
  );
}
