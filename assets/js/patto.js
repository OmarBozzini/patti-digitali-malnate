/* Patto di famiglia: il foglio si aggiorna mentre si compila.
   Niente viene inviato: i dati stanno solo in questa scheda del browser (sessionStorage) e spariscono quando si chiude. */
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

  function dati() {
    var luoghi = scelti("luogo");
    if (testo("altro")) luoghi.push(testo("altro"));
    var regole = scelti("regola");
    if (testo("regola-nostra")) regole.push(testo("regola-nostra"));
    return { luoghi: luoghi, regole: regole, momento: testo("momento"), genitori: testo("genitori"), conseguenza: testo("conseguenza"), rivediamo: testo("rivediamo") };
  }

  function salva() {
    var s = { testi: {}, spunte: [] };
    [].forEach.call(form.elements, function (e) {
      if (e.type === "text") s.testi[e.name] = e.value;
      if (e.type === "checkbox" && e.checked) s.spunte.push(e.name + "|" + e.value);
    });
    try { sessionStorage.setItem(CHIAVE, JSON.stringify(s)); } catch (err) { /* navigazione privata: si compila lo stesso */ }
  }

  function aggiorna() {
    var eta = scelti("eta");
    form.querySelectorAll("[data-regole]").forEach(function (b) { b.hidden = eta.indexOf(b.getAttribute("data-regole")) < 0; });
    var d = dati();
    /* Senza scelte il foglio resta in bianco, con le caselle da spuntare a penna. */
    lista(f("luoghi"), d.luoghi.length
      ? d.luoghi.map(function (t) { return { testo: t, si: true }; })
      : LUOGHI.concat("____________________").map(function (t) { return { testo: t }; }));
    lista(f("regole"), d.regole.map(function (t) { return { testo: t, si: true }; }));
    f("blocco-regole").hidden = !d.regole.length;
    ["momento", "genitori", "conseguenza", "rivediamo"].forEach(function (n) { f(n).textContent = d[n]; });
    f("blocco-conseguenza").hidden = !d.conseguenza;
    f("blocco-rivediamo").hidden = !d.rivediamo;
  }

  try {
    var s = JSON.parse(sessionStorage.getItem(CHIAVE) || "null");
    if (s) {
      Object.keys(s.testi).forEach(function (n) { if (form.elements[n]) form.elements[n].value = s.testi[n]; });
      form.querySelectorAll('[type="checkbox"]').forEach(function (c) { c.checked = s.spunte.indexOf(c.name + "|" + c.value) >= 0; });
    }
  } catch (err) { /* dati illeggibili: si parte da zero */ }
  var daLink = new URLSearchParams(location.search).get("eta");
  form.querySelectorAll('[name="eta"]').forEach(function (c) { if (c.value === daLink) c.checked = true; });

  form.addEventListener("input", function () { aggiorna(); salva(); });
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  form.addEventListener("click", function (e) {
    var b = e.target.closest("[data-per]");
    if (!b) return;
    form.elements[b.getAttribute("data-per")].value = b.textContent;
    aggiorna(); salva();
  });

  document.querySelector("[data-stampa]").addEventListener("click", function () { window.print(); });
  document.querySelector("[data-svuota]").addEventListener("click", function () {
    form.reset();
    try { sessionStorage.removeItem(CHIAVE); } catch (err) { /* niente da cancellare */ }
    aggiorna();
    form.querySelector("input").focus();
  });
  document.querySelector("[data-condividi]").addEventListener("click", function () {
    var d = dati(), r = ["Il nostro patto di famiglia"];
    var elenco = function (t, v) { if (v.length) r.push("", t, v.map(function (x) { return "✓ " + x; }).join("\n")); };
    var riga = function (t, v) { if (v) r.push("", t + ": " + v); };
    elenco("Il telefono resta lontano:", d.luoghi);
    elenco("Le regole per i figli:", d.regole);
    riga("Un momento tutto nostro senza schermi", d.momento);
    riga("La cosa che noi genitori cambiamo per primi", d.genitori);
    riga("Se qualcuno non rispetta il patto", d.conseguenza);
    riga("Lo rivediamo insieme", d.rivediamo);
    r.push("", "Fate il vostro: https://pattidigitalimalnate.netlify.app/patto-di-famiglia");
    var t = r.join("\n");
    var whatsapp = function () { window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener"); };
    if (navigator.share) navigator.share({ text: t }).catch(function (err) { if (err.name !== "AbortError") whatsapp(); });
    else whatsapp();
  });
  aggiorna();
})();
