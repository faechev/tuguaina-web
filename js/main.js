/* ============================================================
   TU GUAINA — MAIN SCRIPT
   ============================================================ */

const WHATSAPP_NUMBER = "5493764100192";
const WHATSAPP_DEFAULT_MESSAGE = "Hola Tu Guaina! Quiero hacer una consulta.";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouchDevice = window.matchMedia("(hover: none)").matches;

const header = document.querySelector("#siteHeader");
const menuToggle = document.querySelector("#menuToggle");
const mobileMenu = document.querySelector("#mobileMenu");
const mobileLinks = document.querySelectorAll(".mobile-menu a");
const cursor = document.querySelector(".custom-cursor");
const revealElements = document.querySelectorAll(".reveal");
const parallaxCards = document.querySelectorAll(".parallax-card");
const filterButtons = document.querySelectorAll(".filter-btn");
const galleryItems = document.querySelectorAll(".gallery-item");
const bookingForm = document.querySelector("#bookingForm");
const formSuccess = document.querySelector("#formSuccess");
const backToTopBtn = document.querySelector("#backToTop");
const footerYear = document.querySelector("#footerYear");

/* ============================================================
   WHATSAPP HELPER
   ============================================================ */

function buildWhatsAppUrl(message) {
  const text = encodeURIComponent(message || WHATSAPP_DEFAULT_MESSAGE);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

function initWhatsAppLinks() {
  const waLinks = document.querySelectorAll("[data-wa-message]");

  waLinks.forEach((link) => {
    const message = link.dataset.waMessage;
    link.setAttribute("href", buildWhatsAppUrl(message));
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  });
}

/* ============================================================
   HEADER SCROLL (rAF-throttled)
   ============================================================ */

let scrollTicking = false;

function handleHeaderScroll() {
  if (!header) return;

  const scrolled = window.scrollY > 24;
  header.classList.toggle("scrolled", scrolled);

  if (backToTopBtn) {
    backToTopBtn.classList.toggle("visible", window.scrollY > 600);
  }

  const progress = document.querySelector(".scroll-progress");
  if (progress) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progressWidth = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    progress.style.width = `${progressWidth}%`;
  }
}

function onScroll() {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(() => {
    handleHeaderScroll();
    scrollTicking = false;
  });
}

/* ============================================================
   MOBILE MENU
   ============================================================ */

function toggleMobileMenu() {
  if (!menuToggle || !mobileMenu) return;

  const isOpen = mobileMenu.classList.toggle("open");
  menuToggle.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
  mobileMenu.setAttribute("aria-hidden", String(!isOpen));
  document.body.style.overflow = isOpen ? "hidden" : "";
}

function closeMobileMenu() {
  if (!menuToggle || !mobileMenu) return;

  menuToggle.classList.remove("open");
  mobileMenu.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menú");
  mobileMenu.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function initMobileMenu() {
  if (!menuToggle) return;

  menuToggle.addEventListener("click", toggleMobileMenu);

  mobileLinks.forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu();
    }
  });
}

/* ============================================================
   REVEAL ANIMATIONS
   ============================================================ */

