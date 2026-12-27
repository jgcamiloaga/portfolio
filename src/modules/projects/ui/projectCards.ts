export function initializeProjectCards(): void {
  if (
    !window.matchMedia("(hover: hover)").matches ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  document
    .querySelectorAll<HTMLElement>("#projects .project-card")
    .forEach((card) => {
      const tiltContainer = card.querySelector<HTMLElement>(
        ".project-tilt-container",
      );
      if (!tiltContainer) return;

      let frameId = 0;
      let pointerX = 0;
      let pointerY = 0;

      const updateTilt = () => {
        frameId = 0;
        const rect = card.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const percentX =
          (pointerX - rect.left - rect.width / 2) / (rect.width / 2);
        const percentY =
          (pointerY - rect.top - rect.height / 2) / (rect.height / 2);

        tiltContainer.style.transform = `perspective(1400px) rotateX(${percentY * -16}deg) rotateY(${percentX * 16}deg) scale3d(1.035, 1.035, 1.035)`;
      };

      card.addEventListener("mousemove", (e: MouseEvent) => {
        pointerX = e.clientX;
        pointerY = e.clientY;
        if (frameId === 0) {
          frameId = requestAnimationFrame(updateTilt);
        }
      });

      card.addEventListener("mouseleave", () => {
        if (frameId !== 0) {
          cancelAnimationFrame(frameId);
          frameId = 0;
        }
        tiltContainer.style.transform = "";
      });
    });
}
