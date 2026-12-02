import "./style.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================================
   EINSTELLUNGEN – hier lässt sich alles Wichtige ändern
   ========================================================= */
const CONFIG = {
  // WhatsApp-Nummer im internationalen Format ohne + und ohne Leerzeichen
  whatsapp: "4915786761829",
  // Vorgeschriebene WhatsApp-Nachricht ({tag} wird bei den Tages-Buttons ersetzt)
  waText: "Hallo Chok Dee! 👋 Ich möchte ein kostenloses Probetraining beim Kickboxen für Kinder & Jugendliche (8–17) vereinbaren.",
  waTextDay: "Hallo Chok Dee! 👋 Ich möchte ein kostenloses Probetraining beim Kickboxen für Kinder & Jugendliche (8–17) vereinbaren – am liebsten am {tag}.",
  // Formular: Ziel-Adresse eines Formular-Dienstes (z. B. Formspree / Web3Forms).
  // Leer lassen = Formular öffnet das E-Mail-Programm mit fertiger Nachricht.
  formEndpoint: "",
  formMail: "chok.dee@gmx.de",
  // Tempo des Hintergrund-Videos im Hero (1 = normal, 0.6 = deutlich langsamer)
  heroVideoSpeed: 0.6,
};


/* ---------- WhatsApp-Links ---------- */
const waUrl = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
document.querySelectorAll("[data-wa]").forEach((el) => {
  const day = el.getAttribute("data-wa");
  el.href = waUrl(day ? CONFIG.waTextDay.replace("{tag}", day) : CONFIG.waText);
});

/* ---------- Jahr im Footer ---------- */
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------- Header: fest + beim Runterscrollen ausblenden ---------- */
const nav = document.querySelector("[data-nav]");
let lastY = window.scrollY;
const onScroll = () => {
  const y = window.scrollY;
  nav.classList.toggle("is-solid", y > 40);
  if (Math.abs(y - lastY) < 6) return;
  nav.classList.toggle("is-hidden", y > 400 && y > lastY);
  lastY = y;
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Sticky WhatsApp-Leiste ---------- */
const dock = document.querySelector("[data-dock]");
const heroCtas = document.querySelector(".hero__ctas");
const contact = document.querySelector("#kontakt");
const state = { hero: true, contact: false };
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.target === heroCtas) state.hero = e.isIntersecting;
      if (e.target === contact) state.contact = e.isIntersecting;
    });
    dock.classList.toggle("is-visible", !state.hero && !state.contact);
  },
  { threshold: 0 }
);
io.observe(heroCtas);
io.observe(contact);

/* ---------- Hero-Hintergrundvideo (langsam, stumm) ---------- */
const heroVideo = document.querySelector(".hero__video");
if (heroVideo && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  heroVideo.addEventListener("loadedmetadata", () => {
    if (!(heroVideo.duration > 0)) return;
    heroVideo.playbackRate = CONFIG.heroVideoSpeed;
    heroVideo.play().catch(() => {});
  });
  heroVideo.addEventListener("playing", () => {
    heroVideo.playbackRate = CONFIG.heroVideoSpeed;
    heroVideo.classList.add("is-playing");
  });
  heroVideo.load();
}

/* ---------- Video-Bereich: Platzhalter, bis ein echtes Video da ist ---------- */
const film = document.querySelector("[data-film]");
if (film) {
  const v = film.querySelector("video");
  const showVideo = () => film.classList.remove("is-empty");
  // Nur wenn die Datei wirklich ein abspielbares Video ist, verschwindet der Platzhalter
  v.addEventListener("loadedmetadata", () => { if (v.duration > 0) showVideo(); });
  if (v.readyState >= 1 && v.duration > 0) showVideo();
}

/* ---------- Statement-Titel in Wörter teilen ---------- */
const statementTitle = document.querySelector("[data-words]");
if (statementTitle) {
  const words = statementTitle.textContent.trim().split(/\s+/);
  statementTitle.setAttribute("aria-label", statementTitle.textContent.trim());
  statementTitle.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(" ");
}

/* ---------- Roter Farbwechsel-Hintergrund für Statement ---------- */
const statement = document.querySelector(".statement");
const statementBg = document.createElement("div");
statementBg.setAttribute("aria-hidden", "true");
Object.assign(statementBg.style, {
  position: "absolute",
  inset: "0",
  zIndex: "0",
  pointerEvents: "none",
  background:
    "radial-gradient(90% 60% at 20% 10%, #ff2a36 0%, transparent 60%), radial-gradient(80% 70% at 100% 100%, #5a030a 0%, transparent 60%), #e30613",
  opacity: "0",
});
statement.prepend(statementBg);
statement.querySelector(".wrap").style.position = "relative";
statement.querySelector(".wrap").style.zIndex = "1";

/* =========================================================
   ANIMATIONEN (nur wenn Bewegung erlaubt)
   ========================================================= */
const mm = gsap.matchMedia();

