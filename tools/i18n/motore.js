/*
 * Motore delle traduzioni (usato da tools/build.js e da tools/i18n/estrai.js).
 *
 * Le pagine tedesche e inglesi NON si scrivono a mano: build.js prende la pagina italiana già
 * costruita e sostituisce ogni testo con la traduzione che trova in tools/i18n/testi/.
 * Così grafica, foto, classi e script restano sempre uguali all'italiano e si cambiano una volta sola.
 *
 * Cos'è un "testo" (segmento):
 * - il contenuto di un blocco (p, h1…h6, li, summary, option, title, button, label…) con dentro
 *   solo testo e tag "in linea" (em, strong, a, span, br, small…). Nella chiave i tag in linea
 *   compaiono senza attributi: «Ho letto l'<a>informativa privacy</a> e acconsento…».
 *   Nella traduzione si scrivono allo stesso modo (<a>…</a>): gli attributi (href, class…)
 *   li rimette il motore, in ordine, prendendoli dalla pagina italiana.
 * - i valori degli attributi visibili o letti dagli screen reader: alt, title, aria-label,
 *   aria-valuetext, aria-roledescription, placeholder, data-map-title, e content dei meta
 *   description / og:title / og:description / og:image:alt.
 * - nei dati strutturati JSON-LD: i valori di name, description e text.
 *
 * I valori di value="…" (opzioni del form) NON si traducono mai: a Emi arriva tutto in italiano.
 */
"use strict";

const INLINE = new Set(["a", "abbr", "b", "br", "cite", "code", "em", "i", "mark", "q", "s", "small", "span", "strong", "sub", "sup", "time", "u", "wbr"]);
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const ATTRS = ["alt", "title", "aria-label", "aria-valuetext", "aria-roledescription", "placeholder", "data-map-title", "content"];
const META_TEXT = /\s(?:name|property)="(?:description|og:title|og:description|og:image:alt|twitter:title|twitter:description|twitter:image:alt)"/;
const LINK_ATTRS = ["src", "href", "srcset", "imagesrcset", "data-src", "poster"];

