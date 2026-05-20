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

let mouseX = 0;
let mouseY = 0;
let cursorX = 0;
let cursorY = 0;

function handleHeaderScroll() {
  if (!header) return;

  if (window.scrollY > 24) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
}

function toggleMobileMenu() {
  if (!menuToggle || !mobileMenu) return;

  menuToggle.classList.toggle("open");
  mobileMenu.classList.toggle("open");

  const isOpen = mobileMenu.classList.contains("open");
  menuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");

  document.body.style.overflow = isOpen ? "hidden" : "";
}

function closeMobileMenu() {
  if (!menuToggle || !mobileMenu) return;

  menuToggle.classList.remove("open");
  mobileMenu.classList.remove("open");
  menuToggle.setAttribute("aria-label", "Abrir menú");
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

function initRevealAnimations() {
  if (!revealElements.length) return;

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

function initCustomCursor() {
  if (!cursor) return;

  const interactiveElements = document.querySelectorAll(
    "a, button, input, textarea, select, .service-card, .gallery-item"
  );

  window.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
  });

  function animateCursor() {
    cursorX += (mouseX - cursorX) * 0.18;
    cursorY += (mouseY - cursorY) * 0.18;

    cursor.style.left = `${cursorX}px`;
    cursor.style.top = `${cursorY}px`;

    requestAnimationFrame(animateCursor);
  }

  animateCursor();

  interactiveElements.forEach((element) => {
    element.addEventListener("mouseenter", () => {
      cursor.classList.add("active");
    });

    element.addEventListener("mouseleave", () => {
      cursor.classList.remove("active");
    });
  });

  document.addEventListener("mouseleave", () => {
    cursor.style.opacity = "0";
  });

  document.addEventListener("mouseenter", () => {
    cursor.style.opacity = "1";
  });
}

function initParallaxCards() {
  if (!parallaxCards.length) return;

  parallaxCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;

      card.style.transform = `
        perspective(900px)
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        scale(1.015)
      `;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateX(0) rotateY(0) scale(1)";
    });
  });
}

function initGalleryFilters() {
  if (!filterButtons.length || !galleryItems.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter;

      filterButtons.forEach((btn) => {
        btn.classList.remove("active");
      });

      button.classList.add("active");

      galleryItems.forEach((item) => {
        const itemCategory = item.dataset.category;
        const shouldShow = selectedFilter === "all" || itemCategory === selectedFilter;

        item.classList.toggle("hidden", !shouldShow);

        if (shouldShow) {
          item.animate(
            [
              { opacity: 0, transform: "translateY(18px) scale(0.98)" },
              { opacity: 1, transform: "translateY(0) scale(1)" },
            ],
            {
              duration: 420,
              easing: "ease-out",
            }
          );
        }
      });
    });
  });
}

function setError(field, message) {
  const formGroup = field.closest(".form-group");
  const errorMessage = formGroup.querySelector(".error-message");

  field.classList.add("error");

  if (errorMessage) {
    errorMessage.textContent = message;
  }
}

function clearError(field) {
  const formGroup = field.closest(".form-group");
  const errorMessage = formGroup.querySelector(".error-message");

  field.classList.remove("error");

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
    setError(message, "Contame un poco más tu idea.");
    isValid = false;
  }

  return isValid;
}

function buildWhatsAppMessage() {
  const name = bookingForm.querySelector("#name").value.trim();
  const service = bookingForm.querySelector("#service").value;
  const message = bookingForm.querySelector("#message").value.trim();

  const serviceLabels = {
    tattoo: "Tatuaje",
    workshop: "Taller",
    art: "Obra / arte",
  };

  return `Hola Tu Guaina, soy ${name}. Quiero consultar por: ${serviceLabels[service]}. Mi idea es: ${message}`;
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

    if (!validateBookingForm()) return;

    const whatsappNumber = "5490000000000";
    const text = encodeURIComponent(buildWhatsAppMessage());
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${text}`;

    if (formSuccess) {
      formSuccess.classList.add("show");
    }

    window.open(whatsappUrl, "_blank");

    bookingForm.reset();

    setTimeout(() => {
      if (formSuccess) {
        formSuccess.classList.remove("show");
      }
    }, 4500);
  });
}

function initMagneticButtons() {
  const buttons = document.querySelectorAll(".btn");

  buttons.forEach((button) => {
    button.addEventListener("mousemove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;

      button.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px)`;
    });

    button.addEventListener("mouseleave", () => {
      button.style.transform = "translate(0, 0)";
    });
  });
}

function initScrollProgress() {
  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  document.body.appendChild(progress);

  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progressWidth = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    progress.style.width = `${progressWidth}%`;
  });
}

function initSectionActiveLinks() {
  const sections = document.querySelectorAll("section[id]");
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

function duplicateMarqueeContent() {
  const marqueeTrack = document.querySelector(".marquee-track");

  if (!marqueeTrack) return;

  marqueeTrack.innerHTML += marqueeTrack.innerHTML;
}

function initPageLoaded() {
  document.body.classList.add("loaded");
}

window.addEventListener("scroll", handleHeaderScroll);

document.addEventListener("DOMContentLoaded", () => {
  initPageLoaded();
  handleHeaderScroll();
  initMobileMenu();
  initRevealAnimations();
  initCustomCursor();
  initParallaxCards();
  initGalleryFilters();
  initBookingForm();
  initMagneticButtons();
  initScrollProgress();
  initSectionActiveLinks();
  duplicateMarqueeContent();
});