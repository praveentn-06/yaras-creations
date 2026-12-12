/* ==========================================================================
   YARAS CREATIONS — script.js
   --------------------------------------------------------------------------
    1. BUSINESS DETAILS  ← edit these
    2. Helpers
    3. Business details → page (contact, WhatsApp links, structured data)
    4. Smooth scrolling (Lenis + GSAP ScrollTrigger)
    5. Loading screen & hero entrance
    6. Header, navigation & mobile menu
    7. Text and image reveals
    8. Collections — horizontal gallery
    9. Manufacturing journey
   10. Gallery — marquee, filters, lightbox
   11. Why Yaras — ring & 3D bangle (WebGL)
   12. Philosophy — words light up
   13. Golden particles
   14. Cursor, magnetic buttons, card tilt
   15. WhatsApp enquiry form
   16. Cinematic layer: hero pin, craft zoom, colour fades, rolling links

   The 3D bangles live in assets/js/yaras-3d.js (source: _work/src/yaras-3d.js).
   This file steers them through window.YC_STATE (hero entrance, hero scroll,
   journey stage).
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. BUSINESS DETAILS — fill these in. Leave "" for anything you don't have.
     ------------------------------------------------------------------------ */
  const BUSINESS = {
    name: "Yaras Creations",
    phone: "+91 95858 10708",                              // shown on the site
    whatsapp: "919585810708",                              // digits only with country code (91 for India)
    instagram: "https://www.instagram.com/yaras_creations_/", // full link
    websiteUrl: "https://praveentn-06.github.io/yaras-creations/", // your live address
    whatsappGreeting: "Hello Yaras Creations, I would like to know more about your bangles.",
  };

  /* ------------------------------------------------------------------------
     2. HELPERS
     ------------------------------------------------------------------------ */
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const REDUCE = mqReduce.matches;
  const FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const IS_SMALL = () => window.innerWidth < 900;

  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  // Shared with the 3D scenes: heroIntro 0→1, heroOut 0→1, journey 0→7 (stage)
  const YC = (window.YC_STATE = window.YC_STATE || {});
  YC.heroIntro = 1;
  YC.heroOut = 0;
  YC.journey = 0;
  const wake3D = () => window.dispatchEvent(new Event("yc:wake"));

  /* ------------------------------------------------------------------------
     3. BUSINESS DETAILS → PAGE
     ------------------------------------------------------------------------ */
  const digits = (s) => (s || "").replace(/\D/g, "");
  const waLink = (text) => {
    const n = digits(BUSINESS.whatsapp);
    return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : "";
  };
  const handleFromUrl = (url) => {
    try {
      const p = new URL(url).pathname.replace(/\/+$/, "").split("/").filter(Boolean);
      return p.length ? "@" + p[p.length - 1] : url;
    } catch { return url; }
  };
  const bizHref = {
    phone: () => (BUSINESS.phone ? `tel:+${digits(BUSINESS.phone)}` : ""),
    whatsapp: () => waLink(BUSINESS.whatsappGreeting),
    instagram: () => BUSINESS.instagram || "",
  };
  const bizText = {
    name: () => BUSINESS.name,
    phone: () => BUSINESS.phone,
    whatsapp: () => (BUSINESS.whatsapp ? BUSINESS.phone && digits(BUSINESS.phone) === digits(BUSINESS.whatsapp) ? BUSINESS.phone : "+" + digits(BUSINESS.whatsapp) : ""),
    instagram: () => (BUSINESS.instagram ? handleFromUrl(BUSINESS.instagram) : ""),
  };
  const isExternal = (href) => /^https?:/.test(href);

  function applyBusinessDetails() {
    $$("[data-biz]").forEach((el) => {
      const key = el.dataset.biz;
      const text = bizText[key] ? bizText[key]() : "";
      const href = bizHref[key] ? bizHref[key]() : "";
      if (!text) { el.classList.add("is-placeholder"); return; }
      el.textContent = text;
      if (el.tagName === "A" && href) {
        el.href = href;
        if (isExternal(href)) { el.target = "_blank"; el.rel = "noopener"; }
      }
    });
    $$("[data-biz-link]").forEach((el) => {
      const href = bizHref[el.dataset.bizLink] ? bizHref[el.dataset.bizLink]() : "";
      if (!href) return;
      el.href = href;
      if (isExternal(href)) { el.target = "_blank"; el.rel = "noopener"; }
    });
    const wa = waLink(BUSINESS.whatsappGreeting);
    if (wa) $$("[data-wa]").forEach((el) => { el.href = wa; el.target = "_blank"; el.rel = "noopener"; });

    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

    // Structured data for search engines (LocalBusiness)
    const ld = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: BUSINESS.name,
      description: "Bangle manufacturing: silk thread bangles and raindrop bangles, including bridal sets, designer zari, festive, daily wear, pastel and custom colour designs.",
      slogan: "Tradition in Every Bangle. Beauty in Every Detail.",
      image: BUSINESS.websiteUrl ? BUSINESS.websiteUrl.replace(/\/?$/, "/") + "assets/images/brand/og-image.jpg" : undefined,
      url: BUSINESS.websiteUrl || undefined,
      telephone: BUSINESS.phone || undefined,
      sameAs: [BUSINESS.instagram].filter(Boolean),
    };
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  }

  applyBusinessDetails();

  // Without GSAP (e.g. a script failed to load) the page still works: no loader, no effects.
  if (!hasGSAP) {
    $(".loader")?.remove();
    initEnquiryForm();
    initGalleryBasics();
    return;
  }

  /* ------------------------------------------------------------------------
     4. SMOOTH SCROLLING
     ------------------------------------------------------------------------ */
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(window.SplitText);
  gsap.defaults({ ease: "power3.out", duration: 1 });
  ScrollTrigger.config({ ignoreMobileResize: true });

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  let lenis = null;
  if (!REDUCE && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const stopScroll = () => (lenis ? lenis.stop() : (document.documentElement.style.overflow = "hidden"));
  const startScroll = () => (lenis ? lenis.start() : (document.documentElement.style.overflow = ""));

  function scrollToTarget(target, immediate = false) {
    const el = typeof target === "string" ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: immediate ? 0 : 1.6, immediate, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else el.scrollIntoView({ behavior: immediate || REDUCE ? "auto" : "smooth" });
  }

  // In-page links (#story, #contact…) use the smooth scroller
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const target = $(id);
    if (!target) return;
    e.preventDefault();
    if (a.dataset.enquire) presetEnquiry(a.dataset.enquire);
    const go = () => {
      scrollToTarget(id === "#top" ? 0 : target);
      history.replaceState(null, "", id === "#top" ? location.pathname : id);
    };
    if (document.body.classList.contains("menu-open")) closeMenu(go);
    else go();
  });

  /* ------------------------------------------------------------------------
     5. LOADER & HERO ENTRANCE
     ------------------------------------------------------------------------ */
  const loader = $(".loader");
  const heroImg = $(".hero__media img");
  let heroIntro = null;

  function buildHeroIntro() {
    const tl = gsap.timeline({ paused: true });
    const title = $('[data-hero="title"]');
    let chars = [title];
    if (window.SplitText) {
      const split = window.SplitText.create(title, { type: "chars", charsClass: "char" });
      title.classList.add("is-split");
      chars = split.chars;
    }
    YC.heroIntro = 0;
    let woke = false;
    tl.fromTo(".hero__media", { scale: 1.28 }, { scale: 1.06, duration: 2.8, ease: "power3.out" }, 0)
      // the 3D bangles fly in (each piece has its own delay inside yaras-3d.js)
      .fromTo(YC, { heroIntro: 0 }, {
        heroIntro: 1, duration: 3, ease: "none",
        onUpdate: () => { if (!woke && YC.heroIntro > 0) { woke = true; wake3D(); } },
      }, 0.25)
      .from('[data-hero="welcome"]', { y: 26, autoAlpha: 0, duration: 1 }, 0.35)
      .from(chars, { yPercent: 100, autoAlpha: 0, rotationX: -90, transformOrigin: "50% 100%", duration: 1.6, stagger: 0.09, ease: "expo.out" }, 0.4)
      .add(() => $(".hero").classList.add("is-lit"), 1.2)
      .from('[data-hero="sub"]', { autoAlpha: 0, letterSpacing: "1.1em", duration: 1.8, ease: "power3.out" }, 0.75)
      .from('[data-hero="divider"]', { scaleX: 0, autoAlpha: 0, duration: 1.2, ease: "power2.inOut" }, 1)
      .from('[data-hero="tagline"]', { y: 30, autoAlpha: 0, duration: 1.1 }, 1.1)
      .from('[data-hero="actions"] > *', { y: 24, autoAlpha: 0, stagger: 0.12, duration: 0.9 }, 1.3)
      // explicit start/end values + clearProps: the header goes back to its CSS classes (is-hidden / is-solid) afterwards
      .fromTo(".site-header", { yPercent: -100, y: 0, autoAlpha: 0, transition: "none" },
        { yPercent: 0, y: 0, autoAlpha: 1, duration: 1, clearProps: "transform,translate,rotate,scale,opacity,visibility,transition" }, 1.2)
      .from('.hero [data-particles]', { autoAlpha: 0, duration: 2 }, 0.6)
      .from(".hero .temple-band, .scroll-cue", { autoAlpha: 0, duration: 1.2 }, 1.6);
    return tl;
  }

  function runLoader() {
    if (!loader || REDUCE) {
      loader?.remove();
      return Promise.resolve();
    }
    stopScroll();
    const minTime = new Promise((r) => setTimeout(r, sessionStorage.getItem("yc-seen") ? 700 : 1700));
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    const img = heroImg && heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve();
    const maxTime = new Promise((r) => setTimeout(r, 4500));
    return Promise.race([Promise.all([minTime, fonts, img]), maxTime]).then(
      () =>
        new Promise((resolve) => {
          sessionStorage.setItem("yc-seen", "1");
          gsap.timeline({ onComplete: () => { loader.remove(); resolve(); } })
            .to(".loader__center", { scale: 1.1, autoAlpha: 0, duration: 0.6, ease: "power2.in" })
            .to(".loader__seam", { scaleY: 0, autoAlpha: 0, duration: 0.4 }, "<0.1")
            .to(".loader__door--left", { rotationY: 104, duration: 1.7, ease: "power3.inOut" }, "-=0.1")
            .to(".loader__door--right", { rotationY: -104, duration: 1.7, ease: "power3.inOut" }, "<")
            .to(".loader__door", { autoAlpha: 0, duration: 0.5 }, "-=0.45")
            .add(() => heroIntro && heroIntro.play(), "-=1.45")
            .add(() => startScroll(), "-=0.8");
        })
    );
  }

  /* ------------------------------------------------------------------------
     6. HEADER, NAV & MOBILE MENU
     ------------------------------------------------------------------------ */
  const header = $("[data-header]");
  const waFloat = $(".wa-float");
  const menu = $("#mobile-menu");
  const menuBtn = $(".menu-toggle");

  function initHeader() {
    let lastY = 0;
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const y = self.scroll();
        header.classList.toggle("is-solid", y > 40);
        const goingDown = y > lastY;
        const pastHero = y > window.innerHeight * 0.9;
        header.classList.toggle("is-hidden", goingDown && pastHero && !document.body.classList.contains("menu-open"));
        waFloat.classList.toggle("is-visible", y > window.innerHeight * 0.75);
        lastY = y;
      },
    });

    // highlight the section currently on screen
    const links = $$(".nav__link");
    links.forEach((link) => {
      const sec = $(link.getAttribute("href"));
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec,
        start: "top 45%",
        end: "bottom 45%",
        onToggle: (self) => {
          if (self.isActive) { links.forEach((l) => l.classList.remove("is-active")); link.classList.add("is-active"); }
          else link.classList.remove("is-active");
        },
      });
    });
  }

  function menuOrigin() {
    const r = menuBtn.getBoundingClientRect();
    return `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
  }
  function openMenu() {
    document.body.classList.add("menu-open");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "Close menu");
    menu.hidden = false;
    menu.classList.add("is-open");
    $("main").inert = true;
    $(".site-footer").inert = true;
    stopScroll();
    const at = menuOrigin();
    gsap.timeline()
      .fromTo(menu, { clipPath: `circle(0px at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: REDUCE ? 0 : 0.9, ease: "power3.inOut" })
      .from($$(".mobile-menu__list li, .mobile-menu__foot > *", menu), { y: 40, autoAlpha: 0, stagger: 0.06, duration: 0.7 }, "-=0.45");
    setTimeout(() => $(".mobile-menu__list a", menu)?.focus(), 400);
  }
  function closeMenu(after) {
    const at = menuOrigin();
    gsap.to(menu, {
      clipPath: `circle(0px at ${at})`,
      duration: REDUCE ? 0 : 0.6,
      ease: "power3.inOut",
      onComplete: () => {
        menu.classList.remove("is-open");
        menu.hidden = true;
        document.body.classList.remove("menu-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "Open menu");
        $("main").inert = false;
        $(".site-footer").inert = false;
        startScroll();
        if (typeof after === "function") after();
        else menuBtn.focus();
      },
    });
  }
  function initMenu() {
    menuBtn.addEventListener("click", () => (document.body.classList.contains("menu-open") ? closeMenu() : openMenu()));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) closeMenu();
    });
    window.addEventListener("resize", () => {
      if (!IS_SMALL() && window.innerWidth > 1100 && document.body.classList.contains("menu-open")) closeMenu(() => {});
    });
  }

  /* ------------------------------------------------------------------------
     7. TEXT & IMAGE REVEALS
     ------------------------------------------------------------------------ */
  function initSplitHeadings() {
    if (!window.SplitText || REDUCE) return;
    $$("[data-split]").forEach((el) => {
      let played = false;
      // words rise one by one out of masked lines
      window.SplitText.create(el, {
        type: "words,lines",
        mask: "lines",
        linesClass: "split-line",
        wordsClass: "split-word",
        autoSplit: true,
        onSplit(self) {
          if (played) return;
          return gsap.from(self.words, {
            yPercent: 120,
            rotate: 5,
            transformOrigin: "0% 100%",
            duration: 1.3,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger: { trigger: el, start: "top 86%", once: true, onEnter: () => (played = true) },
          });
        },
      });
    });
  }

  function initReveals() {
    if (REDUCE) return;
    const items = $$("[data-reveal]:not([data-reveal='image'])");
    gsap.set(items, { autoAlpha: 0, y: 40 });
    ScrollTrigger.batch(items, {
      start: "top 90%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1, ease: "power3.out", overwrite: true }),
    });

    $$("[data-reveal='image']").forEach((wrap) => {
      const img = $("img", wrap);
      gsap.timeline({ scrollTrigger: { trigger: wrap, start: "top 88%", once: true } })
        .fromTo(wrap, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" })
        .from(img, { scale: 1.3, duration: 1.8, ease: "expo.out" }, 0.1);
    });

    // gentle parallax inside image frames
    $$("[data-parallax-img]").forEach((img) => {
      gsap.fromTo(img, { yPercent: -8 }, {
        yPercent: 4, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    // Craftsmanship headline: inline image "pills" open up
    const pills = $$(".pill");
    if (pills.length) {
      gsap.timeline({ scrollTrigger: { trigger: ".craft__headline", start: "top 80%", once: true }, onComplete: () => craftZoomRefresh && craftZoomRefresh() })
        .from(".craft__headline", { y: 50, autoAlpha: 0, duration: 1.2 })
        .from(pills, { width: 0, marginLeft: 0, marginRight: 0, duration: 1.4, stagger: 0.15, ease: "expo.inOut" }, 0.3);
    }

    // About: the seal and kolam pattern drift
    gsap.from(".about__detail", {
      yPercent: 30, ease: "none",
      scrollTrigger: { trigger: ".about", start: "top bottom", end: "bottom top", scrub: true },
    });
  }

  /* ------------------------------------------------------------------------
     8. COLLECTIONS — horizontal gallery
     ------------------------------------------------------------------------ */
  function collectionsDesktop() {
    const sec = $(".collections");
    const track = $(".collections__track");
    const bar = $(".collections__progress span");
    sec.classList.add("is-horizontal");
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const tween = gsap.to(track, { x: () => -dist(), ease: "none" });
    // pictures lean a little with the speed of the scroll
    const medias = $$(".coll-card__media", sec);
    const skewTo = gsap.quickTo(medias, "skewX", { duration: 0.7, ease: "power3" });
    const unskew = () => skewTo(0);
    ScrollTrigger.addEventListener("scrollEnd", unskew);
    ScrollTrigger.create({
      trigger: sec,
      start: "top top",
      end: () => "+=" + dist(),
      pin: true,
      scrub: 0.7,
      animation: tween,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        gsap.set(bar, { scaleX: self.progress });
        skewTo(clamp(self.getVelocity() / -450, -4, 4));
      },
    });
    $$(".coll-card", sec).forEach((card) => {
      const along = { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true };
      // the picture is unveiled from below as it slides in…
      gsap.fromTo($(".coll-card__media", card), { clipPath: "inset(100% -20% -20% -20%)" }, {
        clipPath: "inset(-20% -20% -20% -20%)", ease: "power2.out",
        scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 102%", end: "left 50%", scrub: true },
      });
      // …the photo drifts inside its mask, and the big name travels at its own speed
      gsap.fromTo($(".coll-card__media img", card), { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: along });
      gsap.fromTo($("h3", card), { xPercent: 16 }, { xPercent: -12, ease: "none", scrollTrigger: along });
      gsap.from($$(".coll-card__body p, .coll-card__link", card), {
        autoAlpha: 0, y: 24, stagger: 0.1, duration: 1,
        scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 75%", once: true },
      });
    });
    return () => {
      ScrollTrigger.removeEventListener("scrollEnd", unskew);
      sec.classList.remove("is-horizontal");
      gsap.set(track, { clearProps: "transform" });
    };
  }

  function collectionsMobile() {
    const vp = $(".collections__viewport");
    const bar = $(".collections__progress span");
    const onScroll = () => {
      const max = vp.scrollWidth - vp.clientWidth;
      gsap.set(bar, { scaleX: max > 0 ? vp.scrollLeft / max : 0 });
    };
    vp.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => vp.removeEventListener("scroll", onScroll);
  }

  /* ------------------------------------------------------------------------
     9. MANUFACTURING JOURNEY
     ------------------------------------------------------------------------ */
  // Pinned on every screen size (unless reduced motion): the stage name is written
  // large behind, the 3D bangle is made in the middle (yaras-3d.js reads YC.journey),
  // the words change on the left and each stage photo opens in an arch on the right.
  function journeyPinned() {
    const sec = $(".journey");
    const stage = $(".journey__stage", sec);
    const steps = $$(".j-step", sec);
    const media = steps.map((s) => $(".j-step__media", s));
    const texts = steps.map((s) => $(".j-step__text", s));
    const railItems = $$(".journey__rail li", sec);
    const railFill = $(".journey__rail-line span", sec);
    const n = steps.length;
    sec.classList.add("is-pinned");

    const box = $(".journey__words", sec);
    if (box && !box.children.length) {
      railItems.forEach((li) => {
        const w = document.createElement("span");
        w.className = "journey__word";
        w.textContent = li.textContent.trim();
        box.append(w);
      });
    }
    const words = box ? $$(".journey__word", box) : [];
    const wordChars = words.map((w) => (window.SplitText ? window.SplitText.create(w, { type: "chars" }).chars : [w]));

    gsap.set(media.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
    gsap.set(texts.slice(1), { autoAlpha: 0 });
    gsap.set(wordChars.slice(1).flat(), { yPercent: 105 });

    let current = -1;
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      onUpdate: () => {
        const t = tl.time();
        YC.journey = clamp(t, 0, n - 1 + 0.35);
        gsap.set(railFill, { scaleX: clamp(t / (n - 1), 0, 1) });
        const idx = clamp(Math.floor(t + 0.4), 0, n - 1);
        if (idx !== current) {
          current = idx;
          railItems.forEach((li, k) => {
            li.classList.toggle("is-done", k < idx);
            li.classList.toggle("is-current", k === idx);
          });
        }
      },
    });
    for (let i = 1; i < n; i++) {
      const at = i - 0.4;
      tl.to(media[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power3.inOut" }, at)
        .fromTo($("img", media[i]), { scale: 1.35, yPercent: 6 }, { scale: 1, yPercent: 0, duration: 0.7, ease: "power2.out" }, at)
        .to($("img", media[i - 1]), { scale: 1.12, duration: 0.6, ease: "power1.in" }, at)
        .to(texts[i - 1], { autoAlpha: 0, yPercent: -8, duration: 0.25, ease: "power2.in" }, at)
        .set(texts[i], { autoAlpha: 1 }, at + 0.22)
        .from(texts[i].children, { yPercent: 60, autoAlpha: 0, stagger: 0.05, duration: 0.4, ease: "power3.out" }, at + 0.22);
      if (words.length) {
        tl.to(wordChars[i - 1], { yPercent: -105, stagger: 0.02, duration: 0.3, ease: "power2.in" }, at)
          .to(wordChars[i], { yPercent: 0, stagger: 0.02, duration: 0.4, ease: "power3.out" }, at + 0.2);
      }
    }
    tl.to({}, { duration: 0.4 });

    ScrollTrigger.create({
      trigger: stage,
      start: "top top",
      end: () => "+=" + window.innerHeight * 0.95 * n,
      pin: true,
      scrub: 0.8,
      animation: tl,
      invalidateOnRefresh: true,
    });

    // the first stage arrives as the section reaches the top
    gsap.timeline({ scrollTrigger: { trigger: stage, start: "top 70%", once: true } })
      .fromTo(media[0], { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" })
      .from($("img", media[0]), { scale: 1.3, duration: 1.8, ease: "expo.out" }, 0.1)
      .from(texts[0].children, { yPercent: 60, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.3)
      .from(wordChars[0] || [], { yPercent: 105, stagger: 0.04, duration: 1.2, ease: "expo.out" }, 0.2);

    return () => {
      sec.classList.remove("is-pinned");
      YC.journey = 0;
      railItems.forEach((li) => li.classList.remove("is-done", "is-current"));
    };
  }

  function journeyMobile() {
    const sec = $(".journey");
    if (REDUCE) return;
    gsap.to($(".journey__line span", sec), {
      scaleY: 1, ease: "none",
      scrollTrigger: { trigger: $(".journey__steps", sec), start: "top 65%", end: "bottom 65%", scrub: true },
    });
    $$(".j-step", sec).forEach((step) => {
      const m = $(".j-step__media", step);
      gsap.timeline({ scrollTrigger: { trigger: step, start: "top 82%", once: true } })
        .fromTo(m, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut" })
        .from($("img", m), { scale: 1.25, duration: 1.5, ease: "expo.out" }, 0.1)
        .from($(".j-step__text", step).children, { y: 30, autoAlpha: 0, stagger: 0.08, duration: 0.9 }, 0.4);
    });
  }

  /* ------------------------------------------------------------------------
     10. GALLERY — marquee, filters, lightbox
     ------------------------------------------------------------------------ */
  function initMarquee() {
    const track = $(".marquee__track");
    if (!track) return;
    track.append(...Array.from(track.children).map((n) => n.cloneNode(true)));
    if (REDUCE) return;
    const loop = gsap.to(track, { xPercent: -50, ease: "none", duration: 60, repeat: -1 });
    let boost = 0;
    ScrollTrigger.create({
      trigger: ".marquee",
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
      onUpdate: (self) => { boost = clamp(Math.abs(self.getVelocity()) / 300, 0, 6); },
    });
    gsap.ticker.add(() => {
      boost *= 0.92;
      loop.timeScale(1 + boost);
    });
  }

  let lightboxItems = [];
  let lbIndex = 0;
  function initGalleryBasics() {
    const items = $$(".masonry__item");
    const chips = $$(".chip");
    chips.forEach((chip) =>
      chip.addEventListener("click", () => {
        const f = chip.dataset.filter;
        chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        items.forEach((it) => (it.hidden = !(f === "all" || it.dataset.cat === f)));
        if (hasGSAP && !REDUCE) {
          gsap.fromTo(items.filter((i) => !i.hidden), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.7, overwrite: true });
          ScrollTrigger.refresh();
        }
      })
    );

    const dlg = $(".lightbox");
    if (!dlg || typeof dlg.showModal !== "function") return;
    const img = $(".lightbox__img", dlg);
    const cap = $(".lightbox__caption", dlg);
    const count = $(".lightbox__count", dlg);
    const show = (i) => {
      lbIndex = (i + lightboxItems.length) % lightboxItems.length;
      const it = lightboxItems[lbIndex];
      const src = $("img", it);
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
      cap.textContent = $("figcaption", it)?.firstChild?.textContent.trim() || src.alt;
      count.textContent = `${String(lbIndex + 1).padStart(2, "0")} / ${String(lightboxItems.length).padStart(2, "0")}`;
      if (hasGSAP && !REDUCE) gsap.fromTo(img, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.6 });
    };
    items.forEach((it) =>
      $(".masonry__btn", it).addEventListener("click", () => {
        lightboxItems = items.filter((x) => !x.hidden);
        show(lightboxItems.indexOf(it));
        dlg.showModal();
        lenis?.stop();
      })
    );
    dlg.addEventListener("close", () => lenis?.start());
    dlg.addEventListener("click", (e) => {
      const act = e.target.closest("[data-lb]")?.dataset.lb;
      if (act === "close") dlg.close();
      else if (act === "prev") show(lbIndex - 1);
      else if (act === "next") show(lbIndex + 1);
      else if (e.target === dlg || e.target.classList.contains("lightbox__figure")) dlg.close();
    });
    dlg.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(lbIndex - 1);
      if (e.key === "ArrowRight") show(lbIndex + 1);
    });
    let sx = null;
    dlg.addEventListener("pointerdown", (e) => (sx = e.clientX));
    dlg.addEventListener("pointerup", (e) => {
      if (sx !== null && Math.abs(e.clientX - sx) > 50) show(lbIndex + (e.clientX < sx ? 1 : -1));
      sx = null;
    });
  }

  function initGalleryReveal() {
    if (REDUCE) return;
    const items = $$(".masonry__item");
    gsap.set(items, { autoAlpha: 0, y: 70 });
    ScrollTrigger.batch(items, {
      start: "top 92%",
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.09, ease: "power3.out" }),
    });
  }

  /* ------------------------------------------------------------------------
     11. WHY YARAS — ring & 3D bangle
     ------------------------------------------------------------------------ */
  function initWhy() {
    const ring = $(".why__ring");
    const stones = $$(".why__stone");
    const items = $$(".why-item");
    const bangle = createBangle3D($(".why__bangle"), ring);
    if (bangle) ring.classList.add("is-3d");

    if (REDUCE) {
      bangle?.setLit([1, 1, 1, 1, 1, 1]);
      bangle?.intro(true);
      return;
    }
    gsap.set(".why__ring-path", { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(stones, { scale: 0, transformOrigin: "center", transformBox: "fill-box" });
    gsap.set(items, { autoAlpha: 0, y: 40 });
    const lit = [0, 0, 0, 0, 0, 0];
    const tl = gsap.timeline({ scrollTrigger: { trigger: ".why", start: "top 65%", once: true } });
    tl.add(() => bangle?.intro())
      .to(".why__ring-path", { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut" }, 0)
      .from(".why__ring-center", { autoAlpha: 0, scale: 0.9, duration: 1.2 }, 0.4);
    items.forEach((it, i) => {
      const at = 0.7 + i * 0.18;
      tl.to(it, { autoAlpha: 1, y: 0, duration: 0.9 }, at)
        .to(stones[i], { scale: 1, duration: 0.8, ease: "back.out(2)" }, at)
        .to(lit, { [i]: 1, duration: 0.8, onUpdate: () => bangle?.setLit(lit) }, at);
    });
  }

  // A maroon silk thread bangle with gold bead borders and six teardrop ("raindrop") stones,
  // drawn with raw WebGL2 (no libraries). Each stone lights up with one "Why" item.
  function createBangle3D(canvas, host) {
    if (!canvas) return null;
    let gl;
    try {
      gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
    } catch { gl = null; }
    if (!gl) return null;

    const R = 1.0, A = 0.15, B = 0.065, EXP = 4.0;
    const SU = IS_SMALL() ? 192 : 288, SV = 44;
    const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
    const P = (u, v) => {
      const px = A * sp(Math.cos(v), 2 / EXP), py = B * sp(Math.sin(v), 2 / EXP);
      return [(R + px) * Math.cos(u), py, (R + px) * Math.sin(u)];
    };
    const pos = [], nor = [], idx = [];
    const e = 1e-3;
    for (let i = 0; i <= SU; i++) {
      const u = (i / SU) * Math.PI * 2;
      for (let j = 0; j <= SV; j++) {
        const v = (j / SV) * Math.PI * 2;
        const p = P(u, v);
        const pu1 = P(u + e, v), pu0 = P(u - e, v), pv1 = P(u, v + e), pv0 = P(u, v - e);
        const du = [pu1[0] - pu0[0], pu1[1] - pu0[1], pu1[2] - pu0[2]];
        const dv = [pv1[0] - pv0[0], pv1[1] - pv0[1], pv1[2] - pv0[2]];
        let nx = dv[1] * du[2] - dv[2] * du[1], ny = dv[2] * du[0] - dv[0] * du[2], nz = dv[0] * du[1] - dv[1] * du[0];
        const l = Math.hypot(nx, ny, nz) || 1;
        pos.push(...p);
        nor.push(nx / l, ny / l, nz / l);
      }
    }
    for (let i = 0; i < SU; i++) for (let j = 0; j < SV; j++) {
      const a = i * (SV + 1) + j, b = a + SV + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }

    const VS = `#version 300 es
      in vec3 aPos; in vec3 aNor;
      uniform mat4 uModel; uniform mat4 uViewProj;
      out vec3 vObj; out vec3 vObjN; out vec3 vWorld;
      void main(){ vObj = aPos; vObjN = aNor; vec4 w = uModel * vec4(aPos, 1.0); vWorld = w.xyz; gl_Position = uViewProj * w; }`;
    const FS = `#version 300 es
      precision highp float;
      in vec3 vObj; in vec3 vObjN; in vec3 vWorld;
      uniform mat4 uModel; uniform vec3 uCam; uniform float uLit[6]; uniform float uTime;
      out vec4 outColor;
      const float R = ${R.toFixed(3)}; const float A = ${A.toFixed(3)};
      const float PI = 3.14159265;
      const float SA[6] = float[6](${[150, 180, 210, 30, 0, 330].map((d) => (-(d * Math.PI) / 180).toFixed(5)).join(",")});
      // crystal, ruby, emerald drops
      const vec3 SC[6] = vec3[6](vec3(.9,.94,1.0), vec3(.86,.08,.17), vec3(.07,.62,.38), vec3(.07,.62,.38), vec3(.86,.08,.17), vec3(.9,.94,1.0));
      const vec3 SILK = vec3(.40, .05, .11);
      vec3 env(vec3 d){
        d = normalize(d);
        vec3 c = mix(vec3(.05,.02,.015), vec3(.34,.2,.09), smoothstep(-.8,.9,d.y));
        c += vec3(1.7,1.4,1.0) * smoothstep(.72,.95, dot(d, normalize(vec3(-.45,.6,.65))));
        c += vec3(1.3,1.0,.72) * smoothstep(.84,.98, dot(d, normalize(vec3(.8,.1,.6))));
        c += vec3(.6,.32,.14) * smoothstep(.55,.95, dot(d, normalize(vec3(.15,-.8,.55))));
        c += vec3(.9,.75,.55) * exp(-pow((d.x + d.y*.35)*5.0, 2.0)) * .45;
        c += vec3(.04,.2,.12) * smoothstep(-.2,-.9,d.z);
        return c;
      }
      vec3 fres(vec3 f0, float c){ return f0 + (1.0 - f0) * pow(1.0 - c, 5.0); }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0.0, 1.0); }
      void main(){
        vec3 n0 = normalize(vObjN);
        vec3 n = n0;
        float phi = atan(vObj.z, vObj.x);
        float rad = length(vObj.xz);
        vec2 p = vObj.xz;
        vec2 tang = vec2(-sin(phi), cos(phi));
        vec2 radial = vec2(cos(phi), sin(phi));
        int kind = 0; // 0 silk thread, 1 gold, 2 stone
        vec3 scol = vec3(0.0); float lit = 0.0; float sk = 0.0; float ao = 1.0;
        float front = smoothstep(.55, .9, n0.y);
        if (front > 0.0) {
          for (int k = 0; k < 6; k++) {
            vec2 rd = vec2(cos(SA[k]), sin(SA[k]));
            vec2 td = vec2(-rd.y, rd.x) * (k % 2 == 0 ? 1.0 : -1.0);
            float rs = .047;
            vec2 o = p - (R * rd - td * rs * .55);
            vec2 q = vec2(dot(o, td), dot(o, rd));
            float d = max(length(q), 1e-5);
            float rr = rs * (1.0 + 2.1 * pow(max(q.x / d, 0.0), 2.2));
            float u = d / rr;
            if (u < 1.0) {
              kind = 2; scol = SC[k]; lit = uLit[k]; sk = float(k);
              vec2 dir = o / d;
              n = normalize(vec3(dir.x * u, sqrt(1.0 - u * u) * 1.4, dir.y * u));
            } else if (d < rr + .026) {
              float t = (d - rr) / .026; vec2 dir = o / d;
              kind = 1; n = normalize(vec3(dir.x * (t - .5) * 1.8, 1.0, dir.y * (t - .5) * 1.8)); ao = .75 + .25 * sin(t * PI);
            }
          }
          if (kind == 0) {
            for (int j = 0; j < 2; j++) {
              float rr = j == 0 ? R - A * .7 : R + A * .7;
              float cnt = j == 0 ? 60.0 : 78.0;
              float cell = fract(phi / (2.0 * PI) * cnt) - .5;
              vec2 o = vec2(cell * (2.0 * PI * rr / cnt), rad - rr);
              float rb = .03; float d = length(o);
              if (d < rb) { kind = 1; float h = sqrt(rb*rb - d*d); vec2 oxz = tang * o.x + radial * o.y; n = normalize(vec3(oxz.x, h * 1.3, oxz.y)); }
              else if (d < rb * 1.35) ao = min(ao, .7);
            }
          }
        }
        // silk thread wraps around the cross-section: radial on the face, along the axis on the walls
        float s = phi / (2.0 * PI) * 300.0;
        float aa = clamp(1.0 - (fwidth(s) - .15) / .35, 0.0, 1.0);
        if (kind == 0) n = normalize(n + vec3(tang.x, 0.0, tang.y) * (fract(s) - .5) * 1.3 * aa);

        vec3 N = normalize(mat3(uModel) * n);
        vec3 V = normalize(uCam - vWorld);
        vec3 Rf = reflect(-V, N);
        float ndv = max(dot(N, V), 0.0);
        vec3 L = normalize(vec3(-.4, .6, .7));
        vec3 col;
        if (kind == 0) {
          vec3 Nw = normalize(mat3(uModel) * n0);
          vec3 Tw = normalize(mat3(uModel) * cross(n0, vec3(tang.x, 0.0, tang.y)));
          vec3 H = normalize(L + V);
          float th = dot(Tw, H); float kk = sqrt(max(0.0, 1.0 - th * th));
          float band = pow(max(dot(Nw, normalize(H - Tw * th + 1e-5)), 0.0), 4.0);
          vec3 sc = pow(SILK, vec3(2.2));
          float groove = mix(1.0, .62 + .38 * pow(sin(fract(s) * PI), .6), aa);
          col = sc * (.16 + .8 * max(dot(N, L) * .5 + .5, 0.0)) * groove;
          col += sc * env(N) * .3;
          col += mix(vec3(1.0), sc * 4.0, .9) * pow(kk, 60.0) * band * .7 * groove;
          col += sc * pow(kk, 12.0) * band * 1.1;
          col *= ao;
        } else if (kind == 1) {
          col = env(Rf) * fres(vec3(1.0, .75, .36), ndv) * ao + vec3(.07, .045, .02) * ao;
        } else {
          vec3 sc = pow(scol, vec3(2.2));
          float dif = max(dot(N, L), 0.0);
          vec3 nq = normalize(floor(N * 2.5 + .5));
          vec3 Rq = reflect(-V, normalize(mix(N, nq, .6)));
          float clear = step(.8, scol.g * scol.r);           // crystal drops are see-through, coloured ones glow
          col = sc * (.12 + .6 * dif) * (.45 + .8 * lit) * (1.0 - clear * .6);
          col += env(Rq) * mix(fres(vec3(.07), ndv) * 1.6, vec3(.55, .6, .7) * (.6 + lit), clear);
          col += clear * vec3(1.6, 1.3, 1.7) * pow(max(dot(normalize(Rq + vec3(.0, .0, .3)), L), 0.0), 24.0) * (.3 + .7 * lit);
          col += sc * lit * .6 * (.75 + .25 * sin(uTime * 2.2 + sk * 1.7));
          col += vec3(1.0, .95, .88) * pow(max(dot(Rf, normalize(vec3(-.3, .5, .8))), 0.0), 80.0) * 2.4;
        }
        col = aces(col * 1.12);
        outColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0);
      }`;

    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    };
    const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return null; }
    gl.useProgram(prog);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = (data, loc, size) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    buf(pos, gl.getAttribLocation(prog, "aPos"), 3);
    buf(nor, gl.getAttribLocation(prog, "aNor"), 3);
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const U = (n) => gl.getUniformLocation(prog, n);
    const uModel = U("uModel"), uVP = U("uViewProj"), uCam = U("uCam"), uLit = U("uLit[0]"), uTime = U("uTime");
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);

    // tiny matrix helpers (column-major)
    const mul = (a, b) => {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
      return o;
    };
    const rotX = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
    const rotY = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
    const rotZ = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
    const scale = (k) => new Float32Array([k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1]);
    const persp = (fov, asp, nr, fr) => {
      const f = 1 / Math.tan(fov / 2), nf = 1 / (nr - fr);
      return new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fr + nr) * nf, -1, 0, 0, 2 * fr * nr * nf, 0]);
    };

    // The SVG ring has radius 150 in a 400 box; the canvas is 130% of the box.
    const FOV = (30 * Math.PI) / 180;
    const ringFrac = (150 / 400) / 0.65;
    const D = R / (ringFrac * Math.tan(FOV / 2));
    let vp;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, IS_SMALL() ? 1.5 : 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      const view = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -D, 1]);
      vp = mul(persp(FOV, w / h, 0.1, 50), view);
    };
    resize();
    new ResizeObserver(() => { resize(); draw(performance.now()); }).observe(canvas);

    const state = { spin: 0, tilt: 0, scale: 1, mx: 0, my: 0, tx: 0, ty: 0 };
    const lit = new Float32Array(6);
    function draw(now) {
      const t = now / 1000;
      state.mx = lerp(state.mx, state.tx, 0.06);
      state.my = lerp(state.my, state.ty, 0.06);
      const wob = REDUCE ? 0 : 1;
      const m = [
        rotX(-state.my * 0.4 + Math.sin(t * 0.5) * 0.05 * wob + state.tilt),
        rotY(state.mx * 0.5 + Math.cos(t * 0.37) * 0.07 * wob),
        rotZ(Math.sin(t * 0.3) * 0.02 * wob),
        scale(state.scale),
        rotX(Math.PI / 2),
        rotY(state.spin),
      ].reduce((a, b) => mul(a, b));
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(uModel, false, m);
      gl.uniformMatrix4fv(uVP, false, vp);
      gl.uniform3f(uCam, 0, 0, D);
      gl.uniform1fv(uLit, lit);
      gl.uniform1f(uTime, t);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    }

    let running = false, visible = false, raf = 0;
    const loop = (now) => { draw(now); if (running) raf = requestAnimationFrame(loop); };
    const start = () => { if (running || REDUCE) return; running = true; raf = requestAnimationFrame(loop); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible && !document.hidden ? start() : stop(); }).observe(canvas);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : visible && start()));
    if (FINE_POINTER) {
      host.closest("section").addEventListener("pointermove", (e) => {
        const r = canvas.getBoundingClientRect();
        state.tx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 1.2), -1, 1);
        state.ty = clamp((e.clientY - (r.top + r.height / 2)) / (r.height * 1.2), -1, 1);
      });
      host.closest("section").addEventListener("pointerleave", () => { state.tx = 0; state.ty = 0; });
    }
    canvas.addEventListener("webglcontextlost", (ev) => { ev.preventDefault(); stop(); host.classList.remove("is-3d"); });

    state.scale = REDUCE ? 1 : 0.001;
    draw(performance.now());
    return {
      setLit(arr) { for (let i = 0; i < 6; i++) lit[i] = arr[i]; if (REDUCE) draw(performance.now()); },
      intro(instant) {
        if (instant) { state.scale = 1; draw(performance.now()); return; }
        gsap.fromTo(state, { spin: -Math.PI * 1.5, tilt: 1.0, scale: 0.55 }, { spin: 0, tilt: 0, scale: 1, duration: 2.6, ease: "expo.out" });
      },
    };
  }

  /* ------------------------------------------------------------------------
     12. PHILOSOPHY — words light up as you scroll
     ------------------------------------------------------------------------ */
  function initPhilosophy() {
    if (REDUCE) return;
    const quote = $("[data-words]");
    const sec = $(".philosophy");
    gsap.fromTo(".philosophy__bg img", { yPercent: -6, scale: 1.12 }, {
      yPercent: 6, scale: 1, ease: "none",
      scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true },
    });
    if (!window.SplitText) return;
    const split = window.SplitText.create(quote, { type: "words", wordsClass: "word" });
    const pinIt = !IS_SMALL();
    gsap.timeline({
      scrollTrigger: pinIt
        ? { trigger: sec, start: "top top", end: "+=90%", pin: true, scrub: 0.5 }
        : { trigger: quote, start: "top 80%", end: "bottom 45%", scrub: 0.5 },
    })
      .fromTo(split.words, { opacity: 0.12, y: 12 }, { opacity: 1, y: 0, stagger: 0.12, ease: "none" })
      .from(".philosophy__ta, .philosophy__cite", { autoAlpha: 0, y: 20, stagger: 0.2 }, ">-0.2");
  }

  /* ------------------------------------------------------------------------
     13. GOLDEN PARTICLES
     ------------------------------------------------------------------------ */
  function initParticles(canvas) {
    const ctx = canvas.getContext("2d");
    const soft = canvas.dataset.particles === "soft";
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sg = sprite.getContext("2d");
    const grd = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,240,200,1)");
    grd.addColorStop(0.18, "rgba(240,205,130,.9)");
    grd.addColorStop(0.45, "rgba(196,154,69,.35)");
    grd.addColorStop(1, "rgba(196,154,69,0)");
    sg.fillStyle = grd;
    sg.fillRect(0, 0, 64, 64);

    let w = 0, h = 0, parts = [], running = false, raf = 0, visible = false;
    const pointer = { x: -9999, y: -9999 };
    const rnd = (a, b) => a + Math.random() * (b - a);
    const spawn = (anywhere) => {
      const depth = Math.random();
      return {
        x: rnd(0, w), y: anywhere ? rnd(0, h) : h + rnd(10, 60),
        r: 0.8 + depth * 2.6, vy: 0.12 + depth * 0.5, sway: rnd(0.3, 1.2), ph: rnd(0, 6.28),
        tw: rnd(0.6, 2.2), a: 0.25 + depth * 0.65, bokeh: Math.random() < (soft ? 0.2 : 0.1), ox: 0,
      };
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(IS_SMALL() ? 45 : 110, Math.round((w * h) / (soft ? 22000 : 15000)));
      parts = Array.from({ length: count }, () => spawn(true));
    };
    const frame = (now) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const p of parts) {
        p.y -= p.vy;
        p.x += Math.sin(now * 0.0005 * p.sway + p.ph) * 0.22;
        const dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < 16000) p.ox += (dx / Math.sqrt(d2 + 1)) * 0.6;
        p.ox *= 0.96;
        if (p.y < -40) Object.assign(p, spawn(false));
        const tw = 0.55 + 0.45 * Math.sin(now * 0.001 * p.tw + p.ph);
        ctx.globalAlpha = p.a * tw * (p.bokeh ? 0.22 : 1);
        const s = p.bokeh ? p.r * 16 : p.r * 6;
        ctx.drawImage(sprite, p.x + p.ox - s / 2, p.y - s / 2, s, s);
      }
      if (running) raf = requestAnimationFrame(frame);
    };
    const start = () => { if (running) return; running = true; raf = requestAnimationFrame(frame); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    resize();
    new ResizeObserver(resize).observe(canvas);
    if (REDUCE) { frame(0); return; }
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible && !document.hidden ? start() : stop(); }).observe(canvas);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : visible && start()));
    if (FINE_POINTER) {
      canvas.parentElement.addEventListener("pointermove", (e) => {
        const r = canvas.getBoundingClientRect();
        pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
      });
      canvas.parentElement.addEventListener("pointerleave", () => { pointer.x = pointer.y = -9999; });
    }
  }

  /* ------------------------------------------------------------------------
     14. CURSOR, MAGNETIC BUTTONS, CARD TILT (mouse/trackpad only)
     ------------------------------------------------------------------------ */
  function initPointerFx() {
    if (!FINE_POINTER || REDUCE) return;
    const cursor = $(".cursor");
    const dot = $(".cursor-dot");
    const label = $("span", cursor);
    const both = [cursor, dot].filter(Boolean);
    const xTo = gsap.quickTo(cursor, "x", { duration: 0.45, ease: "power3" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.45, ease: "power3" });
    const dx = dot ? gsap.quickTo(dot, "x", { duration: 0.08, ease: "power2" }) : () => {};
    const dy = dot ? gsap.quickTo(dot, "y", { duration: 0.08, ease: "power2" }) : () => {};
    const set = (cls, on) => both.forEach((el) => el.classList.toggle(cls, on));
    window.addEventListener("pointermove", (e) => {
      xTo(e.clientX); yTo(e.clientY); dx(e.clientX); dy(e.clientY);
      set("is-active", true);
    }, { passive: true });
    document.addEventListener("pointerleave", () => set("is-active", false));
    window.addEventListener("pointerdown", () => cursor.classList.add("is-down"));
    window.addEventListener("pointerup", () => cursor.classList.remove("is-down"));
    // labelled bubble over pictures, a larger ring over links and buttons, hidden over fields
    const LABELS = { view: "View", explore: "Explore" };
    document.addEventListener("pointerover", (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const lab = t.closest("[data-cursor]");
      const link = t.closest("a, button, label, summary");
      const inner = link && lab && link !== lab && lab.contains(link);
      const showLabel = !!lab && !inner;
      if (showLabel) label.textContent = LABELS[lab.dataset.cursor] || lab.dataset.cursor;
      set("is-view", showLabel);
      set("is-hover", !showLabel && !!link);
      set("is-hidden", !!t.closest("input, textarea, select, .lightbox"));
    });

    $$("[data-magnetic], .header-cta, .chip, .socials .icon-btn").forEach((el) => {
      const strength = el.matches("[data-magnetic], .header-cta") ? 1 : 0.6;
      const mx = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
      const my = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.25 * strength);
        my((e.clientY - r.top - r.height / 2) * 0.35 * strength);
      });
      el.addEventListener("pointerleave", () => { mx(0); my(0); });
    });

    $$("[data-tilt]").forEach((card) => {
      const media = $(".coll-card__media", card);
      gsap.set(media, { transformPerspective: 900 });
      const rx = gsap.quickTo(media, "rotationX", { duration: 0.6, ease: "power3" });
      const ry = gsap.quickTo(media, "rotationY", { duration: 0.6, ease: "power3" });
      card.addEventListener("pointermove", (e) => {
        const r = media.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 10);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
      });
      card.addEventListener("pointerleave", () => { rx(0); ry(0); });
    });
  }

  // Hero: a warm light follows the mouse and the big letters drift at different depths
  function initHeroPointer() {
    if (!FINE_POINTER || REDUCE) return;
    const hero = $(".hero");
    const glow = $(".hero__glow");
    if (!hero || !glow) return;
    gsap.set(glow, { xPercent: -50, yPercent: -50, x: window.innerWidth * 0.62, y: window.innerHeight * 0.45 });
    const gx = gsap.quickTo(glow, "x", { duration: 1.1, ease: "power3" });
    const gy = gsap.quickTo(glow, "y", { duration: 1.1, ease: "power3" });
    let chars = null;
    hero.addEventListener("pointermove", (e) => {
      if (!chars) {
        const depth = [0.7, 1.15, 0.85, 1.3, 0.75];
        chars = $$(".hero__title-main .char").map((c, i) => ({
          x: gsap.quickTo(c, "x", { duration: 1.2, ease: "power3" }),
          y: gsap.quickTo(c, "y", { duration: 1.2, ease: "power3" }),
          d: depth[i % depth.length],
        }));
      }
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      gx(e.clientX - r.left);
      gy(e.clientY - r.top);
      chars.forEach((c) => { c.x(-nx * 46 * c.d); c.y(-ny * 26 * c.d); });
    });
  }

  /* ------------------------------------------------------------------------
     15. WHATSAPP ENQUIRY FORM
     ------------------------------------------------------------------------ */
  function presetEnquiry(topic) {
    const sel = $("#enq-topic");
    if (sel && Array.from(sel.options).some((o) => o.value === topic)) sel.value = topic;
  }
  function initEnquiryForm() {
    const form = $("[data-enquiry]");
    if (!form) return;
    const note = $("[data-enquiry-note]", form);
    if (!digits(BUSINESS.whatsapp)) {
      console.info("Yaras Creations: add your WhatsApp number in the BUSINESS settings at the top of script.js.");
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      if (!name) {
        form.name.focus();
        form.name.setAttribute("aria-invalid", "true");
        note.textContent = "Please add your name so we know who to reply to.";
        return;
      }
      form.name.removeAttribute("aria-invalid");
      const lines = [
        `Hello ${BUSINESS.name},`,
        `My name is ${name}.`,
        `I would like to enquire about: ${form.topic.value}.`,
      ];
      const msg = form.message.value.trim();
      if (msg) lines.push("", msg);
      const link = waLink(lines.join("\n"));
      if (!link) {
        note.textContent = "Our WhatsApp number will be added soon. Please use the other contact details for now.";
        return;
      }
      note.textContent = "Opening WhatsApp…";
      window.open(link, "_blank", "noopener");
    });
  }

  /* ------------------------------------------------------------------------
     16. CINEMATIC LAYER
     ------------------------------------------------------------------------ */
  // The hero stays put while "Our Story" rises over it like a curtain with an arched top.
  // Meanwhile the letters part, the 3D bangles float up and the scene dims.
  function heroScroll() {
    const hero = $(".hero");
    const about = $(".about");
    if (!hero || !about) return;
    const chars = $$(".hero__title-main .char");
    const mid = (chars.length - 1) / 2;
    const tl = gsap.timeline({ defaults: { ease: "none" } });
    tl.fromTo(YC, { heroOut: 0 }, { heroOut: 1 }, 0)
      .fromTo(about, { "--arch": 1 }, { "--arch": 0 }, 0)
      .fromTo(".hero__veil", { opacity: 0 }, { opacity: 0.72 }, 0.1)
      .to(".hero__media", { yPercent: 12 }, 0)
      .to('[data-hero="welcome"]', { yPercent: -180 }, 0)
      .to(".hero__title-sub", { yPercent: -140 }, 0)
      .to(".hero__foot", { yPercent: -30, autoAlpha: 0 }, 0);
    chars.forEach((c, i) => tl.to(c, { xPercent: (i - mid) * 55, scale: 1.08 }, 0));
    ScrollTrigger.create({
      trigger: hero,
      start: "top top",
      end: "bottom top",
      pin: true,
      pinSpacing: false,
      scrub: true,
      animation: tl,
    });
  }

  // Craftsmanship (desktop): the headline holds still and its first image pill opens
  // up to fill the screen, then settles into a framed picture.
  let craftZoomRefresh = null;
  function craftZoom() {
    const sec = $(".craft");
    const head = $(".craft__head", sec);
    const pill = $(".craft__headline .pill", sec);
    const zoom = $(".craft__zoom", sec);
    if (!head || !pill || !zoom) return null;
    sec.classList.add("is-zoom");
    const img = $("img", zoom);
    img.loading = "eager";
    const fromPill = () => {
      const z = zoom.getBoundingClientRect();
      const p = pill.getBoundingClientRect();
      return `inset(${p.top - z.top}px ${z.right - p.right}px ${z.bottom - p.bottom}px ${p.left - z.left}px round ${p.height / 2}px)`;
    };
    const framed = () => {
      const y = window.innerHeight * 0.09, x = window.innerWidth * 0.07;
      return `inset(${y}px ${x}px ${y}px ${x}px round 28px)`;
    };
    const tl = gsap.timeline({ defaults: { ease: "none" } });
    tl.set(zoom, { autoAlpha: 1 }, 0.12)
      .fromTo(zoom, { clipPath: fromPill }, { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.55, ease: "power2.inOut" }, 0.12)
      .fromTo(img, { scale: 1.5 }, { scale: 1, duration: 0.6, ease: "power2.out" }, 0.12)
      .to(zoom, { clipPath: framed, duration: 0.25, ease: "power2.inOut" }, 0.82)
      .to({}, { duration: 0.08 });
    const st = ScrollTrigger.create({
      trigger: head,
      start: "top top",
      end: "+=150%",
      pin: true,
      scrub: 0.6,
      animation: tl,
      invalidateOnRefresh: true,
    });
    craftZoomRefresh = () => { if (st.progress === 0) { tl.invalidate(); st.refresh(); } };
    return () => {
      craftZoomRefresh = null;
      sec.classList.remove("is-zoom");
    };
  }

  // The page colour glides from one section's colour to the next
  function initBgFx() {
    if (REDUCE) return;
    const seq = [
      [".collections", "#571c2b"],
      [".journey", "#1f0a10"],
      [".gallery", "#1c120e"],
      [".why", "#0f3326"],
      [".philosophy", "#1f0a10"],
      [".contact", "#3a1019"],
    ];
    document.documentElement.classList.add("bg-fx");
    gsap.set(document.body, { backgroundColor: seq[0][1] });
    for (let i = 1; i < seq.length; i++) {
      gsap.fromTo(document.body, { backgroundColor: seq[i - 1][1] }, {
        backgroundColor: seq[i][1],
        ease: "none",
        immediateRender: false,
        scrollTrigger: { trigger: seq[i][0], start: "top 80%", end: "top 30%", scrub: true, refreshPriority: -1 },
      });
    }
  }

  // Menu and footer links roll to a gold copy of themselves on hover
  function initRoll() {
    $$(".nav__link, .footer__links a").forEach((a) => {
      if (a.querySelector(".roll")) return;
      const text = a.textContent.trim();
      const roll = document.createElement("span");
      roll.className = "roll";
      const one = document.createElement("span");
      one.textContent = text;
      const two = document.createElement("span");
      two.textContent = text;
      two.setAttribute("aria-hidden", "true");
      roll.append(one, two);
      a.textContent = "";
      a.append(roll);
    });
  }

  // The big outlined YARAS in the footer rises letter by letter
  function initFooterWord() {
    const w = $(".footer__word");
    if (!w || REDUCE || !window.SplitText) return;
    const split = window.SplitText.create(w, { type: "chars" });
    gsap.from(split.chars, {
      yPercent: 100, autoAlpha: 0, stagger: 0.07, duration: 1.5, ease: "expo.out",
      scrollTrigger: { trigger: ".site-footer", start: "top 92%", once: true },
    });
  }

  /* ------------------------------------------------------------------------
     START
     ------------------------------------------------------------------------ */
  initEnquiryForm();
  initGalleryBasics();
  initMenu();
  initRoll();
  $$("[data-particles]").forEach(initParticles);

  // Hero entrance must be ready before the loader opens (it hides hero text first)
  if (!REDUCE) heroIntro = buildHeroIntro();

  initHeader();
  initReveals();
  if (!REDUCE) heroScroll();
  initMarquee();
  initGalleryReveal();
  initWhy();
  initPointerFx();
  initHeroPointer();

  const mm = gsap.matchMedia();
  // (a matchMedia callback only runs while one of its conditions matches, so phones need their own)
  mm.add({ desktop: "(min-width: 900px)", mobile: "(max-width: 899px)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
    const { desktop, reduce } = ctx.conditions;
    const cleanups = [];
    if (reduce) {
      cleanups.push(collectionsMobile());
      journeyMobile();
    } else {
      cleanups.push(desktop ? collectionsDesktop() : collectionsMobile());
      cleanups.push(journeyPinned());
      if (desktop) cleanups.push(craftZoom());
    }
    wake3D();
    return () => cleanups.forEach((fn) => typeof fn === "function" && fn());
  });
  initPhilosophy();
  initBgFx();
  initFooterWord();

  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  fontsReady.then(() => {
    initSplitHeadings();
    ScrollTrigger.refresh();
  });

  runLoader().then(() => {
    if (location.hash && $(location.hash)) setTimeout(() => scrollToTarget(location.hash, true), 50);
    ScrollTrigger.refresh();
  });
  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
