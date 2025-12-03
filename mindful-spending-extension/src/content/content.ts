import { detectMerchant, extractAmount } from "../utils/merchants";
import { StorageManager } from "../utils/storage";
import { Purchase } from "../types";

class ContentScript {
  private merchant = detectMerchant(window.location.href);
  private interceptedButtons = new WeakSet<HTMLElement>();
  private modalOpen = false;

  constructor() {
    if (this.merchant) {
      console.log(
        `[Mindful Spending] Detected merchant: ${this.merchant.name}`
      );
      this.initialize();
    }
  }

  private initialize(): void {
    // Try to intercept buttons immediately
    this.interceptCheckoutButtons();

    // Watch for dynamically added buttons
    const observer = new MutationObserver(() => {
      if (!this.modalOpen) {
        this.interceptCheckoutButtons();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  private interceptCheckoutButtons(): void {
    if (!this.merchant) return;

    for (const selector of this.merchant.checkoutSelectors) {
      const buttons = document.querySelectorAll<HTMLElement>(selector);
      buttons.forEach((button) => {
        if (!this.interceptedButtons.has(button)) {
          this.interceptedButtons.add(button);
          this.wrapButton(button);
        }
      });
    }
  }

  private wrapButton(button: HTMLElement): void {
    button.onclick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      this.showDelayModal(button);
      return false;
    };

    button.addEventListener(
      "click",
      (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        this.showDelayModal(button);
      },
      { capture: true }
    );
  }

  private async showDelayModal(originalButton: HTMLElement): Promise<void> {
    if (this.modalOpen) return;
    this.modalOpen = true;

    const settings = await StorageManager.getSettings();
    const amount = this.merchant ? extractAmount(this.merchant) : undefined;
    const delayHours =
      settings.merchantDelays[this.merchant?.name || ""] ||
      settings.defaultDelayHours;

    const modal = this.createModal(
      delayHours,
      amount,
      async (action, reflection) => {
        this.modalOpen = false;
        modal.remove();

        if (action === "delay") {
          const purchase: Purchase = {
            id: StorageManager.generateId(),
            url: window.location.href,
            merchant: this.merchant?.name || "Unknown",
            amount,
            delayHours,
            reflection,
            status: "pending",
            createdAt: Date.now(),
            availableAt: Date.now() + delayHours * 60 * 60 * 1000,
          };

          await StorageManager.addPurchase(purchase);

          // Show confirmation
          this.showNotification(
            `Purchase delayed for ${delayHours} hour${
              delayHours !== 1 ? "s" : ""
            }. Closing tab...`,
            "success"
          );

          // Close the tab after a brief delay using Chrome API
          setTimeout(() => {
            chrome.runtime.sendMessage({ type: "closeTab" }, (response) => {
              // If closing tab fails (e.g., last tab), just navigate away
              if (!response?.success) {
                window.location.href = "about:blank";
              }
            });
          }, 1500);
        } else if (action === "proceed") {
          // Show 5-minute wait modal
          this.showWaitModal(originalButton);
        }
      }
    );

    document.body.appendChild(modal);
  }

  private showWaitModal(originalButton: HTMLElement): void {
    const waitTimeMinutes = 5;
    const waitTimeMs = waitTimeMinutes * 60 * 1000;
    const endTime = Date.now() + waitTimeMs;

    const overlay = document.createElement("div");
    overlay.className = "mindful-spending-overlay";

    const modal = document.createElement("div");
    modal.className = "mindful-spending-modal";

    const header = document.createElement("h2");
    header.textContent = "⏳ Cooling Off Period";

    const message = document.createElement("p");
    message.className = "mindful-spending-message";
    message.textContent = `Since you chose to proceed immediately, please wait ${waitTimeMinutes} minutes to complete your purchase.`;

    const timerDisplay = document.createElement("div");
    timerDisplay.style.cssText = `
      font-size: 48px;
      font-weight: bold;
      text-align: center;
      margin: 30px 0;
      color: #6366f1;
      font-family: monospace;
    `;

    const cancelButton = document.createElement("button");
    cancelButton.className =
      "mindful-spending-btn mindful-spending-btn-secondary";
    cancelButton.textContent = "Cancel Purchase";
    cancelButton.onclick = () => {
      overlay.remove();
      this.showNotification("Purchase cancelled", "success");
    };

    modal.appendChild(header);
    modal.appendChild(message);
    modal.appendChild(timerDisplay);
    modal.appendChild(cancelButton);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Update timer every second
    const updateTimer = () => {
      const remaining = endTime - Date.now();

      if (remaining <= 0) {
        // Time's up - allow purchase
        overlay.remove();
        this.showNotification("You may now complete your purchase", "success");
        originalButton.click();
      } else {
        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        timerDisplay.textContent = `${minutes}:${seconds
          .toString()
          .padStart(2, "0")}`;
        requestAnimationFrame(updateTimer);
      }
    };

    updateTimer();
  }

  private createModal(
    delayHours: number,
    amount: number | undefined,
    onClose: (
      action: "delay" | "cancel" | "proceed",
      reflection?: string
    ) => void
  ): HTMLElement {
    const overlay = document.createElement("div");
    overlay.className = "mindful-spending-overlay";

    const modal = document.createElement("div");
    modal.className = "mindful-spending-modal";

    const header = document.createElement("h2");
    header.textContent = "🤔 Take a Moment";

    const message = document.createElement("p");
    message.className = "mindful-spending-message";
    message.textContent = amount
      ? `You're about to spend $${amount.toFixed(
          2
        )}. Is this aligned with your goals?`
      : `You're about to make a purchase. Is this aligned with your goals?`;

    const reflectionLabel = document.createElement("label");
    reflectionLabel.textContent = "Why are you buying this? (optional)";
    reflectionLabel.className = "mindful-spending-label";

    const reflectionInput = document.createElement("textarea");
    reflectionInput.className = "mindful-spending-textarea";
    reflectionInput.placeholder =
      'e.g., "Need for work", "Treat myself", "Impulse"...';
    reflectionInput.rows = 3;

    const buttonContainer = document.createElement("div");
    buttonContainer.className = "mindful-spending-buttons";

    const delayButton = document.createElement("button");
    delayButton.className = "mindful-spending-btn mindful-spending-btn-primary";
    delayButton.textContent = `Wait ${delayHours} hour${
      delayHours !== 1 ? "s" : ""
    }`;
    delayButton.onclick = () => onClose("delay", reflectionInput.value);

    const cancelButton = document.createElement("button");
    cancelButton.className =
      "mindful-spending-btn mindful-spending-btn-secondary";
    cancelButton.textContent = "Cancel Purchase";
    cancelButton.onclick = () => onClose("cancel");

    const proceedButton = document.createElement("button");
    proceedButton.className =
      "mindful-spending-btn mindful-spending-btn-danger";
    proceedButton.textContent = "Buy Now Anyway";
    proceedButton.onclick = () => {
      if (
        confirm(
          "Are you sure you want to proceed? You'll need to wait 5 minutes."
        )
      ) {
        onClose("proceed");
      }
    };

    buttonContainer.appendChild(delayButton);
    buttonContainer.appendChild(cancelButton);
    buttonContainer.appendChild(proceedButton);

    modal.appendChild(header);
    modal.appendChild(message);
    modal.appendChild(reflectionLabel);
    modal.appendChild(reflectionInput);
    modal.appendChild(buttonContainer);

    overlay.appendChild(modal);
    return overlay;
  }

  private showNotification(message: string, type: "success" | "error"): void {
    const notification = document.createElement("div");
    notification.className = `mindful-spending-notification mindful-spending-notification-${type}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.classList.add("mindful-spending-notification-show");
    }, 10);

    setTimeout(() => {
      notification.classList.remove("mindful-spending-notification-show");
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => new ContentScript());
} else {
  new ContentScript();
}
