/**
 * Valence Joseph — Interactive Client Logic
 * Handles:
 *  - Centralized config hydration (links, contact info, real photo swap)
 *  - Transparent-to-frosted auto-hide architectural header & subtle hero parallax
 *  - Mobile navigation drawer
 *  - Service row -> Contact form prefill & smooth scroll
 *  - Downloadable .vcf digital business card ("Save My Contact")
 *  - Resend-backed Request a Call Back form submission
 *  - UTM capture (for parish/business card QR codes) & GA4 event tracking
 *  - Privacy & Legal Disclosures accessible modals
 *  - Subtle editorial scroll-reveal animations
 */
(function () {
  "use strict";

  document.documentElement.classList.add("js-enabled");

  const config = window.SITE_CONFIG || {};
  const agent = config.agent || {};
  const photos = config.photos || {};
  const analytics = config.analytics || {};
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // -------------------------------------------------------------------------
  // 1. UTM Capture & GA4 Initialization / Conversion Tracking
  // -------------------------------------------------------------------------
  function captureUtmParams() {
    const params = new URLSearchParams(window.location.search);
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
    const found = {};
    let hasAny = false;

    keys.forEach((key) => {
      const val = params.get(key);
      if (val) {
        found[key] = val.slice(0, 100);
        hasAny = true;
      }
    });

    if (hasAny) {
      try {
        sessionStorage.setItem("vj_utm", JSON.stringify(found));
      } catch {
        // Ignore private browsing storage restrictions
      }
      return found;
    }

    try {
      const saved = sessionStorage.getItem("vj_utm");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  }

  const activeUtm = captureUtmParams();

  function initGA4() {
    const id = analytics.ga4MeasurementId;
    if (!id) return;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", id, { anonymize_ip: true });
  }

  function trackEvent(eventName, params = {}) {
    const payload = { ...activeUtm, ...params };
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, payload);
    }
    if (analytics.debugConsole) {
      console.info("[Analytics]", eventName, payload);
    }
  }

  initGA4();

  // -------------------------------------------------------------------------
  // 2. Hydrate Links, Contact Details & Optional Authentic Photos from config.js
  // -------------------------------------------------------------------------
  function hydrateFromConfig() {
    if (agent.phoneHref) {
      document.querySelectorAll('[data-bind="phone-link"]').forEach((el) => {
        el.setAttribute("href", `tel:${agent.phoneHref}`);
      });
    }
    if (agent.phoneDisplay) {
      document.querySelectorAll('[data-bind="phone-text"]').forEach((el) => {
        el.textContent = agent.phoneDisplay;
      });
    }
    if (agent.email) {
      document.querySelectorAll('[data-bind="email-link"]').forEach((el) => {
        el.setAttribute("href", `mailto:${agent.email}`);
      });
      document.querySelectorAll('[data-bind="email-text"]').forEach((el) => {
        el.textContent = agent.email;
      });
    }
    if (agent.bookingUrl) {
      document.querySelectorAll('[data-bind="booking-link"]').forEach((el) => {
        el.setAttribute("href", agent.bookingUrl);
        if (agent.bookingOpensNewTab && /^https?:\/\//i.test(agent.bookingUrl)) {
          el.setAttribute("target", "_blank");
          el.setAttribute("rel", "noopener noreferrer");
        }
      });
    }
    if (agent.linkedinUrl) {
      document.querySelectorAll('[data-bind="linkedin-link"]').forEach((el) => {
        el.setAttribute("href", agent.linkedinUrl);
      });
    }
    if (agent.agencyProfileUrl) {
      document.querySelectorAll('[data-bind="agency-link"]').forEach((el) => {
        el.setAttribute("href", agent.agencyProfileUrl);
      });
    }
    if (agent.kofcWebsiteUrl) {
      document.querySelectorAll('[data-bind="kofc-link"]').forEach((el) => {
        el.setAttribute("href", agent.kofcWebsiteUrl);
      });
    }

    // Swap sample portraits automatically if real photography paths are configured
    if (photos.headshot) {
      const alt = photos.headshotAlt || agent.fullName || "Valence Joseph";
      const isPngCutout = /\.png(\?|$)/i.test(photos.headshot);

      const desktopSlot = document.querySelector('[data-photo-slot="headshot-desktop"]');
      if (desktopSlot) {
        const cls = isPngCutout ? "arch-hero__cutout" : "arch-hero__custom-photo";
        desktopSlot.innerHTML = `<img src="${photos.headshot}" alt="${alt}" class="${cls}" />`;
      }

      const mobileSlot = document.querySelector('[data-photo-slot="headshot-mobile"]');
      if (mobileSlot) {
        const cls = isPngCutout
          ? "arch-hero__mport-img"
          : "w-[260px] aspect-[3/4] object-cover object-top border border-white/15 shadow-2xl";
        mobileSlot.innerHTML = `<img src="${photos.headshot}" alt="${alt}" class="${cls}" />`;
      }

      const thumbSlot = document.querySelector('[data-photo-slot="headshot-thumb"]');
      if (thumbSlot) {
        thumbSlot.innerHTML = `<img src="${photos.headshot}" alt="${alt}" class="h-full w-full object-cover object-top" />`;
      }
    }

    if (photos.familyOrCommunity) {
      const el = document.querySelector('[data-photo-slot="family"]');
      if (el) {
        el.innerHTML = `<img src="${photos.familyOrCommunity}" alt="${photos.familyOrCommunityAlt || "Valence Joseph with family and community"}" class="h-full w-full object-cover" />`;
      }
    }
  }

  hydrateFromConfig();

  // Bind click tracking on declarative [data-track] links
  document.querySelectorAll("[data-track]").forEach((el) => {
    el.addEventListener("click", () => {
      const eventName = el.getAttribute("data-track");
      if (eventName) {
        trackEvent(eventName, {
          link_text: (el.textContent || "").trim().slice(0, 60),
        });
      }
    });
  });

  // -------------------------------------------------------------------------
  // 3. Hero Entrance, Subtle Parallax & Transparent-to-Frosted Auto-Hide Header
  // -------------------------------------------------------------------------
  const heroSection = document.getElementById("top");
  const heroBg = document.getElementById("hero-parallax-bg");
  const siteHeader = document.getElementById("site-header");
  const menuToggle = document.getElementById("mobile-menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const iconOpen = document.getElementById("menu-icon-open");
  const iconClose = document.getElementById("menu-icon-close");

  if (heroSection) {
    requestAnimationFrame(() => {
      heroSection.classList.add("is-ready");
    });
  }

  let lastScrollY = window.scrollY || 0;
  let scrollTicking = false;

  function updateHeaderAndParallax() {
    const y = window.scrollY || 0;
    const menuOpen = menuToggle && menuToggle.getAttribute("aria-expanded") === "true";

    if (siteHeader) {
      if (y > 40 || menuOpen) {
        siteHeader.classList.remove("is-light");
        siteHeader.classList.add("is-solid");
      } else {
        siteHeader.classList.add("is-light");
        siteHeader.classList.remove("is-solid");
      }

      if (!menuOpen && y > 180 && y - lastScrollY > 8) {
        siteHeader.classList.add("is-hidden");
      } else if (y < lastScrollY - 4 || y <= 140 || menuOpen) {
        siteHeader.classList.remove("is-hidden");
      }
    }

    if (heroBg && !prefersReducedMotion && window.innerWidth >= 1024 && y < window.innerHeight * 1.3) {
      const offset = Math.min(y * 0.14, 90);
      heroBg.style.transform = `translate3d(0, ${offset}px, 0) scale(1)`;
    }

    lastScrollY = y;
    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateHeaderAndParallax);
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  updateHeaderAndParallax();

  // -------------------------------------------------------------------------
  // 4. Mobile Navigation Drawer
  // -------------------------------------------------------------------------
  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.classList.toggle("hidden", !isOpen);
    if (iconOpen) iconOpen.classList.toggle("hidden", isOpen);
    if (iconClose) iconClose.classList.toggle("hidden", !isOpen);
    updateHeaderAndParallax();
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    mobileMenu.querySelectorAll(".mobile-nav-link").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    });
  }

  // -------------------------------------------------------------------------
  // 5. Service Row Click -> Smooth Scroll + Auto-Select Topic in Form
  // -------------------------------------------------------------------------
  const topicSelect = document.getElementById("field-topic");
  const nameInput = document.getElementById("field-full-name");
  const contactCard = document.getElementById("callback-form-card");

  document.querySelectorAll("[data-service-topic]").forEach((card) => {
    card.addEventListener("click", () => {
      const topic = card.getAttribute("data-service-topic");
      if (topicSelect && topic) {
        topicSelect.value = topic;
      }
      if (contactCard) {
        contactCard.scrollIntoView({ behavior: "smooth", block: "start" });
        setTimeout(() => {
          if (nameInput) nameInput.focus({ preventScroll: true });
        }, 500);
      }
    });
  });

  // -------------------------------------------------------------------------
  // 6. Save My Contact (.vcf Digital Business Card Download)
  // -------------------------------------------------------------------------
  function downloadVCard() {
    const vcfLines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${agent.lastName || "Joseph"};${agent.firstName || "Valence"};;;`,
      `FN:${agent.fullName || "Valence Joseph"}`,
      `ORG:Knights of Columbus;${agent.agency || "Bouvier Agency"}`,
      `TITLE:${agent.title || "Knights of Columbus Field Agent"}`,
      `TEL;TYPE=WORK,VOICE:${agent.phoneHref || "+17805550194"}`,
      `EMAIL;TYPE=PREF,INTERNET:${agent.email || "Valence.Joseph@kofc.org"}`,
      `URL:${agent.domain || "https://valencejoseph.ca"}`,
      `ADR;TYPE=WORK:;;${agent.serviceAreas || "Edmonton, Bonnyville & Cold Lake"};;AB;;Canada`,
      `NOTE:${agent.designation || "2026 MDRT Member"} | Serving Catholic families in ${agent.serviceAreasFull || "Edmonton, Bonnyville & Cold Lake, Alberta"}.`,
      "END:VCARD",
    ];

    const blob = new Blob([vcfLines.join("\r\n")], {
      type: "text/vcard;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Valence-Joseph-Knights-of-Columbus.vcf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    trackEvent("download_vcard");
  }

  document.querySelectorAll('[data-action="download-vcard"]').forEach((btn) => {
    btn.addEventListener("click", downloadVCard);
  });

  // -------------------------------------------------------------------------
  // 7. Request a Call Back Form (Resend Serverless API)
  // -------------------------------------------------------------------------
  const form = document.getElementById("callback-form");
  const statusEl = document.getElementById("form-status");
  const submitBtn = document.getElementById("form-submit-btn");
  const submitLabel = document.getElementById("form-submit-label");

  function showFormStatus(type, message) {
    if (!statusEl) return;
    statusEl.classList.remove(
      "hidden",
      "bg-emerald-50",
      "text-emerald-900",
      "border",
      "border-emerald-200",
      "bg-red-50",
      "text-red-900",
      "border-red-200",
      "bg-amber-50",
      "text-amber-900",
      "border-amber-200"
    );

    if (type === "success") {
      statusEl.classList.add("bg-emerald-50", "text-emerald-900", "border", "border-emerald-200");
    } else if (type === "warning") {
      statusEl.classList.add("bg-amber-50", "text-amber-900", "border", "border-amber-200");
    } else {
      statusEl.classList.add("bg-red-50", "text-red-900", "border", "border-red-200");
    }

    statusEl.textContent = message;
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const fullName = form.fullName.value.trim();
      const email = form.email.value.trim();
      const phone = form.phone.value.trim();
      const topic = form.topic.value.trim();
      const message = form.message.value.trim();
      const consent = form.consent.checked;
      const website = form.website ? form.website.value.trim() : "";

      if (fullName.length < 2) {
        showFormStatus("error", "Please enter your full name so Valence knows who to ask for.");
        form.fullName.focus();
        return;
      }

      if (phone.replace(/\D/g, "").length < 7) {
        showFormStatus("error", "Please enter a valid phone number where Valence can reach you.");
        form.phone.focus();
        return;
      }

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormStatus("error", "Please enter a valid email address, or leave it blank.");
        form.email.focus();
        return;
      }

      if (!consent) {
        showFormStatus("error", "Please check the box confirming you agree to be contacted.");
        form.consent.focus();
        return;
      }

      // Guard if opened directly via file:// instead of a web server
      if (window.location.protocol === "file:") {
        showFormStatus(
          "warning",
          "Form validation passed! To send live emails via Resend, run the site with `node server.mjs` or deploy to Cloudflare Pages / Vercel with RESEND_API_KEY configured."
        );
        return;
      }

      submitBtn.disabled = true;
      submitLabel.textContent = "Sending Request...";

      try {
        const endpoint = (config.api && config.api.callbackEndpoint) || "/api/callback";
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName,
            email,
            phone,
            topic,
            message,
            consent,
            website,
            utm: activeUtm,
          }),
        });

        const data = await res.json().catch(() => ({}));

        if ((res.status === 404 || res.status === 405) && window.location.hostname.endsWith("github.io")) {
          form.reset();
          showFormStatus(
            "warning",
            "Preview mode: Your inquiry details were validated. Live email delivery via Resend activates automatically once deployed to Cloudflare Pages or Vercel."
          );
          trackEvent("generate_lead", { topic: topic || "unspecified", preview: true });
          return;
        }

        if (!res.ok || !data.ok) {
          showFormStatus(
            "error",
            data.error ||
              "We couldn't submit your request right now. Please call or email Valence directly."
          );
          return;
        }

        form.reset();
        showFormStatus(
          "success",
          data.message || "Thank you! Your callback request has been received and Valence will be in touch soon."
        );
        trackEvent("generate_lead", { topic: topic || "unspecified" });
      } catch {
        showFormStatus(
          "error",
          "Unable to reach the server. Please call or email Valence directly."
        );
      } finally {
        submitBtn.disabled = false;
        submitLabel.textContent = "Request a Call Back";
      }
    });
  }

  // -------------------------------------------------------------------------
  // 8. Accessible Compliance Modals (Privacy Policy & Legal Disclosures)
  // -------------------------------------------------------------------------
  document.querySelectorAll("[data-open-modal]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const id = trigger.getAttribute("data-open-modal");
      const modal = id && document.getElementById(id);
      if (modal && typeof modal.showModal === "function") {
        modal.showModal();
      }
    });
  });

  document.querySelectorAll("dialog").forEach((modal) => {
    modal.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => modal.close());
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.close();
    });
  });

  // -------------------------------------------------------------------------
  // 9. Editorial Scroll Reveal (IntersectionObserver)
  // -------------------------------------------------------------------------
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();
