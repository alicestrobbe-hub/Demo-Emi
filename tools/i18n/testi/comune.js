/*
 * Testi comuni a più pagine: menu, footer, form contatti, dati strutturati, testi ripetuti.
 * Le scelte di traduzione (nomi dei percorsi, termini del metodo…) sono in tools/i18n/glossario.md.
 *
 * Formato: "testo italiano": { de: "…", en: "…" }
 * - Il testo italiano è quello della pagina, con i tag in linea senza attributi (<em>, <a>, <span>…).
 * - Nella traduzione si usano gli stessi tag, senza attributi: li rimette tools/build.js.
 * - Una voce scritta nel file di una pagina (es. index.js) vale solo lì e ha la precedenza su questa.
 */
module.exports = {
  /* ---------- nota delle pagine legali (inserita da build.js in privacy, cookie, impressum) ---------- */
  "@nota-legale": {
    de: "Übersetzung aus dem Italienischen: Im Zweifelsfall ist die italienische Fassung maßgeblich.",
    en: "Translated from Italian: in case of doubt, the Italian version prevails.",
  },

  /* ---------- testa della pagina ---------- */
  "Emi Body Movement, Bolzano: Allenati ascoltandoti. Allenamento femminile in piccoli gruppi": {
    de: "Emi Body Movement, Bozen: Frauentraining in Kleingruppen",
    en: "Emi Body Movement, Bolzano: women's training in small groups",
  },

  /* ---------- barra in alto e menu del telefono ---------- */
  "Vai al contenuto": { de: "Zum Inhalt", en: "Skip to content" },
  "Emi Body Movement, vai alla home": { de: "Emi Body Movement, zur Startseite", en: "Emi Body Movement, go to the home page" },
  "Principale": { de: "Hauptmenü", en: "Main" },
  "Il metodo": { de: "Methode", en: "The method" }, // nel menu senza articolo, come "Programme" e "Kontakt"
  "Percorsi": { de: "Programme", en: "Programmes" },
  "Community": { de: "Community", en: "Community" },
  "FAQ": { de: "FAQ", en: "FAQ" },
  "Journal": { de: "Journal", en: "Journal" },
  "Contatti": { de: "Kontakt", en: "Contact" },
  "Scrivi a Emi": { de: "Schreib Emi", en: "Message Emi" },
  "Instagram di Emi Body Movement": { de: "Emi Body Movement auf Instagram", en: "Emi Body Movement on Instagram" },
  "Lingua del sito": { de: "Sprache der Website", en: "Site language" },
  "Italiano": { de: "Italiano", en: "Italiano" },
  "Deutsch": { de: "Deutsch", en: "Deutsch" },
  "English": { de: "English", en: "English" },
  "IT": { de: "IT", en: "IT" },
  "DE": { de: "DE", en: "DE" },
  "EN": { de: "EN", en: "EN" },
  // l'area clienti (gestionale) è solo in italiano: si dice nel footer, nel menu del telefono e nelle FAQ
  "Accedi": { de: "Login", en: "Log in" },
  "Accedi all'area clienti": { de: "Login Kundinnenbereich (auf Italienisch)", en: "Client login (in Italian)" },
  "Prenota<span> una prova</span>": { de: "Probetraining<span> buchen</span>", en: "Book<span> a trial</span>" },
  "Apri il menu": { de: "Menü öffnen", en: "Open menu" },
  "Menu": { de: "Menü", en: "Menu" },
  "Menu mobile": { de: "Mobiles Menü", en: "Mobile menu" },
  "Home": { de: "Startseite", en: "Home" },
  "Prenota una prova": { de: "Probetraining buchen", en: "Book a trial session" },
  "Scrivimi": { de: "Schreib mir", en: "Message me" },
  "Instagram": { de: "Instagram", en: "Instagram" },

  /* ---------- footer ---------- */
  "Allenati <em>ascoltandoti</em>.": { de: "Trainiere <em>im Einklang mit dir</em>.", en: "Train <em>in tune with yourself</em>." },
  "Timbro Emi Body Movement, by Emi Coli": { de: "Stempel Emi Body Movement, by Emi Coli", en: "Emi Body Movement stamp, by Emi Coli" },
  "Esplora": { de: "Entdecken", en: "Explore" },
  "Eventi": { de: "Events", en: "Events" },
  "Studio": { de: "Studio", en: "Studio" },
  "Via Bivio 62/C<br>39100 Bolzano (BZ)": { de: "Via Bivio 62/C<br>39100 Bozen (BZ)", en: "Via Bivio 62/C<br>39100 Bolzano (BZ), Italy" },
  "emibodymovement@gmail.com": { de: "emibodymovement@gmail.com", en: "emibodymovement@gmail.com" },
  "Social": { de: "Social", en: "Social" },
  "@emi_bodymovement": { de: "@emi_bodymovement", en: "@emi_bodymovement" },
  "@emi_coli": { de: "@emi_coli", en: "@emi_coli" },
  "Info": { de: "Info", en: "Info" },
  "Impressum": { de: "Impressum", en: "Legal notice" },
  "Privacy": { de: "Datenschutz", en: "Privacy" },
  "Cookie": { de: "Cookies", en: "Cookies" },
  "Sitemap": { de: "Sitemap", en: "Sitemap" },
  "© 2026 Emi Body Movement · P.IVA 03182870216 · Allenamento femminile in piccoli gruppi a Bolzano": {
    de: "© 2026 Emi Body Movement · MwSt.-Nr. 03182870216 · Frauentraining in Kleingruppen in Bozen",
    en: "© 2026 Emi Body Movement · VAT no. 03182870216 · Women's training in small groups in Bolzano",
  },
  "Sito realizzato da": { de: "Website von", en: "Website by" },
  "AuralpDigital": { de: "AuralpDigital", en: "AuralpDigital" },

  /* ---------- sezione "Parliamone!" e form contatti ----------
     Si traducono solo le etichette: i valori (value="…") restano in italiano e arrivano così a Emi. */
  "Parliamone<em>!</em>": { de: "Lass uns reden<em>!</em>", en: "Let's talk<em>!</em>" },
  "Raccontami cosa cerchi: ti rispondo io, di persona, e troviamo insieme il modo giusto per iniziare.": {
    de: "Erzähl mir, was du suchst: Ich antworte dir persönlich, und gemeinsam finden wir den richtigen Einstieg für dich.",
    en: "Tell me what you're looking for: I'll reply to you personally, and together we'll find the right way for you to start.",
  },
  "Due allieve abbracciate ridono verso l'obiettivo, nello studio con il soffitto in legno": {
    de: "Zwei Teilnehmerinnen umarmen sich und lachen in die Kamera, im Studio mit der Holzdecke",
    en: "Two clients hug and laugh at the camera in the studio with its wooden ceiling",
  },
  "Nome": { de: "Vorname", en: "First name" },
  "Cognome": { de: "Nachname", en: "Last name" },
  "Email": { de: "E-Mail", en: "Email" },
  "Di cosa vorresti parlare?": { de: "Worüber möchtest du sprechen?", en: "What would you like to talk about?" },
  "Vorrei prenotare una prova": { de: "Ein Probetraining buchen", en: "I'd like to book a trial session" }, // opzioni brevi: a 375 px il menu a tendina taglia il testo
  "Un percorso di allenamento": { de: "Ein Trainingsprogramm", en: "A training programme" },
  "Un evento o un'esperienza": { de: "Ein Event oder ein Erlebnis", en: "An event or an experience" },
  "Far parte della community": { de: "Teil der Community werden", en: "Joining the community" },
  "Sono curiosa, vorrei saperne di più": { de: "Ich bin einfach neugierig", en: "I'm curious to know more" },
  "Come preferisci che ti ricontatti?": { de: "Wie soll ich mich bei dir melden?", en: "How would you like me to get back to you?" },
  "WhatsApp": { de: "WhatsApp", en: "WhatsApp" },
  "Telefono": { de: "Telefon", en: "Phone" },
  "Il tuo numero": { de: "Deine Telefonnummer", en: "Your phone number" },
  "Messaggio <span>(facoltativo)</span>": { de: "Nachricht <span>(optional)</span>", en: "Message <span>(optional)</span>" },
  "Ho letto l'<a>informativa privacy</a> e acconsento a essere ricontattata.": {
    de: "Ich habe die <a>Datenschutzerklärung</a> gelesen und bin einverstanden, kontaktiert zu werden.",
    en: "I have read the <a>privacy policy</a> and agree to be contacted.",
  },
  "Lascia vuoto": { de: "Leer lassen", en: "Leave empty" },
  "Manda il messaggio": { de: "Nachricht senden", en: "Send message" },
  "Ricevuto": { de: "Angekommen", en: "Received" },
  "Grazie!": { de: "Danke!", en: "Thank you!" },
  "Ti rispondo al più presto. Nel frattempo, se ti va, passa a trovarci su <a>Instagram</a>.": {
    de: "Ich melde mich so bald wie möglich. Bis dahin kannst du gern auf <a>Instagram</a> bei uns vorbeischauen.",
    en: "I'll get back to you as soon as I can. In the meantime, come and say hello on <a>Instagram</a>.",
  },
  "Seguici su Instagram": { de: "Folge uns auf Instagram", en: "Follow us on Instagram" },

  /* ---------- dati strutturati (JSON-LD dello studio, tools/partials/schema-business.html) ---------- */
  "Emi Body Movement": { de: "Emi Body Movement", en: "Emi Body Movement" },
  "Emi Coli": { de: "Emi Coli", en: "Emi Coli" },
  "Bolzano": { de: "Bozen", en: "Bolzano" },
  "Studio di allenamento femminile in piccoli gruppi (massimo 4 persone) a Bolzano: allenamento funzionale, mobilità e benessere con percorsi trimestrali e semestrali.": {
    de: "Trainingsstudio für Frauen in Bozen, in Kleingruppen mit höchstens 4 Personen: funktionelles Training, Mobilität und Wohlbefinden, mit Programmen über 3 oder 6 Monate.",
    en: "Women's training studio in Bolzano, in small groups of up to 4 people: functional training, mobility and wellbeing, with 3-month and 6-month programmes.",
  },
  "Lezione di prova": { de: "Probetraining", en: "Trial session" },
  "1 allenamento individuale da 1 ora, per conoscere lo studio": {
    de: "1 Einzeltraining à 1 Stunde, um das Studio kennenzulernen",
    en: "1 one-to-one session of 1 hour, to get to know the studio",
  },
  "START trimestrale": { de: "START, 3 Monate", en: "START, 3 months" },
  "START semestrale": { de: "START, 6 Monate", en: "START, 6 months" },
  "FLOW trimestrale": { de: "FLOW, 3 Monate", en: "FLOW, 3 months" },
  "FLOW semestrale": { de: "FLOW, 6 Monate", en: "FLOW, 6 months" },
  "BOOST trimestrale": { de: "BOOST, 3 Monate", en: "BOOST, 3 months" },
  "BOOST semestrale": { de: "BOOST, 6 Monate", en: "BOOST, 6 months" },
  "1 allenamento a settimana, 12 allenamenti da 1 ora in piccolo gruppo": {
    de: "1 Training pro Woche, 12 Einheiten à 1 Stunde in der Kleingruppe",
    en: "1 session a week, 12 one-hour sessions in a small group",
  },
  "1 allenamento a settimana, 24 allenamenti da 1 ora in piccolo gruppo": {
    de: "1 Training pro Woche, 24 Einheiten à 1 Stunde in der Kleingruppe",
    en: "1 session a week, 24 one-hour sessions in a small group",
  },
  "2 allenamenti a settimana, 24 allenamenti da 1 ora in piccolo gruppo": {
    de: "2 Trainings pro Woche, 24 Einheiten à 1 Stunde in der Kleingruppe",
    en: "2 sessions a week, 24 one-hour sessions in a small group",
  },
  "2 allenamenti a settimana, 48 allenamenti da 1 ora in piccolo gruppo": {
    de: "2 Trainings pro Woche, 48 Einheiten à 1 Stunde in der Kleingruppe",
    en: "2 sessions a week, 48 one-hour sessions in a small group",
  },
  "3 allenamenti a settimana, 36 allenamenti da 1 ora in piccolo gruppo": {
    de: "3 Trainings pro Woche, 36 Einheiten à 1 Stunde in der Kleingruppe",
    en: "3 sessions a week, 36 one-hour sessions in a small group",
  },
  "3 allenamenti a settimana, 72 allenamenti da 1 ora in piccolo gruppo": {
    de: "3 Trainings pro Woche, 72 Einheiten à 1 Stunde in der Kleingruppe",
    en: "3 sessions a week, 72 one-hour sessions in a small group",
  },
  "Mese di prova, 1 volta a settimana": { de: "Probemonat, 1× pro Woche", en: "Trial month, once a week" },
  "Mese di prova, 2 volte a settimana": { de: "Probemonat, 2× pro Woche", en: "Trial month, twice a week" },
  "Mese di prova, 3 volte a settimana": { de: "Probemonat, 3× pro Woche", en: "Trial month, 3 times a week" },
  "4 settimane, 4 allenamenti da 1 ora: una volta sola, subito dopo la lezione di prova": {
    de: "4 Wochen, 4 Einheiten à 1 Stunde: nur einmal möglich, direkt nach dem Probetraining",
    en: "4 weeks, 4 one-hour sessions: once only, straight after the trial session",
  },
  "4 settimane, 8 allenamenti da 1 ora: una volta sola, subito dopo la lezione di prova": {
    de: "4 Wochen, 8 Einheiten à 1 Stunde: nur einmal möglich, direkt nach dem Probetraining",
    en: "4 weeks, 8 one-hour sessions: once only, straight after the trial session",
  },
  "4 settimane, 12 allenamenti da 1 ora: una volta sola, subito dopo la lezione di prova": {
    de: "4 Wochen, 12 Einheiten à 1 Stunde: nur einmal möglich, direkt nach dem Probetraining",
    en: "4 weeks, 12 one-hour sessions: once only, straight after the trial session",
  },

  /* ---------- percorsi (home, percorsi, metodo) ---------- */
  "START": { de: "START", en: "START" },
  "FLOW": { de: "FLOW", en: "FLOW" },
  "BOOST": { de: "BOOST", en: "BOOST" },
  "1 volta a settimana": { de: "1× pro Woche", en: "Once a week" },
  "2 volte a settimana": { de: "2× pro Woche", en: "Twice a week" },
  "3 volte a settimana": { de: "3× pro Woche", en: "3 times a week" },
  "il più scelto": { de: "am beliebtesten", en: "most popular" },
  "Per iniziare con calma, imparare la tecnica e costruire una base solida.": {
    de: "Um in Ruhe einzusteigen, die Technik zu lernen und eine solide Basis aufzubauen.",
    en: "To start at your own pace, learn the technique and build a solid foundation.",
  },
  "Il ritmo giusto per vedere i cambiamenti e farli diventare abitudine.": {
    de: "Der richtige Rhythmus, um Veränderungen zu spüren und sie zur Gewohnheit zu machen.",
    en: "The right rhythm to see the changes and turn them into habits.",
  },
  "Piccoli gruppi": { de: "Kleingruppen", en: "Small groups" },
  "Vedi i percorsi": { de: "Programme ansehen", en: "See the programmes" },
  "Quanto dura una lezione?": { de: "Wie lange dauert eine Einheit?", en: "How long is a session?" },
  "Posso iniziare con un mese solo?": { de: "Kann ich auch nur mit einem Monat anfangen?", en: "Can I start with just one month?" },
  "Se salto una lezione posso recuperarla?": { de: "Kann ich eine verpasste Einheit nachholen?", en: "If I miss a session, can I make it up?" },
  "Metti in pausa il video": { de: "Video pausieren", en: "Pause video" },

  /* ---------- community ed eventi (home, community, eventi, pagine degli eventi) ---------- */
  "La community": { de: "Die Community", en: "The community" },
  "Ci alleniamo insieme. Viviamo <em>molto di più</em>.": {
    de: "Wir trainieren zusammen. Und erleben <em>so viel mehr</em>.",
    en: "We train together. And share <em>so much more</em>.",
  },
  "Roller &amp; Brunch": { de: "Roller &amp; Brunch", en: "Roller &amp; Brunch" },
  "Prossimi eventi": { de: "Nächste Events", en: "Upcoming events" },
  "In calendario": { de: "Im Kalender", en: "Coming up" },
  "Cosa facciamo <em>prossimamente</em>?": { de: "Was steht <em>als Nächstes</em> an?", en: "What's <em>coming up</em>?" },
  "Tutti gli eventi": { de: "Alle Events", en: "All events" },
  "Non ci sono eventi in programma al momento.": { de: "Im Moment sind keine Events geplant.", en: "There are no events planned at the moment." },
  "Esperienze passate": { de: "Vergangene Erlebnisse", en: "Past experiences" },
  "Quello che abbiamo <em>già vissuto</em>.": { de: "Was wir <em>schon erlebt</em> haben.", en: "What we've <em>already shared</em>." },
  "<span>Movimento</span> Giugno 2026 · Bolzano": { de: "<span>Bewegung</span> Juni 2026 · Bozen", en: "<span>Movement</span> June 2026 · Bolzano" },
  "Una mattina sui pattini e un brunch tutte insieme in giardino.": {
    de: "Ein Vormittag auf Inlinern und ein gemeinsamer Brunch im Garten.",
    en: "A morning on skates and brunch together in the garden.",
  },
  "<span>Viaggio</span> Agosto 2026 · Croazia": { de: "<span>Reise</span> August 2026 · Kroatien", en: "<span>Trip</span> August 2026 · Croatia" },
  "Catamarano in Croazia": { de: "Katamaran in Kroatien", en: "Catamaran in Croatia" },
  "Sette giorni in barca tra le isole Kornati: movimento, mare e cene lente.": {
    de: "Sieben Tage auf dem Boot zwischen den Kornaten: Bewegung, Meer und lange Abendessen.",
    en: "Seven days on a boat among the Kornati islands: movement, sea and slow dinners.",
  },
  "Il gruppo del Roller &amp; Brunch sotto un grande albero: ragazze con pattini e caschi, bambine e un passeggino, tutte con le braccia alzate": {
    de: "Die Gruppe beim Roller &amp; Brunch unter einem großen Baum: Frauen mit Inlinern und Helmen, kleine Mädchen und ein Kinderwagen, alle mit erhobenen Armen",
    en: "The Roller &amp; Brunch group under a big tree: women with skates and helmets, little girls and a pushchair, all with their arms in the air",
  },
  "Il gruppo del Roller &amp; Brunch, donne e bambine con i pattini, saluta sorridente lungo la ciclabile di Bolzano": {
    de: "Die Gruppe beim Roller &amp; Brunch, Frauen und Mädchen auf Inlinern, winkt lachend auf dem Radweg in Bozen",
    en: "The Roller &amp; Brunch group, women and girls on skates, waving and smiling along the Bolzano cycle path",
  },
  "Ragazze sui pattini saltano di gioia tenendosi per mano lungo la ciclabile di Bolzano, con le montagne sullo sfondo": {
    de: "Frauen auf Inlinern springen Hand in Hand vor Freude auf dem Radweg in Bozen, im Hintergrund die Berge",
    en: "Women on skates jump for joy hand in hand on the Bolzano cycle path, with the mountains behind them",
  },
  "Una ragazza in bici saluta con il braccio alzato lungo la ciclabile tra le montagne": {
    de: "Eine junge Frau auf dem Rad winkt mit erhobenem Arm, auf dem Radweg zwischen den Bergen",
    en: "A young woman on a bike waves with her arm raised, on the cycle path between the mountains",
  },
  "Il catamarano della community in una baia della Croazia": {
    de: "Der Katamaran der Community in einer Bucht in Kroatien",
    en: "The community's catamaran in a bay in Croatia",
  },
  "Quando": { de: "Wann", en: "When" },
  "Dove": { de: "Wo", en: "Where" },
  "Scrivimi e ti avviso appena c'è una nuova data.": {
    de: "Schreib mir, und ich sage dir Bescheid, sobald es einen neuen Termin gibt.",
    en: "Message me and I'll let you know as soon as there's a new date.",
  },
  "Avvisami": { de: "Gib mir Bescheid", en: "Keep me posted" },

  /* ---------- pagine legali ---------- */
  "Informazioni legali": { de: "Rechtliches", en: "Legal information" },
};
