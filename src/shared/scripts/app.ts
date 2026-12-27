import {
  initializeNavigation,
  restoreLanguageSwitchScroll,
} from "./navigation.ts";
import { initializeScrollAnimations } from "./scrollAnimations.ts";
import { initializeScrollTopButton } from "./scrollToTop.ts";
import { createParticles } from "./particles.ts";

function initApp(): void {
  const restored = restoreLanguageSwitchScroll();

  initializeNavigation();
  initializeScrollAnimations();
  createParticles();
  initializeScrollTopButton();

  if (restored) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.classList.remove("lang-switch-restore");
      });
    });
  } else {
    document.documentElement.classList.remove("lang-switch-restore");
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
