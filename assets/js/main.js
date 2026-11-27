// MVPulse — interactions du site

document.documentElement.classList.remove("no-js");

// ----- Scène d'entrée : une fois par visite -----
let introDelay = 0;
(() => {
  const intro = document.getElementById("intro");
  if (!intro) return;
  let seen = false;
  try { seen = sessionStorage.getItem("intro-seen") === "1"; } catch (e) {}
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (seen || reduce) { intro.remove(); return; }
  introDelay = 2300;
  document.documentElement.classList.add("is-intro");
  const close = () => {
    if (!intro.isConnected) return;
    intro.classList.add("is-done");
    document.documentElement.classList.remove("is-intro");
    try { sessionStorage.setItem("intro-seen", "1"); } catch (e) {}
    setTimeout(() => intro.remove(), 700);
  };
  intro.addEventListener("click", close);
  setTimeout(close, 2300);
})();

// ----- Black Friday -----
// L'opération s'affiche (bandeau, section, prix barrés) uniquement entre ces deux dates,
// puis disparaît toute seule. Pour la prolonger ou la refaire, change simplement les dates.
const BF_START = new Date("2026-11-18T00:00:00+01:00");
const BF_END = new Date("2026-11-30T23:59:59+01:00");
const isBlackFriday = () => {
  const now = Date.now();
  return now >= BF_START.getTime() && now <= BF_END.getTime();
};

if (isBlackFriday()) {
  document.documentElement.classList.add("is-bf");
  const pad = (n) => String(n).padStart(2, "0");
  const shortEls = document.querySelectorAll('[data-bf-countdown="short"]');
  const fullEls = document.querySelectorAll('[data-bf-countdown="full"]');
  const tickBf = () => {
    const left = Math.max(0, BF_END.getTime() - Date.now());
    if (left === 0) {
      document.documentElement.classList.remove("is-bf");
      clearInterval(bfTimer);
      return;
    }
    const s = Math.floor(left / 1000);
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    shortEls.forEach((el) => (el.textContent = d > 0 ? `${d}j ${pad(h)}h ${pad(m)}min` : `${pad(h)}h ${pad(m)}min ${pad(sec)}s`));
    fullEls.forEach((el) => {
      el.querySelector('[data-unit="d"]').textContent = pad(d);
      el.querySelector('[data-unit="h"]').textContent = pad(h);
      el.querySelector('[data-unit="m"]').textContent = pad(m);
      el.querySelector('[data-unit="s"]').textContent = pad(sec);
    });
  };
  const bfTimer = setInterval(tickBf, 1000);
  tickBf();

  // Fenêtre d'accueil : une seule fois par visite, après quelques secondes
  const pop = document.getElementById("bf-pop");
  if (pop) {
    let seen = false;
    try { seen = sessionStorage.getItem("bf-pop-seen") === "1"; } catch (e) {}
    const closePop = () => {
      pop.classList.remove("is-open");
      setTimeout(() => (pop.hidden = true), 250);
      try { sessionStorage.setItem("bf-pop-seen", "1"); } catch (e) {}
    };
    if (!seen) {
      setTimeout(() => {
        pop.hidden = false;
        requestAnimationFrame(() => pop.classList.add("is-open"));
      }, 2500 + introDelay);
    }
    pop.addEventListener("click", (e) => {
      if (e.target === pop || e.target.closest(".bf-pop__close") || e.target.closest(".bf-pop__cta")) closePop();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pop.hidden) closePop(); });
  }
}

// ----- Menu mobile -----
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
}

burger.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));

