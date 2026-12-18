/* "Cinque principi" (pagina Il metodo): vetrina che cambia da sola.
   Il principio attivo si apre e la sua foto entra in dissolvenza; ogni ~6 s si passa al successivo,
   all'infinito. Clic su un titolo per sceglierlo, swipe sulla foto (telefono) per andare avanti/indietro.
   Si ferma con il mouse sopra, quando la sezione non si vede e con "riduci movimento" (lì niente giro
   automatico e niente linea del tempo, ma i titoli si cliccano lo stesso).
   Il tempo lo scandisce l'animazione CSS della linea (.principles__timer): quando finisce si avanza,
   così la pausa con il mouse sopra ferma linea e cambio insieme. */
(function principles() {
  const root = document.querySelector("[data-principles]");
  if (!root) return;
  const items = Array.from(root.querySelectorAll("[data-principle]"));
  const photos = Array.from(root.querySelectorAll("[data-principle-photo]"));
  if (!items.length) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DELAY = 6000;
  root.style.setProperty("--principle-delay", `${DELAY}ms`);
  let active = 0;

  function show(i) {
    active = (i + items.length) % items.length;
    items.forEach((item, k) => {
      const on = k === active;
      item.classList.toggle("is-active", on);
      item.querySelector(".principles__head").setAttribute("aria-expanded", String(on));
      // riavvia la linea del tempo
      const timer = item.querySelector(".principles__timer");
      if (on && timer) { timer.style.display = "none"; void timer.offsetWidth; timer.style.display = ""; }
    });
    photos.forEach((ph, k) => {
      ph.classList.toggle("is-active", k === active);
      ph.setAttribute("aria-hidden", k === active ? "false" : "true");
    });
  }

  items.forEach((item, k) => {
    item.querySelector(".principles__head").addEventListener("click", () => show(k));
    const timer = item.querySelector(".principles__timer");
    timer && timer.addEventListener("animationend", () => {
      if (!reduced && root.classList.contains("is-auto") && k === active) show(active + 1);
    });
  });

  /* swipe sulla foto */
  const media = root.querySelector(".principles__media");
  let x0 = null, y0 = null;
  media.style.touchAction = "pan-y";
  media.addEventListener("pointerdown", (e) => { x0 = e.clientX; y0 = e.clientY; }, { passive: true });
  media.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(active + (dx < 0 ? 1 : -1));
  });
  media.addEventListener("pointercancel", () => { x0 = null; });

  /* pausa */
  let hovering = false, visible = false;
  function sync() {
    root.classList.toggle("is-paused", hovering || !visible || document.hidden);
  }
  // solo il mouse vero: sui telefoni un tocco simula "mouseenter" e la fermerebbe per sempre
  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hovering = true; sync(); } });
  root.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { hovering = false; sync(); } });
  // solo il focus da tastiera mette in pausa (un tocco sul telefono non deve fermarla per sempre)
  root.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) { hovering = true; sync(); } });
  root.addEventListener("focusout", () => { hovering = false; sync(); });
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; sync(); }, { threshold: 0.3 }).observe(root);

  /* altezza fissa della lista = quella con il testo più lungo aperto: quando il principio cambia
     da solo, quello che c'è sotto non salta (sul telefono si sta leggendo più giù mentre cambia) */
  const list = root.querySelector(".principles__list");
  function lockHeight() {
    if (!list) return;
    list.style.minHeight = "";
    // tolgo l'altezza di tutti i testi (anche di quelli a metà apertura) e aggiungo il più lungo
    const bodies = items.reduce((sum, it) => sum + (it.querySelector(".principles__body")?.offsetHeight || 0), 0);
    const base = list.offsetHeight - bodies;
    const tallest = Math.max(...items.map((it) => {
      const inner = it.querySelector(".principles__body > div");
      return inner ? inner.scrollHeight : 0;
    }));
    list.style.minHeight = `${Math.ceil(base + tallest)}px`;
  }
  let resizeT = null;
  let lastW = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastW) return; // su iPhone la barra di Safari che si chiude cambia solo l'altezza
    lastW = window.innerWidth;
    clearTimeout(resizeT);
    resizeT = setTimeout(lockHeight, 200);
  });

  if (!reduced) root.classList.add("is-auto");
  sync();
  show(0);
  lockHeight();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lockHeight);
})();
