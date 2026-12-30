import Image, { type ImageProps } from "next/image";
import lightImages from "@/data/light-images.json";

const hasLight = new Set(lightImages);

/**
 * Shows `name-light.webp` in the light theme when it exists. An image without a
 * light version, such as a photo, is the same in both themes.
 */
export function ThemedImage({ src, alt, preload, className = "", ...rest }: ImageProps & { src: string }) {
  if (!hasLight.has(src)) return <Image {...rest} alt={alt} src={src} preload={preload} className={className} />;

  // Preloading would fetch both files. A hidden lazy image is never fetched.
  return (
    <>
      <Image {...rest} alt={alt} src={src.replace(/\.\w+$/, "-light.webp")} className={`${className} dark:hidden`} />
      <Image {...rest} alt={alt} src={src} className={`${className} hidden dark:block`} />
    </>
  );
}
