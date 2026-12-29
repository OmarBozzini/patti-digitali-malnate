/* Patto di famiglia: il foglio si aggiorna mentre si compila.
   Niente viene inviato: i dati restano solo su questo dispositivo (localStorage) finché non si tocca "Ricomincia da capo". */
(function () {
  "use strict";
  var form = document.getElementById("patto-form");
  var foglio = document.querySelector("[data-foglio]");
  if (!form || !foglio) return;
  var CHIAVE = "patto-di-famiglia";
  var LUOGHI = [].map.call(form.querySelectorAll('[name="luogo"]'), function (c) { return c.value; });
  var f = function (n) { return foglio.querySelector('[data-f="' + n + '"]'); };
  var testo = function (n) { return form.elements[n].value.trim(); };
  var scelti = function (n) {
    return [].filter.call(form.querySelectorAll('[name="' + n + '"]'), function (c) { return c.checked && !c.closest("[hidden]"); })
      .map(function (c) { return c.value; });
  };

  function lista(ul, voci) {
    ul.textContent = "";
    voci.forEach(function (v) {
      var li = document.createElement("li");
      li.textContent = v.testo;
      if (v.si) li.className = "si";
      ul.appendChild(li);
    });
  }

  /* Le regole restano divise per età: con più età in casa si capisce per chi vale ognuna. */
  function gruppi() {
    var g = [];
    form.querySelectorAll("[data-regole]:not([hidden])").forEach(function (b) {
      var voci = [].filter.call(b.querySelectorAll("input"), function (c) { return c.checked; }).map(function (c) { return c.value.split("|")[1]; });
      if (voci.length) g.push({ nome: b.getAttribute("data-nome"), voci: voci });
    });
    if (testo("regola-nostra")) g.push({ nome: "Per tutta la famiglia", voci: [testo("regola-nostra")] });
    return g;
  }

  function dati() {
    var luoghi = scelti("luogo");
    if (testo("altro")) luoghi.push(testo("altro"));
    return { luoghi: luoghi, gruppi: gruppi(), momento: testo("momento"), genitori: testo("genitori"), conseguenza: testo("conseguenza"), rivediamo: testo("rivediamo") };
  }

  function salva() {
    var s = { testi: {}, spunte: [] };
    [].forEach.call(form.elements, function (e) {
      if (e.type === "text") s.testi[e.name] = e.value;
      if (e.type === "checkbox" && e.checked) s.spunte.push(e.name + "|" + e.value);
    });
    try { localStorage.setItem(CHIAVE, JSON.stringify(s)); } catch (err) { /* navigazione privata: si compila lo stesso */ }
  }

  function aggiorna() {
    var eta = scelti("eta");
    form.querySelectorAll("[data-regole]").forEach(function (b) { b.hidden = eta.indexOf(b.getAttribute("data-regole")) < 0; });
    var d = dati();
    /* Senza scelte il foglio resta in bianco, con le caselle da spuntare a penna. */
    lista(f("luoghi"), d.luoghi.length
      ? d.luoghi.map(function (t) { return { testo: t, si: true }; })
      : LUOGHI.concat("____________________").map(function (t) { return { testo: t }; }));
    var r = f("regole");
    r.textContent = "";
    d.gruppi.forEach(function (g) {
      var box = document.createElement("div");
      box.className = "foglio__gruppo";
      var b = document.createElement("b");
      b.textContent = g.nome;
      var ul = document.createElement("ul");
      lista(ul, g.voci.map(function (t) { return { testo: t, si: true }; }));
      box.appendChild(b);
      box.appendChild(ul);
      r.appendChild(box);
    });
    if (!d.gruppi.length) {
      var righe = document.createElement("ul");
      lista(righe, [{ testo: "" }, { testo: "" }, { testo: "" }]);
      [].forEach.call(righe.children, function (li) { li.className = "vuota"; });
      r.appendChild(righe);
    }
    ["momento", "genitori", "conseguenza", "rivediamo"].forEach(function (n) { f(n).textContent = d[n]; });
    var firmato = form.elements.firmato.checked;
    f("firmato").className = firmato ? "si" : "";
    document.querySelector("[data-promemoria]").hidden = firmato;
    form.querySelector("[data-nota-eta]").hidden = !eta.length;
    var voci = d.gruppi.reduce(function (n, g) { return n + g.voci.length + 1; }, d.luoghi.length);
    if (voci > 6) foglio.setAttribute("data-fitto", voci > 16 ? "molto" : "");
    else foglio.removeAttribute("data-fitto");
  }

  try {
    var s = JSON.parse(localStorage.getItem(CHIAVE) || "null");
    if (s) {
      Object.keys(s.testi).forEach(function (n) { if (form.elements[n]) form.elements[n].value = s.testi[n]; });
      [].filter.call(form.elements, function (c) { return c.type === "checkbox"; }).forEach(function (c) { c.checked = s.spunte.indexOf(c.name + "|" + c.value) >= 0; });
    }
  } catch (err) { /* dati illeggibili: si parte da zero */ }
  var daLink = new URLSearchParams(location.search).get("eta");
  form.querySelectorAll('[name="eta"]').forEach(function (c) { if (c.value === daLink) c.checked = true; });
  /* L'età del link vale solo al primo arrivo: se poi si toglie, non torna ricaricando. */
  if (daLink && history.replaceState) { try { history.replaceState(null, "", location.pathname + location.hash); } catch (err) { /* anteprima */ } }
  if (["altro", "regola-nostra", "conseguenza", "rivediamo"].some(testo)) form.querySelector("details").open = true;

  form.addEventListener("input", function () { aggiorna(); salva(); });
  /* La spunta "già firmato" sta sopra il modulo: gli appartiene con l'attributo form. */
  form.elements.firmato.addEventListener("change", function () { aggiorna(); salva(); });
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  form.addEventListener("click", function (e) {
    var b = e.target.closest("[data-per]");
    if (!b) return;
    var campo = form.elements[b.getAttribute("data-per")];
    var gia = campo.value.trim();
    var idee = [].map.call(form.querySelectorAll('[data-per="' + campo.name + '"]'), function (i) { return i.textContent; });
    /* Un'idea riempie il campo vuoto o prende il posto di un'altra idea; a quello che avete scritto voi si aggiunge. */
    if (!gia || idee.indexOf(gia) >= 0) campo.value = b.textContent;
    else if (gia.indexOf(b.textContent) < 0 && (gia + ", " + b.textContent).length <= campo.maxLength) campo.value = gia + ", " + b.textContent;
    aggiorna(); salva();
  });

  document.querySelector("[data-stampa]").addEventListener("click", function () { window.print(); });
  var svuota = document.querySelector("[data-svuota]"), timer;
  var riposo = function () { clearTimeout(timer); svuota.textContent = "Ricomincia da capo"; svuota.removeAttribute("data-sicuro"); };
  svuota.addEventListener("click", function () {
    if (!svuota.hasAttribute("data-sicuro")) {
      svuota.setAttribute("data-sicuro", "");
      svuota.textContent = "Tocca di nuovo per cancellare tutto";
      timer = setTimeout(riposo, 5000);
      return;
    }
    riposo();
    form.reset();
    try { localStorage.removeItem(CHIAVE); } catch (err) { /* niente da cancellare */ }
    aggiorna();
    form.querySelector("input").focus();
  });
  document.querySelector("[data-condividi]").addEventListener("click", function () {
    var d = dati(), r = ["Il nostro patto di famiglia"];
    var elenco = function (t, v) { if (v.length) r.push("", t, v.map(function (x) { return "✓ " + x; }).join("\n")); };
    var riga = function (t, v) { if (v) r.push("", t + ": " + v); };
    elenco("Il telefono resta lontano:", d.luoghi);
    d.gruppi.forEach(function (g) { elenco("Le regole, " + g.nome.toLowerCase() + ":", g.voci); });
    riga("Un momento tutto nostro senza schermi", d.momento);
    riga("La cosa che noi genitori cambiamo per primi", d.genitori);
    riga("Se qualcuno non rispetta il patto", d.conseguenza);
    riga("Lo rivediamo insieme", d.rivediamo);
    r.push("", "Prima firmate il Patto di Malnate: https://pattidigitali.it/malnate/");
    r.push("Poi fate il vostro: https://pattidigitalimalnate.netlify.app/patto-di-famiglia");
    var t = r.join("\n");
    var whatsapp = function () { window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener"); };
    if (navigator.share) navigator.share({ text: t }).catch(function (err) { if (err.name !== "AbortError") whatsapp(); });
    else whatsapp();
  });
  aggiorna();
})();
