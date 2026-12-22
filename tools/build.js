/*
 * Aiuto per l'HTML statico (il sito NON ha bisogno di build per funzionare).
 *
 *   cd tools && node build.js
 *
 * Fa queste cose:
 * 1. Pezzi comuni: tra <!-- @include nome --> e <!-- @end nome --> rimette il contenuto
 *    di tools/partials/nome.html (nav, footer, form…). Cambi il pezzo una volta, rilanci, fatto.
 *    Nei pezzi: {{root}} = "" oppure "../" per le pagine in sottocartella;
 *    il link con data-nav uguale a <body data-page="…"> prende aria-current="page".
 * 2. Foto: il segnaposto {{img:nome|alt|sizes|classe|eager}} diventa un <img> completo
 *    (srcset 800/1600/2400, width/height veri, lazy tranne "eager"). Dati in tools/images.json.
 * 3. FAQ: rigenera lo JSON-LD FAQPage (<script id="faq-schema">) dalle domande <details class="faq__item">.
 * 4. Lingue: in ogni pagina scrive canonical e hreflang (blocco <!-- @lingue -->) e i link del
 *    selettore IT · DE · EN; poi crea le pagine tedesche e inglesi in de/ e en/ partendo da quelle
 *    italiane, con i testi di tools/i18n/testi/ (vedi tools/README.md, sezione "Lingue").
 *    Le pagine in de/ ed en/ sono generate: non si modificano a mano.
 * 5. sitemap.xml con tutte le pagine nelle tre lingue e i collegamenti tra lingue.
 *
 * Alla fine elenca i testi italiani che non hanno ancora una traduzione
 * (nelle pagine DE/EN restano in italiano finché non si aggiungono).
 * Con --rigoroso esce con errore se ne manca anche uno (utile prima di pubblicare).
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const i18n = require("./i18n/motore");

const ROOT = path.resolve(__dirname, "..");
const PARTIALS = path.join(__dirname, "partials");
const TESTI = path.join(__dirname, "i18n", "testi");
const images = JSON.parse(fs.readFileSync(path.join(__dirname, "images.json"), "utf8"));

const SITE = "https://www.emibodymovement.com";
const LANGS = ["it", "de", "en"]; // l'italiano è la lingua principale (cartella principale, x-default)
const LOCALE = { it: "it_IT", de: "de_DE", en: "en_GB" };
const STRICT = process.argv.includes("--rigoroso");

const pages = [
  ...fs.readdirSync(ROOT).filter((f) => f.endsWith(".html")),
  ...fs.readdirSync(path.join(ROOT, "eventi")).filter((f) => f.endsWith(".html") && !f.includes(" ")).map((f) => "eventi/" + f),
];

function imgTag(spec, root) {
  const [name, alt = "", sizes = "100vw", cls = "", mode = ""] = spec.split("|").map((s) => s.trim());
  const meta = images[name];
  if (!meta) throw new Error("Foto sconosciuta: " + name);
  const src = (w) => `${root}assets/img/${name}-${w}.webp`;
  const srcset = meta.widths.map((w) => `${src(w)} ${w}w`).join(", ");
  const mid = meta.widths.find((w) => w >= 1600) || meta.widths[meta.widths.length - 1];
  const eager = mode === "eager";
  return (
    `<img src="${src(mid)}" srcset="${srcset}" sizes="${sizes}" width="${meta.width}" height="${meta.height}" alt="${alt}"` +
    (cls ? ` class="${cls}"` : "") +
    (eager ? ` fetchpriority="high"` : ` loading="lazy"`) +
    ` decoding="async" />`
  );
}

function stripTags(s) {
  return s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

/* ---------- indirizzi delle pagine nelle tre lingue ---------- */
const filePath = (rel, lang) => (lang === "it" ? rel : `${lang}/${rel}`);
function pageUrl(rel, lang) {
  return `${SITE}/${lang === "it" ? "" : lang + "/"}${rel === "index.html" ? "" : rel}`;
}
function relLink(fromFile, toFile) {
  const r = path.posix.relative(path.posix.dirname(fromFile), toFile);
  return r || path.posix.basename(toFile);
}

