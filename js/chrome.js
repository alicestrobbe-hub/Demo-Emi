/* Nav, menu mobile e link presi da js/config.js (Prenota una prova, Accedi) */
(function chrome() {
  const cfg = window.EMI_CONFIG || {};

  /* "Prenota una prova" (data-prenota) e "Scrivimi" (data-scrivimi).
     Il numero di Emi non è sul sito (solo per le iscritte, nel gestionale): i pulsanti portano al form.
     Nell'HTML puntano a contatti.html?cerco=prova#parliamone, così funzionano anche senza JS.
     Se la pagina ha già il form, si resta qui: si scorre al form e "Vorrei prenotare una prova" è già scelto.
     Con cfg.prenotaUrl (es. la prenotazione online del gestionale) "Prenota" porta lì. */
  const form = document.querySelector("#parliamone [data-lead-form]");
  if (cfg.prenotaUrl) {
    document.querySelectorAll("[data-prenota]").forEach((a) => (a.href = cfg.prenotaUrl));
  } else if (form) {
    document.querySelectorAll("[data-prenota], [data-scrivimi]").forEach((a) => {
      a.setAttribute("href", "#parliamone"); // scorrimento morbido: lo fa lenis-init.js
      if (a.hasAttribute("data-prenota")) {
        a.addEventListener("click", () => { if (form.elements.cerco) form.elements.cerco.value = "Prenotare una prova"; });
      }
    });
  }
  if (cfg.accediUrl) document.querySelectorAll("[data-accedi]").forEach((a) => (a.href = cfg.accediUrl));

  /* Link con una destinazione diversa su telefono (data-href-mobile), es. le carte dei percorsi in home */
  const narrow = window.matchMedia("(max-width: 959px)");
  document.querySelectorAll("[data-href-mobile]").forEach((a) => {
    const desktopHref = a.getAttribute("href");
    const sync = () => a.setAttribute("href", narrow.matches ? a.dataset.hrefMobile : desktopHref);
    sync();
    narrow.addEventListener("change", sync);
  });

  /* Nav: sfondo pieno dopo lo scroll, si nasconde scendendo e ricompare salendo */
  const nav = document.querySelector("[data-nav-root]");
  if (!nav) return;
  /* Un solo aggiornamento per fotogramma e una soglia di qualche pixel: così i piccoli
     cambi di direzione dello scroll morbido (Lenis, trackpad) non fanno sparire e
     ricomparire la barra di continuo. Le classi cambiano solo quando cambia lo stato. */
  const HIDE_AFTER = 14;   // px scesi di fila prima di nasconderla
  const SHOW_AFTER = 6;    // px saliti di fila prima di rimostrarla
  let lastY = window.scrollY, travel = 0, scrolled = null, hidden = false, ticking = false;
  function setHidden(v) {
    if (v === hidden) return;
    hidden = v;
    nav.classList.toggle("is-hidden", v);
  }
  function update() {
    ticking = false;
    const y = Math.max(window.scrollY, 0);
    const isScrolled = y > 24;
    if (isScrolled !== scrolled) { scrolled = isScrolled; nav.classList.toggle("is-scrolled", isScrolled); }

    const dy = y - lastY;
    lastY = y;
    if (document.documentElement.classList.contains("menu-open") || y < 400) { travel = 0; setHidden(false); return; }
    if (!dy) return;
    travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy; // si azzera quando cambia direzione
    if (travel > HIDE_AFTER) setHidden(true);
    else if (travel < -SHOW_AFTER) setHidden(false);
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  nav.addEventListener("focusin", () => setHidden(false));

  /* Sezioni a schermo intero (data-full-view, es. percorsi.html#durata): quando ci si arriva
     la barra si nasconde, così non copre il titolo. Ricompare appena si scorre verso l'alto. */
  window.EBM = window.EBM || {};
  window.EBM.hideNav = () => { lastY = Math.max(window.scrollY, 0); travel = 0; setHidden(true); };

  /* Arrivo da un'altra pagina su una sezione a schermo intero:
     - computer: si allinea la sezione (titolo + carte), anche se il link era di una singola carta
     - telefono: le carte sono in colonna, quindi si centra la carta scelta (percorsi.html#flow)
     Font e foto possono spostare la pagina mentre si caricano: la posizione si ricontrolla
     finché la persona non tocca nulla. */
  const hashEl = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  const screenEl = hashEl && hashEl.closest("[data-full-view]");
  const navEntry = performance.getEntriesByType("navigation")[0];
  if (screenEl && (!navEntry || navEntry.type === "navigate")) {
    const wide = window.matchMedia("(min-width: 960px)").matches;
    const target = wide ? screenEl : hashEl;
    const isCard = target !== screenEl;
    // posizione vera nella pagina: offsetTop non risente dell'animazione di entrata (getBoundingClientRect sì)
    const pageTop = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
    let touched = false;
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach((type) =>
      window.addEventListener(type, () => { touched = true; }, { once: true, passive: true }));
    const land = () => {
      if (touched) return;
      // carta: centrata nello schermo; se è più alta dello schermo, si parte dal suo bordo superiore
      const gap = isCard ? Math.max((window.innerHeight - target.offsetHeight) / 2, 12) : 0;
      const y = Math.round(pageTop(target) - gap);
      if (Math.abs(y - window.scrollY) > 1) window.scrollTo(0, y);
      window.EBM.hideNav();
    };
    land();
    if (isCard) target.classList.add("is-landed");
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(land);
    window.addEventListener("load", () => { land(); requestAnimationFrame(land); });
  }

  /* Menu mobile a schermo intero */
  const burger = nav.querySelector(".nav__burger");
  const menu = document.getElementById("menu-mobile");
  const label = nav.querySelector("[data-burger-label]");
  if (!burger || !menu) return;
  const root = document.documentElement;

  let closingTimer = 0;
  function setOpen(open) {
    if (open === root.classList.contains("menu-open")) return;
    clearTimeout(closingTimer);
    root.classList.toggle("menu-open", open);
    root.classList.toggle("menu-closing", !open); // la barra torna del suo colore mentre la tenda risale
    if (!open) closingTimer = setTimeout(() => root.classList.remove("menu-closing"), 420);
    burger.setAttribute("aria-expanded", String(open));
    if (label) label.textContent = open ? "Chiudi il menu" : "Apri il menu";
    document.body.style.overflow = open ? "hidden" : "";
    if (window.EBM && window.EBM.lenis) open ? window.EBM.lenis.stop() : window.EBM.lenis.start();
    if (open) {
      setHidden(false);
      const first = menu.querySelector("a");
      if (first) setTimeout(() => { if (root.classList.contains("menu-open")) first.focus({ preventScroll: true }); }, 80);
    }
  }
  burger.addEventListener("click", () => setOpen(!root.classList.contains("menu-open")));
  menu.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    /* link a un'altra pagina: il menu resta aperto finché arriva quella nuova, così non si rivede per un attimo la vecchia */
    const samePage = a.hash && a.origin === location.origin && a.pathname === location.pathname && a.search === location.search;
    if (samePage || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey) setOpen(false);
  });
  /* tasto indietro: il browser può ridare la pagina com'era, con il menu aperto. Si chiude senza animazione */
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted || !root.classList.contains("menu-open")) return;
    root.classList.add("menu-instant");
    setOpen(false);
    root.classList.remove("menu-closing");
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("menu-instant")));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.classList.contains("menu-open")) { setOpen(false); burger.focus(); }
  });
  window.matchMedia("(min-width: 1180px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });
})();
