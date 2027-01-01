import Image from "next/image";

export function HeroArtwork({
  src,
  motif,
  width,
  height,
  sizes = "(min-width: 88rem) 768px, (min-width: 50rem) 55vw, (min-width: 42rem) 44vw, (min-width: 38rem) 544px, 90vw",
}: {
  src: string;
  motif: string;
  width: number;
  height: number;
  sizes?: string;
}) {
  return (
    <div className="hero-art" aria-hidden="true">
      <span className="art-orbit" />
      <div className="hero-glass">
        <Image
          src={src}
          quality={
            src.startsWith("/services/") || src.startsWith("/illustrations/")
              ? 90
              : undefined
          }
          width={width}
          height={height}
          alt=""
          preload
          sizes={sizes}
        />
      </div>
      <span
        className="hero-motif"
        style={{ backgroundImage: `url("/studio/${motif}.webp")` }}
      />
    </div>
  );
}
