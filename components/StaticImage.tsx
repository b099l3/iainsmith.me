import Image, { type ImageProps } from 'next/image';
import manifest from 'lib/generated-images.json';

type Variant = { width: number; url: string };
const images: Record<string, Variant[]> = manifest;

// Keep Next 12's layout, preload and lazy loading. Only the URLs change.
export default function StaticImage(props: ImageProps) {
  const { src, alt } = props;
  if (
    typeof src !== 'string' ||
    !src.startsWith('/') ||
    src.startsWith('//') ||
    props.loader ||
    props.unoptimized
  ) {
    return <Image {...props} alt={alt} />;
  }

  const variants = images[src];
  if (!variants) {
    // Small assets and animations are already ready to serve.
    return <Image {...props} alt={alt} unoptimized />;
  }

  return (
    <Image
      {...props}
      alt={alt}
      loader={({ width }) => {
        const next = variants.find((variant) => variant.width >= width);
        return (next || variants[variants.length - 1]).url;
      }}
    />
  );
}
