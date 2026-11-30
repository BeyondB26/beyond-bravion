import Image from "next/image";
import { brand } from "@/config/brand";

export default function DevelopmentPage() {
  return (
    <main className="preview">
      <div className="preview-inner">
        <div className="preview-copy">
          <p className="preview-label">Development preview</p>
          <h1>{brand.tagline}</h1>
          <p className="preview-description">
            The official {brand.name} digital marketing and web development
            website is in development.
          </p>
        </div>
        <div className="preview-mark">
          <Image
            src={brand.logo}
            alt={brand.name}
            width={1254}
            height={1254}
            sizes="(min-width: 800px) 352px, (min-width: 384px) 288px, 75vw"
            preload
          />
        </div>
      </div>
    </main>
  );
}
