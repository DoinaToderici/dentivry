document.addEventListener("DOMContentLoaded", () => {
  const scrollTopButton = document.querySelector("[data-scroll-top]");
  const toggleScrollTop = () => {
    if (!scrollTopButton) {
      return;
    }
    if (window.scrollY > 120) {
      scrollTopButton.classList.add("is-visible");
    } else {
      scrollTopButton.classList.remove("is-visible");
    }
  };

  window.addEventListener("scroll", toggleScrollTop, { passive: true });
  toggleScrollTop();

  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");
  const pageBody = document.body;

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.toggle("mobile-menu-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      if (pageBody) {
        pageBody.classList.toggle("mobile-menu-active", isOpen);
      }
    });

    const mobileLinks = mobileMenu.querySelectorAll("a[href^=\"#\"]");
    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("mobile-menu-open");
        menuToggle.setAttribute("aria-expanded", "false");
        if (pageBody) {
          pageBody.classList.remove("mobile-menu-active");
        }
      });
    });
  }

  if (typeof Swiper === "undefined") {
    return;
  }

  new Swiper(".mySwiper", {
    slidesPerView: 1,
    spaceBetween: 8,
    loop: true,
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
    breakpoints: {
      640: {
        slidesPerView: 2,
        spaceBetween: 12,
      },
      1024: {
        slidesPerView: 3,
        spaceBetween: 16,
      },
    },
  });

});
