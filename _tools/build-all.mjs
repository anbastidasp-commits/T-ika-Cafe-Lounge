// ------------------------------------------------------------------
//  build-all.mjs — regenera el historial de webs de restaurantes.
//
//  Para cada proyecto Next.js:
//    1. Respalda next.config.ts / next-env.d.ts / tsconfig.json
//    2. Escribe un next.config temporal con output:"export",
//       basePath:"/<slug>", trailingSlash y distDir propio
//       (no toca la caché .next del modo dev)
//    3. Corre `next build`, copia el resultado a ../<slug>/
//    4. Reescribe rutas absolutas a public/ ("/images/..." → "/<slug>/images/...")
//    5. Restaura SIEMPRE los archivos originales
//  Los sitios HTML puros se copian tal cual.
//
//  Uso:  node _tools/build-all.mjs            (todos)
//        node _tools/build-all.mjs leodric    (solo uno o varios slugs)
//
//  El resultado se sirve con la carpeta HISTORIAL-WEBS-RESTAURANTES
//  como RAÍZ del servidor (ver LEEME.txt).
// ------------------------------------------------------------------
import { execSync } from "node:child_process";
import {
  cpSync, existsSync, readFileSync, writeFileSync, rmSync,
  readdirSync, statSync, copyFileSync, mkdirSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HIST = dirname(dirname(fileURLToPath(import.meta.url)));
const SRC = dirname(HIST); // E:\CLAUDE

const NEXT_SITES = [
  ["coqui-cafe", "coqui-cafe"],
  ["don-pietro-pizzeria", "don-pietro-pizzeria"],
  ["fontana-lounge", "fontana-noir"], // diseño "Noir" (reemplaza al anterior, dic 2026)
  ["estado-fit", "estado-fit"],
  ["ildaura", "Ildaura"],
  ["khunan", "khunan"],
  ["la-petite", "la-petite"],
  ["leodric", "leodric"],
  ["cafe-colonial-react", "cafe-colonial-react"],
  ["boba-cat", "boba-cat"],
  ["cafe-colonial-palazzo", "cafe-colonial-palazzo"],
  ["la-petite-bonvella", "la-petite-bonvella"],
  ["bicho-coffee", "bicho-coffee"],
  ["detras-de-la-catedral", "detras-de-la-catedral"],
  ["okami-sushi", "okami-sushi"],
  ["lume", "lume"],
  ["cafe-paris", "cafe-paris"],
];
const STATIC_SITES = [
  ["cafe-colonial-v1", "cafe-colonial"],
  ["cafe-colonial-v2", "cafe-colonial - copia - copia"],
  ["cafe-colonial-v3", "cafe-colonial - copia"],
  ["tika-lounge", "tika-lounge"],
];
const SINGLE_FILES = [["landing-restaurante", "WEBS/landing_restaurante.html"]];

const only = process.argv.slice(2);
const want = (slug) => only.length === 0 || only.includes(slug);
const DIST = ".next-historial";
const BACKUP = ["next.config.ts", "next-env.d.ts", "tsconfig.json"];

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function buildNext(slug, folder) {
  const root = join(SRC, folder);
  const dest = join(HIST, slug);
  const saved = {};
  for (const f of BACKUP) {
    const p = join(root, f);
    if (existsSync(p)) saved[f] = readFileSync(p);
  }
  console.log(`\n━━━ ${slug}  (${folder})`);
  try {
    writeFileSync(
      join(root, "next.config.ts"),
      `const config = {
  output: "export",
  basePath: "/${slug}",
  trailingSlash: true,
  distDir: "${DIST}",
  images: { unoptimized: true },
};
export default config;
`,
    );
    execSync("npx next build", { cwd: root, stdio: "inherit", env: { ...process.env, STATIC_EXPORT: "" } });
    const out = join(root, DIST);
    if (!existsSync(join(out, "index.html"))) throw new Error("sin index.html");

    rmSync(dest, { recursive: true, force: true });
    cpSync(out, dest, {
      recursive: true,
      // solo los archivos exportados, no la caché de build
      filter: (p) => !/[\\/](cache|server|types|diagnostics|build|trace)([\\/]|$)/.test(p.slice(out.length)),
    });
    const pub = join(root, "public");
    if (existsSync(pub)) cpSync(pub, dest, { recursive: true, force: false });

    // Rutas absolutas a public/ → con prefijo del slug
    const entries = existsSync(pub) ? readdirSync(pub) : [];
    let fixed = 0;
    for (const file of walk(dest)) {
      if (!/\.(html|js|css|txt|json)$/.test(file)) continue;
      const before = readFileSync(file, "utf8");
      let after = before;
      for (const e of entries) {
        const esc = e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        // "/images/x" (absoluta) y, para carpetas, también "images/x" (relativa:
        // rompería en subpáginas como /carta/ con trailingSlash)
        const isDir = statSync(join(pub, e)).isDirectory();
        const re = isDir
          ? new RegExp(`(["'\`(=]|\\\\")/?${esc}(?=/)`, "g")
          : new RegExp(`(["'\`(=]|\\\\")/${esc}(?=["'\`)?#\\\\])`, "g");
        after = after.replace(re, `$1/${slug}/${e}`);
      }
      // icons: { icon: "favicon.ico" } relativo → rompe en subpáginas
      after = after.replace(/(["'])(?:\.\/)?favicon\.ico/g, `$1/${slug}/favicon.ico`);
      if (after !== before) { writeFileSync(file, after); fixed++; }
    }
    rmSync(out, { recursive: true, force: true });
    console.log(`✓ ${slug}: copiado, ${fixed} archivos con rutas ajustadas`);
    return true;
  } catch (err) {
    console.error(`✗ ${slug}: ${err.message}`);
    return false;
  } finally {
    for (const [f, buf] of Object.entries(saved)) writeFileSync(join(root, f), buf);
  }
}

const results = [];
for (const [slug, folder] of NEXT_SITES) if (want(slug)) results.push([slug, buildNext(slug, folder)]);
for (const [slug, folder] of STATIC_SITES) {
  if (!want(slug)) continue;
  const dest = join(HIST, slug);
  rmSync(dest, { recursive: true, force: true });
  cpSync(join(SRC, folder), dest, {
    recursive: true,
    filter: (p) => !/[\\/](\.git|_backup|node_modules)([\\/]|$)/.test(p),
  });
  results.push([slug, true]);
}
for (const [slug, file] of SINGLE_FILES) {
  if (!want(slug)) continue;
  const dest = join(HIST, slug);
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  // Es un fragmento (sin <html>/<head>) con variables CSS de widget:
  // se envuelve en un documento completo con valores por defecto.
  const frag = readFileSync(join(SRC, file), "utf8");
  writeFileSync(join(dest, "index.html"), `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Landing restaurante (demo)</title>
<style>
:root{--color-text-primary:#1f1b16;--color-text-secondary:#6b6259;--color-background-primary:#ffffff;--color-background-secondary:#f6f2ec;--color-border-tertiary:#e6dfd5;--border-radius-md:8px;--border-radius-lg:12px;--font-sans:system-ui,sans-serif}
body{margin:0;background:var(--color-background-primary);color:var(--color-text-primary);font-family:var(--font-sans)}
</style></head><body>
${frag}
</body></html>
`);
  results.push([slug, true]);
}
console.log("\nResumen:");
for (const [s, ok] of results) console.log(`  ${ok ? "✓" : "✗"} ${s}`);
