/*
 * ⚙️ IMPOSTAZIONI DEL SITO — un solo posto da cambiare
 *
 * Il numero di Emi NON va sul sito (Emi, 2026-12-15): lo hanno solo le iscritte, nell'area clienti.
 * I pulsanti "Prenota una prova" portano al form contatti, con "Vorrei prenotare una prova" già scelto.
 *
 * prenotaUrl: lasciarlo vuoto finché la prenotazione online della prova (gestionale, pagina /prova)
 *             non è pronta per le clienti vere (pagamenti reali e dominio con le email). Poi, se Emi
 *             vuole, mettere qui l'indirizzo e tutti i pulsanti "Prenota" porteranno lì.
 *
 * gaId: codice della proprietà Google Analytics 4 di Emi ("G-…"). Vuoto = niente statistiche,
 *       niente banner. Con il codice compare il banner del consenso (js/analytics.js) e Google
 *       Analytics parte solo dopo "Accetto". In GA: Google Signals spento, nessun collegamento
 *       ad Ads, conservazione dei dati 2 mesi (lo dice cookie.html).
 */
window.EMI_CONFIG = {
  prenotaUrl: "", // ← vuoto = form contatti
  gaId: "", // ← vuoto = niente Google Analytics né banner
  accediUrl: "https://emi-gestionale.vercel.app/login", // ← login dell'area clienti (gestionale di Emi); da cambiare quando c'è il dominio
  instagramStudio: "https://www.instagram.com/emi_bodymovement/",
  instagramEmi: "https://www.instagram.com/emi_coli/",
};
