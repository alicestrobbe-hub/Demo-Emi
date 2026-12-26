# Strumenti (non servono al sito pubblicato)

Il sito è HTML statico: si apre e si pubblica così com'è. Questi script aiutano solo a modificarlo.

```bash
cd tools && npm install        # una volta sola (installa sharp)
```

| Comando | Cosa fa |
| --- | --- |
| `node build.js` | Ricopia nav, footer e form (`tools/partials/`) in tutte le pagine, trasforma i segnaposto `{{img:nome\|alt\|sizes}}` in `<img>` completi e rigenera lo schema FAQ di `faq.html`. |
| `node og-image.js` | Rigenera l'immagine di anteprima dei link (`assets/img/og-emi.jpg`, 1200×630) da `tools/og-image.html`. Serve Google Chrome. |
| `node export-images.js` | Esporta le foto scelte da `assets/img nuove/` (originali, fuori dal repo) in `assets/img/` come WebP 800/1600/2400 px. |
| `node brand-assets.js` | Prende logo e bolli dai pacchetti della designer (`Pacchetto Logo/`, `Bolli/`, fuori da git) e scrive in `assets/brand/` solo i file usati, ripuliti dai metadati; rigenera anche favicon, icona iOS, logo per Google e `partials/logo.html` (logo completo usato in barra e footer). Poi lanciare `node build.js`. |

## Dove si cambia cosa

- **Colori, font, angoli**: `css/tokens.css` (palette e font ufficiali delle linee guida: 7 colori, Instrument Serif e Instrument Sans).
- **Logo, favicon, bolli**: `assets/brand/`. Quale bollo in quale sezione è spiegato in `css/base.css` (sezione "Bolli"); per un colore nuovo aggiungerlo in `brand-assets.js`.
- **Pulsanti "Prenota una prova", link "Accedi"**: `js/config.js`. I pulsanti "Prenota" portano al form contatti.
- **Numero di Emi**: pulsante WhatsApp fisso in `tools/partials/whatsapp.html` (poi `node build.js`) e numero scritto in `contatti.html`. Se cambia, cambiarlo in tutti e due.
- **Welcome Benefit e Mese di prova**: sezione "Come si inizia" in `percorsi.html` (`#inizia`), banner in `index.html`, FAQ. Le regole vengono dal gestionale: se cambiano lì, cambiarle anche qui.
- **Eventi in programma**: `js/eventi-data.js`.
- **Prezzi**: blocco `<!-- PREZZI -->` in `percorsi.html` + `tools/partials/schema-business.html`.
- **Banner promo in home**: classe `is-off` sull'elemento `.promo` in `index.html` per spegnerlo.
- **Dominio**: canonical, Open Graph, sitemap e schema usano `https://www.emibodymovement.com` come segnaposto: cercare e sostituire quando c'è il dominio vero. L'immagine di anteprima (`og:image`) invece punta già a `https://demo-emi.vercel.app/…` perché funzioni subito: sostituire anche quella.
- **Form contatti**: vedi `GESTIONALE.md`. `js/gestionale-form.js` non si tocca.
