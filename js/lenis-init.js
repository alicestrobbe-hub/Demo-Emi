(function initLenis() {
  if (window.EBM.reducedMotion) return;

  const lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false,
    touchMultiplier: 1.2,
  });

  window.EBM.lenis = lenis;

  if (window.gsap && window.ScrollTrigger) {
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  document.documentElement.classList.add("lenis", "lenis-smooth");

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    if (el.hasAttribute("data-full-view")) {
      // sezione a schermo intero: si allinea esatta al bordo dello schermo, senza spazio per la barra
      lenis.scrollTo(el, { offset: 0, duration: 1.4, onComplete: () => window.EBM.hideNav && window.EBM.hideNav() });
      return;
    }
    lenis.scrollTo(el, { offset: -(parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 72) - 16, duration: 1.4 });
  });
})();
