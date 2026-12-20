import type { ImageProps } from 'next/image';
import Image from 'components/StaticImage';

export default function ImageCenter(props: ImageProps) {
  // Next 12 only uses sizes with a responsive or fill layout.
  const wide = !props.layout && Number(props.width) > 672;
  if (wide) {
    return (
      <div className="max-w-2xl mx-auto">
        <Image
          className="rounded-lg"
          alt={props.alt}
          layout="responsive"
          sizes="(max-width: 672px) 100vw, 672px"
          {...props}
        />
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <Image className="rounded-lg" alt={props.alt} {...props} />
    </div>
  );
}
