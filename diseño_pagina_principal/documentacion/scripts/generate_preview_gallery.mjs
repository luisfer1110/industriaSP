#!/usr/bin/env node
import { promises as fs } from "fs";
import path from "path";

const root = path.resolve(process.cwd(), "diseño_pagina_principal");
const folders = ["imagenes", "logos", "assets"];
const outDir = path.join(root, "documentacion", "preview");
const outFile = path.join(outDir, "index.html");

const IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".svg"];
const DESIGN_EXTS = [".psd", ".ai"];

async function ensureDir(p) {
  try { await fs.mkdir(p, { recursive: true }); } catch {}
}

function escapeHtml(str) {
  return str.replace(/[&<>"]+/g, (m) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[m]));
}

async function main() {
  await ensureDir(outDir);
  const sections = [];
  for (const folder of folders) {
    const dir = path.join(root, folder);
    let files = [];
    try { files = await fs.readdir(dir); } catch { files = []; }
    const items = files.filter(Boolean).map((name) => ({
      name,
      rel: path.join("..", "..", folder, name).replaceAll("\\", "/"),
      ext: path.extname(name).toLowerCase(),
    }));
    const images = items.filter((i) => IMAGE_EXTS.includes(i.ext));
    const designs = items.filter((i) => DESIGN_EXTS.includes(i.ext));
    const others = items.filter((i) => !IMAGE_EXTS.includes(i.ext) && !DESIGN_EXTS.includes(i.ext));
    sections.push({ folder, images, designs, others });
  }

  const html = `<!doctype html>
<html lang="es">
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Previsualización de assets — ${escapeHtml("${industrias}")}</title>
<style>
  body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; margin: 20px; }
  h1 { font-size: 22px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
  .card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px; background: #fff; }
  img { width: 100%; height: auto; border-radius: 6px; border: 1px solid #e5e7eb; }
  .muted { color: #6b7280; font-size: 12px; }
  a { color: #1f6cf6; text-decoration: none; }
  a:hover { text-decoration: underline; }
</style>
<body>
<h1>Previsualización de assets — ${escapeHtml("${industrias}")}</h1>
${sections.map(({ folder, images, designs, others }) => `
  <h2>${escapeHtml(folder)}</h2>
  ${images.length ? `<div class="grid">${images.map(i => `<div class="card"><img src="${escapeHtml(i.rel)}" alt="${escapeHtml(i.name)}" /><div class="muted">${escapeHtml(i.name)}</div></div>`).join("")}</div>` : `<p class="muted">Sin imágenes (JPG/PNG/SVG)</p>`}
  ${designs.length ? `<p>Archivos de diseño:</p><ul>${designs.map(i => `<li><a href="${escapeHtml(i.rel)}" target="_blank" rel="noopener">${escapeHtml(i.name)}</a></li>`).join("")}</ul>` : ``}
  ${others.length ? `<p>Otros:</p><ul>${others.map(i => `<li>${escapeHtml(i.name)}</li>`).join("")}</ul>` : ``}
`).join("")}
</body>
</html>`;

  await fs.writeFile(outFile, html, "utf8");
  console.log(`Galería generada: ${outFile}`);
}

main().catch((err) => { console.error(err); process.exit(1); });