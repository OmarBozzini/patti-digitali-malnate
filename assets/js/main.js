/* Patti Digitali Malnate — menu mobile e contenuti letti da data/*.json */
(function () {
  "use strict";

  /* ----- Menu su smartphone ----- */
  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav__toggle");
  if (nav && toggle) {
    var label = toggle.querySelector(".nav__toggle-label");
    var setOpen = function (open) {
      nav.setAttribute("data-open", open ? "true" : "false");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (label) label.textContent = open ? "Chiudi" : "Menu";
    };
    toggle.addEventListener("click", function () {
      setOpen(nav.getAttribute("data-open") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.getAttribute("data-open") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ----- Utilità ----- */
  var SVGNS = "http://www.w3.org/2000/svg";
  var ICONS = {
    archive: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.7 7.1L3 21l1.9-6.3A8 8 0 1 1 21 12z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'
  };

  function icon(name, small) {
    var s = document.createElementNS(SVGNS, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("class", "icon" + (small ? " icon--s" : ""));
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = ICONS[name] || "";
    return s;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function load(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(url + " " + r.status);
      return r.json();
    });
  }

  function fail(node, what) {
    node.textContent = "";
    var box = el("div", "empty");
    box.appendChild(icon("mail"));
    var p = el("p");
    p.appendChild(document.createTextNode("Non riesco a caricare " + what + ". Riprova tra poco oppure scrivici a "));
    var a = el("a", null, "pattidigitalimalnate@gmail.com");
    a.href = "mailto:pattidigitalimalnate@gmail.com";
    p.appendChild(a);
    p.appendChild(document.createTextNode("."));
    box.appendChild(p);
    node.appendChild(box);
  }

  function formatDate(iso, ora) {
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return null;
    var s = new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d);
    return ora ? s + ", ore " + ora : s;
  }

  function oggi() {
    var now = new Date();
    return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  }

  function statusPill(stato) {
    if (stato === "Svolto") return el("span", "pill pill--done", "Svolto");
    if (stato === "Confermato") return el("span", "pill pill--ok", "Confermato");
    if (stato === "In preparazione") return el("span", "pill pill--status", "In preparazione");
    return null; /* "Da organizzare": non mostriamo nulla */
  }

  /* ----- Calendario compatto (home) ----- */
  function renderAgenda(root, incontri) {
    root.textContent = "";
    var max = parseInt(root.getAttribute("data-max"), 10);
    if (max) incontri = incontri.filter(function (e) { return e.stato !== "Svolto" && !(e.data && e.data < oggi()); }).slice(0, max);
    incontri.forEach(function (e) {
      var li = el("li", "agenda__row" + (e.stato === "Svolto" ? " is-done" : ""));
      var month = el("span", "agenda__month", e.mese);
      if (e.anno) month.appendChild(el("span", "agenda__year", " " + e.anno));
      li.appendChild(month);
      var t = el("span", "agenda__title");
      if (e.pagina) {
        var ta = el("a", null, e.titolo);
        ta.href = e.pagina;
        t.appendChild(ta);
      } else {
        t.textContent = e.titolo;
      }
      li.appendChild(t);
      li.appendChild(el("span", "agenda__format", e.formato));
      root.appendChild(li);
    });
  }

  /* ----- "Manda su WhatsApp" e "Salva in calendario" ----- */
  function azioni(e) {
    var p = el("p", "azioni");
    var link = e.pagina ? "https://pattidigitalimalnate.netlify.app/" + e.pagina.replace(/\.html$/, "") : e.iscrizione;
    var t = "“" + e.titolo + "”: " + formatDate(e.data, e.ora) + (e.luogo ? ", " + e.luogo : "") + "." +
      (e.gratuito ? " Ingresso gratuito." : "") + (link ? " Programma e iscrizione: " + link : "");
    var w = el("a");
    w.href = "https://wa.me/?text=" + encodeURIComponent(t);
    w.target = "_blank";
    w.rel = "noopener";
    w.appendChild(icon("chat", true));
    w.appendChild(document.createTextNode("Manda su WhatsApp"));
    p.appendChild(w);
    if (e.calendario) {
      var c = el("a");
      c.href = e.calendario;
      c.appendChild(icon("calendar", true));
      c.appendChild(document.createTextNode("Salva in calendario"));
      p.appendChild(c);
    }
    return p;
  }

  /* ----- Calendario completo ----- */
  function renderTimeline(root, incontri) {
    root.textContent = "";
    var nextId = null;
    incontri.some(function (e) {
      if (e.stato !== "Svolto") { nextId = e.id; return true; }
      return false;
    });

    incontri.forEach(function (e) {
      var done = e.stato === "Svolto";
      var li = el("li", "event" + (done ? " is-done" : "") + (e.id === nextId ? " is-next" : ""));

      var head = el("div", "event__when");
      var m = el("span", "event__month", e.mese);
      m.appendChild(el("span", "event__year", String(e.anno)));
      head.appendChild(m);
      li.appendChild(head);

      var card = el("div", "event__card");
      var pills = el("div", "event__pills");
      if (e.id === nextId) pills.appendChild(el("span", "pill pill--next", "Prossimo"));
      pills.appendChild(el("span", "pill", e.formato));
      var sp = statusPill(e.stato);
      if (sp) pills.appendChild(sp);
      card.appendChild(pills);
      card.appendChild(el("h3", null, e.titolo));

      var meta = el("ul", "meta");
      var when = e.data ? formatDate(e.data, e.ora) : null;
      var row = el("li");
      row.appendChild(icon("calendar", true));
      row.appendChild(el("span", null, when || "Data in arrivo"));
      meta.appendChild(row);
      if (e.luogo) {
        var l = el("li");
        l.appendChild(icon("pin", true));
        l.appendChild(el("span", null, e.luogo));
        meta.appendChild(l);
      }
      if (e.con) {
        var c = el("li");
        c.appendChild(icon("user", true));
        c.appendChild(el("span", null, e.con));
        meta.appendChild(c);
      }
      card.appendChild(meta);

      if (e.descrizione) card.appendChild(el("p", null, e.descrizione));

      var actions = el("div", "btn-row");
      if (e.iscrizione) {
        var a = el("a", "btn btn--primary", e.formato === "Newsletter" ? "Iscriviti alla newsletter" : "Iscriviti");
        a.href = e.iscrizione;
        if (/^https?:/.test(e.iscrizione)) {
          a.target = "_blank";
          a.rel = "noopener";
        }
        actions.appendChild(a);
      }
      if (e.pagina) {
        var pg = el("a", "btn btn--ghost", done ? "Materiali e resoconto" : "Programma della serata");
        pg.href = e.pagina;
        actions.appendChild(pg);
      }
      (e.materiali || []).forEach(function (mt) {
        var b = el("a", "btn btn--ghost", mt.titolo);
        b.href = mt.url;
        b.target = "_blank";
        b.rel = "noopener";
        actions.appendChild(b);
      });
      if (actions.childNodes.length) card.appendChild(actions);
      if (e.data && !done && e.data >= oggi()) card.appendChild(azioni(e));

      li.appendChild(card);
      root.appendChild(li);
    });
  }

  function prossimaSerata(incontri) {
    var today = oggi();
    return incontri
      .filter(function (e) { return e.data && e.formato !== "Newsletter" && e.stato !== "Svolto" && e.data >= today; })
      .sort(function (a, b) { return a.data < b.data ? -1 : 1; })[0];
  }

  /* ----- Riquadro "Prossima serata" (home) ----- */
  function renderProssima(root, incontri) {
    var next = prossimaSerata(incontri);
    if (!next) return;
    var d = new Date(next.data + "T12:00:00");
    if (isNaN(d)) return;
    var set = function (k, v) {
      var n = root.querySelector('[data-p="' + k + '"]');
      if (n) n.textContent = v || "";
      return n;
    };
    set("wday", new Intl.DateTimeFormat("it-IT", { weekday: "short" }).format(d));
    set("day", String(d.getDate()));
    set("month", new Intl.DateTimeFormat("it-IT", { month: "short", year: "numeric" }).format(d));
    set("titolo", next.titolo);
    set("quando", formatDate(next.data, next.ora));
    set("luogo", next.luogo);
    if (!next.luogo) root.querySelector('[data-p-row="luogo"]').remove();
    var desc = set("descrizione", next.descrizione);
    if (!next.descrizione && desc) desc.remove();
    var btn = root.querySelector('[data-p="iscrizione"]');
    if (next.iscrizione) {
      btn.href = next.iscrizione;
      btn.textContent = /eventbrite\./.test(next.iscrizione) ? "Iscriviti su Eventbrite" : "Iscriviti";
      if (!/^https?:/.test(next.iscrizione)) { btn.removeAttribute("target"); btn.removeAttribute("rel"); }
    } else {
      btn.remove();
    }
    var pag = root.querySelector('[data-p="pagina"]');
    if (pag) {
      if (next.pagina) pag.href = next.pagina;
      else pag.remove();
    }
    var nota = set("nota", next.gratuito ? "L’iscrizione è gratuita." : "");
    if (!next.gratuito && nota) nota.remove();
    root.hidden = false;
  }

  /* ----- Invito alla prossima serata (pagine per età, patto di famiglia): sparisce da solo dopo la data ----- */
  function renderInvito(root, incontri) {
    var e = prossimaSerata(incontri);
    if (!e) return;
    var t = el("div");
    t.appendChild(el("h2", null, "Parliamone di persona"));
    t.appendChild(el("p", null, "“" + e.titolo + "”: " + formatDate(e.data, e.ora) + (e.luogo ? ", " + e.luogo : "") + "." + (e.gratuito ? " Ingresso gratuito." : "")));
    root.appendChild(t);
    var r = el("div", "btn-row");
    [[e.iscrizione, "Iscriviti", "btn btn--primary"], [e.pagina, "Programma", "btn btn--ghost"]].forEach(function (b) {
      if (!b[0]) return;
      var a = el("a", b[2], b[1]);
      a.href = b[0];
      if (/^https?:/.test(b[0])) { a.target = "_blank"; a.rel = "noopener"; }
      r.appendChild(a);
    });
    root.appendChild(r);
    root.hidden = false;
  }

  /* ----- Archivio delle serate (Materiali) ----- */
  function annoScolastico(iso) {
    var y = parseInt(iso.slice(0, 4), 10);
    var m = parseInt(iso.slice(5, 7), 10);
    return m >= 9 ? y + "–" + (y + 1) : (y - 1) + "–" + y;
  }

  function renderArchivio(root, data) {
    root.textContent = "";
    var tutte = (data.incontri || []).concat(data.archivio || []);
    var svolte = tutte
      .filter(function (e) { return e.stato === "Svolto" && e.pagina && e.data; })
      .sort(function (a, b) { return a.data < b.data ? 1 : -1; });
    if (!svolte.length) {
      var box = el("div", "empty");
      box.appendChild(icon("archive"));
      var p = el("p", null, "Dopo ogni serata trovi qui la sua pagina, con il resoconto e i materiali da scaricare.");
      var prossima = tutte.filter(function (e) { return e.pagina && e.data && e.stato !== "Svolto"; })
        .sort(function (a, b) { return a.data < b.data ? -1 : 1; })[0];
      if (prossima) {
        p.appendChild(document.createTextNode(" La prima: "));
        var a = el("a", null, prossima.titolo);
        a.href = prossima.pagina;
        p.appendChild(a);
        p.appendChild(document.createTextNode(", " + formatDate(prossima.data) + "."));
      }
      box.appendChild(p);
      root.appendChild(box);
      return;
    }
    var wrap = el("div", "archivio");
    var gruppo = null, grid = null;
    svolte.forEach(function (e) {
      var anno = annoScolastico(e.data);
      if (anno !== gruppo) {
        gruppo = anno;
        var g = el("div");
        g.appendChild(el("h3", "archivio__anno", "Anno " + anno));
        grid = el("div", "res-grid res-grid--3");
        g.appendChild(grid);
        wrap.appendChild(g);
      }
      var card = el("a", "resource");
      card.href = e.pagina;
      var ic = el("span", "resource__icon");
      ic.appendChild(icon("calendar"));
      card.appendChild(ic);
      var txt = el("span");
      txt.appendChild(el("span", "resource__title", e.titolo));
      var d = el("span", "resource__desc", formatDate(e.data));
      d.style.display = "block";
      txt.appendChild(d);
      card.appendChild(txt);
      var go = el("span", "resource__go");
      go.appendChild(icon("arrow", true));
      card.appendChild(go);
      grid.appendChild(card);
    });
    root.appendChild(wrap);
  }

  /* ----- Archivio newsletter ----- */
  function renderNewsletter(root, numeri) {
    root.textContent = "";
    if (!numeri.length) {
      var box = el("div", "empty");
      box.appendChild(icon("mail"));
      box.appendChild(el("p", null, "I numeri della newsletter compariranno qui, a partire da dicembre 2026."));
      root.appendChild(box);
      return;
    }
    var ul = el("ul", "link-list");
    numeri.forEach(function (n) {
      var li = el("li");
      var a = el("a", null, n.titolo);
      a.href = n.url;
      if (/^https?:/.test(n.url)) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      li.appendChild(a);
      var s = el("span", null, [n.data ? formatDate(n.data) : "", n.descrizione || ""].filter(Boolean).join(" — "));
      li.appendChild(s);
      ul.appendChild(li);
    });
    root.appendChild(ul);
  }

  /* ----- Pagina di una serata: parti "prima" e "dopo" ----- */
  var serata = document.querySelector("[data-serata]");
  if (serata) {
    var anteprima = /[?&]anteprima=dopo\b/.test(location.search);
    var dopo = anteprima || oggi() > serata.getAttribute("data-serata");
    if (dopo) {
      serata.querySelectorAll("[data-prima]").forEach(function (n) { n.hidden = true; });
      serata.querySelectorAll("[data-dopo]").forEach(function (n) { n.hidden = false; });
      var vuote = serata.querySelectorAll("[data-vuota]");
      var piene = serata.querySelectorAll("[data-dopo] section:not([data-vuota]):not([data-in-arrivo])");
      if (anteprima) {
        serata.querySelector("[data-anteprima]").hidden = false;
      } else {
        vuote.forEach(function (n) { n.hidden = true; });
        if (!piene.length) serata.querySelector("[data-in-arrivo]").hidden = false;
        var mat = document.getElementById("materiali");
        if (!mat || mat.hidden) serata.querySelectorAll('a[href="#materiali"]').forEach(function (a) { a.remove(); });
      }
    }
  }

  var agenda = document.querySelector("[data-agenda]");
  var timeline = document.querySelector("[data-timeline]");
  var prossima = document.querySelector("[data-prossima]");
  var archivio = document.querySelector("[data-archivio]");
  var fineAttesa = function () {
    var attesa = document.querySelector("[data-attesa]");
    if (attesa) attesa.removeAttribute("data-attesa");
  };
  var invito = document.querySelector("[data-invito]");
  if (agenda || timeline || prossima || archivio || invito) {
    load("data/eventi.json")
      .then(function (data) {
        if (prossima) renderProssima(prossima, data.incontri);
        if (invito) renderInvito(invito, data.incontri);
        if (agenda) renderAgenda(agenda, data.incontri);
        if (timeline) renderTimeline(timeline, data.incontri);
        if (archivio) renderArchivio(archivio, data);
        fineAttesa();
      })
      .catch(function () {
        fineAttesa();
        if (agenda) fail(agenda, "il calendario");
        if (timeline) fail(timeline, "il calendario");
        if (archivio) fail(archivio, "l’archivio delle serate");
      });
  }

  var news = document.querySelector("[data-newsletter]");
  if (news) {
    load("data/newsletter.json")
      .then(function (data) { renderNewsletter(news, data.numeri || []); })
      .catch(function () { fail(news, "l’archivio"); });
  }
})();
