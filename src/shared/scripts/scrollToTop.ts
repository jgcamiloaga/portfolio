export function initializeScrollTopButton(): void {
  const scrollTopButton =
    document.querySelector<HTMLButtonElement>(".scroll-top-button");
  if (!scrollTopButton) return;

  const updateVisibility = () => {
    const visible = window.scrollY > 300;
    scrollTopButton.classList.toggle("active", visible);
    if (!visible && document.activeElement === scrollTopButton) {
      scrollTopButton.blur();
    }
  };

  updateVisibility();
  window.addEventListener("scroll", updateVisibility, { passive: true });

  scrollTopButton.addEventListener("click", () => {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? "auto"
      : "smooth";
    window.scrollTo({ top: 0, behavior });
  });
}
