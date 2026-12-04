/* Joinaud Rénovation — interactions du site (sans dépendance externe) */
(function () {
  "use strict";

  /* ---------- Menu mobile */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Bouton « Devis » fixe sur mobile : visible une fois le haut de page dépassé */
  var cta = document.querySelector(".mobile-cta");
  var hero = document.querySelector(".hero");
  var contact = document.getElementById("contact");
  if (cta && hero) {
    var onScroll = function () {
      var pastHero = hero.getBoundingClientRect().bottom < 0;
      var atContact = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.6;
      cta.classList.toggle("show", pastHero && !atContact);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Curseurs avant / après */
  document.querySelectorAll(".ba").forEach(function (ba) {
    var range = ba.querySelector('input[type="range"]');
    if (!range) return;
    var update = function () { ba.style.setProperty("--pos", range.value + "%"); };
    range.addEventListener("input", update);
    update();
  });

  /* ---------- Apparition au défilement */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Formulaire de devis
     Version de travail : la validation est faite ici, l'envoi réel sera branché
     à la mise en ligne (service d'envoi d'e-mails ou script serveur). */
  var form = document.getElementById("quote-form");
  if (!form) return;
  var status = form.querySelector(".form-status");
  var MAX_PHOTOS = 5;

  function setInvalid(el, invalid) {
    var field = el.closest(".field");
    if (field) field.classList.toggle("invalid", invalid);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var errors = [];

    if (!form.querySelector('input[name="projet"]:checked')) {
      errors.push("choisissez au moins un type de projet");
    }
    ["commune", "message", "nom"].forEach(function (id) {
      var el = form.querySelector("#" + id);
      var bad = !el.value.trim();
      setInvalid(el, bad);
      if (bad) errors.push("complétez le champ « " + el.labels[0].textContent.replace("*", "").trim() + " »");
    });
    var email = form.querySelector("#email");
    var emailBad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    setInvalid(email, emailBad);
    if (emailBad) errors.push("indiquez une adresse e-mail valide");

    var photos = form.querySelector("#photos");
    if (photos.files && photos.files.length > MAX_PHOTOS) {
      errors.push("ajoutez " + MAX_PHOTOS + " photos au maximum");
    }
    if (!form.querySelector("#consent").checked) {
      errors.push("acceptez l'utilisation de vos informations pour être recontacté");
    }

    if (errors.length) {
      status.className = "form-status err";
      status.textContent = "Merci de vérifier le formulaire : " + errors.join(", ") + ".";
      return;
    }

    // TODO mise en ligne : envoyer les données (fetch vers le service retenu).
    status.className = "form-status ok";
    status.textContent = "Merci ! Votre demande a bien été prise en compte. Nous revenons vers vous rapidement pour convenir d'une visite.";
    form.reset();
  });
})();
