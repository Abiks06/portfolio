import Image from "next/image";

export function Shot({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  return <Image src={src} alt={alt} width={1280} height={800} loading={eager ? "eager" : "lazy"} className="shot" />;
}
