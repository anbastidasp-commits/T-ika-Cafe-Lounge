// ------------------------------------------------------------------
//  make-thumbs.mjs — toma una foto de la portada de cada sitio
//  (después de la transición de inicio) y la guarda en thumbs/<slug>.jpg.
//  El índice muestra estas fotos en lugar de cargar cada web en vivo.
//
//  Requiere el servidor encendido (servir.bat → http://localhost:4000).
//  Uso:  node _tools/make-thumbs.mjs            (todos)
//        node _tools/make-thumbs.mjs khunan     (solo esos)
// ------------------------------------------------------------------
import { createRequire } from "node:module";
import { mkdirSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HIST = dirname(dirname(fileURLToPath(import.meta.url)));
// puppeteer-core prestado de un proyecto que ya lo tiene instalado
const require = createRequire(join(HIST, "..", "khunan", "package.json"));
const puppeteer = require("puppeteer-core");

const CHROME = "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe";
const BASE = process.env.BASE || "http://localhost:4000";
const WAIT = 9000; // tiempo para que terminen preloaders / animaciones de entrada

const only = process.argv.slice(2);
const slugs = readdirSync(HIST).filter(
  (d) => !d.startsWith("_") && d !== "thumbs" && statSync(join(HIST, d)).isDirectory() && (only.length === 0 || only.includes(d)),
);
const OUT = join(HIST, "thumbs");
mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--mute-audio"] });
for (const slug of slugs) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 0.5 });
  try {
    await page.goto(`${BASE}/${slug}/`, { waitUntil: "networkidle2", timeout: 60000 });
    await new Promise((r) => setTimeout(r, WAIT));
    await page.screenshot({ path: join(OUT, `${slug}.jpg`), type: "jpeg", quality: 78 });
    console.log(`✓ ${slug}`);
  } catch (e) {
    console.log(`✗ ${slug}: ${e.message}`);
  }
  await page.close();
}
await browser.close();
