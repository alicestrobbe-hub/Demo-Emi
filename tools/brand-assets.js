/*
 * Prepara gli asset della brand identity per il sito.
 *
 *   cd tools && node brand-assets.js
 *
 * Legge i pacchetti originali della designer (fuori da git, nella radice del progetto):
 *   Pacchetto Logo/Web/SVG/…   e   Bolli/…/SVG/…
 * e scrive in assets/brand/ solo i file che il sito usa, ripuliti (niente metadati C2PA,
 * niente id, niente <?xml>): pesano un decimo degli originali.
 * Scrive anche tools/partials/logo.html (logo completo in linea, colore = currentColor)
 * che nav e footer includono. Dopo averlo lanciato: node build.js
 *
 * Per usare un bollo in un altro colore: aggiungerlo a BOLLI qui sotto e rilanciare.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "assets/brand");
const LOGO = path.join(ROOT, "Pacchetto Logo/Web/SVG");
const BOLLI = path.join(ROOT, "Bolli");

const COLORI = {
  "cioccolato": "Cioccolato-fondente", "mattone": "Rosso-mattone", "menta": "Verde-menta",
  "ambra": "Giallo-ambra", "panna": "Panna", "terracotta": "Terracotta", "oliva": "Verde-oliva-chiaro",
};
const TESTO = (c) => (["cioccolato", "mattone"].includes(c) ? "Panna" : "Cioccolato-fondente");
const ICONE = { figura: "Figura", gruppo: "Gruppo", onde: "Onde", spirale: "Spirale" };

// bolli usati nel sito: [tipo, colore del fondo]
const USATI = [
  ["payoff", "ambra"], ["payoff", "menta"], ["payoff", "terracotta"],
  ["figura", "ambra"], ["figura", "terracotta"], ["figura", "menta"],
  ["gruppo", "menta"], ["gruppo", "ambra"], ["gruppo", "terracotta"],
  ["onde", "ambra"],
  ["spirale", "ambra"], ["spirale", "terracotta"],
];

function clean(svg, { currentColor = false } = {}) {
  let s = svg
    .replace(/<\?xml[^>]*>\s*/g, "")
    .replace(/<metadata>[\s\S]*?<\/metadata>/g, "")
    .replace(/\s(id|data-name)="[^"]*"/g, "")
    .replace(/\sxmlns:c2pa="[^"]*"/g, "")
    .replace(/<g>\s*/g, "").replace(/\s*<\/g>/g, "")
    .replace(/>\s+</g, "><")
    .trim();
  if (currentColor) s = s.replace(/fill="#[0-9A-Fa-f]{3,6}"/g, "").replace("<svg ", '<svg fill="currentColor" ');
  return s;
}
const readSvg = (p) => fs.readFileSync(p, "utf8");
const viewBox = (s) => s.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f)); // rigenera da zero
  const write = (name, data) => { fs.writeFileSync(path.join(OUT, name), data); console.log("  " + name.padEnd(36) + Buffer.byteLength(data) + " byte"); };

  // ---- logo ----
  const pittogramma = clean(readSvg(path.join(LOGO, "Pittogramma/EBM_Logo-design_Pittogramma_Cioccolato-fondente.svg")), { currentColor: true });
  write("pittogramma-mattone.svg", pittogramma.replace('fill="currentColor"', 'fill="#753D36"'));
  write("pittogramma-panna.svg", pittogramma.replace('fill="currentColor"', 'fill="#FFF7DB"'));
  write("timbro-by-emi-coli-panna.svg", clean(readSvg(path.join(LOGO, "Timbro/EBM_Logo-design_Timbro_Panna.svg"))));
  write("timbro-pittogramma-mattone.svg", clean(readSvg(path.join(LOGO, "Timbro-con-pittogramma/EBM_Logo-design_Timbro-con-pittogramma_Rosso-mattone.svg"))));

  // logo completo (pittogramma + scritta su due righe) in linea per nav e footer: eredita il colore del testo.
  // I tracciati sono divisi in due gruppi (pittogramma / scritta) per l'entrata animata del footer.
  const impilato = clean(readSvg(path.join(LOGO, "Logo-impilato/EBM_Logo-design_Logo-impilato_Cioccolato-fondente.svg")), { currentColor: true });
  const [, , w, h] = viewBox(impilato);
  const shapes = impilato.match(/<(path|polygon)[^>]*\/>/g);
  // nel file originale gli ultimi due tracciati sono il pittogramma (a sinistra, x < 310)
  if (shapes.length !== 11) throw new Error("Logo impilato cambiato: " + shapes.length + " tracciati, controllare i gruppi");
  const pitto = shapes.slice(9).join(""), word = shapes.slice(0, 9).join("");
  const inline = `<svg class="logo-svg" viewBox="0 0 ${w} ${h}" width="${Math.round(w)}" height="${Math.round(h)}" fill="currentColor" aria-hidden="true" focusable="false"><g class="logo-svg__pitto">${pitto}</g><g class="logo-svg__word">${word}</g></svg>`;
  fs.writeFileSync(path.join(__dirname, "partials/logo.html"), inline + "\n");
  console.log("  tools/partials/logo.html");

  // ---- favicon: pittogramma panna su cerchio rosso mattone ----
  const [, , pw, ph] = viewBox(pittogramma);
  const inner = pittogramma.replace(/^<svg[^>]*>|<\/svg>$/g, "");
  const scale = 40 / pw; // pittogramma largo 40 su 64
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#753D36"/><g fill="#FFF7DB" transform="translate(${(64 - pw * scale) / 2} ${(64 - ph * scale) / 2 + 1}) scale(${scale.toFixed(5)})">${inner.replace(/\sfill="currentColor"/g, "")}</g></svg>`;
  write("favicon.svg", favicon);
  // per iOS: quadrato pieno (iOS arrotonda da solo gli angoli)
  const touch = favicon.replace('<circle cx="32" cy="32" r="32" fill="#753D36"/>', '<rect width="64" height="64" fill="#753D36"/>');
  write("apple-touch-icon.png", await sharp(Buffer.from(touch), { density: 400 }).resize(180, 180).png().toBuffer());
  write("favicon-48.png", await sharp(Buffer.from(favicon), { density: 300 }).resize(48, 48).png().toBuffer());
  // logo per schema.org / anteprime: impilato cioccolato su panna
  const impilatoPng = path.join(ROOT, "Pacchetto Logo/Web/PNG/Logo-impilato/EBM_Logo-design_Logo-impilato_Cioccolato-fondente.png");
  const logoBuf = await sharp(impilatoPng).resize(440, null).png().toBuffer();
  const { height: lh } = await sharp(logoBuf).metadata();
  write("logo-512.png", await sharp({ create: { width: 512, height: 512, channels: 3, background: "#FFF7DB" } })
    .composite([{ input: logoBuf, left: 36, top: Math.round((512 - lh) / 2) }]).png({ palette: true }).toBuffer());

  // ---- bolli ----
  for (const [tipo, colore] of USATI) {
    const C = COLORI[colore];
    const src = tipo === "payoff"
      ? path.join(BOLLI, `Bollo-con-payoff/${C}/SVG/EBM_Bollo-con-payoff_Fondo-${C}_Testo-${TESTO(colore)}.svg`)
      : path.join(BOLLI, `Bollo-con-icona/${C}/SVG/EBM_Bollo-con-icona-${ICONE[tipo]}_Fondo-${C}_Testo-${TESTO(colore)}.svg`);
    write(`bollo-${tipo}-${colore}.svg`, clean(readSvg(src)));
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