function initRevealAnimations() {
  if (!revealElements.length) return;

  if (prefersReducedMotion) {
    revealElements.forEach((el) => el.classList.add("visible"));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.16,
      rootMargin: "0px 0px -60px 0px",
    }
  );

  revealElements.forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index * 0.04, 0.22)}s`;
    revealObserver.observe(element);
  });
}

/* ============================================================
   CUSTOM CURSOR (desktop, hover-capable only)
   ============================================================ */

function initCustomCursor() {
  if (!cursor || prefersReducedMotion || isTouchDevice) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const interactiveSelector = "a, button, input, textarea, select, .service-card, .gallery-item, summary";
  let mouseX = 0;
  let mouseY = 0;
  let cursorX = 0;
  let cursorY = 0;
  let rafId = null;

  function animate() {
    cursorX += (mouseX - cursorX) * 0.22;
    cursorY += (mouseY - cursorY) * 0.22;
    cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;
    rafId = requestAnimationFrame(animate);
  }

  window.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    if (rafId === null) animate();
  });

  document.querySelectorAll(interactiveSelector).forEach((element) => {
    element.addEventListener("mouseenter", () => cursor.classList.add("active"));
    element.addEventListener("mouseleave", () => cursor.classList.remove("active"));
  });

  document.addEventListener("mouseleave", () => {
    cursor.style.opacity = "0";
  });

  document.addEventListener("mouseenter", () => {
    cursor.style.opacity = "1";
  });
}

/* ============================================================
   PARALLAX CARDS
   ============================================================ */

function initParallaxCards() {
  if (!parallaxCards.length || prefersReducedMotion || isTouchDevice) return;

  parallaxCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = Math.max(-5, Math.min(5, ((y - centerY) / centerY) * -4));
      const rotateY = Math.max(-5, Math.min(5, ((x - centerX) / centerX) * 4));

      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.012)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateX(0) rotateY(0) scale(1)";
    });
  });
}

/* ============================================================
   GALLERY FILTERS
   ============================================================ */

function initGalleryFilters() {
  if (!filterButtons.length || !galleryItems.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter;

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      galleryItems.forEach((item) => {
        const itemCategory = item.dataset.category;
        const shouldShow = selectedFilter === "all" || itemCategory === selectedFilter;
        item.classList.toggle("hidden", !shouldShow);
      });
    });
  });
}

/* ============================================================
   BOOKING FORM
   ============================================================ */

function setError(field, message) {
  const formGroup = field.closest(".form-group");
  if (!formGroup) return;
  const errorMessage = formGroup.querySelector(".error-message");

  field.classList.add("error");
  field.setAttribute("aria-invalid", "true");

  if (errorMessage) {
    errorMessage.textContent = message;
  }
}

function clearError(field) {
  const formGroup = field.closest(".form-group");
  if (!formGroup) return;
  const errorMessage = formGroup.querySelector(".error-message");

  field.classList.remove("error");
  field.removeAttribute("aria-invalid");

  if (errorMessage) {
    errorMessage.textContent = "";
  }
}

function validateBookingForm() {
  const name = bookingForm.querySelector("#name");
  const service = bookingForm.querySelector("#service");
  const message = bookingForm.querySelector("#message");

  let isValid = true;

  [name, service, message].forEach(clearError);

  if (name.value.trim().length < 2) {
    setError(name, "Escribí tu nombre.");
    isValid = false;
  }

  if (!service.value) {
    setError(service, "Seleccioná una opción.");
    isValid = false;
  }

  if (message.value.trim().length < 10) {
    setError(message, "Contame un poco más tu idea (mín. 10 caracteres).");
    isValid = false;
  }

  return isValid;
}

function buildFormWhatsAppMessage() {
  const name = bookingForm.querySelector("#name").value.trim();
  const phone = bookingForm.querySelector("#phone").value.trim();
  const service = bookingForm.querySelector("#service").value;
  const message = bookingForm.querySelector("#message").value.trim();

  const serviceLabels = {
    tattoo: "Tatuaje",
    workshop: "Taller",
    art: "Obra / arte",
  };

  let body = `Hola Tu Guaina! Soy ${name}.\n`;
  body += `Quiero consultar por: ${serviceLabels[service] || service}.\n`;
  body += `\nMi idea: ${message}`;

  if (phone) {
    body += `\n\nTel: ${phone}`;
  }

  return body;
}

function initBookingForm() {
  if (!bookingForm) return;

  const fields = bookingForm.querySelectorAll("input, textarea, select");

  fields.forEach((field) => {
    field.addEventListener("input", () => clearError(field));
    field.addEventListener("change", () => clearError(field));
  });

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    // Honeypot — silently abort if filled
    const honeypot = bookingForm.querySelector("#website");
    if (honeypot && honeypot.value.trim() !== "") return;

    if (!validateBookingForm()) return;

    const whatsappUrl = buildWhatsAppUrl(buildFormWhatsAppMessage());

    if (formSuccess) {
      formSuccess.classList.add("show");
    }

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    bookingForm.reset();

    setTimeout(() => {
      if (formSuccess) {
        formSuccess.classList.remove("show");
      }
    }, 4500);
  });
}

/* ============================================================
   MAGNETIC BUTTONS (subtle, desktop only)
   ============================================================ */

function initMagneticButtons() {
  if (prefersReducedMotion || isTouchDevice) return;

  document.querySelectorAll(".btn").forEach((button) => {
    button.addEventListener("mousemove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;

      button.style.transform = `translate(${x * 0.08}px, ${y * 0.12}px)`;
    });

    button.addEventListener("mouseleave", () => {
      button.style.transform = "";
    });
  });
}

/* ============================================================
   SECTION ACTIVE LINK HIGHLIGHTING
   ============================================================ */

function initSectionActiveLinks() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".desktop-nav a, .mobile-menu a");

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const sectionId = entry.target.getAttribute("id");

        navLinks.forEach((link) => {
          const href = link.getAttribute("href");
          link.classList.toggle("active", href === `#${sectionId}`);
        });
      });
    },
    {
      threshold: 0.42,
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ============================================================
   MARQUEE — duplicate content for seamless loop
   ============================================================ */

function duplicateMarqueeContent() {
  const marqueeTrack = document.querySelector(".marquee-track");
  if (!marqueeTrack) return;
  marqueeTrack.innerHTML += marqueeTrack.innerHTML;
}

/* ============================================================
   BACK TO TOP
   ============================================================ */

function initBackToTop() {
  if (!backToTopBtn) return;

  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });
}

/* ============================================================
   SCROLL PROGRESS BAR
   ============================================================ */

function initScrollProgress() {
  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);
}

/* ============================================================
   FOOTER YEAR
   ============================================================ */

function initFooterYear() {
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }
}

/* ============================================================
   PAGE LOADED
   ============================================================ */

function initPageLoaded() {
  document.body.classList.add("loaded");
}

/* ============================================================
   BOOT
   ============================================================ */

window.addEventListener("scroll", onScroll, { passive: true });

document.addEventListener("DOMContentLoaded", () => {
  initPageLoaded();
  initWhatsAppLinks();
  initScrollProgress();
  handleHeaderScroll();
  initMobileMenu();
  initRevealAnimations();
  initCustomCursor();
  initParallaxCards();
  initGalleryFilters();
  initBookingForm();
  initMagneticButtons();
  initSectionActiveLinks();
  duplicateMarqueeContent();
  initBackToTop();
  initFooterYear();
});
