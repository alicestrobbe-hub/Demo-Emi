# Ramo `analytics`: traduzioni pronte da integrare

Il ramo `analytics` (non ancora unito) aggiunge `js/analytics.js` con il banner del consenso alle statistiche e riscrive `cookie.html`. Qui ci sono le traduzioni tedesche e inglesi di quei testi, pronte da incollare **dopo** che il ramo sarà unito a `main` e `main` sarà unito a `lingue` (o viceversa).

Tono e parole seguono `tools/i18n/glossario.md`. Nel tedesco i bottoni del banner si chiamano «Akzeptieren» e «Ablehnen»: la pagina cookie li cita con gli stessi nomi, quindi devono restare uguali nei due posti.

## 0. Unione dei rami

Ci saranno conflitti, è normale:
- **Pagine `.html`**: entrambi i rami cambiano i partial copiati in tutte le pagine. In ogni pagina tenere una delle due versioni, poi rilanciare `cd tools && node build.js`, che riscrive nav, footer e script dai partial. I partial sono la fonte.
- **`tools/partials/footer.html` e `scripts.html`**: tenere le righe di tutti e due i rami. Sono `hreflang="it"` sul link dell'area clienti e `js/i18n.js` da `lingue`, più «Preferenze cookie» e `js/analytics.js` da `analytics`.
- **`vercel.json`**: tenere la CSP nuova di `analytics`, con i domini di Google, e il blocco `redirects` di `lingue` (`/de` → `/de/`, `/en` → `/en/`).
- **Le cartelle `de/` ed `en/` non vanno sistemate a mano**: si rigenerano con `node build.js`.

## 1. Testi del banner: `js/i18n.js`

Aggiungere queste chiavi nei tre blocchi `it`, `de` ed `en` di `js/i18n.js`.

```js
// it
consensoChiudi: "Chiudi: rifiuto le statistiche",
consensoTitolo: "Ci aiuti a capire come <em>usi il sito</em>?",
consensoTesto: "Con il tuo ok contiamo le visite con Google Analytics, per vedere i numeri complessivi: niente pubblicità né profilazione. Se rifiuti, il sito funziona uguale.",
consensoLink: "Informativa cookie",
consensoSi: "Accetto",
consensoNo: "Rifiuto",

// de
consensoChiudi: "Schließen: Statistiken ablehnen",
consensoTitolo: "Hilfst du uns zu verstehen, wie du <em>die Website nutzt</em>?",
consensoTesto: "Mit deinem Okay zählen wir die Besuche mit Google Analytics, um die Gesamtzahlen zu sehen: keine Werbung, kein Profiling. Wenn du ablehnst, funktioniert die Website genauso.",
consensoLink: "Cookie-Hinweise",
consensoSi: "Akzeptieren",
consensoNo: "Ablehnen",

// en
consensoChiudi: "Close: decline statistics",
consensoTitolo: "Will you help us understand how you <em>use the site</em>?",
consensoTesto: "With your OK, we count visits with Google Analytics to see the overall numbers: no advertising, no profiling. If you decline, the site works just the same.",
consensoLink: "Cookie policy",
consensoSi: "Accept",
consensoNo: "Decline",
```

## 2. Modifiche a `js/analytics.js`

