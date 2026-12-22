/* Mostra gli eventi di js/eventi-data.js nei blocchi [data-eventi] */
(function eventi() {
  const lists = document.querySelectorAll("[data-eventi]");
  if (!lists.length) return;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const prossimi = (window.EMI_EVENTI || [])
    .filter((e) => new Date(e.data + "T00:00:00") >= today)
    .sort((a, b) => a.data.localeCompare(b.data));

  const t = window.EBM.t; // testi nella lingua della pagina (js/i18n.js)
  const lang = window.EBM.lang || "it";
  // testo dell'evento nella lingua della pagina, se c'è (es. descrizione_de), altrimenti in italiano
  const field = (e, k) => e[k + "_" + lang] || e[k];
  const fmtDay = new Intl.DateTimeFormat(t("dataLocale"), { day: "numeric" });
  const fmtMonth = new Intl.DateTimeFormat(t("dataLocale"), { month: "short", year: "numeric" });
  const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  lists.forEach((list) => {
    const root = list.getAttribute("data-root") || "";
    if (!prossimi.length) {
      list.innerHTML =
        `<div class="events__empty"><p>${esc(t("eventiNessuno"))}</p><p>${esc(t("eventiPresto"))}</p></div>`;
      return;
    }
    list.innerHTML = prossimi.map((e) => {
      const d = new Date(e.data + "T00:00:00");
      const cta = e.link
        ? `<a class="btn btn--primary btn--sm" href="${root}${esc(e.link)}">${esc(t("eventiScopri"))}</a>`
        : // il titolo che arriva a Emi nel form resta quello italiano
          `<a class="btn btn--primary btn--sm" href="${root}contatti.html?cerco=evento&amp;evento=${encodeURIComponent(e.titolo)}#parliamone">${esc(t("eventiInfo"))}</a>`;
      return `<article class="event">
        <p class="event__date">${fmtDay.format(d)}<small>${fmtMonth.format(d)}</small></p>
        <div><h3>${esc(field(e, "titolo"))}</h3><p>${esc([field(e, "luogo"), e.orario].filter(Boolean).join(" · "))}</p>${field(e, "descrizione") ? `<p>${esc(field(e, "descrizione"))}</p>` : ""}</div>
        ${cta}
      </article>`;
    }).join("");
  });
})();
