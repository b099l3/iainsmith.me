import { useTheme } from 'next-themes';
import Image from 'components/StaticImage';

export default function ImageWithTheme(props) {
  const { resolvedTheme } = useTheme();

  return (
    <Image
      alt={props.alt}
      height={props.height}
      width={props.width}
      priority={props.priority}
      src={resolvedTheme === 'light' ? props.light : props.dark}
      {...props}
    />
  );
}