const TOKEN = /<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script\s*>|<style\b[\s\S]*?<\/style\s*>|<svg\b[\s\S]*?<\/svg\s*>|<![^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+|</g;

function tokenize(html) {
  const out = [];
  let m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(html))) {
    const raw = m[0];
    let type = "raw";
    let name = "";
    if (raw[0] !== "<" || raw === "<") type = "text";
    else if (/^<\/[a-zA-Z]/.test(raw)) { type = "close"; name = raw.slice(2).match(/^[\w-]+/)[0].toLowerCase(); }
    else if (/^<[a-zA-Z]/.test(raw) && !/^<(script|style|svg)\b/i.test(raw)) { type = "open"; name = raw.slice(1).match(/^[\w-]+/)[0].toLowerCase(); }
    out.push({ raw, type, name, out: raw });
  }
  return out;
}

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const plain = (s) => String(s).replace(/<[^>]*>/g, "").replace(/&[a-z]+;|&#\d+;/gi, " ");
const hasLetters = (s) => /\p{L}/u.test(plain(s));
const isInline = (t) => (t.type === "open" || t.type === "close") && INLINE.has(t.name);
const isVoid = (t) => t.type === "open" && (VOID.has(t.name) || /\/>$/.test(t.raw));

/* chiave di un pezzo di HTML: tag in linea senza attributi, spazi normalizzati */
function keyOf(tokens) {
  return norm(tokens.map((t) => (t.type === "open" ? `<${t.name}>` : t.type === "close" ? `</${t.name}>` : t.raw)).join(""));
}
/* la stessa chiave partendo da una stringa (per i dizionari, scritti a mano) */
function keyOfHtml(html) {
  return keyOf(tokenize(String(html)));
}

/* coppie apertura/chiusura dentro un gruppo di token */
function pairs(tokens) {
  const stack = [];
  const map = new Map();
  tokens.forEach((t, i) => {
    if (t.type === "open" && !isVoid(t)) stack.push(i);
    else if (t.type === "close") {
      for (let k = stack.length - 1; k >= 0; k--) {
        if (tokens[stack[k]].name === t.name) {
          map.set(stack[k], i);
          map.set(i, stack[k]);
          stack.length = k;
          break;
        }
      }
    }
  });
  return map;
}

/* il "cuore" di un gruppo: senza spazi ai bordi, senza tag che lo avvolgono tutto o rimasti spaiati */
function core(tokens) {
  const map = pairs(tokens);
  let s = 0, e = tokens.length, changed = true;
  const blank = (t) => t.type === "text" && !t.raw.trim();
  while (changed && s < e) {
    changed = false;
    while (s < e && blank(tokens[s])) { s++; changed = true; }
    while (e > s && blank(tokens[e - 1])) { e--; changed = true; }
    if (s >= e) break;
    const a = tokens[s];
    if (a.type === "close" || isVoid(a)) { s++; changed = true; continue; }
    if (a.type === "open") {
      const m = map.get(s);
      if (m === undefined || m >= e) { s++; changed = true; continue; }
      if (m === e - 1) { s++; e--; changed = true; continue; }
    }
    const z = tokens[e - 1];
    if ((z.type === "open") || (z.type === "close" && (map.get(e - 1) === undefined || map.get(e - 1) < s))) { e--; changed = true; continue; }
  }
  return [s, e];
}

function sideBySide(tokens) {
  const map = pairs(tokens);
  const parts = [];
  let elements = 0;
  for (let i = 0; i < tokens.length; ) {
    const x = tokens[i];
    if (x.type === "text") {
      if (x.raw.trim()) return null; // c'è del testo tra gli elementi: è una frase sola
      parts.push({ el: false, tokens: [x] });
      i++;
    } else if (x.type === "open" && !isVoid(x) && map.has(i)) {
      const j = map.get(i);
      parts.push({ el: true, tokens: tokens.slice(i, j + 1) });
      elements++;
      i = j + 1;
    } else {
      parts.push({ el: false, tokens: [x] });
      i++;
    }
  }
  return elements >= 2 ? parts : null;
}

/* rimette gli attributi della pagina italiana sui tag senza attributi della traduzione */
function fill(value, coreTokens) {
  const queues = {};
  coreTokens.filter((t) => t.type === "open").forEach((t) => (queues[t.name] = queues[t.name] || []).push(t.out));
  return String(value).replace(/<([a-zA-Z][\w-]*)(\s*\/?)>/g, (m, name) => {
    const q = queues[name.toLowerCase()];
    return q && q.length ? q.shift() : m;
  });
}

/*
 * t(chiave, tipo) → traduzione o undefined (il testo resta in italiano e viene segnalato).
 * Ritorna { html, keys } con l'HTML tradotto e l'elenco delle chiavi incontrate.
 */
function translateHtml(html, t) {
  const tokens = tokenize(html);
  // attributi prima: così i tag rimessi dentro le traduzioni sono già tradotti
  tokens.forEach((tok) => { if (tok.type === "open") tok.out = translateAttrs(tok.raw, t); });

  let out = "";
  let run = [];
  const flush = () => {
    if (!run.length) return;
    out += translateRun(run, t);
    run = [];
  };
  for (const tok of tokens) {
    if (tok.type === "text" || isInline(tok)) run.push(tok);
    else { flush(); out += tok.out; }
  }
  flush();
  return out;
}

const rawOut = (list) => list.map((x) => x.out).join("");

/* un tag in linea che si apre (o si chiude) fuori dal gruppo lo divide in due testi separati,
   es. <a>Sito realizzato da <img></a>: "Sito realizzato da" è un testo a sé */
function translateRun(run, t) {
  const map = pairs(run);
  const cut = run.map((x, i) => (x.type === "open" && !isVoid(x) && !map.has(i)) || (x.type === "close" && !map.has(i)));
  if (!cut.some(Boolean)) return translatePart(run, t);
  let out = "";
  let part = [];
  run.forEach((x, i) => {
    if (cut[i]) {
      out += translatePart(part, t) + x.out;
      part = [];
    } else part.push(x);
  });
  return out + translatePart(part, t);
}

function translatePart(run, t) {
  if (!run.length) return "";
  if (!run.some((x) => x.type === "text" && x.raw.trim())) return rawOut(run);
  const [s, e] = core(run);
  const coreTokens = run.slice(s, e);
  if (!coreTokens.some((x) => x.type === "text" && x.raw.trim())) return rawOut(run);
  // elementi affiancati senza testo tra l'uno e l'altro (due bottoni, cifra + etichetta…): ognuno è un testo a sé
  const parts = sideBySide(coreTokens);
  if (parts) {
    return rawOut(run.slice(0, s)) + parts.map((p) => (p.el ? translatePart(p.tokens, t) : rawOut(p.tokens))).join("") + rawOut(run.slice(e));
  }
  const key = keyOf(coreTokens);
  const value = t(key, "testo");
  if (value == null) return rawOut(run);
  const coreRaw = rawOut(coreTokens);
  const lead = coreRaw.match(/^\s*/)[0];
  const trail = coreRaw.match(/\s*$/)[0];
  return rawOut(run.slice(0, s)) + lead + fill(value, coreTokens) + trail + rawOut(run.slice(e));
}

function translateAttrs(tag, t) {
  return tag.replace(/(\s)([a-z-]+)="([^"]*)"/g, (m, sp, name, val) => {
    if (!ATTRS.includes(name)) return m;
    if (name === "content" && !META_TEXT.test(tag)) return m;
    if (!val.trim() || !hasLetters(val)) {
      const tr = val.trim() ? t(norm(val), "attributo", true) : null;
      return tr == null ? m : `${sp}${name}="${tr}"`;
    }
    const tr = t(norm(val), "attributo");
    return tr == null ? m : `${sp}${name}="${tr}"`;
  });
}

