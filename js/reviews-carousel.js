/* Carosello recensioni (home): automatico e infinito.
   La card al centro è a fuoco, le altre ai lati sono rimpicciolite e sfocate.
   Si va avanti da soli ogni pochi secondi; clic su una card laterale, swipe o frecce
   della tastiera per spostarsi. Si ferma con il mouse sopra, quando non è visibile
   e con "riduci movimento" attivo (lì niente giro automatico, ma si naviga lo stesso).
   Senza JS le card restano in fila e si scorrono a mano (vedi .reviews__stage in components.css). */
(function reviewsCarousel() {
  const root = document.querySelector("[data-reviews-carousel]");
  if (!root) return;
  const stage = root.querySelector("[data-reviews-stage]");
  const originals = Array.from(stage.children);
  if (originals.length < 2) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DELAY = 4800;
  const MIN_CARDS = 9; // con poche recensioni si duplicano, così il giro "a capo" avviene fuori schermo

  /* copie per avere abbastanza card ai lati (nascoste agli screen reader) */
  let round = 0;
  while (stage.children.length < MIN_CARDS) {
    originals.forEach((card) => {
      const copy = card.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      copy.dataset.clone = String(++round);
      stage.appendChild(copy);
    });
  }
  const cards = Array.from(stage.children);
  const n = cards.length;
  const half = Math.floor(n / 2);

  /* scala, opacità e sfocatura in base alla distanza dal centro */
  const SCALE = [1, 0.84, 0.72, 0.64];
  const OPACITY = [1, 0.62, 0.3, 0];
  // sfocatura solo con mouse/trackpad: sul telefono è l'effetto più pesante da animare,
  // scala e opacità bastano a dare profondità
  const BLUR = window.matchMedia("(hover: none), (pointer: coarse)").matches ? [0, 0, 0, 0] : [0, 1.5, 3, 4];
  const at = (arr, d) => arr[Math.min(d, arr.length - 1)];

  let active = 0;
  let prevOffsets = cards.map(() => 0);
  let timer = null;
  let hovering = false;
  let visible = false;

  function offsetOf(i) {
    let o = (i - active) % n;
    if (o > half) o -= n;
    if (o < -half) o += n;
    return o;
  }

  function layout(animate = true) {
    const w = cards[0].offsetWidth;
    const gap = Math.max(14, Math.min(w * 0.06, 28));
    cards.forEach((card, i) => {
      const o = offsetOf(i);
      const d = Math.abs(o);
      // distanza dal centro: metà card attuale + metà della successiva (già scalate) + spazio
      let x = 0;
      for (let k = 1; k <= d; k++) x += (w * at(SCALE, k - 1)) / 2 + (w * at(SCALE, k)) / 2 + gap;
      x *= Math.sign(o);
      // la card che passa "a capo" (da un lato all'altro) si sposta senza animazione, fuori schermo
      const jump = Math.abs(o - prevOffsets[i]) > 1;
      card.style.transition = !animate || jump ? "none" : "";
      card.style.transform = `translateX(${x}px) scale(${at(SCALE, d)})`;
      card.style.opacity = at(OPACITY, d);
      card.style.filter = at(BLUR, d) ? `blur(${at(BLUR, d)}px)` : "none";
      card.style.zIndex = String(10 - d);
      card.classList.toggle("is-active", o === 0);
      card.inert = o !== 0; // link e testo selezionabili solo nella card al centro
      if (!card.dataset.clone) card.setAttribute("aria-hidden", o === 0 ? "false" : "true");
      prevOffsets[i] = o;
    });
  }

  function go(to) {
    active = ((to % n) + n) % n;
    layout();
  }
  const next = () => go(active + 1);
  const prev = () => go(active - 1);

  function stop() { clearInterval(timer); timer = null; }
  function start() {
    stop();
    if (reduced || hovering || !visible || document.hidden) return;
    timer = setInterval(next, DELAY);
  }
  const restart = () => start(); // dopo un'azione dell'utente il conto riparte da zero

  /* clic su una card laterale: va al centro.
     Le card ai lati sono "inert" (non ricevono clic), quindi si guarda dove è caduto il clic sullo stage. */
  let swiped = false;
  stage.addEventListener("click", (e) => {
    if (swiped) { swiped = false; return; }
    if (e.target.closest(".review.is-active")) return;
    const hit = cards
      .filter((c) => !c.classList.contains("is-active") && parseFloat(c.style.opacity) > 0)
      .find((c) => {
        const r = c.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
    if (hit) { go(cards.indexOf(hit)); restart(); }
  });

  /* swipe (telefono) e trascinamento */
  let startX = null, startY = null;
  stage.addEventListener("pointerdown", (e) => { startX = e.clientX; startY = e.clientY; }, { passive: true });
  stage.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      swiped = true;
      setTimeout(() => { swiped = false; }, 400);
      dx < 0 ? next() : prev();
      restart();
    }
  });
  stage.addEventListener("pointercancel", () => { startX = null; });

  /* tastiera */
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); next(); restart(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prev(); restart(); }
  });

  /* pausa: mouse sopra, focus dentro, sezione fuori schermo, scheda nascosta */
  // solo il mouse vero: sui telefoni un tocco simula "mouseenter" e lo fermerebbe per sempre
  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hovering = true; stop(); } });
  root.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { hovering = false; start(); } });
  // solo il focus da tastiera mette in pausa (un tocco sul telefono non deve fermarlo per sempre)
  root.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) { hovering = true; stop(); } });
  root.addEventListener("focusout", () => { hovering = false; start(); });
  document.addEventListener("visibilitychange", start);
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    start();
  }, { threshold: 0.35 }).observe(root);

  let resizeRaf;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => layout(false));
  });

  root.classList.add("is-ready");
  layout(false);
})();
