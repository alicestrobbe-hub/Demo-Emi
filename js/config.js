/*
 * ⚙️ IMPOSTAZIONI DEL SITO — un solo posto da cambiare
 *
 * Il numero di Emi è sul sito dal 2026-12-26 (scelta di Emi): pulsante WhatsApp fisso su tutte le pagine
 * (tools/partials/whatsapp.html) e, scritto, nella pagina Contatti (contatti.html). Il form resta com'è.
 * I pulsanti "Prenota una prova" portano al form contatti, con "Vorrei prenotare una prova" già scelto.
 *
 * prenotaUrl: lasciarlo vuoto finché la prenotazione online della prova (gestionale, pagina /prova)
 *             non è pronta per le clienti vere (pagamenti reali e dominio con le email). Poi, se Emi
 *             vuole, mettere qui l'indirizzo e tutti i pulsanti "Prenota" porteranno lì.
 */
window.EMI_CONFIG = {
  prenotaUrl: "", // ← vuoto = form contatti
  accediUrl: "https://emi-gestionale.vercel.app/login", // ← login dell'area clienti (gestionale di Emi); da cambiare quando c'è il dominio
  instagramStudio: "https://www.instagram.com/emi_bodymovement/",
  instagramEmi: "https://www.instagram.com/emi_coli/",
};