Due cose (il file è del ramo `analytics`; **`js/gestionale-form.js` non c'entra e non si tocca**):

1. **La pagina cookie nella lingua giusta.** Oggi `COOKIE_PAGE = new URL("../cookie.html", me)` porta sempre alla pagina italiana, anche da `/de/` e `/en/`, perché lo script è uno solo in `js/`. Conviene prendere l'indirizzo dal link «Cookie» del footer, che `build.js` scrive già nella lingua della pagina:

   ```js
   var footerCookie = document.querySelector('.footer a[href$="cookie.html"]');
   var COOKIE_PAGE = footerCookie ? footerCookie.href : (me ? new URL("../cookie.html", me).href : "/cookie.html");
   ```

   Lo script è `defer`, quindi quando parte il footer c'è già.

2. **I testi del banner da `EBM.t`.** `js/i18n.js` è caricato prima, senza `defer`:

   ```js
   var t = (window.EBM && window.EBM.t) || function (k) { return k; };
   // …
   box.innerHTML =
     '<button type="button" class="consent__x" data-consent="no" aria-label="' + t("consensoChiudi") + '">' + /* svg uguale */ '</button>' +
     '<h2 class="consent__title" id="consent-title">' + t("consensoTitolo") + '</h2>' +
     '<p class="consent__text">' + t("consensoTesto") + ' <a href="' + COOKIE_PAGE + '">' + t("consensoLink") + '</a></p>' +
     '<div class="consent__actions">' +
     '<button type="button" class="btn btn--light btn--sm" data-consent="si">' + t("consensoSi") + '</button>' +
     '<button type="button" class="btn btn--light btn--sm" data-consent="no">' + t("consensoNo") + '</button>' +
     '</div>';
   ```

   I valori salvati (`"si"` / `"no"` in `emi-consenso-statistiche`) restano uguali in tutte le lingue: la scelta vale per tutto il sito.

Il consenso è salvato nel browser per dominio, quindi chi cambia lingua non vede il banner una seconda volta.

## 3. Footer: `tools/i18n/testi/comune.js`

```js
"Preferenze cookie": { de: "Cookie-Einstellungen", en: "Cookie preferences" },
```

## 4. Pagina cookie: `tools/i18n/testi/cookie.js`

Dopo l'unione, `node build.js` elencherà come «non più usate» le voci vecchie di `cookie.js`: cancellarle e aggiungere queste. Titolo, descrizione e «Revoca il consenso alla mappa» restano quelle che ci sono già.

```js
"Questo sito non usa cookie di profilazione né di pubblicità. Usa strumenti tecnici, che non chiedono il consenso, e conta le visite con Google Analytics solo se lo accetti.": {
  de: "Diese Website verwendet keine Cookies für Profiling oder Werbung. Sie nutzt technische Hilfsmittel, für die keine Einwilligung nötig ist, und zählt die Besuche mit Google Analytics nur, wenn du zustimmst.",
  en: "This website does not use profiling or advertising cookies. It uses technical tools, which don't require consent, and counts visits with Google Analytics only if you agree.",
},
"<strong>Statistiche delle visite (Google Analytics 4).</strong> Alla prima visita un riquadro ti chiede se puoi aiutarci a capire come usi il sito. Solo se premi \"Accetto\" si carica Google Analytics, che conta in forma aggregata le pagine viste, da dove arrivi e con che tipo di dispositivo. Mette i cookie <code>_ga</code> e <code>_ga_…</code>, che durano 13 mesi. Google Signals e le funzioni pubblicitarie sono spenti, Google non registra il tuo indirizzo IP e i dati restano in Google Analytics per 2 mesi. Il fornitore è Google Ireland Limited, che tratta i dati per conto dello studio; alcuni dati possono arrivare a Google LLC negli Stati Uniti, che aderisce al Data Privacy Framework UE-USA. Le regole di Google: <a>privacy</a> e <a>cookie</a>. Se premi \"Rifiuto\" o chiudi il riquadro, Google Analytics non si carica e il sito funziona uguale.": {
  de: "<strong>Besucherstatistik (Google Analytics 4).</strong> Bei deinem ersten Besuch fragt dich ein Fenster, ob du uns helfen möchtest zu verstehen, wie du die Website nutzt. Nur wenn du auf „Akzeptieren“ klickst, wird Google Analytics geladen. Es zählt in zusammengefasster Form die aufgerufenen Seiten, woher du kommst und mit welcher Art von Gerät. Es setzt die Cookies <code>_ga</code> und <code>_ga_…</code>, die 13 Monate gültig sind. Google Signals und die Werbefunktionen sind deaktiviert, Google speichert deine IP-Adresse nicht und die Daten bleiben 2 Monate in Google Analytics. Anbieter ist die Google Ireland Limited, die die Daten im Auftrag des Studios verarbeitet; einige Daten können an die Google LLC in den USA übermittelt werden, die am EU-US Data Privacy Framework teilnimmt. Die Regeln von Google: <a>Datenschutz</a> und <a>Cookies</a>. Wenn du auf „Ablehnen“ klickst oder das Fenster schließt, wird Google Analytics nicht geladen und die Website funktioniert genauso.",
  en: "<strong>Visit statistics (Google Analytics 4).</strong> On your first visit, a box asks whether you'd help us understand how you use the site. Google Analytics only loads if you press “Accept”. It counts, in aggregate form, the pages viewed, where you came from and what type of device you use. It sets the cookies <code>_ga</code> and <code>_ga_…</code>, which last 13 months. Google Signals and advertising features are switched off, Google does not log your IP address and the data stays in Google Analytics for 2 months. The provider is Google Ireland Limited, which processes the data on behalf of the studio; some data may be transferred to Google LLC in the United States, which participates in the EU-U.S. Data Privacy Framework. Google's terms: <a>privacy</a> and <a>cookies</a>. If you press “Decline” or close the box, Google Analytics does not load and the site works just the same.",
},
"<strong>Mappa di Google.</strong> Nella pagina Contatti la mappa di Google Maps si carica solo dopo che premi \"Mostra la mappa\". Da quel momento Google può impostare i propri cookie, con le sue regole.": {
  de: "<strong>Google-Karte.</strong> Auf der Seite Kontakt wird die Karte von Google Maps erst geladen, wenn du auf „Karte anzeigen“ klickst. Ab dann kann Google eigene Cookies setzen, nach seinen eigenen Regeln.",
  en: "<strong>Google map.</strong> On the Contact page, the Google Maps map only loads after you press “Show the map”. From then on, Google may set its own cookies, under its own rules.",
},
"<strong>Le tue scelte.</strong> Le risposte su statistiche e mappa restano nella memoria locale di questo browser, così non te le chiediamo a ogni pagina: <code>emi-consenso-statistiche</code> per 6 mesi, poi te lo richiediamo, e <code>emi-consenso-mappe</code> finché non la revochi. Sono strumenti tecnici.": {
  de: "<strong>Deine Entscheidungen.</strong> Deine Antworten zu Statistik und Karte bleiben im lokalen Speicher dieses Browsers, damit wir dich nicht auf jeder Seite neu fragen: <code>emi-consenso-statistiche</code> für 6 Monate, danach fragen wir dich noch einmal, und <code>emi-consenso-mappe</code>, bis du die Einwilligung widerrufst. Das sind technische Hilfsmittel.",
  en: "<strong>Your choices.</strong> Your answers about statistics and the map are kept in this browser's local storage, so we don't ask you on every page: <code>emi-consenso-statistiche</code> for 6 months, after which we ask again, and <code>emi-consenso-mappe</code> until you withdraw it. These are technical tools.",
},
"<strong>Font e script.</strong> Caratteri tipografici e script sono serviti da questo sito. L'unico script esterno è quello di Google Analytics, e solo dopo il tuo consenso.": {
  de: "<strong>Schriften und Skripte.</strong> Schriften und Skripte werden von dieser Website selbst bereitgestellt. Das einzige externe Skript ist das von Google Analytics, und das nur nach deiner Einwilligung.",
  en: "<strong>Fonts and scripts.</strong> Fonts and scripts are served by this website. The only external script is Google Analytics, and only after you give your consent.",
},
"<strong>Cambiare idea.</strong> Puoi cambiare la scelta quando vuoi, anche da \"Preferenze cookie\" in fondo a ogni pagina. Se ritiri il consenso alle statistiche, togliamo anche i cookie di Google Analytics già messi.": {
  de: "<strong>Meinung ändern.</strong> Du kannst deine Entscheidung jederzeit ändern, auch über „Cookie-Einstellungen“ unten auf jeder Seite. Wenn du deine Einwilligung zur Statistik widerrufst, löschen wir auch die bereits gesetzten Google-Analytics-Cookies.",
  en: "<strong>Changing your mind.</strong> You can change your choice at any time, including from “Cookie preferences” at the bottom of every page. If you withdraw your consent to statistics, we also remove any Google Analytics cookies already set.",
},
"Cambia la scelta sulle statistiche": { de: "Entscheidung zur Statistik ändern", en: "Change your statistics choice" },
"Per qualsiasi domanda scrivi a <a>emibodymovement@gmail.com</a>. Come trattiamo i dati personali lo trovi nell'<a>informativa privacy</a>.": {
  de: "Bei Fragen schreib an <a>emibodymovement@gmail.com</a>. Wie wir mit personenbezogenen Daten umgehen, erfährst du in der <a>Datenschutzerklärung</a>.",
  en: "For any questions, write to <a>emibodymovement@gmail.com</a>. You can find out how we handle personal data in our <a>privacy policy</a>.",
},
"Ultimo aggiornamento: 22 dicembre 2026.": { de: "Letzte Aktualisierung: 22. Dezember 2026.", en: "Last updated: 22 December 2026." },
```

Note:
- I link `<a>privacy</a>` e `<a>cookie</a>` portano alle pagine di Google: si può aggiungere `?hl=de` / `?hl=en` agli indirizzi nell'HTML italiano, ma non serve, perché Google sceglie già la lingua del browser.
- Le chiavi sono il testo italiano con i tag senza attributi. Se nel frattempo cambia anche solo una virgola dell'italiano, `node build.js` segnala la voce come mancante: `node i18n/estrai.js cookie.html` stampa la chiave giusta da incollare.
- Come per le altre pagine legali, `build.js` aggiunge da solo in cima la riga «in caso di dubbio fa fede la versione italiana».
