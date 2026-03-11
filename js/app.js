document.addEventListener("DOMContentLoaded", () => {
  const mainContent = document.querySelector("main");
  const pageBody = document.body;
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");

  // --- Functions ---

  const initSwiper = () => {
    if (typeof Swiper === "undefined") return;

    // Destroy existing swipers if any to avoid duplicates
    const swiperContainers = document.querySelectorAll('.mySwiper');
    swiperContainers.forEach(el => {
      if (el.swiper) el.swiper.destroy(true, true);
    });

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
  };

  const updateActiveLinks = (path) => {
    const filename = path.split('/').pop() || 'index.html';
    const allLinks = document.querySelectorAll("nav a, [data-mobile-menu] a");
    const servicePages = ['implantologie.html', 'prothese.html', 'eclaircissement.html', 'orthodontie.html', 'pedodontie.html'];

    allLinks.forEach(link => {
      const href = link.getAttribute('href');

      // On compare le href avec le nom de fichier actuel
      if (href === filename || (filename === 'index.html' && href === '#')) {
        link.classList.remove('text-black/70', 'text-black/60');
        link.classList.add('text-[#c08e2c]');
      } else if (href && href.includes('#services-section') && servicePages.includes(filename)) {
        // Garder "Services" actif si on est sur une page de service
        link.classList.remove('text-black/70');
        link.classList.add('text-[#c08e2c]');
      } else if (href && !href.startsWith('http') && !href.startsWith('tel:') && !href.startsWith('mailto:')) {
        link.classList.remove('text-[#c08e2c]');
        if (link.closest('.pl-4')) {
          link.classList.add('text-black/60');
        } else {
          link.classList.add('text-black/70');
        }
      }
    });
  };

  // --- Helper Functions ---
  const smoothScrollTo = (target) => {
    if (!target) return;
    const header = document.querySelector('header .fixed');
    const headerHeight = header ? header.offsetHeight : 0;
    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  };

  const handleNavigation = async (url, pushState = true) => {
    try {
      // Masquer le menu déroulant avant la navigation
      const dropdown = document.querySelector(".group .group-hover\\:block, .group [class*='group-hover:block']");
      if (dropdown) {
        dropdown.classList.add("force-hidden");
        dropdown.style.display = "none";
      }

      // Pour éviter les problèmes avec fetch sur des chemins relatifs bizarres
      const targetUrl = url.startsWith('/') ? url : `/${url}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Page not found");

      const html = await response.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");

      const newMain = doc.querySelector("main");
      const newTitle = doc.title;

      if (newMain && mainContent) {
        mainContent.innerHTML = newMain.innerHTML;
        document.title = newTitle;

        if (pushState) {
          history.pushState({ url }, newTitle, url);
        }

        updateActiveLinks(url);
        initSwiper();
        // window.scrollTo(0, 0); // Commenté pour permettre le scroll vers l'ancre si nécessaire
        if (!url.includes("#")) {
          window.scrollTo(0, 0);
        }

        // Fermer le menu mobile si ouvert
        if (mobileMenu) {
          mobileMenu.classList.remove("mobile-menu-open");
          if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
          if (pageBody) pageBody.classList.remove("mobile-menu-active");
        }
      }
    } catch (error) {
      console.error("Navigation error:", error);
      // Fallback vers la navigation classique en cas d'erreur
      window.location.href = url;
    }
  };

  // --- Event Listeners ---

  // Gestion des clics sur les liens
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link) return;

    // Gestion de la disparition du sous-menu Services
    const dropdown = document.querySelector(".group .group-hover\\:block, .group [class*='group-hover:block']");
    if (dropdown) {
      const hrefAttr = link.getAttribute("href");
      const isServiceLink = hrefAttr && (hrefAttr.includes("#services-section") || link.closest(".group .group-hover\\:block") || link.closest(".group [class*='group-hover:block']"));
      if (isServiceLink) {
        dropdown.classList.add("force-hidden");
        // Forcer le masquage immédiat
        dropdown.style.display = "none";

        // S'assurer que le menu mobile se ferme aussi
        if (mobileMenu && mobileMenu.classList.contains("mobile-menu-open")) {
          mobileMenu.classList.remove("mobile-menu-open");
          if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
          if (pageBody) pageBody.classList.remove("mobile-menu-active");
        }
      }
    }

    const href = link.getAttribute("href");
    const target = link.getAttribute("target");

    // Intercepter uniquement les liens internes qui ne sont pas des ancres ou des liens spéciaux
    if (href && !href.startsWith("http") && !href.startsWith("tel:") && !href.startsWith("mailto:") && target !== "_blank") {
      // Masquer le menu déroulant lors d'un clic sur un lien interne
      const dropdown = document.querySelector(".group .group-hover\\:block, .group [class*='group-hover:block']");
      if (dropdown) {
        dropdown.classList.add("force-hidden");
        dropdown.style.display = "none";
      }

      if (href.includes("#")) {
        const [path, hash] = href.split("#");
        const currentPath = window.location.pathname.split("/").pop() || "index.html";
        let targetPath = path || "index.html";

        // Normaliser index.html
        if (targetPath === "") targetPath = "index.html";

        if (targetPath === currentPath || (targetPath === "index.html" && (currentPath === "" || currentPath === "index.html"))) {
          // Même page, défilement vers l'ancre
          e.preventDefault();
          const targetElement = document.querySelector(hash.startsWith("#") ? hash : `#${hash}`);
          if (targetElement) {
            smoothScrollTo(targetElement);
          }
        } else {
          // Page différente avec ancre, laisser la navigation classique ou gérer via handleNavigation
          // Pour simplifier le SPA avec ancre :
          e.preventDefault();
          handleNavigation(targetPath).then(() => {
            setTimeout(() => {
              const targetElement = document.querySelector(hash.startsWith("#") ? hash : `#${hash}`);
              if (targetElement) {
                smoothScrollTo(targetElement);
              }
            }, 300); // Augmenté un peu pour s'assurer que le contenu est là
          });
        }
      } else {
        e.preventDefault();
        handleNavigation(href);
      }
    }
  });

  // Gestion du bouton retour/suivant du navigateur
  window.addEventListener("popstate", (e) => {
    if (e.state && e.state.url) {
      handleNavigation(e.state.url, false);
    } else {
      // Si pas d'état, on est probablement revenu à la page initiale
      handleNavigation(window.location.pathname, false);
    }
  });

  // Toggle du Menu Mobile
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.toggle("mobile-menu-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      if (pageBody) {
        pageBody.classList.toggle("mobile-menu-active", isOpen);
      }
    });
  }

  // Réactiver le sous-menu au mouseleave sur desktop
  const menuGroup = document.querySelector(".group");
  if (menuGroup) {
    const handleMouseLeave = () => {
      const dropdown = menuGroup.querySelector(".group-hover\\:block, [class*='group-hover:block']");
      if (dropdown) {
        dropdown.classList.remove("force-hidden");
        dropdown.style.removeProperty("display");
      }
    };
    menuGroup.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mousedown", (e) => {
      if (!menuGroup.contains(e.target)) {
        handleMouseLeave();
      }
    });
  }

  // Bouton de retour en haut
  const scrollTopButton = document.querySelector("[data-scroll-top]");
  const toggleScrollTop = () => {
    if (!scrollTopButton) return;
    if (window.scrollY > 120) {
      scrollTopButton.classList.add("is-visible");
    } else {
      scrollTopButton.classList.remove("is-visible");
    }
  };

  window.addEventListener("scroll", toggleScrollTop, { passive: true });
  toggleScrollTop();

  // Initialisations
  initSwiper();
  updateActiveLinks(window.location.pathname);
});
