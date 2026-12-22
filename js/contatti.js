/*
 * Form "Parliamone!" (uguale su tutte le pagine).
 * La grafica e i testi si possono cambiare; l'invio vero sta in js/gestionale-form.js
 * e NON va riscritto qui. Regole: GESTIONALE.md.
 */
(function leadForms() {
  const t = window.EBM.t; // testi nella lingua della pagina (js/i18n.js)
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(location.search);

  document.querySelectorAll("[data-lead-form]").forEach((form) => {
    const el = form.elements;
    const phoneField = form.querySelector("[data-phone-field]");
    const errorBox = form.querySelector("[data-form-error]");
    const submitBtn = form.querySelector('[type="submit"]');
    const success = form.parentElement.querySelector("[data-form-success]");
    const successTitle = success && success.querySelector("[data-success-title]");

    /* Precompilazione dai link: ?cerco=prova|percorso|evento|community|curiosa, ?percorso=FLOW, ?evento=Roller */
    const cerco = params.get("cerco");
    if (cerco) el.cerco.value = cerco === "prova" ? "Prenotare una prova" : cerco;
    if (params.get("percorso")) {
      el.percorso.value = params.get("percorso");
      if (!cerco) el.cerco.value = "percorso";
    }
    if (params.get("evento")) {
      el.evento.value = params.get("evento");
      if (!cerco) el.cerco.value = "evento";
    }

    function pref() {
      const c = form.querySelector('input[name="pref"]:checked');
      return c ? c.value : "";
    }
    function syncPhone() {
      const needsPhone = pref() && pref() !== "email";
      phoneField.hidden = !needsPhone;
      el.telefono.required = !!needsPhone;
    }
    form.querySelectorAll('input[name="pref"]').forEach((r) => r.addEventListener("change", () => {
      syncPhone();
      if (!phoneField.hidden) el.telefono.focus({ preventScroll: true });
    }));
    syncPhone();

    function fail(input, msg) {
      errorBox.textContent = msg;
      if (input) {
        input.setAttribute("aria-invalid", "true");
        input.focus();
      }
      return false;
    }
    form.addEventListener("input", (e) => {
      if (e.target.getAttribute("aria-invalid")) e.target.removeAttribute("aria-invalid");
    });

    function validate() {
      errorBox.textContent = "";
      if (!el.nome.value.trim()) return fail(el.nome, t("formNome"));
      if (!el.cognome.value.trim()) return fail(el.cognome, t("formCognome"));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.email.value.trim())) return fail(el.email, t("formEmail"));
      if (!pref()) return fail(form.querySelector('input[name="pref"]'), t("formPref"));
      if (pref() !== "email" && !/^[+0-9 ()./-]{6,40}$/.test(el.telefono.value.trim())) {
        return fail(el.telefono, t("formTelefono"));
      }
      if (!el.privacy.checked) return fail(el.privacy, t("formPrivacy"));
      return true;
    }

    /* Gli errori di js/gestionale-form.js e del gestionale arrivano in italiano (quel file non si tocca).
       In italiano si mostrano così come sono; in tedesco e inglese si traducono i due messaggi noti,
       per gli altri (es. un rifiuto del gestionale) si mostra il messaggio generale tradotto con
       l'originale tra parentesi, così il motivo vero non si perde. */
    function errorText(msg) {
      if (window.EBM.lang === "it") return msg;
      const noti = {
        "Non riesco a mandare il messaggio. Riprova tra poco.": "formErrore",
        "Non riesco a mandare il messaggio. Controlla la connessione e riprova.": "formOffline",
      };
      if (noti[msg]) return t(noti[msg]);
      return t("formErrore") + (msg ? ` (${msg})` : "");
    }

    let sending = false;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (sending || !validate()) return;
      sending = true;
      submitBtn.setAttribute("aria-busy", "true");
      const label = submitBtn.textContent;
      submitBtn.textContent = t("formInvio");

      // l'invio vero sta in js/gestionale-form.js: non riscriverlo qui
      const result = await window.EmiGestionale.sendLead({
        firstName: el.nome.value.trim(),
        lastName: el.cognome.value.trim(),
        email: el.email.value.trim(),
        phone: el.telefono.value.trim(),
        contactPreference: pref(),
        cerco: el.cerco.value,
        evento: el.evento.value,
        percorso: el.percorso.value,
        message: el.messaggio.value,
        honeypot: el.website.value,
      });

      sending = false;
      submitBtn.removeAttribute("aria-busy");
      submitBtn.textContent = label;

      if (result.ok) {
        // il grazie compare SOLO se il gestionale ha risposto ok
        if (successTitle) successTitle.textContent = t("formGrazie", { nome: el.nome.value.trim() });
        form.hidden = true;
        success.hidden = false;
        success.focus({ preventScroll: true });
        if (!reduced && window.gsap) gsap.fromTo(success, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7 });
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      } else {
        fail(null, errorText(result.error));
      }
    });
  });
})();
