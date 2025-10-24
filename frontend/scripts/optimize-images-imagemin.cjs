// Convert images in /public/diseno to WebP using imagemin-webp
// Usage: npm run images:optimize2
const path = require('path');
const fs = require('fs');
const imageminModule = require('imagemin');
const imagemin = imageminModule.default || imageminModule;
const imageminWebp = require('imagemin-webp');
const webpPlugin = imageminWebp.default || imageminWebp;
const fg = require('fast-glob');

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

  try {
    for (const file of files) {
      const dest = path.dirname(file);
      const res = await imagemin([file], {
        destination: dest,
        plugins: [webpPlugin({ quality: 80 })],
      });
      res.forEach(({ sourcePath, destinationPath }) => {
        console.log(`Converted: ${sourcePath} -> ${destinationPath}`);
      });
    }
    console.log('Image optimization completed.');
  } catch (err) {
    console.error('Image optimization failed:', err);
    process.exit(1);
  }
})();