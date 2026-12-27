export function initializeScrollAnimations(): void {
  const fadeInSections =
    document.querySelectorAll<HTMLElement>(".fade-in-section");
  const scrollAnimations =
    document.querySelectorAll<HTMLElement>(".scroll-animation");
  const sections = document.querySelectorAll<HTMLElement>(".section");

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    fadeInSections.forEach((section) => section.classList.add("visible"));
    scrollAnimations.forEach((element) => element.classList.add("active"));
    sections.forEach((section) => section.classList.add("in-view"));
    return;
  }

  const fadeObserver = new IntersectionObserver(
    (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("visible", entry.isIntersecting);
      });
    },
    { threshold: 0.05 },
  );

  fadeInSections.forEach((section) => {
    fadeObserver.observe(section);
  });

  const scrollAnimationObserver = new IntersectionObserver(
    (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("active", entry.isIntersecting);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
  );

  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight;

  scrollAnimations.forEach((element) => {
    const rect = element.getBoundingClientRect();
    if (rect.top < viewportHeight * 0.92 && rect.bottom > 0) {
      element.classList.add("active");
    }
    scrollAnimationObserver.observe(element);
  });

  const sectionObserver = new IntersectionObserver(
    (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("in-view", entry.isIntersecting);
      });
    },
    { threshold: 0.2 },
  );

  sections.forEach((section) => {
    sectionObserver.observe(section);
  });
}