mm.add("(prefers-reduced-motion: no-preference)", () => {
  // --- Intro Hero ---
  const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
  intro
    .set(".hero__content", { autoAlpha: 1 })
    .from(".hero__eyebrow", { y: 20, autoAlpha: 0, duration: 0.6 })
    .from(".line__in", { yPercent: 110, skewY: 7, duration: 1.1, stagger: 0.12 }, "-=0.3")
    .from(".hero__tag", { scaleX: 0, autoAlpha: 0, duration: 0.7, ease: "expo.out" }, "-=0.55")
    .from(".hero__lead", { y: 24, autoAlpha: 0, duration: 0.8 }, "-=0.4")
    .from(".hero__ctas > *", { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, "-=0.55")
    .from(".hero__facts li", { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, "-=0.5")
    .from(".stamp", { scale: 0, rotation: -120, autoAlpha: 0, duration: 1, ease: "back.out(1.6)" }, "-=0.9")
    .from(".nav__inner", { y: -16, autoAlpha: 0, duration: 0.6, clearProps: "transform" }, 0.2);

  // --- Video-Bereich sanft einblenden ---
  gsap.from(".film__frame", {
    y: 60, autoAlpha: 0, duration: 1, ease: "power3.out",
    scrollTrigger: { trigger: ".film__frame", start: "top 85%" },
  });
  gsap.from(".film__cta", {
    y: 30, autoAlpha: 0, duration: 0.8, ease: "power3.out",
    scrollTrigger: { trigger: ".film__cta", start: "top 92%" },
  });

  // --- Ticker reagiert auf Scroll-Tempo ---
  const tickerTrack = document.querySelector(".ticker__track");
  ScrollTrigger.create({
    trigger: ".ticker",
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => {
      const skew = gsap.utils.clamp(-10, 10, self.getVelocity() / -250);
      gsap.to(tickerTrack, { skewX: skew, duration: 0.4, ease: "power3.out", overwrite: true });
    },
  });

  // --- Statement: Schwarz wird Rot, Wörter leuchten auf ---
  gsap.to(statementBg, {
    opacity: 1,
    ease: "none",
    scrollTrigger: { trigger: statement, start: "top 75%", end: "top 15%", scrub: true },
  });
  gsap.fromTo(
    ".statement__title .w",
    { opacity: 0.12, y: 30 },
    {
      opacity: 1,
      y: 0,
      stagger: 0.25,
      ease: "power2.out",
      scrollTrigger: { trigger: ".statement__title", start: "top 85%", end: "bottom 45%", scrub: 0.6 },
    }
  );
  gsap.from(".statement__lead", {
    y: 30, autoAlpha: 0, duration: 0.9, ease: "power3.out",
    scrollTrigger: { trigger: ".statement__lead", start: "top 85%" },
  });
  ScrollTrigger.batch(".value", {
    start: "top 88%",
    once: true,
    onEnter: (els) =>
      gsap.from(els, { y: 70, rotation: 1.5, autoAlpha: 0, duration: 0.9, stagger: 0.12, ease: "power3.out" }),
  });

  // --- Bilder: roter Vorhang + Parallax ---
  document.querySelectorAll(".reveal-img").forEach((wrap) => {
    const img = wrap.querySelector("img");
    const curtain = wrap.querySelector(".reveal-img__curtain");
    gsap.set(curtain, { scaleX: 1, transformOrigin: "right center" });
    gsap.set(img, { scale: 1.3 });
    gsap
      .timeline({ scrollTrigger: { trigger: wrap, start: "top 80%" } })
      .to(curtain, { scaleX: 0, duration: 1.1, ease: "expo.inOut" })
      .to(img, { scale: 1.12, duration: 1.4, ease: "expo.out" }, 0.25);
    gsap.fromTo(
      img,
      { yPercent: -5 },
      { yPercent: 5, ease: "none", scrollTrigger: { trigger: wrap, start: "top bottom", end: "bottom top", scrub: true } }
    );
  });
  gsap.from(".training__badge", {
    scale: 0, rotation: -25, autoAlpha: 0, duration: 0.8, ease: "back.out(2)",
    scrollTrigger: { trigger: ".training__media", start: "top 55%" },
  });

  // --- Überschriften & Eyebrows ---
  gsap.utils.toArray(".film .h2, .training .h2, .times .h2, .steps .h2, .parents .h2, .faq .h2, .contact .h2").forEach((h) => {
    gsap.from(h, {
      y: 50, autoAlpha: 0, skewY: 3, duration: 1, ease: "power4.out",
      scrollTrigger: { trigger: h, start: "top 88%" },
    });
  });
  gsap.utils.toArray("section:not(.hero) .eyebrow").forEach((el) => {
    gsap.from(el, { x: -24, autoAlpha: 0, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } });
  });

  // --- Listen versetzt einblenden ---
  const staggerIn = (selector, trigger, vars = {}) =>
    gsap.from(selector, {
      y: 36, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: "power3.out",
      scrollTrigger: { trigger, start: "top 82%" },
      ...vars,
    });
  staggerIn(".skills li", ".skills", { x: -30, y: 0 });
  staggerIn(".day", ".days", { y: 60, rotation: 2, stagger: 0.15 });
  staggerIn(".times__where", ".times__where");
  staggerIn(".checks li", ".checks");
  staggerIn(".quote", ".quote", { x: 40, y: 0 });
  staggerIn(".faq details", ".faq__list", { stagger: 0.07 });
  staggerIn(".wa-card, .form", ".contact__grid", { y: 60, stagger: 0.15 });

  // --- Ablauf: Linie füllt sich beim Scrollen ---
  const isDesktop = window.matchMedia("(min-width: 960px)").matches;
  gsap.fromTo(
    ".steps__fill",
    isDesktop ? { scaleX: 0 } : { scaleY: 0 },
    {
      ...(isDesktop ? { scaleX: 1 } : { scaleY: 1 }),
      ease: "none",
      scrollTrigger: { trigger: ".steps__list", start: "top 75%", end: "bottom 60%", scrub: true },
    }
  );
  gsap.utils.toArray(".step").forEach((step) => {
    gsap
      .timeline({ scrollTrigger: { trigger: step, start: "top 80%" } })
      .from(step.querySelector(".step__no"), { scale: 0, rotation: -90, duration: 0.6, ease: "back.out(2)" })
      .from(step.querySelectorAll("h3, p"), { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" }, "-=0.35");
  });
  gsap.from(".steps__cta", { y: 30, autoAlpha: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: ".steps__cta", start: "top 90%" } });

  // --- Zähler 850 m² ---
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 1.6, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%" },
      onUpdate: () => (el.textContent = Math.round(obj.v)),
    });
  });

  // --- Großer CTA ---
  gsap
    .timeline({ scrollTrigger: { trigger: ".bigcta", start: "top 70%" } })
    .from(".bigcta__title span", { yPercent: 60, skewY: 6, autoAlpha: 0, duration: 1, stagger: 0.15, ease: "power4.out" })
    .from(".bigcta__lead", { y: 20, autoAlpha: 0, duration: 0.7, ease: "power3.out" }, "-=0.5")
    .from(".bigcta .btn", { scale: 0.85, autoAlpha: 0, duration: 0.8, ease: "back.out(1.8)" }, "-=0.4");

  // --- Magnetischer WhatsApp-Button (nur mit Maus) ---
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".btn--xl").forEach((btn) => {
      const xTo = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3.out" });
      const yTo = gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3.out" });
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.18);
        yTo((e.clientY - r.top - r.height / 2) * 0.3);
      });
      btn.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
    });
  }
});