// ----- Header opaque au scroll -----
const header = document.querySelector(".header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// ----- Apparition des éléments au scroll -----
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  reveals.forEach((el) => observer.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-visible"));
}

// ----- Compteurs animés -----
const counters = document.querySelectorAll("[data-count]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function animateCounter(el) {
  const target = Number(el.dataset.count);
  if (reduceMotion) {
    el.textContent = target;
    return;
  }
  const duration = 1400;
  const start = performance.now();
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

if ("IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  });
  counters.forEach((el) => counterObserver.observe(el));
} else {
  counters.forEach((el) => (el.textContent = el.dataset.count));
}

// ----- Année du footer -----
document.getElementById("year").textContent = new Date().getFullYear();

// ----- Test : quelle formule est faite pour toi ? -----
(() => {
  const form = document.getElementById("match-form");
  if (!form) return;
  const steps = [...form.querySelectorAll(".match__step")];
  const bar = document.getElementById("match-bar");
  const back = document.getElementById("match-back");
  const result = document.getElementById("match-result");
  let cur = 0;
  const show = (i) => {
    cur = i;
    steps.forEach((s, k) => s.classList.toggle("is-active", k === i));
    bar.style.width = (i / steps.length) * 100 + "%";
    back.hidden = i === 0;
    form.hidden = false; result.hidden = true;
  };
  const OFFERS = {
    domicile: ["Coaching à domicile · séance à l'unité", 80, 40, "", "#offre-domicile"],
    pack4: ["Coaching à domicile · pack 4 séances", 260, 130, "", "#offre-domicile"],
    pack8: ["Coaching à domicile · pack 8 séances", 480, 240, "", "#offre-domicile"],
    pack12: ["Coaching à domicile · pack 12 séances", 660, 330, "", "#offre-domicile"],
    collectif: ["Cours collectif en extérieur", 15, 10, " / pers.", "#offre-collectif"],
    duo: ["Cours collectif · tarif duo", 10, 7, " / pers.", "#offre-collectif"],
    carte5: ["Carte 5 séances collectives", 60, 42, "", "#offre-collectif"],
    visio: ["Coaching en visio · séance à l'unité", 50, 35, "", "#offre-distance"],
    programme: ["Programme personnalisé", 90, 45, "", "#offre-distance"],
    bilan: ["Bilan + programme sur-mesure", 150, 75, "", "#offre-distance"],
    essentiel: ["MVPulse Essentiel", 240, 120, " / mois", "#offre-essentiel"],
    argent: ["Premium Argent", 290, 145, " / mois", "#offre-premium"],
    or: ["Premium Or", 520, 260, " / mois", "#offre-premium"],
    platine: ["Premium Platine", 750, 375, " / mois", "#offre-premium"],
  };
  const NOTE = {
    domicile: "Une séance chez toi pour tester", pack4: "Pour démarrer sur 1 mois", pack8: "Le bon rythme pour progresser",
    pack12: "Le meilleur prix par séance", collectif: "Une séance en groupe, en plein air", duo: "Viens à deux, payez moins",
    carte5: "Pour venir régulièrement", visio: "Ton coach en direct, où que tu sois", programme: "4 séances à suivre en autonomie",
    bilan: "Bilan complet + programme conçu pour toi", essentiel: "Visio chaque semaine + programme + bilan mensuel",
    argent: "1 séance / semaine en présentiel", or: "2 séances / semaine + programme alimentaire", platine: "3 séances / semaine + priorité",
  };
  const GOAL = {
    poids: "perdre du poids durablement",
    forme: "te remettre en forme à ton rythme",
    muscle: "prendre du muscle avec une progression structurée",
    perf: "gagner en performance",
  };
  const COACH = { var: "avec Valentin, basé à Hyères", am: "avec Morgan, basé à Nice" };
  const pick = (a) => {
    const loin = a.lieu === "loin", g = GOAL[a.objectif], coach = COACH[a.lieu], t = a.rythme;
    if (a.format === "groupe") {
      if (loin) return t === "test"
        ? ["visio", `Nos cours collectifs ont lieu dans le Var et les Alpes-Maritimes. Loin du sud, le plus simple pour ${g}, c'est le coaching en visio : ton coach en direct, où que tu sois.`, ["essentiel", "programme"]]
        : ["essentiel", `Nos cours collectifs ont lieu dans le Var et les Alpes-Maritimes. Loin du sud, le meilleur suivi pour ${g}, c'est MVPulse Essentiel : une séance visio par semaine, un programme sur-mesure et un bilan mensuel.`, ["visio", "bilan"]];
      if (t === "test") return ["collectif", `L'énergie du groupe pour ${g} : une séance de circuit training en plein air, encadrée par un coach ${coach}.`, ["duo", "carte5"]];
      return ["carte5", `Pour ${g} en restant motivé·e par le groupe, la carte 5 séances te permet de venir régulièrement aux cours en extérieur ${coach}.`, ["duo", t === "intensif" ? "argent" : "collectif"]];
    }
    if (a.format === "auto") {
      if (t === "test") return ["programme", `Un programme de 4 séances conçu pour ${g}, à suivre en autonomie, quand tu veux${loin ? ", où que tu sois" : ""}.`, ["bilan", "visio"]];
      if (t === "regulier") return ["bilan", `On commence par un bilan complet, puis on te construit un programme sur-mesure pour ${g}. Idéal pour t'entraîner seul·e, mais sur de bonnes bases.`, ["essentiel", "programme"]];
      return ["essentiel", `Ton programme sur-mesure, plus une séance visio chaque semaine, un bilan mensuel et des conseils nutrition pour ${g}, sans jamais être seul·e.`, ["bilan", loin ? "visio" : "argent"]];
    }
    if (loin) {
      if (t === "test") return ["visio", `Pas besoin d'habiter dans le sud : une séance individuelle en visio avec ton coach pour ${g}, où que tu sois.`, ["essentiel", "programme"]];
      return ["essentiel", `Le meilleur suivi à distance pour ${g} : une séance visio par semaine, un programme sur-mesure, un bilan mensuel et des conseils nutrition.`, ["visio", "bilan"]];
    }
    if (t === "test") return ["domicile", `Ton coach vient chez toi, ${coach}, pour une séance 100 % adaptée à ton objectif : ${g}.`, ["pack4", "collectif"]];
    if (t === "regulier") return ["argent", `Une séance de coaching par semaine ${coach}, un programme sur-mesure, un suivi individualisé et un bilan mensuel pour ${g}.`, ["pack8", "essentiel"]];
    return ["or", `Deux séances par semaine ${coach}, un programme sur-mesure et un programme alimentaire personnalisé : la formule la plus complète pour ${g}.`, ["platine", "pack12"]];
  };
  const isBf = () => document.documentElement.classList.contains("is-bf");
  const price = ([, p, bf, unit]) => isBf() ? `<s>${p} €</s>${bf} €${unit}` : `${p} €${unit}`;
  const finish = () => {
    const a = Object.fromEntries(new FormData(form));
    const [key, why, alts] = pick(a);
    const o = OFFERS[key];
    document.getElementById("match-name").textContent = o[0];
    document.getElementById("match-price").innerHTML = price(o) + (isBf() ? '<span class="tag">Black Friday</span>' : "");
    document.getElementById("match-why").textContent = why;
    document.getElementById("match-more").innerHTML = "<p>Ça peut aussi te correspondre</p>" + alts.map((k) =>
      `<a class="match__mini" href="${OFFERS[k][4]}"><strong>${OFFERS[k][0]}</strong><small>${NOTE[k]}</small><span>${price(OFFERS[k])}</span></a>`).join("");
    document.getElementById("match-see").href = o[4];
    bar.style.width = "100%";
    form.hidden = true; back.hidden = true; result.hidden = false;
  };
  form.addEventListener("change", (e) => {
    if (!e.target.matches("input[type=radio]")) return;
    setTimeout(() => (cur < steps.length - 1 ? show(cur + 1) : finish()), 220);
  });
  back.addEventListener("click", () => show(Math.max(0, cur - 1)));
  document.getElementById("match-restart").addEventListener("click", () => { form.reset(); show(0); });
  show(0);
})();
