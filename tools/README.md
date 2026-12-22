# Strumenti (non servono al sito pubblicato)

Il sito è HTML statico: si apre e si pubblica così com'è. Questi script aiutano solo a modificarlo.

```bash
cd tools && npm install        # una volta sola (installa sharp)
```

| Comando | Cosa fa |
| --- | --- |
| `node build.js` | Ricopia nav, footer e form (`tools/partials/`) in tutte le pagine, trasforma i segnaposto `{{img:nome\|alt\|sizes}}` in `<img>` completi, rigenera lo schema FAQ di `faq.html`, **genera le pagine tedesche e inglesi** (`de/`, `en/`) e la `sitemap.xml`. Alla fine elenca i testi senza traduzione. Con `--rigoroso` esce con errore se ne manca qualcuno. |
| `node i18n/estrai.js pagina.html` | Stampa i testi della pagina che non hanno ancora la traduzione, già nel formato dei dizionari, da incollare e tradurre (`--tutti` li stampa tutti). |
| `node og-image.js` | Rigenera l'immagine di anteprima dei link (`assets/img/og-emi.jpg`, 1200×630) da `tools/og-image.html`. Serve Google Chrome. |
| `node export-images.js` | Esporta le foto scelte da `assets/img nuove/` (originali, fuori dal repo) in `assets/img/` come WebP 800/1600/2400 px. |
| `node brand-assets.js` | Prende logo e bolli dai pacchetti della designer (`Pacchetto Logo/`, `Bolli/`, fuori da git) e scrive in `assets/brand/` solo i file usati, ripuliti dai metadati; rigenera anche favicon, icona iOS, logo per Google e `partials/logo.html` (logo completo usato in barra e footer). Poi lanciare `node build.js`. |

## Dove si cambia cosa

- **Colori, font, angoli**: `css/tokens.css` (palette e font ufficiali delle linee guida: 7 colori, Instrument Serif e Instrument Sans).
- **Logo, favicon, bolli**: `assets/brand/`. Quale bollo in quale sezione è spiegato in `css/base.css` (sezione "Bolli"); per un colore nuovo aggiungerlo in `brand-assets.js`.
- **Pulsanti "Prenota una prova", link "Accedi"**: `js/config.js`. Il numero di Emi non va sul sito (solo per le iscritte, nel gestionale): i pulsanti portano al form contatti.
- **Welcome Benefit e Mese di prova**: sezione "Come si inizia" in `percorsi.html` (`#inizia`), banner in `index.html`, FAQ. Le regole vengono dal gestionale: se cambiano lì, cambiarle anche qui.
- **Eventi in programma**: `js/eventi-data.js`.
- **Prezzi**: blocco `<!-- PREZZI -->` in `percorsi.html` + `tools/partials/schema-business.html` + le traduzioni dei prezzi in `tools/i18n/testi/percorsi.js` e `comune.js` (in inglese il formato è `€315`).
- **Banner promo in home**: classe `is-off` sull'elemento `.promo` in `index.html` per spegnerlo.
- **Dominio**: canonical, Open Graph, sitemap e schema usano `https://www.emibodymovement.com` come segnaposto: cercare e sostituire quando c'è il dominio vero. L'immagine di anteprima (`og:image`) invece punta già a `https://demo-emi.vercel.app/…` perché funzioni subito: sostituire anche quella.
- **Form contatti**: vedi `GESTIONALE.md`. `js/gestionale-form.js` non si tocca.

## Lingue (italiano, tedesco, inglese)

L'italiano è la fonte e sta alla radice. **Le pagine di `de/` ed `en/` sono generate da `node build.js` e non vanno modificate a mano**: si perderebbero alla build successiva.

Come funziona: `build.js` prende ogni pagina italiana già completa e sostituisce ogni testo (anche alt, aria-label, title e meta description, Open Graph e JSON-LD) con la traduzione presa da `tools/i18n/testi/`. Poi sistema i percorsi di css, js e immagini (`../`), `<html lang>`, canonical, `hreflang`, il selettore IT · DE · EN e, nelle pagine legali, la riga «in caso di dubbio fa fede la versione italiana». Il motore sta in `tools/i18n/motore.js`.

- **Dizionari**: `tools/i18n/testi/<pagina>.js` (per esempio `percorsi.js`, `eventi-roller.js` per `eventi/roller.html`) e `comune.js` per menu, footer, form e testi ripetuti. Ogni voce è `"testo italiano": { de: "…", en: "…" }`. La chiave è il testo italiano con i tag in linea (`<em>`, `<a>`, `<strong>`…) **senza attributi**. Gli attributi (link, classi) li rimette `build.js` copiandoli dall'italiano, nello stesso ordine.
- **Ho cambiato un testo italiano**: lanciare `node build.js`. Le voci vecchie risultano «non più usate» e il testo nuovo «senza traduzione». `node i18n/estrai.js pagina.html` stampa le voci da aggiungere. Finché manca la traduzione, nelle pagine DE/EN resta il testo italiano.
- **Ho cambiato il design o la struttura**: basta `node build.js`. Le pagine DE/EN prendono da sole le modifiche, perché i testi restano quelli.
- **Pagina nuova**: crearla in italiano, aggiungere `tools/i18n/testi/<pagina>.js` con le traduzioni e lanciare `node build.js`. Sitemap e `hreflang` si aggiornano da soli.
- **Testi scritti dagli script** (menu, video, slider, eventi, messaggi del form): `js/i18n.js`. Gli eventi in programma (`js/eventi-data.js`) accettano campi facoltativi `titolo_de`, `descrizione_en` e simili.
- **Scelte di traduzione** (du, Programme, Probetraining, prezzi…): `tools/i18n/glossario.md`.
- **Indirizzi**: le pagine mantengono lo stesso nome in tutte le lingue (`/de/percorsi.html`), così il selettore porta sempre alla stessa pagina. `vercel.json` manda `/de` e `/en` su `/de/` e `/en/`.
- **Form contatti**: nelle pagine DE/EN si traducono solo le etichette. I valori che arrivano a Emi (opzioni, preferenza di contatto) restano in italiano. `js/gestionale-form.js` non si tocca.
- **L'area clienti (gestionale) è solo in italiano**: i link lo dicono («auf Italienisch», «in Italian»).