// Ohne Animation: Statement sofort rot, Inhalt sichtbar
mm.add("(prefers-reduced-motion: reduce)", () => {
  gsap.set(".hero__content", { autoAlpha: 1 });
  gsap.set(statementBg, { opacity: 1 });
});

// Bilder geladen → Positionen neu berechnen
window.addEventListener("load", () => ScrollTrigger.refresh());

/* =========================================================
   FORMULAR
   ========================================================= */
const form = document.querySelector("#form");
const status = form.querySelector(".form__status");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  status.className = "form__status";
  status.textContent = "";

  let firstInvalid = null;
  form.querySelectorAll("[required]").forEach((field) => {
    const ok = field.type === "checkbox" ? field.checked : field.value.trim() !== "";
    field.setAttribute("aria-invalid", ok ? "false" : "true");
    if (!ok && !firstInvalid) firstInvalid = field;
  });
  if (firstInvalid) {
    status.classList.add("is-err");
    status.textContent = "Bitte fülle alle Pflichtfelder (*) aus und bestätige den Datenschutz.";
    firstInvalid.focus();
    return;
  }

  const data = Object.fromEntries(new FormData(form).entries());
  const btn = form.querySelector(".form__submit");

  if (CONFIG.formEndpoint) {
    btn.disabled = true;
    try {
      const res = await fetch(CONFIG.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, betreff: "Probetraining Kickboxen Kinder & Jugendliche" }),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.classList.add("is-ok");
      status.textContent = "Danke! Deine Anfrage ist da. Wir melden uns schnellstmöglich.";
    } catch {
      status.classList.add("is-err");
      status.textContent = "Das hat leider nicht geklappt. Schreib uns einfach direkt per WhatsApp.";
    } finally {
      btn.disabled = false;
    }
    return;
  }

  // Fallback: E-Mail-Programm öffnen
  const body = [
    "Hallo Chok Dee,",
    "",
    "ich möchte ein kostenloses Probetraining beim Kickboxen für Kinder & Jugendliche anfragen.",
    "",
    `Name: ${data.name}`,
    `Kind (Name & Alter): ${data.kind}`,
    `Telefon: ${data.telefon}`,
    data.email ? `E-Mail: ${data.email}` : "",
    `Wunschtag: ${data.tag}`,
    data.nachricht ? `\nNachricht:\n${data.nachricht}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  window.location.href = `mailto:${CONFIG.formMail}?subject=${encodeURIComponent(
    "Probetraining Kickboxen Kinder & Jugendliche"
  )}&body=${encodeURIComponent(body)}`;
  status.classList.add("is-ok");
  status.textContent = "Dein E-Mail-Programm öffnet sich mit der fertigen Nachricht – nur noch absenden.";
});
