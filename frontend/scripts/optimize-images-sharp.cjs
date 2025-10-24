// Convert JPG/PNG to WebP using sharp with robust Windows path handling
const path = require('path');
const fs = require('fs');
const fg = require('fast-glob');
const sharp = require('sharp');

(async () => {
  const root = process.cwd();
  const dirs = [
    path.join(root, 'public', 'diseno', 'background'),
    path.join(root, 'public', 'diseno', 'logos'),
    path.join(root, 'public', 'diseno', 'icons'),
  ];
  const patterns = dirs.filter((d) => fs.existsSync(d)).flatMap((d) => [
    path.join(d, '*.jpg').replace(/\\/g, '/'),
    path.join(d, '*.jpeg').replace(/\\/g, '/'),
    path.join(d, '*.png').replace(/\\/g, '/'),
  ]);

  const files = await fg(patterns, { onlyFiles: true, unique: true });
  if (files.length === 0) {
    console.log('No image files found to optimize.');
    return;
  }

  let converted = 0;
  for (const file of files) {
    try {
      const dir = path.dirname(file);
      const base = path.basename(file, path.extname(file));
      const outPath = path.join(dir, base + '.webp');

      // Use sequentialRead to tolerate odd metadata and ensure compatibility
      await sharp(file, { sequentialRead: true })
        .webp({ quality: 80 })
        .toFile(outPath);

      converted++;
      console.log(`Converted: ${file} -> ${outPath}`);
    } catch (err) {
      console.warn(`Skip (conversion error): ${file}\n  ${err.message}`);
    }
  }
  console.log(`Image optimization finished. Created ${converted} WebP files.`);
})();