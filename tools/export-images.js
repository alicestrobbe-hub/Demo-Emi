/*
 * Esporta SOLO le foto scelte da "assets/img nuove/" (originali, non nel repo)
 * in assets/img/ come WebP a 800 / 1600 / 2400 px, qualità 75, senza metadati.
 *
 * Uso:  cd tools && npm install && npm run export-images
 * Per aggiungere una foto: aggiungi una riga a FOTO e rilancia.
 * Solo alcune foto:  node export-images.js salto-cubo salto-cubo-2
 */
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "assets", "img nuove");
const OUT = path.join(ROOT, "assets", "img");
const WIDTHS = [800, 1600, 2400];
const QUALITY = 75;
const MAX_KB = 500;

// numero originale ("Emi body movement-N.jpg") → nome parlante
const FOTO = {
  // hero
  82: "hero-gruppo",
  // ritratti di Emi
  108: "emi-sorriso",
  134: "emi-ritratto-risata",
  138: "emi-respiro",
  117: "emi-affondo",
  29: "emi-accoglienza",
  // gruppo e allenamento
  31: "gruppo-correzione-risata",
  36: "allenamento-postura",
  142: "gruppo-spiegazione",
  14: "sala-luce",
  15: "gruppo-tappetini",
  87: "gruppo-rilassamento-braccia",
  119: "gruppo-affondi",
  68: "community-batti-cinque",
  // movimenti esplosivi
  20: "salto-cubo",
  22: "salto-cubo-2",
  74: "emi-batti-cinque",
  27: "community-pausa",
  85: "gruppo-rilassamento",
  17: "gruppo-mobilita",
  // dettagli
  116: "dettaglio-tecnica-1",
  105: "dettaglio-tecnica-2",
  127: "dettaglio-tecnica-3",
  94: "dettaglio-tecnica-4",
  114: "dettaglio-tecnica-5",
  92: "dettaglio-tecnica-6",
  33: "dettaglio-tecnica-7",
  // galleria
  9: "galleria-01", 11: "galleria-02", 18: "galleria-03", 26: "galleria-04",
  42: "galleria-05", 46: "galleria-06", 65: "galleria-07", 73: "galleria-08",
  97: "galleria-09", 122: "galleria-10", 125: "galleria-11", 137: "galleria-12",
  141: "galleria-13",
};

// vecchie foto già nel repo, riusate per le esperienze passate
const VECCHIE = {
  "copertinaroller.jpg": "evento-roller",
  "copertinacatamarano.jpg": "evento-catamarano",
  "roller1.jpg": "evento-roller-1",
  "roller2.jpg": "evento-roller-2",
  "roller3.jpg": "evento-roller-3",
};

// foto della community all'aperto: originali in "assets/foto community nuove/" (non nel repo)
const COMMUNITY = {
  "6726b229-ba1a-4987-90e6-3f22c8a34751.jpg": "community-spiaggia-gruppo",
  "IMG_1024.JPG": "community-skate-insieme",
  "ccb086f6-8356-4923-ae2b-f2ed39c91352.jpg": "community-chiacchiere",
  "61ed4401-6016-4baf-8f0d-1eb14e3e8c7e.jpg": "community-surf-gruppo",
  "8c86f409-f093-474c-9160-d1eee05ab450.jpg": "community-surf-preparazione",
  "IMG_1025.JPG": "community-surf-onda",
  "IMG_1026.JPG": "community-moto-acqua",
  "ddaa67cf-2ca3-45d2-9d8e-6bfde16e0f61.jpg": "community-yoga-tramonto",
  "cd80dace-6ce2-4d73-a7cd-d2cd3f094544.jpg": "community-skatepark",
  "2e99a0e2-d31e-44ad-8ecd-3c7d13d1646e.jpg": "community-rilassamento-spiaggia",
};

async function exportOne(file, name, manifest) {
  const img = sharp(file).rotate(); // applica l'orientamento EXIF, poi i metadati vengono scartati
  const meta = await img.metadata();
  const portrait = (meta.orientation || 1) >= 5;
  const w0 = portrait ? meta.height : meta.width;
  const h0 = portrait ? meta.width : meta.height;
  const sizes = [];
  // niente ingrandimenti: se l'originale è più piccolo, l'ultima misura è la sua larghezza vera
  const widths = WIDTHS.filter((w) => w < w0);
  if (widths.length < WIDTHS.length) widths.push(w0);
  for (const w of widths) {
    const width = w;
    let q = QUALITY;
    const out = path.join(OUT, `${name}-${w}.webp`);
    for (;;) {
      await sharp(file).rotate().resize({ width }).webp({ quality: q, effort: 5 }).toFile(out);
      const kb = fs.statSync(out).size / 1024;
      if (kb <= MAX_KB || q <= 50) break;
      q -= 5; // abbassa la qualità finché non sta sotto i 500 KB
    }
    sizes.push(`${w}:${Math.round(fs.statSync(out).size / 1024)}KB`);
  }
  manifest[name] = { width: w0, height: h0, widths };
  console.log(name.padEnd(28), `${w0}x${h0}`, sizes.join("  "));
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  // con dei nomi come argomenti esporta solo quelli e aggiorna il manifest esistente
  const only = process.argv.slice(2);
  const manifestFile = path.join(__dirname, "images.json");
  const manifest = only.length ? JSON.parse(fs.readFileSync(manifestFile, "utf8")) : {};
  const wanted = (name) => !only.length || only.includes(name);
  for (const [n, name] of Object.entries(FOTO)) {
    if (wanted(name)) await exportOne(path.join(SRC, `Emi body movement-${n}.jpg`), name, manifest);
  }
  for (const [f, name] of Object.entries(VECCHIE)) {
    if (wanted(name)) await exportOne(path.join(ROOT, "assets", f), name, manifest);
  }
  for (const [f, name] of Object.entries(COMMUNITY)) {
    if (wanted(name)) await exportOne(path.join(ROOT, "assets", "foto community nuove", f), name, manifest);
  }
  // poster del video (primo fotogramma utile) — generato a parte con ffmpeg se serve
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));
})();
