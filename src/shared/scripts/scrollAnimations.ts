export function initializeScrollAnimations(): void {
  const fadeInSections =
    document.querySelectorAll<HTMLElement>(".fade-in-section");
  const scrollAnimations =
    document.querySelectorAll<HTMLElement>(".scroll-animation");
  const sections = document.querySelectorAll<HTMLElement>(".section");
  const navLinks = document.querySelectorAll<HTMLAnchorElement>(".nav-link");
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (reducedMotion) {
    fadeInSections.forEach((section) => section.classList.add("visible"));
    scrollAnimations.forEach((element) => element.classList.add("active"));
    sections.forEach((section) => section.classList.add("in-view"));
  } else {
    const viewportHeight =
      window.innerHeight || document.documentElement.clientHeight;

    const revealOnce = (
      elements: NodeListOf<HTMLElement>,
      className: string,
      bottomFactor: number,
      options: IntersectionObserverInit,
    ) => {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add(className);
          obs.unobserve(entry.target);
        });
      }, options);

      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < viewportHeight * bottomFactor && rect.bottom > 0) {
          el.classList.add(className);
        } else {
          observer.observe(el);
        }
      });
    };

    revealOnce(fadeInSections, "visible", 1, { threshold: 0 });
    revealOnce(scrollAnimations, "active", 0.92, {
      rootMargin: "0px 0px -8% 0px",
      threshold: 0,
    });
  }

  const activeSections = new Set<HTMLElement>();

  const sectionObserver = new IntersectionObserver(
    (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        const section = entry.target as HTMLElement;
        if (!reducedMotion) {
          section.classList.toggle("in-view", entry.isIntersecting);
        }
        if (entry.isIntersecting) {
          activeSections.add(section);
        } else {
          activeSections.delete(section);
        }
      });

      if (activeSections.size === 0) return;

      let activeId = "";
      sections.forEach((section) => {
        if (activeSections.has(section)) {
          activeId = section.id;
        }
      });

      const targetHref = `#${activeId}`;
      navLinks.forEach((link) => {
        const isActive =
          Boolean(activeId) && link.getAttribute("href") === targetHref;
        link.classList.toggle("active-link", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
  );

  sections.forEach((section) => {
    sectionObserver.observe(section);
  });
}
