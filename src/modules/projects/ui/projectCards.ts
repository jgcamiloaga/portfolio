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
        const rawX =
          (pointerX - rect.left - rect.width / 2) / (rect.width / 2);
        const rawY =
          (pointerY - rect.top - rect.height / 2) / (rect.height / 2);
        const percentX = Math.max(-1, Math.min(1, rawX));
        const percentY = Math.max(-1, Math.min(1, rawY));

        tiltContainer.style.transform = `perspective(1400px) rotateX(${percentY * -6}deg) rotateY(${percentX * 6}deg) scale3d(1.02, 1.02, 1.02)`;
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
