import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { globby } from 'globby';
import sharp from 'sharp';

const quality = 80;
const manifest = {};
const files = await globby(
  ['static/images/**/*.{jpg,jpeg,png,webp}', 'avatar.jpg', 'avatar-bw.jpg'],
  { cwd: 'public', caseSensitiveMatch: false }
);
await mkdir('public/generated-images', { recursive: true });

for (const file of files.sort()) {
  const source = await readFile(`public/${file}`);
  if (source.length < 24 * 1024) continue;
  const image = sharp(source);
  const { pages, autoOrient } = await image.metadata();
  if (pages > 1) continue; // Preserve every frame of animated WebPs.

  // Reuse the outputs on subsequent dev starts. Changing the source or
  // encoder settings produces new URLs without overwriting the original.
  const id = createHash('sha256')
    .update(source)
    .update(`webp-${quality}-${sharp.versions.sharp}`)
    .digest('hex')
    .slice(0, 16);
  const sizes = file.startsWith('avatar')
    ? [32, 48, 256, 400]
    : [672, 828, 1080, 1344]; // The article column is 672 CSS pixels wide.
  const widths = new Set(sizes.map((w) => Math.min(w, autoOrient.width)));
  const variants = [];
  for (const width of widths) {
    const url = `/generated-images/${id}-${width}.webp`;
    const path = `public${url}`;
    if (!existsSync(path)) {
      const bytes = await image
        .clone()
        .autoOrient()
        .resize({ width })
        .webp({ quality })
        .toBuffer();
      if (bytes.length >= source.length) {
        // The original is smaller than this candidate. Keep it at full resolution.
        if (variants.length)
          variants.push({ width: autoOrient.width, url: `/${file}` });
        break;
      }
      await writeFile(path, bytes);
    }
    variants.push({ width, url });
  }
  if (variants.length) manifest[`/${file}`] = variants;
}

await writeFile('lib/generated-images.json', JSON.stringify(manifest));
console.log(
  `Prepared responsive images for ${Object.keys(manifest).length} originals`
);
