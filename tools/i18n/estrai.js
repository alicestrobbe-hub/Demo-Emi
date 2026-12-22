/*
 * Elenca i testi italiani di una pagina che non hanno ancora una traduzione, già nel formato
 * dei file di tools/i18n/testi/ (da incollare e completare).
 *
 *   cd tools && node i18n/estrai.js metodo          (pagina metodo.html)
 *   cd tools && node i18n/estrai.js eventi/roller   (pagina eventi/roller.html)
 *   cd tools && node i18n/estrai.js metodo --tutti  (anche i testi già tradotti)
 *
 * Prima lanciare node build.js, così la pagina italiana è aggiornata.
 */
const fs = require("fs");
const path = require("path");
const i18n = require("./motore");

const ROOT = path.resolve(__dirname, "..", "..");
const TESTI = path.join(__dirname, "testi");
const arg = process.argv[2];
if (!arg) {
  console.error("Uso: node i18n/estrai.js <pagina>   es. node i18n/estrai.js metodo");
  process.exit(1);
}
const rel = arg.replace(/\.html$/, "") + ".html";
const all = process.argv.includes("--tutti");

function load(file) {
  const full = path.join(TESTI, file);
  if (!fs.existsSync(full)) return new Map();
  const map = new Map();
  for (const [k, v] of Object.entries(require(full))) map.set(i18n.keyOfHtml(k), v);
  return map;
}
const pageFile = rel.replace(/\//g, "-").replace(/\.html$/, ".js");
const dicts = [load(pageFile), load("comune.js")];
const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
const q = (s) => JSON.stringify(s);

const out = [];
for (const { key, tipo } of i18n.keysOf(html)) {
  const found = dicts.map((d) => d.get(key)).find(Boolean);
  if (found && found.de != null && found.en != null && !all) continue;
  out.push(`  // ${tipo}\n  ${q(key)}: {\n    de: ${q((found && found.de) || "")},\n    en: ${q((found && found.en) || "")},\n  },`);
}
console.log(`// ${out.length} voci per tools/i18n/testi/${pageFile}\n`);
console.log(out.join("\n"));
