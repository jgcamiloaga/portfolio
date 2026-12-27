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
    scrollAnimations.forEach((element) =>
      element.classList.add("active", "reveal-done"),
    );
    sections.forEach((section) => section.classList.add("in-view"));
  } else {
    const viewportHeight =
      window.innerHeight || document.documentElement.clientHeight;
    const pendingDoneCleanups = new WeakMap<HTMLElement, () => void>();

    const cancelPendingDone = (el: HTMLElement) => {
      pendingDoneCleanups.get(el)?.();
      pendingDoneCleanups.delete(el);
    };

    const markRevealDone = (el: HTMLElement) => {
      cancelPendingDone(el);
      let finished = false;
      const cleanup = () => {
        el.removeEventListener("transitionend", onEnd);
        window.clearTimeout(fallbackTimer);
        pendingDoneCleanups.delete(el);
      };
      const done = () => {
        if (finished) return;
        finished = true;
        cleanup();
        el.classList.add("reveal-done");
      };
      const onEnd = (e: TransitionEvent) => {
        if (
          e.target === el &&
          (e.propertyName === "transform" || e.propertyName === "opacity")
        ) {
          done();
        }
      };
      el.addEventListener("transitionend", onEnd);
      const fallbackTimer = window.setTimeout(done, 2600);
      pendingDoneCleanups.set(el, cleanup);
    };

    const observeReveal = (
      elements: NodeListOf<HTMLElement>,
      className: string,
      bottomFactor: number,
      trackDone = false,
    ) => {
      const enterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const target = entry.target as HTMLElement;
            if (target.classList.contains(className)) return;
            target.classList.add(className);
            if (trackDone) {
              markRevealDone(target);
            }
          });
        },
        { rootMargin: "0px 0px -10% 0px", threshold: 0 },
      );

      // Exit threshold (80px) exceeds --reveal-distance (50px) to prevent oscillation.
      const exitObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) return;
            const target = entry.target as HTMLElement;
            if (trackDone) {
              cancelPendingDone(target);
              target.classList.remove("reveal-done");
            }
            target.classList.remove(className);
          });
        },
        { rootMargin: "80px 0px 80px 0px", threshold: 0 },
      );

      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < viewportHeight * bottomFactor && rect.bottom > 0) {
          el.classList.add(className);
          if (trackDone) {
            el.classList.add("reveal-done");
          }
        }
        enterObserver.observe(el);
        exitObserver.observe(el);
      });
    };

    observeReveal(fadeInSections, "visible", 0.9);
    observeReveal(scrollAnimations, "active", 0.9, true);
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
