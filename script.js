const menuToggle = document.querySelector(".menu-toggle");
const menu = document.querySelector("#main-menu");
const navbar = document.querySelector(".navbar");

function closeMobileMenu() {
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Abrir menu");
  menu?.classList.remove("is-open");
}

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
  menu?.classList.toggle("is-open", !isOpen);
});

menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMobileMenu));

document.addEventListener("click", (event) => {
  if (menu?.classList.contains("is-open") && navbar && !navbar.contains(event.target)) closeMobileMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMobileMenu();
});

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (link.getAttribute("href") === "#") {
      event.preventDefault();
    }
  });
});

const revealItems = document.querySelectorAll(".reveal");

document.querySelectorAll(".sector-row span").forEach((item, index) => {
  item.style.setProperty("--sector-index", index);
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -45px" },
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const projectsTrack = document.querySelector(".projects-track");
const projectCards = projectsTrack ? [...projectsTrack.querySelectorAll(".project-card")] : [];
const previousProject = document.querySelector(".carousel-prev");
const nextProject = document.querySelector(".carousel-next");
let projectIndex = 0;

function updateProjectsCarousel() {
  if (!projectsTrack || !projectCards.length) return;
  const visibleCards = window.innerWidth <= 820 ? 1 : 3;
  const maximumIndex = Math.max(0, projectCards.length - visibleCards);
  projectIndex = Math.min(Math.max(projectIndex, 0), maximumIndex);
  const cardWidth = projectCards[0].getBoundingClientRect().width;
  const gap = Number.parseFloat(getComputedStyle(projectsTrack).gap) || 0;
  projectsTrack.style.transform = `translateX(-${projectIndex * (cardWidth + gap)}px)`;
  if (previousProject) previousProject.disabled = projectIndex === 0;
  if (nextProject) nextProject.disabled = projectIndex === maximumIndex;
}

previousProject?.addEventListener("click", () => {
  projectIndex -= 1;
  updateProjectsCarousel();
});

nextProject?.addEventListener("click", () => {
  projectIndex += 1;
  updateProjectsCarousel();
});

window.addEventListener("resize", () => {
  updateProjectsCarousel();
  if (window.innerWidth > 820) closeMobileMenu();
});
updateProjectsCarousel();

const problemCarousel = document.querySelector(".problem-mobile-carousel");
const problemViewport = problemCarousel?.querySelector(".problem-mobile-viewport");
const problemTrack = problemCarousel?.querySelector(".problem-mobile-track");
const problemCards = problemTrack ? [...problemTrack.querySelectorAll(".problem-mobile-card")] : [];
const problemDots = problemCarousel ? [...problemCarousel.querySelectorAll(".problem-mobile-dot")] : [];
let problemIndex = 0;
let problemTimer;
let problemPointerStart = 0;

function showProblem(index) {
  if (!problemTrack || !problemCards.length) return;
  problemIndex = (index + problemCards.length) % problemCards.length;
  problemCards.forEach((card, cardIndex) => {
    card.classList.toggle("is-active", cardIndex === problemIndex);
    card.setAttribute("aria-hidden", String(cardIndex !== problemIndex));
  });
  problemDots.forEach((dot, dotIndex) => {
    const isCurrent = dotIndex === problemIndex;
    dot.classList.toggle("is-active", isCurrent);
    if (isCurrent) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
}

function stopProblemsCarousel() {
  window.clearInterval(problemTimer);
}

function startProblemsCarousel() {
  stopProblemsCarousel();
  if (
    window.innerWidth > 820 ||
    problemCards.length < 2 ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  problemTimer = window.setInterval(() => showProblem(problemIndex + 1), 3000);
}

problemDots.forEach((dot, dotIndex) => {
  dot.addEventListener("click", () => {
    showProblem(dotIndex);
    startProblemsCarousel();
  });
});

problemViewport?.addEventListener("pointerdown", (event) => {
  problemPointerStart = event.clientX;
  stopProblemsCarousel();
});

problemViewport?.addEventListener("pointerup", (event) => {
  const distance = event.clientX - problemPointerStart;
  if (Math.abs(distance) > 40) showProblem(problemIndex + (distance < 0 ? 1 : -1));
  startProblemsCarousel();
});

problemViewport?.addEventListener("pointercancel", startProblemsCarousel);
problemCarousel?.addEventListener("mouseenter", stopProblemsCarousel);
problemCarousel?.addEventListener("mouseleave", startProblemsCarousel);
problemCarousel?.addEventListener("focusin", stopProblemsCarousel);
problemCarousel?.addEventListener("focusout", startProblemsCarousel);

window.addEventListener("resize", () => {
  showProblem(problemIndex);
  startProblemsCarousel();
});

showProblem(0);
startProblemsCarousel();

const faqItems = document.querySelectorAll(".faq-item");

faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    faqItems.forEach((otherItem) => {
      if (otherItem !== item) otherItem.open = false;
    });
  });
});

const testimonialsCarousel = document.querySelector(".testimonials-carousel");
const testimonialCards = testimonialsCarousel
  ? [...testimonialsCarousel.querySelectorAll(".testimonial-card")]
  : [];
const testimonialDots = testimonialsCarousel
  ? [...testimonialsCarousel.querySelectorAll(".testimonial-dot")]
  : [];
let testimonialIndex = 0;
let testimonialTimer;

function showTestimonial(index) {
  if (!testimonialCards.length) return;
  const previousIndex = testimonialIndex;
  testimonialIndex = (index + testimonialCards.length) % testimonialCards.length;
  testimonialCards.forEach((card, cardIndex) => {
    const isActive = cardIndex === testimonialIndex;
    card.classList.remove("is-leaving");
    card.classList.toggle("is-active", isActive);
    card.setAttribute("aria-hidden", String(!isActive));
  });
  if (previousIndex !== testimonialIndex) {
    const previousCard = testimonialCards[previousIndex];
    previousCard?.classList.add("is-leaving");
    window.setTimeout(() => previousCard?.classList.remove("is-leaving"), 760);
  }
  testimonialDots.forEach((dot, dotIndex) => {
    const isCurrent = dotIndex === testimonialIndex;
    dot.classList.toggle("is-active", isCurrent);
    if (isCurrent) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
}

function stopTestimonials() {
  window.clearInterval(testimonialTimer);
}

function startTestimonials() {
  stopTestimonials();
  if (testimonialCards.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  testimonialTimer = window.setInterval(() => showTestimonial(testimonialIndex + 1), 5000);
}

testimonialsCarousel?.addEventListener("mouseenter", stopTestimonials);
testimonialsCarousel?.addEventListener("mouseleave", startTestimonials);
testimonialsCarousel?.addEventListener("focusin", stopTestimonials);
testimonialsCarousel?.addEventListener("focusout", startTestimonials);
testimonialDots.forEach((dot, dotIndex) => {
  dot.addEventListener("click", () => {
    showTestimonial(dotIndex);
    startTestimonials();
  });
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopTestimonials();
    stopProblemsCarousel();
  } else {
    startTestimonials();
    startProblemsCarousel();
  }
});

showTestimonial(0);
startTestimonials();

/* =========================================================
   MELHORIAS UX — ANIMAÇÕES GERAIS DO SITE
   ========================================================= */

(() => {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const animatedSelectors = [
    ".hero-copy",
    ".machine-wrap",
    ".section-title",
    ".problem-mobile-carousel",
    ".problems-cta",
    ".solutions-heading",
    ".solution-card",
    ".why-title",
    ".why-card",
    ".why-cta",
    ".sectors-copy",
    ".sectors-tags",
    ".capacity-heading",
    ".unit-card",
    ".capacity-cta",
    ".projects-title",
    ".project-card",
    ".external-machine",
    ".external-copy",
    ".about-kicker",
    ".about-illustration",
    ".about-copy",
    ".testimonials-title",
    ".testimonials-carousel",
    ".faq-section > h2",
    ".faq-item",
    ".footer-brand",
    ".footer-links",
    ".footer-social",
  ];

  const animatedItems = document.querySelectorAll(
    animatedSelectors.join(",")
  );

  animatedItems.forEach((element, index) => {
    if (element.classList.contains("sectors-tags")) {
      element.classList.add("ux-reveal-right");
      return;
    }

    if (
      element.classList.contains("machine-wrap") ||
      element.classList.contains("external-machine")
    ) {
      element.classList.add("ux-reveal-left");
      return;
    }

    element.classList.add("ux-reveal");

    if (
      element.classList.contains("solution-card") ||
      element.classList.contains("why-card") ||
      element.classList.contains("project-card") ||
      element.classList.contains("unit-card") ||
      element.classList.contains("faq-item")
    ) {
      element.style.transitionDelay = `${Math.min(index * 55, 330)}ms`;
    }
  });

  const showAllAnimatedItems = () => {
    animatedItems.forEach((element) => {
      element.classList.add("ux-visible");
    });
  };

  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    showAllAnimatedItems();
    return;
  }

  const animationObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const target = entry.target;
        target.classList.add("ux-visible");
        observer.unobserve(target);
        /* O atraso escalonado só vale para a entrada; depois some para o hover não ficar lento. */
        if (target.style.transitionDelay) {
          window.setTimeout(() => { target.style.transitionDelay = ""; }, 1100);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -55px",
    }
  );

  animatedItems.forEach((element) => {
    animationObserver.observe(element);
  });

  reducedMotion.addEventListener?.("change", (event) => {
    if (event.matches) {
      showAllAnimatedItems();
      animationObserver.disconnect();
    }
  });
})();

/* =========================================================
   MICROINTERAÇÕES DE TOQUE NO MOBILE
   ========================================================= */

(() => {
  if (!window.matchMedia("(pointer: coarse)").matches) return;

  const interactiveElements = document.querySelectorAll(
    ".button, .solution-button, .unit-content a, .nav-links a, .carousel-button, .floating-whatsapp"
  );

  interactiveElements.forEach((element) => {
    element.addEventListener(
      "touchstart",
      () => {
        element.classList.add("is-touching");
      },
      { passive: true }
    );

    element.addEventListener(
      "touchend",
      () => {
        window.setTimeout(() => {
          element.classList.remove("is-touching");
        }, 180);
      },
      { passive: true }
    );

    element.addEventListener(
      "touchcancel",
      () => {
        element.classList.remove("is-touching");
      },
      { passive: true }
    );
  });
})();

/* =========================================================
   FECHA O MENU MOBILE AO ROLAR A PÁGINA
   ========================================================= */

(() => {
  let lastScrollPosition = window.scrollY;

  window.addEventListener(
    "scroll",
    () => {
      const currentScrollPosition = window.scrollY;

      if (
        currentScrollPosition > lastScrollPosition + 20 &&
        menu?.classList.contains("is-open")
      ) {
        closeMobileMenu();
      }

      lastScrollPosition = currentScrollPosition;
    },
    { passive: true }
  );
})();

/* =========================================================
   PAUSA ANIMAÇÕES QUANDO A ABA NÃO ESTÁ VISÍVEL
   ========================================================= */

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    document.body.classList.add("page-not-visible");
  } else {
    document.body.classList.remove("page-not-visible");
  }
});

