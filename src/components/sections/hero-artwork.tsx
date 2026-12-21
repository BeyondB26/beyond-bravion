import Image from "next/image";

export function HeroArtwork({
  src,
  width,
  height,
  sizes = "(min-width: 88rem) 768px, (min-width: 50rem) 55vw, (min-width: 42rem) 44vw, (min-width: 38rem) 544px, 90vw",
}: {
  src: string;
  width: number;
  height: number;
  sizes?: string;
}) {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="hero-glass">
        <Image
          src={src}
          width={width}
          height={height}
          alt=""
          preload
          sizes={sizes}
        />
      </div>
    </div>
  );
}