/* canonical + hreflang (anche nelle pagine italiane) */
function lingueBlock(rel, lang) {
  const lines = [
    "<!-- @lingue: scritto da tools/build.js (canonical e versioni nelle altre lingue) -->",
    `<link rel="canonical" href="${pageUrl(rel, lang)}" />`,
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${pageUrl(rel, l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${pageUrl(rel, "it")}" />`,
    ...LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${LOCALE[l]}" />`),
    "<!-- @end lingue -->",
  ];
  return lines.join("\n");
}
function setLingue(html, rel, lang) {
  const block = lingueBlock(rel, lang);
  if (/<!-- @lingue[\s\S]*?<!-- @end lingue -->/.test(html)) {
    return html.replace(/<!-- @lingue[\s\S]*?<!-- @end lingue -->/, block);
  }
  // prima volta: il blocco prende il posto del canonical (e del promemoria "Lingue: …" se c'è)
  return html
    .replace(/\n<!-- Lingue: [^\n]*-->/, "")
    .replace(/<link rel="canonical" href="[^"]*" \/>/, block);
}

/* selettore lingua: <a data-lang="de"> → stessa pagina nell'altra lingua */
function setSwitcher(html, rel, lang) {
  const here = filePath(rel, lang);
  return html.replace(/<a\b[^>]*\bdata-lang="(\w+)"[^>]*>/g, (tag, l) => {
    let out = tag.replace(/\shref="[^"]*"/, ` href="${relLink(here, filePath(rel, l))}"`).replace(/\saria-current="[^"]*"/, "");
    if (l === lang) out = out.replace(/\sdata-lang=/, ' aria-current="true" data-lang=');
    return out;
  });
}

/* FAQ → JSON-LD */
function faqSchema(html, lang) {
  if (!html.includes('id="faq-schema"')) return html;
  const items = [];
  const re = /<details class="faq__item"[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>\s*<div class="faq__answer">([\s\S]*?)<\/div>\s*<\/details>/g;
  let m;
  while ((m = re.exec(html))) {
    items.push({
      "@type": "Question",
      name: stripTags(m[1]),
      acceptedAnswer: { "@type": "Answer", text: stripTags(m[2]) },
    });
  }
  const json = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: lang, mainEntity: items }, null, 2);
  return html.replace(
    /<script type="application\/ld\+json" id="faq-schema">[\s\S]*?<\/script>/,
    `<script type="application/ld+json" id="faq-schema">\n${json}\n</script>`
  );
}

/* ---------- dizionari ---------- */
function loadDict(file) {
  const full = path.join(TESTI, file);
  if (!fs.existsSync(full)) return { file, entries: new Map() };
  delete require.cache[require.resolve(full)];
  const raw = require(full);
  const entries = new Map();
  for (const [k, v] of Object.entries(raw)) entries.set(i18n.keyOfHtml(k), { ...v, used: { de: false, en: false } });
  return { file, entries };
}
const dictFile = (rel) => rel.replace(/\//g, "-").replace(/\.html$/, ".js");
const comune = loadDict("comune.js");
const missing = []; // { lang, rel, key, tipo, file }

function translator(rel, lang, pageDict) {
  return (key, tipo, optional) => {
    for (const d of [pageDict, comune]) {
      const e = d.entries.get(key);
      if (e && e[lang] != null) {
        e.used[lang] = true;
        return e[lang];
      }
    }
    if (!optional && i18n.hasLetters(key)) missing.push({ lang, rel, key, tipo, file: pageDict.file });
    return undefined;
  };
}

/* pagina tedesca/inglese a partire da quella italiana già costruita */
function buildLang(itHtml, rel, lang, pageDict) {
  const t = translator(rel, lang, pageDict);
  let html = i18n.translateHtml(itHtml, t);
  html = i18n.translateJsonLd(html, t, (u) => (u.startsWith(SITE + "/") && !/\.(webp|png|jpe?g|svg)$/.test(u) ? u.replace(SITE + "/", `${SITE}/${lang}/`) : u), lang);
  html = faqSchema(html, lang);
  html = i18n.rebaseAssets(html, "../");
  html = html.replace(/<html lang="it">/, `<html lang="${lang}">`);
  html = html.replace(/<meta property="og:locale" content="[^"]*" \/>/, `<meta property="og:locale" content="${LOCALE[lang]}" />`);
  html = html.replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${pageUrl(rel, lang)}" />`);
  html = setLingue(html, rel, lang);
  html = setSwitcher(html, rel, lang);
  // mappa di Google nella lingua della pagina
  html = html.replace(/output=embed(?!&amp;hl=)/g, `output=embed&amp;hl=${lang}`);
  // pagine legali: in caso di dubbio vale l'italiano
  const nota = comune.entries.get("@nota-legale");
  if (nota && nota[lang]) {
    nota.used[lang] = true;
    html = html.replace(/(<div class="container container--narrow prose legal">)/, `$1\n      <p class="legal__nota small muted">${nota[lang]}</p>`);
  }
  html = html.replace(
    /^<!DOCTYPE html>\n/,
    `<!DOCTYPE html>\n<!-- Pagina generata da tools/build.js da ${rel} + tools/i18n/testi/: non modificarla qui, le modifiche si perdono alla prossima build. -->\n`
  );
  return html;
}

/* ---------- 1–4: pagine ---------- */
const sitemapPages = [];
for (const rel of pages) {
  const file = path.join(ROOT, rel);
  let html = fs.readFileSync(file, "utf8");
  const root = rel.includes("/") ? "../" : "";
  const page = (html.match(/<body[^>]*data-page="([^"]+)"/) || [])[1] || "";

  // 1. pezzi comuni (anche annidati: un pezzo può includerne un altro)
  const expand = (text) => text.replace(/<!-- @include ([\w-]+) -->[\s\S]*?<!-- @end \1 -->/g, (m, name) => {
    let part = expand(fs.readFileSync(path.join(PARTIALS, name + ".html"), "utf8").trim());
    part = part.replace(/\{\{root\}\}/g, root);
    if (page) {
      part = part.replace(new RegExp(`data-nav="${page}"(?! aria-current)`, "g"), `data-nav="${page}" aria-current="page"`);
    }
    return `<!-- @include ${name} -->\n${part}\n<!-- @end ${name} -->`;
  });
  html = expand(html);

  // 2. foto
  html = html.replace(/\{\{img:([^}]+)\}\}/g, (m, spec) => imgTag(spec, root));

  // 3. FAQ → JSON-LD
  html = faqSchema(html, "it");

  // 4. lingue
  html = setLingue(html, rel, "it");
  html = setSwitcher(html, rel, "it");

  fs.writeFileSync(file, html);
  console.log("ok", rel);

  const pageDict = loadDict(dictFile(rel));
  for (const lang of LANGS.filter((l) => l !== "it")) {
    const out = path.join(ROOT, lang, rel);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, buildLang(html, rel, lang, pageDict));
    console.log("ok", `${lang}/${rel}`);
  }
  // voci del dizionario della pagina che non servono più (testo italiano cambiato o tolto)
  const unused = [...pageDict.entries].filter(([, e]) => !e.used.de && !e.used.en).map(([k]) => k);
  if (unused.length) console.log(`   ! ${unused.length} voci non più usate in tools/i18n/testi/${pageDict.file}:\n     - ` + unused.map((k) => k.slice(0, 90)).join("\n     - "));

  if (!/<meta name="robots" content="noindex/.test(html)) sitemapPages.push(rel);
}

const unusedComune = [...comune.entries].filter(([k, e]) => !k.startsWith("@") && !e.used.de && !e.used.en).map(([k]) => k);
if (unusedComune.length) console.log(`   ! ${unusedComune.length} voci non più usate in tools/i18n/testi/comune.js:\n     - ` + unusedComune.map((k) => k.slice(0, 90)).join("\n     - "));

/* ---------- 5. sitemap ---------- */
function lastmod(files) {
  let best = "";
  for (const f of files) {
    try {
      const d = execFileSync("git", ["log", "-1", "--format=%cs", "--", f], { cwd: ROOT, encoding: "utf8" }).trim();
      if (d > best) best = d;
    } catch (e) {}
  }
  return best || new Date().toISOString().slice(0, 10);
}
const order = ["index.html", "metodo.html", "percorsi.html", "community.html", "eventi.html", "faq.html", "journal.html", "contatti.html"];
sitemapPages.sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99) || a.localeCompare(b));
const alternates = (rel) =>
  [...LANGS.map((l) => [l, pageUrl(rel, l)]), ["x-default", pageUrl(rel, "it")]]
    .map(([l, u]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${u}" />`)
    .join("\n");
const urls = [];
for (const lang of LANGS) {
  for (const rel of sitemapPages) {
    const sources = lang === "it" ? [rel] : [rel, `tools/i18n/testi/${dictFile(rel)}`, "tools/i18n/testi/comune.js"];
    urls.push(`  <url>\n    <loc>${pageUrl(rel, lang)}</loc>\n    <lastmod>${lastmod(sources)}</lastmod>\n${alternates(rel)}\n  </url>`);
  }
}
fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`
);
console.log("ok sitemap.xml");

/* ---------- testi senza traduzione ---------- */
if (missing.length) {
  const groups = {};
  for (const m of missing) {
    const g = `${m.lang}/${m.rel}  →  tools/i18n/testi/${m.file} (o comune.js)`;
    (groups[g] = groups[g] || new Set()).add(`[${m.tipo}] ${m.key}`);
  }
  console.log(`\n⚠️  Testi senza traduzione (nelle pagine DE/EN restano in italiano): ${missing.length}`);
  for (const [g, keys] of Object.entries(groups)) console.log(`\n  ${g}\n    - ` + [...keys].join("\n    - "));
  console.log("\n  Per avere le voci pronte da completare: node i18n/estrai.js <pagina>   (es. node i18n/estrai.js metodo)");
  if (STRICT) process.exit(1);
} else {
  console.log("\nTraduzioni complete: nessun testo italiano senza traduzione nelle pagine DE/EN.");
}
