/* Joinaud Rénovation — interactions du site (sans dépendance externe).
   Les effets de mouvement sont désactivés si l'utilisateur a demandé
   à réduire les animations dans son système. */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Observateur générique : appelle fn(el) une seule fois quand el devient visible */
  function onVisible(els, fn, opts) {
    if (!("IntersectionObserver" in window)) { els.forEach(fn); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); }
      });
    }, opts || { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Menu mobile */
  var toggle = $(".nav-toggle");
  var menu = $("#menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Défilement : barre de progression, en-tête compact, retour en haut,
     bouton mobile, menu actif, ligne des lots */
  var progress = $(".scroll-progress span");
  var header = $(".site-header");
  var toTop = $(".to-top");
  var cta = $(".mobile-cta");
  var hero = $(".hero");
  var contact = $("#contact");
  var lots = $(".lots");
  var lotItems = lots ? $$("li:not(.lots-head)", lots) : [];
  var navLinks = $$('.main-nav a[href^="#"]');
  var sections = navLinks.map(function (a) { return $(a.getAttribute("href")); });

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, y / max) : 0;
    if (progress) progress.style.setProperty("--p", p.toFixed(4));
    if (toTop) {
      toTop.style.setProperty("--p", p.toFixed(4));
      toTop.classList.toggle("show", y > window.innerHeight * 0.8);
    }
    if (header) header.classList.toggle("scrolled", y > 30);

    if (cta && hero) {
      var pastHero = hero.getBoundingClientRect().bottom < 0;
      var atContact = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.6;
      cta.classList.toggle("show", pastHero && !atContact);
    }

    // Menu actif : dernière section dont le haut est passé sous l'en-tête
    var current = -1;
    sections.forEach(function (s, i) {
      if (s && s.getBoundingClientRect().top < window.innerHeight * 0.35) current = i;
    });
    navLinks.forEach(function (a, i) { a.classList.toggle("active", i === current); });

    // Lots : la ligne orange avance avec le défilement et allume les étapes
    if (lots && !reduce) {
      var r = lots.getBoundingClientRect();
      var start = window.innerHeight * 0.85, end = window.innerHeight * 0.35;
      var lp = (start - r.top) / (r.height + start - end);
      lp = Math.max(0, Math.min(1, lp));
      lots.style.setProperty("--lp", lp.toFixed(3));
      var n = lotItems.length;
      lotItems.forEach(function (li, i) { li.classList.toggle("on", lp >= (i + 0.5) / n || lp >= 0.999); });
    }
  }
  if (reduce) lotItems.forEach(function (li) { li.classList.add("on"); });
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Texte tapé dans le haut de page */
  var rotator = $(".rotator");
  if (rotator && !reduce) {
    var words = rotator.getAttribute("data-words").split("|");
    var wi = 0, ci = words[0].length, deleting = true;
    var tick = function () {
      var w = words[wi];
      if (deleting) {
        ci--;
        rotator.textContent = w.slice(0, ci);
        if (ci <= 0) { deleting = false; wi = (wi + 1) % words.length; }
        setTimeout(tick, 35);
      } else {
        w = words[wi];
        ci++;
        rotator.textContent = w.slice(0, ci);
        if (ci >= w.length) { deleting = true; setTimeout(tick, 2200); }
        else setTimeout(tick, 65);
      }
    };
    setTimeout(tick, 2600);
  }

  /* ---------- Logo qui s'incline selon la souris */
  var visual = $(".hero-visual");
  var tilt = visual && $(".tilt", visual);
  if (hero && tilt && !reduce && finePointer) {
    hero.addEventListener("mousemove", function (e) {
      var r = visual.getBoundingClientRect();
      var x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      var y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      tilt.style.setProperty("--rx", (x * 30).toFixed(2) + "deg");
      tilt.style.setProperty("--ry", (-y * 30).toFixed(2) + "deg");
    });
    hero.addEventListener("mouseleave", function () {
      tilt.style.setProperty("--rx", "0deg");
      tilt.style.setProperty("--ry", "0deg");
    });
  }

  /* ---------- Boutons « aimantés » */
  if (!reduce && finePointer) {
    $$(".magnetic").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px");
        b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px");
      });
      b.addEventListener("mouseleave", function () {
        b.style.setProperty("--mx", "0px");
        b.style.setProperty("--my", "0px");
      });
    });
  }

  /* ---------- Apparition au défilement */
  onVisible($$(".reveal"), function (el) { el.classList.add("visible"); });

  /* ---------- Compteurs */
  var counters = $$(".count");
  if (!reduce) {
    counters.forEach(function (c) { c.textContent = c.getAttribute("data-from") || "0"; });
    onVisible(counters, function (c) {
      var to = parseInt(c.getAttribute("data-count"), 10);
      var from = parseInt(c.getAttribute("data-from") || "0", 10);
      var dur = 1400, t0 = null;
      var step = function (t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / dur);
        var eased = 1 - Math.pow(1 - k, 3);
        c.textContent = String(Math.round(from + (to - from) * eased));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
  }

  /* ---------- Cartes de services : inclinaison et halo qui suit la souris */
  if (!reduce && finePointer) {
    $$(".tilt-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--tx", ((px - 0.5) * 8).toFixed(2) + "deg");
        card.style.setProperty("--ty", ((0.5 - py) * 8).toFixed(2) + "deg");
        card.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
      });
      card.addEventListener("mouseleave", function () {
        card.style.setProperty("--tx", "0deg");
        card.style.setProperty("--ty", "0deg");
      });
    });
  }

  /* ---------- Méthode : la ligne se trace quand les étapes apparaissent */
  onVisible($$(".steps"), function (el) { el.classList.add("drawn"); }, { threshold: 0.3 });

  /* ---------- Curseurs avant / après, avec petite démonstration à l'apparition */
  $$(".ba").forEach(function (ba) {
    var range = $('input[type="range"]', ba);
    if (!range) return;
    var touched = false;
    var update = function () { ba.style.setProperty("--pos", range.value + "%"); };
    range.addEventListener("input", function () { touched = true; update(); });
    update();
    if (!reduce) {
      onVisible([ba], function () {
        var t0 = null;
        var anim = function (t) {
          if (touched) return;
          if (!t0) t0 = t;
          var k = Math.min(1, (t - t0) / 1600);
          range.value = String(Math.round(50 + Math.sin(k * Math.PI * 2) * 22));
          update();
          if (k < 1) requestAnimationFrame(anim);
        };
        setTimeout(function () { requestAnimationFrame(anim); }, 400);
      }, { threshold: 0.6 });
    }
  });

  /* ---------- Composeur de projet */
  var PROJECTS = {
    maison:    { label: "maison entière", lots: ["demolition", "platrerie", "isolation", "electricite", "plomberie", "sols", "peinture"] },
    sdb:       { label: "salle de bain", lots: ["demolition", "platrerie", "electricite", "plomberie", "sols", "peinture"] },
    combles:   { label: "aménagement des combles", lots: ["platrerie", "isolation", "electricite", "sols", "peinture"] },
    piece:     { label: "pièce à vivre", lots: ["demolition", "platrerie", "electricite", "sols", "peinture"] },
    isolation: { label: "isolation", lots: ["platrerie", "isolation", "peinture"] },
    elec:      { label: "électricité", lots: ["electricite", "peinture"] }
  };
  var LOT_NAMES = {
    demolition: "démolition", platrerie: "plâtrerie", isolation: "isolation", electricite: "électricité",
    plomberie: "plomberie", sols: "revêtements", peinture: "peinture"
  };
  // Correspondance avec les cases du formulaire
  var LOT_TO_CHECKBOX = {
    demolition: "Démolition et déposes", platrerie: "Plâtrerie, cloisons, faux plafonds", isolation: "Isolation",
    electricite: "Électricité", plomberie: "Plomberie", sols: "Sols et murs, salle de bain", peinture: "Peinture"
  };
  var chips = $$(".pchip");
  var tiles = $$(".ltile");
  var cnum = $(".cnum"), clabel = $(".clabel"), ctext = $(".composer-text"), cgo = $(".composer-go");
  var composerState = { projects: [], lots: [] };

  function joinFr(list) {
    if (list.length < 2) return list.join("");
    return list.slice(0, -1).join(", ") + " et " + list[list.length - 1];
  }

  function updateComposer() {
    var selected = chips.filter(function (c) { return c.getAttribute("aria-pressed") === "true"; })
      .map(function (c) { return c.getAttribute("data-project"); });
    var set = {};
    selected.forEach(function (p) { PROJECTS[p].lots.forEach(function (l) { set[l] = true; }); });
    var order = ["demolition", "platrerie", "isolation", "electricite", "plomberie", "sols", "peinture"];
    var lotsOn = order.filter(function (l) { return set[l]; });
    composerState = { projects: selected, lots: lotsOn };

    tiles.forEach(function (t) {
      var on = !!set[t.getAttribute("data-lot")];
      if (on !== t.classList.contains("on")) t.classList.toggle("on", on);
    });
    var n = lotsOn.length;
    if (cnum && cnum.textContent !== String(n)) {
      cnum.textContent = String(n);
      cnum.classList.remove("bump"); void cnum.offsetWidth; cnum.classList.add("bump");
    }
    if (clabel) clabel.textContent = n > 1 ? "métiers mobilisés" : "métier mobilisé";
    if (ctext) {
      ctext.textContent = n
        ? "Un seul interlocuteur pour " + joinFr(lotsOn.map(function (l) { return LOT_NAMES[l]; })) + ", et un devis détaillé lot par lot."
        : "Sélectionnez un ou plusieurs projets ci-dessus.";
    }
    if (cgo) {
      cgo.classList.toggle("is-disabled", !n);
      cgo.setAttribute("aria-disabled", String(!n));
    }
  }
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      c.setAttribute("aria-pressed", String(c.getAttribute("aria-pressed") !== "true"));
      updateComposer();
    });
  });

  /* ---------- Formulaire de devis en 3 étapes
     Version de travail : la validation est faite ici, l'envoi réel sera branché
     à la mise en ligne (service d'envoi d'e-mails ou script serveur). */
  var form = $("#quote-form");
  if (!form) return;
  var steps = $$(".form-step", form);
  var prevBtn = $(".form-prev", form), nextBtn = $(".form-next", form), submitBtn = $(".form-submit", form);
  var progressItems = $$(".form-progress li", form);
  var bar = $(".form-bar", form);
  var announce = $("#step-announce");
  var status = $(".form-status", form);
  var success = $(".form-success", form);
  var actions = $(".form-actions", form);
  var MAX_PHOTOS = 5;
  var STEP_NAMES = ["votre projet", "les détails", "vos coordonnées"];
  var current = 0;

  function setInvalid(el, invalid) {
    var field = el.closest(".field");
    if (field) field.classList.toggle("invalid", invalid);
    el.setAttribute("aria-invalid", String(invalid));
  }
  function labelOf(el) {
    return el.labels && el.labels[0] ? el.labels[0].textContent.replace("*", "").trim() : el.name;
  }

  function validate(i) {
    var errors = [], firstBad = null;
    var mark = function (el, bad, msg) {
      setInvalid(el, bad);
      if (bad) { errors.push(msg); if (!firstBad) firstBad = el; }
    };
    if (i === 0) {
      if (!form.querySelector('input[name="projet"]:checked')) {
        errors.push("choisissez au moins un type de projet");
        firstBad = form.querySelector('input[name="projet"]');
      }
      var commune = $("#commune", form);
      mark(commune, !commune.value.trim(), "indiquez la commune du chantier");
    } else if (i === 1) {
      var message = $("#message", form);
      mark(message, !message.value.trim(), "décrivez votre projet en quelques mots");
      var photos = $("#photos", form);
      if (photos.files && photos.files.length > MAX_PHOTOS) errors.push("ajoutez " + MAX_PHOTOS + " photos au maximum");
    } else {
      var nom = $("#nom", form);
      mark(nom, !nom.value.trim(), "complétez le champ « " + labelOf(nom) + " »");
      var email = $("#email", form);
      mark(email, !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()), "indiquez une adresse e-mail valide");
      var consent = $("#consent", form);
      if (!consent.checked) { errors.push("acceptez l'utilisation de vos informations pour être recontacté"); if (!firstBad) firstBad = consent; }
    }
    if (errors.length) {
      status.className = "form-status";
      void status.offsetWidth;
      status.className = "form-status err";
      status.textContent = "Merci de vérifier : " + errors.join(", ") + ".";
      if (firstBad) firstBad.focus();
      return false;
    }
    status.className = "form-status";
    status.textContent = "";
    return true;
  }

  function showStep(i, back) {
    current = i;
    steps.forEach(function (s, k) {
      s.classList.toggle("active", k === i);
      s.classList.toggle("back", k === i && !!back);
    });
    progressItems.forEach(function (li, k) {
      li.classList.toggle("active", k === i);
      li.classList.toggle("done", k < i);
    });
    if (bar) bar.style.setProperty("--fp", ((i + 1) / steps.length).toFixed(3));
    prevBtn.hidden = i === 0;
    nextBtn.hidden = i === steps.length - 1;
    submitBtn.hidden = i !== steps.length - 1;
    if (announce) announce.textContent = "Étape " + (i + 1) + " sur " + steps.length + " : " + STEP_NAMES[i];
  }

  nextBtn.addEventListener("click", function () {
    if (validate(current)) {
      showStep(current + 1);
      var first = steps[current].querySelector("input:not([type=hidden]), select, textarea");
      if (first) first.focus({ preventScroll: true });
      if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  });
  prevBtn.addEventListener("click", function () {
    status.className = "form-status"; status.textContent = "";
    showStep(current - 1, true);
  });
  // « Entrée » dans un champ texte : passe à l'étape suivante au lieu d'envoyer
  form.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && current < steps.length - 1) {
      e.preventDefault();
      nextBtn.click();
    }
  });

  // Nombre de photos choisies
  var photosInput = $("#photos", form), fileCount = $(".file-count", form);
  if (photosInput && fileCount) {
    photosInput.addEventListener("change", function () {
      var n = photosInput.files ? photosInput.files.length : 0;
      fileCount.textContent = n === 0 ? "" : n > MAX_PHOTOS
        ? n + " photos sélectionnées : " + MAX_PHOTOS + " au maximum"
        : n + (n > 1 ? " photos sélectionnées" : " photo sélectionnée");
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    for (var i = 0; i < steps.length; i++) {
      if (!validate(i)) { showStep(i, i < current); return; }
    }
    // TODO mise en ligne : envoyer les données (fetch vers le service retenu).
    steps.forEach(function (s) { s.classList.remove("active"); s.hidden = true; });
    actions.hidden = true;
    $(".form-progress", form).hidden = true;
    if (bar) bar.hidden = true;
    success.hidden = false;
    if (announce) announce.textContent = "Votre demande est bien partie. Nous revenons vers vous rapidement.";
    success.setAttribute("tabindex", "-1");
    success.focus({ preventScroll: true });
  });

  showStep(0);

  /* ---------- Du composeur vers le formulaire : cases cochées et message pré-rempli */
  if (cgo) {
    cgo.addEventListener("click", function (e) {
      if (!composerState.lots.length) { e.preventDefault(); return; }
      $$('input[name="projet"]', form).forEach(function (cb) { cb.checked = false; });
      var values = composerState.projects.indexOf("maison") !== -1
        ? ["Rénovation complète"]
        : composerState.lots.map(function (l) { return LOT_TO_CHECKBOX[l]; });
      values.forEach(function (v) {
        var cb = form.querySelector('input[name="projet"][value="' + v + '"]');
        if (cb) cb.checked = true;
      });
      var message = $("#message", form);
      var line = "Projet : " + joinFr(composerState.projects.map(function (p) { return PROJECTS[p].label; })) + ".";
      if (message && !message.value.trim()) message.value = line + "\n";
      else if (message && message.value.indexOf("Projet :") !== 0) message.value = line + "\n" + message.value;
      if (!success.hidden) return;
      showStep(0);
    });
  }
})();