/* elenco di tutte le chiavi di una pagina (testi, attributi), nell'ordine in cui compaiono */
function keysOf(html) {
  const found = [];
  const seen = new Set();
  const t = (key, tipo, optional) => {
    if (!optional && hasLetters(key) && !seen.has(key)) { seen.add(key); found.push({ key, tipo }); }
    return undefined;
  };
  translateHtml(html, t);
  jsonLdStrings(html).forEach((key) => { if (!seen.has(key)) { seen.add(key); found.push({ key, tipo: "json-ld" }); } });
  return found;
}

/* JSON-LD: si traducono name / description / text (non l'indirizzo) */
const LD_KEYS = new Set(["name", "description", "text"]);
function walkLd(node, fn, parentKey) {
  if (Array.isArray(node)) return node.map((n) => walkLd(n, fn, parentKey));
  if (node && typeof node === "object") {
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      if (k === "address") { out[k] = v; continue; }
      out[k] = typeof v === "string" ? fn(k, v) : walkLd(v, fn, k);
    }
    return out;
  }
  return node;
}
function jsonLdStrings(html) {
  const list = [];
  html.replace(/<script type="application\/ld\+json"(?! id="faq-schema")>([\s\S]*?)<\/script>/g, (m, json) => {
    walkLd(JSON.parse(json), (k, v) => { if (LD_KEYS.has(k) && hasLetters(v)) list.push(norm(v)); return v; });
    return m;
  });
  return list;
}
function translateJsonLd(html, t, mapUrl, lang) {
  return html.replace(/<script type="application\/ld\+json"(?! id="faq-schema")>([\s\S]*?)<\/script>/g, (m, json) => {
    const data = walkLd(JSON.parse(json), (k, v) => {
      if (k === "url") return mapUrl(v);
      if (LD_KEYS.has(k) && hasLetters(v)) {
        const tr = t(norm(v), "json-ld");
        return tr == null ? v : tr;
      }
      return v;
    });
    return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`;
  });
}

/* percorsi di css/js/foto/video: nelle pagine /de/ e /en/ c'è una cartella in più da risalire */
function rebaseAssets(html, prefix) {
  const isAsset = (u) => {
    if (!u || /^([a-z][a-z0-9+.-]*:|\/\/|\/|#|\?)/i.test(u)) return false;
    const p = u.replace(/^(\.\.\/)+/, "");
    return /^(assets|css|js)\//.test(p) || /^(sitemap\.xml|robots\.txt)$/.test(p);
  };
  const fix = (u) => (isAsset(u) ? prefix + u : u);
  return html.replace(/<[a-zA-Z][^>]*>/g, (tag) =>
    tag.replace(/(\s)([a-z-]+)="([^"]*)"/g, (m, sp, name, val) => {
      if (!LINK_ATTRS.includes(name)) return m;
      if (name === "srcset" || name === "imagesrcset") {
        return `${sp}${name}="${val.split(",").map((part) => part.replace(/^(\s*)(\S+)/, (x, ws, u) => ws + fix(u))).join(",")}"`;
      }
      return `${sp}${name}="${fix(val)}"`;
    })
  );
}

module.exports = { tokenize, translateHtml, translateJsonLd, keysOf, keyOfHtml, norm, hasLetters, rebaseAssets };