/* Abre o item do catálogo quando o usuário vem de um dos cartões de destaque. */
(() => {
  function openLinkedService() {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (target?.matches(".service-detail")) target.open = true;
  }
  window.addEventListener("hashchange", openLinkedService);
  openLinkedService();
})();

/* Carrossel dos seis serviços em destaque: automático e controlável no mobile. */
(() => {
  const grid = document.querySelector(".solutions-grid");
  const cards = grid ? [...grid.querySelectorAll(".solution-card")] : [];
  const dots = [...document.querySelectorAll(".solutions-carousel-dot")];
  const previous = document.querySelector(".solutions-carousel-prev");
  const next = document.querySelector(".solutions-carousel-next");
  const mobile = window.matchMedia("(max-width: 820px)");
  if (!grid || cards.length === 0) return;

  let active = 0;
  let timer = null;
  let touchStartX = null;

  function render() {
    if (mobile.matches) grid.style.transform = `translateX(-${active * 100}%)`;
    else grid.style.transform = "";
    dots.forEach((dot, index) => {
      dot.classList.toggle("is-active", index === active);
      if (index === active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }
  function goTo(index) {
    active = (index + cards.length) % cards.length;
    render();
    restart();
  }
  function stop() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }
  function start() {
    stop();
    if (mobile.matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer = window.setInterval(() => { active = (active + 1) % cards.length; render(); }, 5000);
    }
  }
  function restart() { start(); }
  previous?.addEventListener("click", () => goTo(active - 1));
  next?.addEventListener("click", () => goTo(active + 1));
  dots.forEach((dot, index) => dot.addEventListener("click", () => goTo(index)));
  grid.addEventListener("touchstart", (event) => { touchStartX = event.changedTouches[0]?.clientX ?? null; }, { passive: true });
  grid.addEventListener("touchend", (event) => {
    if (touchStartX === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
    if (Math.abs(delta) > 45) goTo(active + (delta < 0 ? 1 : -1));
    touchStartX = null;
  }, { passive: true });
  grid.addEventListener("mouseenter", stop);
  grid.addEventListener("mouseleave", start);
  mobile.addEventListener?.("change", () => { active = 0; render(); start(); });
  render();
  start();
})();

/* Catálogo mobile: mostra cinco serviços e revela mais cinco por vez. */
(() => {
  const catalog = document.querySelector(".service-catalog");
  const button = document.querySelector(".catalog-more-button");
  if (!catalog || !button) return;
  const items = [...catalog.querySelectorAll(".service-detail")];
  const mobile = window.matchMedia("(max-width: 820px)");
  let visibleCount = 5;

  function renderCatalog() {
    if (!mobile.matches) {
      items.forEach((item) => item.classList.remove("is-batch-hidden"));
      button.closest(".catalog-more-wrap")?.style.setProperty("display", "none");
      return;
    }
    items.forEach((item, index) => item.classList.toggle("is-batch-hidden", index >= visibleCount));
    const allVisible = visibleCount >= items.length;
    button.textContent = allVisible ? "Todos os serviços exibidos" : `Ver mais ${Math.min(5, items.length - visibleCount)} serviços`;
    button.disabled = allVisible;
    button.setAttribute("aria-expanded", String(allVisible));
    button.closest(".catalog-more-wrap")?.style.removeProperty("display");
  }
  button.addEventListener("click", () => { visibleCount = Math.min(items.length, visibleCount + 5); renderCatalog(); });
  mobile.addEventListener?.("change", () => { visibleCount = 5; renderCatalog(); });
  renderCatalog();
})();

/* Google Ads (gtag.js) + Google Tag Manager: só carregam depois do aceite explícito.
   - WhatsApp e Maps enviam a conversão do Google Ads e um evento nomeado ao GTM.
   - Cliques em cartões de serviço enviam service_interest ao GTM.
   - Para diagnóstico: ?debug_track=1 registra informações técnicas no Console. */
(() => {
  const storageKey = "tornoeagro-cookie-choice";
  const GTM_ID = "GTM-MTZ83QD4";
  const ADS_ID = "AW-18560729641";
  const DEBUG = /(?:^|[?&])debug_track=1(?:&|$)/.test(location.search);
  const log = (...args) => { if (DEBUG) console.log("[tracking]", ...args); };

  const readChoice = () => {
    try { return localStorage.getItem(storageKey); }
    catch (_) { return null; }
  };
  /* Sem escolha salva, o consentimento é negado. */
  const hasConsent = () => {
    if (window.__tornoSessionConsent === false) return false;
    if (window.__tornoSessionConsent === true) return true;
    return readChoice() === "accept";
  };
  window.hasGoogleTagConsent = hasConsent;

  /* Apaga cookies do Google (GTM / Ads / Analytics) deixados por uma visita anterior. */
  window.clearGoogleCookies = () => {
    const pattern = /^(_ga|_gid|_gat|_gcl_|_gac_|__gads|__gpi|FPLC|_dc_gtm_)/;
    const parts = location.hostname.split(".");
    const domains = [""];
    for (let i = 0; i < parts.length - 1; i += 1) {
      const host = parts.slice(i).join(".");
      domains.push(host, `.${host}`);
    }
    document.cookie.split(";").forEach((item) => {
      const name = item.split("=")[0].trim();
      if (!pattern.test(name)) return;
      domains.forEach((domain) => {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;${domain ? ` domain=${domain};` : ""}`;
      });
    });
  };

  window.loadGoogleTagsAfterConsent = () => {
    if (!hasConsent() || window.__tornoGoogleTagsLoaded) return;
    window.__tornoGoogleTagsLoaded = true;
    window[`ga-disable-${ADS_ID}`] = false;
    /* Compartilha a camada do GTM para aplicar o consentimento antes das tags. */
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      ad_storage: "granted", analytics_storage: "granted",
      ad_user_data: "granted", ad_personalization: "granted",
    });
    /* GTM carrega a tag-base do Google Ads; evite carregar gtag.js em paralelo. */

    /* Google Tag Manager. */
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    const gtmScript = document.createElement("script");
    gtmScript.async = true;
    gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
    document.head.appendChild(gtmScript);
    window.dataLayer.push({ event: "site_page_view", page_path: location.pathname + location.search, page_title: document.title });
    log("tags carregadas", { ADS_ID, GTM_ID });
  };

  function denyConsent() {
    window[`ga-disable-${ADS_ID}`] = true;
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        ad_storage: "denied", analytics_storage: "denied",
        ad_user_data: "denied", ad_personalization: "denied",
      });
    }
    window.dataLayer?.push({ event: "consent_preferences_updated", ad_storage: "denied", analytics_storage: "denied" });
    window.clearGoogleCookies();
  }
  /* Recusa salva anteriormente: nenhuma tag é carregada nesta visita. */
  if (readChoice() === "reject") denyConsent();
  if (hasConsent()) window.loadGoogleTagsAfterConsent();

  /* Se a pessoa recusar em outra aba (ex.: página de cookies), desliga aqui também. */
  window.addEventListener("storage", (event) => {
    if (event.key !== storageKey) return;
    if (event.newValue === "reject") {
      window.__tornoSessionConsent = false;
      denyConsent();
    } else {
      window.__tornoSessionConsent = undefined;
      window[`ga-disable-${ADS_ID}`] = false;
      window.loadGoogleTagsAfterConsent?.();
    }
  });

  /* Conversões do Google Ads. Cada tipo dispara uma vez por clique. */
  const CONVERSIONS = {
    whatsapp: { event: "whatsapp" },
    maps: { event: "maps" },
  };
  const WHATSAPP_URL = /^(?:https?:\/\/(?:api\.whatsapp\.com|wa\.me|web\.whatsapp\.com|chat\.whatsapp\.com)\/|whatsapp:\/\/)/i;
  const MAPS_URL = /maps\.app\.goo\.gl|goo\.gl\/maps|^https?:\/\/(?:www\.|maps\.)?google\.[a-z.]+\/maps/i;
  const lastFired = {};

  function detectType(link) {
    const marked = link.dataset.track;
    if (marked && CONVERSIONS[marked]) return marked;
    const href = link.href || "";
    if (WHATSAPP_URL.test(href)) return "whatsapp"; /* pega qualquer botão de WhatsApp, mesmo sem data-track */
    if (MAPS_URL.test(href)) return "maps";
    return null;
  }

  function trackConversion(type, link) {
    const conversion = CONVERSIONS[type];
    if (!conversion) return;
    if (!hasConsent()) { log("ignorado: cookies recusados", type); return; }
    const key = `${type}|${link.href}`;
    const now = Date.now();
    if (lastFired[key] && now - lastFired[key] < 1000) return; /* evita disparo duplo (duplo clique) */
    lastFired[key] = now;
    try {
      window.loadGoogleTagsAfterConsent?.(); /* garante que as tags existem, mesmo se o aceite foi só nesta sessão */
      const payload = {
        event: conversion.event,
        link_url: link.href,
        link_text: (link.textContent || "").trim().replace(/\s+/g, " ").slice(0, 80),
      };
      if (link.dataset.unit) payload.unit = link.dataset.unit;

      /* O evento nomeado é tratado pela tag correspondente no GTM. */
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(payload);
      log("evento enviado ao GTM", conversion.event, payload);
    } catch (error) { log("erro", error); /* O rastreamento nunca deve impedir a navegação. */ }
  }

  function handleClick(event) {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!link || link.hasAttribute("data-no-conversion")) return;
    const type = detectType(link);
    if (type) trackConversion(type, link);
    else if (link.matches(".solution-button") && hasConsent()) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: "service_interest",
        service_name: link.closest(".solution-card")?.querySelector("h3")?.textContent.trim() || "Serviço",
        service_target: link.getAttribute("href") || "",
      });
    }
  }

  document.addEventListener("click", handleClick, true);
  /* Clique com o botão do meio (abre em nova aba) não gera "click". */
  document.addEventListener("auxclick", (event) => { if (event.button === 1) handleClick(event); }, true);
})();

/* Mostra o vídeo do hero somente depois que ele estiver pronto para reproduzir. */
(() => {
  const media = document.querySelector(".hero-media");
  const video = media?.querySelector(".hero-video");
  if (!media || !video) return;
  const revealVideo = () => {
    if (window.matchMedia("(max-width: 820px)").matches) return;
    media.classList.add("video-ready");
    video.play().catch(() => {});
  };
  video.addEventListener("canplay", revealVideo, { once: true });
  video.addEventListener("error", () => media.classList.remove("video-ready"), { once: true });
  if (video.readyState >= 3) revealVideo();
})();

/* Preferência local do aviso de cookies. */
(() => {
  const notice = document.querySelector("#cookie-notice");
  if (!notice) return;
  const storageKey = "tornoeagro-cookie-choice";
  try { notice.hidden = localStorage.getItem(storageKey) === "accept" || localStorage.getItem(storageKey) === "reject"; }
  catch (_) { notice.hidden = false; }
  if (!notice.hidden) notice.querySelector("[data-cookie-choice='accept']")?.focus({ preventScroll: true });
  notice.querySelectorAll("[data-cookie-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const choice = button.dataset.cookieChoice;
      window.__tornoSessionConsent = choice === "accept";
      try { localStorage.setItem(storageKey, choice); } catch (_) {}
      notice.hidden = true;
      if (choice === "accept") {
        window.loadGoogleTagsAfterConsent?.();
      } else {
        /* Recusou: tags desligadas nesta visita e nas próximas. */
        window["ga-disable-AW-18560729641"] = true;
        window.gtag?.("consent", "update", { ad_storage: "denied", analytics_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
        window.clearGoogleCookies?.();
      }
    });
  });
})();
