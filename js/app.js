document.addEventListener("DOMContentLoaded", () => {
  const mainContent = document.querySelector("main");
  const pageBody = document.body;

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
        link.classList.remove('text-[#111111]');
        link.classList.add('text-[#111111]');
      } else if (href && href.includes('#services-section') && servicePages.includes(filename)) {
        // Garder "Services" actif si on est sur une page de service
        link.classList.remove('text-[#111111]');
        link.classList.add('text-[#111111]');
      } else if (href && !href.startsWith('http') && !href.startsWith('tel:') && !href.startsWith('mailto:')) {
        link.classList.remove('text-[#111111]');
        link.classList.add('text-[#111111]');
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

  const getMenuElements = () => {
    return {
      menuToggle: document.querySelector("[data-menu-toggle]"),
      mobileMenu: document.querySelector("[data-mobile-menu]"),
    };
  };

  const closeMobileMenu = () => {
    const { menuToggle, mobileMenu } = getMenuElements();
    if (!mobileMenu) return;
    mobileMenu.classList.remove("mobile-menu-open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    if (pageBody) pageBody.classList.remove("mobile-menu-active");
  };

  const setupMenuGroupListeners = () => {
    const menuGroup = document.querySelector(".group");
    if (!menuGroup || menuGroup.dataset.menuBound === "true") return;

    const handleMouseLeave = () => {
      const dropdown = menuGroup.querySelector(".group-hover\\:block, [class*='group-hover:block']");
      if (dropdown) {
        dropdown.classList.remove("force-hidden");
        dropdown.style.removeProperty("display");
      }
    };

    menuGroup.addEventListener("mouseenter", handleMouseLeave);
    menuGroup.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mousedown", (e) => {
      if (!menuGroup.contains(e.target)) {
        handleMouseLeave();
      }
    });

    menuGroup.dataset.menuBound = "true";
  };

  const initHeroVideo = () => {
    const heroVideo = document.querySelector("[data-hero-video]");
    const heroPoster = document.querySelector("[data-hero-poster]");
    if (!heroVideo || !heroPoster || heroVideo.dataset.heroBound === "true") return;

    const showVideo = () => {
      heroVideo.classList.remove("opacity-0");
      heroVideo.classList.add("opacity-100");
      heroPoster.classList.add("opacity-0", "pointer-events-none");
    };

    const showPoster = () => {
      heroVideo.classList.remove("opacity-100");
      heroVideo.classList.add("opacity-0");
      heroPoster.classList.remove("opacity-0", "pointer-events-none");
    };

    const tryPlay = () => {
      heroVideo.muted = true;
      heroVideo.playsInline = true;
      const playPromise = heroVideo.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          showPoster();
        });
      }
    };

    showPoster();
    if (!heroVideo.paused && heroVideo.readyState >= 2) {
      showVideo();
    } else {
      tryPlay();
    }

    heroVideo.addEventListener("playing", showVideo);
    heroVideo.addEventListener("loadeddata", tryPlay);
    heroVideo.addEventListener("canplay", tryPlay);
    heroVideo.addEventListener("error", showPoster);

    const resumeOnUserAction = () => {
      if (heroVideo.paused) {
        tryPlay();
      }
      window.removeEventListener("pointerdown", resumeOnUserAction);
      window.removeEventListener("touchstart", resumeOnUserAction);
      window.removeEventListener("keydown", resumeOnUserAction);
    };

    window.addEventListener("pointerdown", resumeOnUserAction, { once: true });
    window.addEventListener("touchstart", resumeOnUserAction, { once: true });
    window.addEventListener("keydown", resumeOnUserAction, { once: true });
    heroVideo.dataset.heroBound = "true";
  };

  const handleNavigation = async (url, pushState = true) => {
    try {
      // Masquer le menu déroulant avant la navigation
      const dropdown = document.querySelector(".group .group-hover\\:block, .group [class*='group-hover:block']");
      if (dropdown) {
        dropdown.classList.add("force-hidden");
        dropdown.style.display = "none";
      }

      const response = await fetch(url);
      if (!response.ok) throw new Error("Page not found");

      const html = await response.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");

      const newHeader = doc.querySelector("header");
      const newMain = doc.querySelector("main");
      const newBody = doc.body;
      const newTitle = doc.title;

      if (newMain && mainContent) {
        const currentHeader = document.querySelector("header");
        if (newHeader && currentHeader) {
          currentHeader.className = newHeader.className;
          currentHeader.innerHTML = newHeader.innerHTML;
        }

        if (newBody && pageBody) {
          pageBody.className = newBody.className;
        }

        mainContent.innerHTML = newMain.innerHTML;
        document.title = newTitle;

        if (pushState) {
          history.pushState({ url }, newTitle, url);
        }

        updateActiveLinks(url);
        initSwiper();
        initHeroVideo();
        // window.scrollTo(0, 0); // Commenté pour permettre le scroll vers l'ancre si nécessaire
        if (!url.includes("#")) {
          window.scrollTo(0, 0);
        }

        // Fermer le menu mobile si ouvert
        closeMobileMenu();
        setupMenuGroupListeners();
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
    const toggleButton = e.target.closest("[data-menu-toggle]");
    if (toggleButton) {
      const { mobileMenu } = getMenuElements();
      if (!mobileMenu) return;
      const isOpen = mobileMenu.classList.toggle("mobile-menu-open");
      toggleButton.setAttribute("aria-expanded", String(isOpen));
      if (pageBody) {
        pageBody.classList.toggle("mobile-menu-active", isOpen);
      }
      return;
    }

    const link = e.target.closest("a");
    if (!link) return;

    // Gestion de la disparition du sous-menu Services
    const dropdown = document.querySelector(".group .group-hover\\:block, .group [class*='group-hover:block']");
    if (dropdown) {
      const isDropdownItem = link.closest(".group .group-hover\\:block, .group [class*='group-hover:block']");
      if (isDropdownItem) {
        dropdown.classList.add("force-hidden");
        // Forcer le masquage immédiat
        dropdown.style.display = "none";

        // S'assurer que le menu mobile se ferme aussi
        const { mobileMenu } = getMenuElements();
        if (mobileMenu && mobileMenu.classList.contains("mobile-menu-open")) {
          closeMobileMenu();
        }
      }
    }

    const href = link.getAttribute("href");
    const target = link.getAttribute("target");

    // Intercepter uniquement les liens internes qui ne sont pas des ancres ou des liens spéciaux
    if (href && !href.startsWith("http") && !href.startsWith("tel:") && !href.startsWith("mailto:") && target !== "_blank") {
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
          // Fermer le menu mobile après un clic sur une ancre de la page courante
          closeMobileMenu();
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
  setupMenuGroupListeners();
  initHeroVideo();
});
