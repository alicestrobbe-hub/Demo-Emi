/*
 * Statistiche delle visite con Google Analytics 4, solo con il consenso (Garante, Linee guida cookie
 * del 10/06/2021). Finché EMI_CONFIG.gaId è vuoto non succede niente: niente banner e niente Google.
 *
 * - Prima della scelta non si carica nessuno script di Google (Consent Mode "base").
 * - "Accetta" e "Rifiuta" hanno lo stesso peso; la X vale come rifiuto.
 * - La scelta resta 6 mesi in questo browser (memoria locale, chiave emi-consenso-statistiche),
 *   poi si richiede. Si cambia dal footer ("Preferenze cookie") o dalla pagina cookie.
 * - Google Signals e pubblicità spenti. Testi e durate sono descritti in cookie.html.
 */
(function () {
  "use strict";
  var cfg = window.EMI_CONFIG || {};
  var GA_ID = String(cfg.gaId || "").trim();
  if (!/^G-[A-Z0-9]+$/.test(GA_ID)) return;

  // la pagina cookie sta nella cartella principale, accanto a js/ (anche dalle pagine in eventi/)
  var me = document.currentScript && document.currentScript.src;
  var COOKIE_PAGE = me ? new URL("../cookie.html", me).href : "/cookie.html";
  var KEY = "emi-consenso-statistiche";
  var SIX_MONTHS = 1000 * 60 * 60 * 24 * 182;
  var loaded = false;

  function readChoice() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || "null");
      if (c && (c.v === "si" || c.v === "no") && Date.now() - c.t < SIX_MONTHS) return c.v;
    } catch (e) {}
    return null;
  }
  function saveChoice(v) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() }));
    } catch (e) {}
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }

  function loadGa() {
    if (loaded) return;
    loaded = true;
    window["ga-disable-" + GA_ID] = false;
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    gtag("js", new Date());
    gtag("config", GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 60 * 60 * 24 * 395, // 13 mesi invece dei 2 anni di Google
    });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
  }

  function stopGa() {
    window["ga-disable-" + GA_ID] = true;
    if (loaded) gtag("consent", "update", { analytics_storage: "denied" });
    // via i cookie di Google Analytics già messi (_ga, _ga_<ID>), su questo dominio e sul principale
    var host = location.hostname.replace(/^www\./, "");
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (!/^_ga(_|$)/.test(name)) return;
      ["", "; domain=" + host, "; domain=." + host].forEach(function (d) {
        document.cookie = name + "=; Max-Age=0; path=/" + d;
      });
    });
  }

  var box = null;
  function closeBox() {
    if (box) box.hidden = true;
  }
  function decide(v) {
    saveChoice(v);
    if (v === "si") loadGa();
    else stopGa();
    closeBox();
  }

  function showBox() {
    if (!box) {
      box = document.createElement("section");
      box.className = "consent";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-labelledby", "consent-title");
      box.innerHTML =
        '<button type="button" class="consent__x" data-consent="no" aria-label="Chiudi: rifiuto le statistiche">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
        '<h2 class="consent__title" id="consent-title">Ci aiuti a capire come <em>usi il sito</em>?</h2>' +
        '<p class="consent__text">Con il tuo ok contiamo le visite con Google Analytics, per vedere i numeri complessivi: niente pubblicità né profilazione. Se rifiuti, il sito funziona uguale. ' +
        '<a href="' + COOKIE_PAGE + '">Informativa cookie</a></p>' +
        '<div class="consent__actions">' +
        '<button type="button" class="btn btn--light btn--sm" data-consent="si">Accetto</button>' +
        '<button type="button" class="btn btn--light btn--sm" data-consent="no">Rifiuto</button>' +
        "</div>";
      box.addEventListener("click", function (e) {
        var b = e.target.closest("[data-consent]");
        if (b) decide(b.getAttribute("data-consent"));
      });
      document.body.appendChild(box);
    }
    box.hidden = false;
  }

  // "Preferenze cookie" (footer e pagina cookie): visibili solo quando le statistiche esistono
  function bindPrefs() {
    document.querySelectorAll("[data-cookie-prefs]").forEach(function (el) {
      el.hidden = false;
      var item = el.closest("li[hidden]");
      if (item) item.hidden = false;
      el.addEventListener("click", function (e) {
        e.preventDefault();
        showBox();
      });
    });
  }

  function start() {
    bindPrefs();
    var choice = readChoice();
    if (choice === "si") loadGa();
    else if (choice === null) showBox();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
