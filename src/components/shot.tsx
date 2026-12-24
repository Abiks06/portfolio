import Image from "next/image";

/** Hosts next/image is allowed to resize (see next.config.ts); a card may point anywhere else. */
const RESIZABLE = "https://raw.githubusercontent.com/";

export function Shot({ src, alt, sizes, eager }: { src: string; alt: string; sizes: string; eager?: boolean }) {
  return (
    <Image src={src} alt={alt} width={1280} height={800} sizes={sizes} loading={eager ? "eager" : "lazy"} unoptimized={!src.startsWith(RESIZABLE)} className="shot" />
  );
}
