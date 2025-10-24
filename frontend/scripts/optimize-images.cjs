// Batch image optimizer using sharp
// - Converts JPG/PNG to WebP (quality 80, lossless for small icons)
// - Keeps originals; outputs alongside with same base name and .webp
// Usage: npm run images:optimize

const fs = require('fs');
const path = require('path');
let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.error('ERROR: sharp is not installed. Run `npm i -D sharp` and retry.');
  process.exit(1);
}

const root = process.cwd();
const targets = [
  path.join(root, 'public', 'diseno', 'background'),
  path.join(root, 'public', 'diseno', 'logos'),
  path.join(root, 'public', 'diseno', 'icons'),
];

const exts = new Set(['.jpg', '.jpeg', '.png']);

async function convertToWebp(filePath) {
  const dir = path.dirname(filePath);
  const base = path.basename(filePath, path.extname(filePath));
  const outPath = path.join(dir, `${base}.webp`);
  if (fs.existsSync(outPath)) {
    console.log('skip', path.relative(root, outPath));
    return;
  }
  const isIcon = dir.endsWith('icons');
  const quality = isIcon ? 85 : 80;
  try {
    const buf = await sharp(filePath)
      .webp({ quality, effort: 4 })
      .toBuffer();
    await fs.promises.writeFile(outPath, buf);
    console.log('webp', path.relative(root, outPath));
  } catch (err) {
    console.error('fail', filePath, err.message);
  }
}

async function run() {
  for (const dir of targets) {
    if (!fs.existsSync(dir)) { continue; }
    const files = await fs.promises.readdir(dir);
    for (const f of files) {
      const fp = path.join(dir, f);
      const stat = await fs.promises.stat(fp);
      if (stat.isFile() && exts.has(path.extname(fp).toLowerCase())) {
        await convertToWebp(fp);
      }
    }
  }
  console.log('Done');
}

run();