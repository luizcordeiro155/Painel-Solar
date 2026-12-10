import { useEffect, useState, type CSSProperties } from "react";
import { imageManifest } from "@/lib/imageManifest";
import { resolveImage } from "@/lib/images";
import { cn } from "@/lib/utils";

type PictureProps = {
  src?: string;
  alt?: string;
  /** Atributo sizes do srcset. Ex.: "(min-width: 1024px) 50vw, 100vw" */
  sizes?: string;
  /** Proporção fixa da moldura, ex.: "4/3". Evita salto de layout. */
  ratio?: string;
  /** Imagem acima da dobra: carrega já e com prioridade alta. */
  priority?: boolean;
  /** Usada se a imagem principal falhar ao carregar (ex.: link externo fora do ar). */
  fallbackSrc?: string;
  className?: string;
  imgClassName?: string;
  style?: CSSProperties;
};

export default function Picture({
  src,
  alt = "",
  sizes = "100vw",
  ratio,
  priority = false,
  fallbackSrc,
  className,
  imgClassName,
  style,
  ...rest
}: PictureProps & Record<`data-${string}`, string | undefined>) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  const image = resolveImage((failed && fallbackSrc) || src || "", imageManifest);

  return (
    <picture
      className={cn("block overflow-hidden", className)}
      style={{ ...(ratio ? { aspectRatio: ratio } : {}), ...style }}
      {...rest}
    >
      {image.avifSrcSet && <source type="image/avif" srcSet={image.avifSrcSet} sizes={sizes} />}
      {image.webpSrcSet && <source type="image/webp" srcSet={image.webpSrcSet} sizes={sizes} />}
      {image.fallback && (
        <img
          src={image.fallback}
          alt={alt}
          width={image.width}
          height={image.height}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          fetchPriority={priority ? "high" : "auto"}
          onError={() => {
            if (fallbackSrc && !failed) setFailed(true);
          }}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      )}
    </picture>
  );
}
