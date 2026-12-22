/*
 * Testi scritti dagli script (menu, video, slider, eventi, form…) nelle tre lingue del sito.
 * La lingua è quella di <html lang="…">. I testi delle pagine invece stanno nell'HTML:
 * le pagine tedesche e inglesi si generano con tools/build.js e i testi di tools/i18n/testi/.
 *
 * Uso negli script: EBM.t("chiave", { n: 3 }) → testo con {n} sostituito.
 * Una chiave che manca in DE o EN usa il testo italiano.
 */
(function () {
  var T = {
    it: {
      menuApri: "Apri il menu",
      menuChiudi: "Chiudi il menu",
      sliderConta: "{n} di {tot}",
      videoPausa: "Metti in pausa il video",
      videoPlay: "Riproduci il video",
      audioOn: "Attiva l'audio",
      audioOff: "Disattiva l'audio",
      videoTempo: "{t} secondi su {d}",
      sport: ["Backflip", "Sci", "Skate", "Ping pong", "Apnea", "Balance board", "Corsa", "Tuffi", "Moto d'acqua", "Sub"],
      articolo: "{n} articolo",
      articoli: "{n} articoli",
      mappa: "Mappa",
      mappaRevocata: "Consenso alla mappa revocato",
      // eventi (js/eventi.js)
      dataLocale: "it-IT",
      eventiNessuno: "Non ci sono eventi in programma al momento.",
      eventiPresto: "Stiamo preparando le prossime esperienze: scrivimi e ti avviso appena c'è una data.",
      eventiScopri: "Scopri di più",
      eventiInfo: "Chiedi info",
      // form contatti (js/contatti.js)
      formNome: "Scrivi il tuo nome.",
      formCognome: "Scrivi il tuo cognome.",
      formEmail: "Scrivi un indirizzo email valido.",
      formPref: "Scegli come preferisci che ti ricontatti.",
      formTelefono: "Scrivi un numero di telefono valido.",
      formPrivacy: "Per mandare il messaggio serve la spunta sull'informativa privacy.",
      formInvio: "Invio in corso…",
      formGrazie: "Grazie, {nome}!",
      formErrore: "Non riesco a mandare il messaggio. Riprova tra poco.",
      formOffline: "Non riesco a mandare il messaggio. Controlla la connessione e riprova.",
    },
    de: {
      menuApri: "Menü öffnen",
      menuChiudi: "Menü schließen",
      sliderConta: "{n} von {tot}",
      videoPausa: "Video pausieren",
      videoPlay: "Video abspielen",
      audioOn: "Ton einschalten",
      audioOff: "Ton ausschalten",
      videoTempo: "{t} von {d} Sekunden",
      sport: ["Backflip", "Ski", "Skaten", "Tischtennis", "Apnoetauchen", "Balance Board", "Laufen", "Wasserspringen", "Jetski", "Tauchen"],
      articolo: "{n} Artikel",
      articoli: "{n} Artikel",
      mappa: "Karte",
      mappaRevocata: "Einwilligung für die Karte widerrufen",
      dataLocale: "de-DE",
      eventiNessuno: "Im Moment sind keine Events geplant.",
      eventiPresto: "Wir bereiten schon die nächsten Erlebnisse vor: Schreib mir, und ich sage dir Bescheid, sobald ein Termin feststeht.",
      eventiScopri: "Mehr erfahren",
      eventiInfo: "Infos anfragen",
      formNome: "Bitte gib deinen Vornamen ein.",
      formCognome: "Bitte gib deinen Nachnamen ein.",
      formEmail: "Bitte gib eine gültige E-Mail-Adresse ein.",
      formPref: "Bitte wähle, wie ich dich kontaktieren soll.",
      formTelefono: "Bitte gib eine gültige Telefonnummer ein.",
      formPrivacy: "Um die Nachricht zu senden, bestätige bitte, dass du die Datenschutzerklärung gelesen hast.",
      formInvio: "Wird gesendet …",
      formGrazie: "Danke, {nome}!",
      formErrore: "Die Nachricht konnte nicht gesendet werden. Bitte versuche es gleich noch einmal.",
      formOffline: "Die Nachricht konnte nicht gesendet werden. Bitte prüfe deine Internetverbindung und versuche es noch einmal.",
    },
    en: {
      menuApri: "Open menu",
      menuChiudi: "Close menu",
      sliderConta: "{n} of {tot}",
      videoPausa: "Pause video",
      videoPlay: "Play video",
      audioOn: "Turn sound on",
      audioOff: "Turn sound off",
      videoTempo: "{t} of {d} seconds",
      sport: ["Backflip", "Skiing", "Skating", "Ping pong", "Freediving", "Balance board", "Running", "Diving", "Jet ski", "Scuba diving"],
      articolo: "{n} article",
      articoli: "{n} articles",
      mappa: "Map",
      mappaRevocata: "Map consent withdrawn",
      dataLocale: "en-GB",
      eventiNessuno: "There are no events planned at the moment.",
      eventiPresto: "We're already planning the next experiences: send me a message and I'll let you know as soon as there's a date.",
      eventiScopri: "Find out more",
      eventiInfo: "Ask for details",
      formNome: "Please enter your first name.",
      formCognome: "Please enter your last name.",
      formEmail: "Please enter a valid email address.",
      formPref: "Please choose how you'd like me to get back to you.",
      formTelefono: "Please enter a valid phone number.",
      formPrivacy: "To send your message, please confirm that you have read the privacy policy.",
      formInvio: "Sending…",
      formGrazie: "Thank you, {nome}!",
      formErrore: "Your message couldn't be sent. Please try again in a moment.",
      formOffline: "Your message couldn't be sent. Please check your connection and try again.",
    },
  };

  var lang = (document.documentElement.getAttribute("lang") || "it").slice(0, 2).toLowerCase();
  if (!T[lang]) lang = "it";
  var dict = T[lang];

  window.EBM = window.EBM || {};
  window.EBM.lang = lang;
  window.EBM.t = function (key, vars) {
    var s = dict[key] != null ? dict[key] : T.it[key];
    if (typeof s !== "string" || !vars) return s;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  };
})();
