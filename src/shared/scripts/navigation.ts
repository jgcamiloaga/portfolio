const LANG_SCROLL_STORAGE_KEY = "portfolio_lang_scroll";

export function restoreLanguageSwitchScroll(): boolean {
  try {
    const rawValue = sessionStorage.getItem(LANG_SCROLL_STORAGE_KEY);
    if (rawValue === null) return false;
    sessionStorage.removeItem(LANG_SCROLL_STORAGE_KEY);

    const savedY = Number(rawValue);
    if (!Number.isFinite(savedY) || savedY < 0) return false;

    window.scrollTo({ top: savedY, behavior: "instant" });
    return true;
  } catch {
    return false;
  }
}

export function initializeNavigation(): void {
  document.querySelectorAll<HTMLAnchorElement>(".lang-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (link.classList.contains("active")) return;
      try {
        sessionStorage.setItem(LANG_SCROLL_STORAGE_KEY, String(window.scrollY));
      } catch {
        // Ignore storage errors in restricted contexts
      }
    });
  });

  const menuToggle = document.querySelector<HTMLButtonElement>(".menu-toggle");
  const navLinks = document.querySelector<HTMLElement>(".nav-links");
  const navLinksItems =
    document.querySelectorAll<HTMLAnchorElement>(".nav-link");
  if (!menuToggle || !navLinks) return;

  const navOverlay =
    document.querySelector<HTMLDivElement>(".nav-overlay") ??
    (() => {
      const overlay = document.createElement("div");
      overlay.className = "nav-overlay";
      document.body.appendChild(overlay);
      return overlay;
    })();
  navOverlay.setAttribute("aria-hidden", "true");

  const mobileQuery = window.matchMedia("(max-width: 1024px)");
  const openLabel = menuToggle.dataset.openLabel ?? "Open navigation menu";
  const closeLabel = menuToggle.dataset.closeLabel ?? "Close navigation menu";

  function syncNavInert(): void {
    const isOpen = menuToggle!.classList.contains("active");
    navLinks!.inert = mobileQuery.matches && !isOpen;
  }

  function setMenuOpen(open: boolean, returnFocus = false): void {
    menuToggle!.classList.toggle("active", open);
    navLinks!.classList.toggle("active", open);
    navOverlay.classList.toggle("active", open);
    menuToggle!.setAttribute("aria-expanded", String(open));
    menuToggle!.setAttribute("aria-label", open ? closeLabel : openLabel);
    document.body.style.overflow = open ? "hidden" : "";
    syncNavInert();

    if (open) {
      navLinksItems[0]?.focus();
    } else if (returnFocus) {
      menuToggle!.focus();
    }
  }

  syncNavInert();
  mobileQuery.addEventListener("change", () => {
    if (!mobileQuery.matches && menuToggle.classList.contains("active")) {
      setMenuOpen(false);
    } else {
      syncNavInert();
    }
  });

  menuToggle.addEventListener("click", () => {
    setMenuOpen(!menuToggle.classList.contains("active"));
  });

  navLinksItems.forEach((link) => {
    link.addEventListener("click", () => {
      if (menuToggle.classList.contains("active")) setMenuOpen(false);
    });
  });

  navOverlay.addEventListener("click", () => setMenuOpen(false));

  document.addEventListener("keydown", (e: KeyboardEvent) => {
    if (!menuToggle.classList.contains("active")) return;

    if (e.key === "Escape") {
      setMenuOpen(false, true);
      return;
    }

    if (e.key === "Tab" && mobileQuery.matches) {
      const focusable = [
        menuToggle,
        ...navLinks.querySelectorAll<HTMLElement>(
          "a[href], button:not(:disabled)",
        ),
      ];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}
