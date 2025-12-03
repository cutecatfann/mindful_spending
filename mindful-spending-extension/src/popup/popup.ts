import { StorageManager } from "../utils/storage";
import { Purchase } from "../types";

class PopupManager {
  private pendingCountEl: HTMLElement;
  private savedCountEl: HTMLElement;
  private purchaseListEl: HTMLElement;
  private viewAllBtn: HTMLButtonElement;

  constructor() {
    this.pendingCountEl = document.getElementById("pendingCount")!;
    this.savedCountEl = document.getElementById("savedCount")!;
    this.purchaseListEl = document.getElementById("purchaseList")!;
    this.viewAllBtn = document.getElementById(
      "viewAllBtn"
    ) as HTMLButtonElement;

    this.initialize();
  }

  private async initialize(): Promise<void> {
    await this.loadData();

    this.viewAllBtn.addEventListener("click", () => {
      // TODO: Open full dashboard (Phase 3)
      alert("Full dashboard coming in Phase 3!");
    });

    document.getElementById("settingsLink")?.addEventListener("click", (e) => {
      e.preventDefault();
      // TODO: Open settings page
      alert("Settings page coming soon!");
    });
  }

  private async loadData(): Promise<void> {
    const purchases = await StorageManager.getPurchases();
    const now = Date.now();

    const pending = purchases.filter(
      (p) => p.status === "pending" && p.availableAt > now
    );
    const available = purchases.filter(
      (p) => p.status === "pending" && p.availableAt <= now
    );
    const cancelled = purchases.filter((p) => p.status === "cancelled");

    this.pendingCountEl.textContent = pending.length.toString();
    this.savedCountEl.textContent = cancelled.length.toString();

    this.renderPurchaseList([...available, ...pending].slice(0, 5));
  }

  private renderPurchaseList(purchases: Purchase[]): void {
    if (purchases.length === 0) {
      this.purchaseListEl.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🛍️</div>
          <p>No delayed purchases yet</p>
        </div>
      `;
      return;
    }

    const now = Date.now();
    this.purchaseListEl.innerHTML = purchases
      .map((purchase) => {
        const isAvailable = purchase.availableAt <= now;
        const timeUntil = this.formatTimeUntil(purchase.availableAt);

        return `
        <div class="purchase-item">
          <div class="purchase-header">
            <span class="purchase-merchant">${purchase.merchant}</span>
            ${
              purchase.amount
                ? `<span class="purchase-amount">$${purchase.amount.toFixed(
                    2
                  )}</span>`
                : ""
            }
          </div>
          <div class="purchase-time">
            <span class="purchase-status ${
              isAvailable ? "status-available" : "status-pending"
            }">
              ${isAvailable ? "Available" : "Pending"}
            </span>
            ${!isAvailable ? ` • ${timeUntil}` : ""}
          </div>
        </div>
      `;
      })
      .join("");
  }

  private formatTimeUntil(timestamp: number): string {
    const now = Date.now();
    const diff = timestamp - now;

    if (diff <= 0) return "Available now";

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h remaining`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    } else {
      return `${minutes}m remaining`;
    }
  }
}

// Initialize popup
document.addEventListener("DOMContentLoaded", () => {
  new PopupManager();
});
