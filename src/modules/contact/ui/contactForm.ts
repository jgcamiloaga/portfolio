import type { ContactGateway } from "../domain/ContactGateway.ts";
import { ContactMessage } from "../domain/ContactMessage.ts";
import { FormspreeContactGateway } from "../infrastructure/FormspreeContactGateway.ts";

export function initializeContactForm(
  gateway: ContactGateway = new FormspreeContactGateway(
    import.meta.env.PUBLIC_FORMSPREE_URL ?? "",
  ),
): void {
  const formElement = document.getElementById("contact-form");
  if (!(formElement instanceof HTMLFormElement)) return;
  const contactForm = formElement;

  const formGroups = contactForm.querySelectorAll<HTMLElement>(".form-group");
  const errorElement = contactForm.querySelector<HTMLElement>("#form-error");
  const submitButton =
    contactForm.querySelector<HTMLButtonElement>(".submit-button");
  const originalSubmitLabel = submitButton?.textContent?.trim() ?? "";
  let isSubmitting = false;

  function showError(message: string, invalidField?: HTMLElement | null): void {
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.hidden = false;
    }
    if (invalidField) {
      invalidField.setAttribute("aria-invalid", "true");
      invalidField.setAttribute("aria-describedby", "form-error");
      invalidField.focus();
    }
  }

  function clearError(): void {
    if (errorElement) {
      errorElement.textContent = "";
      errorElement.hidden = true;
    }
    contactForm
      .querySelectorAll<HTMLElement>('[aria-invalid="true"]')
      .forEach((field) => {
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
      });
  }

  contactForm.addEventListener("reset", () => {
    clearError();
    formGroups.forEach((group) => {
      group.querySelector<HTMLLabelElement>("label")?.classList.remove("active");
    });
  });

  formGroups.forEach((group) => {
    const input = group.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      "input, textarea",
    );
    const label = group.querySelector<HTMLLabelElement>("label");

    if (input && label) {
      input.addEventListener("input", clearError);

      if (input.value.trim() !== "") {
        label.classList.add("active");
      }

      input.addEventListener("focus", () => {
        label.classList.add("active");
        input.classList.add("active");
      });

      input.addEventListener("blur", () => {
        if (input.value.trim() === "") {
          label.classList.remove("active");
        }
        input.classList.remove("active");
      });
    }
  });

  contactForm.addEventListener("submit", async (e: SubmitEvent) => {
    e.preventDefault();
    if (isSubmitting || submitButton?.disabled) return;

    const honeypotField = contactForm.elements.namedItem("_gotcha");
    if (
      honeypotField instanceof HTMLInputElement &&
      honeypotField.value.trim() !== ""
    ) {
      contactForm.reset();
      return;
    }

    clearError();

    const nameField = contactForm.elements.namedItem("name");
    const emailField = contactForm.elements.namedItem("email");
    const messageField = contactForm.elements.namedItem("message");

    const name = nameField instanceof HTMLInputElement ? nameField.value : "";
    const email = emailField instanceof HTMLInputElement ? emailField.value : "";
    const message =
      messageField instanceof HTMLTextAreaElement ? messageField.value : "";

    const validationMessages = {
      nameRequired:
        contactForm.dataset.errorName ?? "Please enter your name.",
      emailInvalid:
        contactForm.dataset.errorEmail ??
        "Please enter a valid email address.",
      messageRequired:
        contactForm.dataset.errorMessage ?? "Please enter a message.",
    };
    const invalidFormFallback =
      contactForm.dataset.errorInvalid ??
      "Please check the form fields.";
    const sendErrorMessage =
      contactForm.dataset.errorSend ??
      "There was a problem submitting the form. Please try again.";
    const submittingLabel =
      contactForm.dataset.submittingLabel ?? "SENDING...";

    let contactMessage: ContactMessage;
    try {
      contactMessage = ContactMessage.create(
        { name, email, message },
        validationMessages,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : invalidFormFallback;
      let invalidField: HTMLElement | null = null;
      if (
        errorMessage === validationMessages.nameRequired &&
        nameField instanceof HTMLInputElement
      ) {
        invalidField = nameField;
      } else if (
        errorMessage === validationMessages.emailInvalid &&
        emailField instanceof HTMLInputElement
      ) {
        invalidField = emailField;
      } else if (
        errorMessage === validationMessages.messageRequired &&
        messageField instanceof HTMLTextAreaElement
      ) {
        invalidField = messageField;
      }
      showError(errorMessage, invalidField);
      return;
    }

    isSubmitting = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");
      submitButton.textContent = submittingLabel;
    }

    try {
      await gateway.send(contactMessage);
      contactForm.reset();
      const modal = document.getElementById("modal-confirm");
      if (modal) {
        modal.hidden = false;
        document.body.style.overflow = "hidden";

        const closeBtn = document.getElementById("modal-close");
        if (closeBtn) closeBtn.focus();
      }
    } catch {
      showError(sendErrorMessage);
    } finally {
      isSubmitting = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
        submitButton.textContent = originalSubmitLabel;
      }
    }
  });

  initializeCopyEmail();
  initializeModalClose(submitButton);
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to execCommand when Clipboard API is unavailable or blocked.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  textarea.style.top = "0";
  textarea.style.opacity = "0";

  const previousFocus =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

  document.body.appendChild(textarea);
  try {
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
    previousFocus?.focus({ preventScroll: true });
  }
}

function initializeCopyEmail(): void {
  const copyBtn = document.getElementById("copy-email-btn");
  if (!(copyBtn instanceof HTMLButtonElement)) return;

  const statusElement = document.getElementById("copy-email-status");
  const email = copyBtn.dataset.email ?? "";
  const copyLabel =
    copyBtn.dataset.copyLabel ?? copyBtn.textContent?.trim() ?? "";
  const copiedLabel = copyBtn.dataset.copiedLabel ?? copyLabel;
  let resetTimeoutId: number | undefined;

  if (!email) return;

  copyBtn.addEventListener("click", async () => {
    const copied = await copyTextToClipboard(email);
    if (!copied) return;

    if (resetTimeoutId !== undefined) {
      window.clearTimeout(resetTimeoutId);
    }

    copyBtn.classList.add("copied");
    copyBtn.textContent = copiedLabel;
    if (statusElement) {
      statusElement.textContent = copiedLabel;
    }

    resetTimeoutId = window.setTimeout(() => {
      copyBtn.classList.remove("copied");
      copyBtn.textContent = copyLabel;
      if (statusElement) {
        statusElement.textContent = "";
      }
      resetTimeoutId = undefined;
    }, 2500);
  });
}

function initializeModalClose(restoreFocusTarget: HTMLElement | null): void {
  const modal = document.getElementById("modal-confirm");
  const closeBtn = document.getElementById("modal-close");

  if (!modal || !closeBtn) return;

  function closeModal(): void {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    restoreFocusTarget?.focus();
  }

  closeBtn.addEventListener("click", closeModal);

  window.addEventListener("keydown", (e: KeyboardEvent) => {
    if (modal.hidden) return;

    if (e.key === "Escape") {
      closeModal();
      return;
    }

    if (e.key === "Tab") {
      const focusable = modal.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        e.preventDefault();
        return;
      }

      if (
        e.shiftKey &&
        (document.activeElement === first || document.activeElement === modal)
      ) {
        e.preventDefault();
        last.focus();
      } else if (
        !e.shiftKey &&
        (document.activeElement === last || document.activeElement === modal)
      ) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  modal.addEventListener("click", (e: MouseEvent) => {
    if (e.target === modal) {
      closeModal();
    }
  });
}
