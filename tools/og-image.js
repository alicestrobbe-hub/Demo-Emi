/*
 * Immagine di anteprima dei link (WhatsApp, Instagram, Facebook…): assets/img/og-emi.jpg (1200×630).
 *   cd tools && node og-image.js
 * Fotografa tools/og-image.html con Google Chrome (headless) e la salva in JPG con sharp.
 */
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const sharp = require("sharp");

const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const src = "file://" + path.join(__dirname, "og-image.html");
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "og-")), "og.png");
const out = path.join(__dirname, "..", "assets", "img", "og-emi.jpg");

execFileSync(CHROME, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
  "--window-size=1200,630", "--virtual-time-budget=5000", "--screenshot=" + tmp, src,
], { stdio: "ignore" });

sharp(tmp).jpeg({ quality: 86, mozjpeg: true }).toFile(out).then((i) => {
  console.log(`Salvata ${path.relative(process.cwd(), out)} (${i.width}×${i.height}, ${Math.round(i.size / 1024)} KB)`);
});
