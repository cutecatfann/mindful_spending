import {
  Purchase,
  UserSettings,
  StorageData,
  DEFAULT_SETTINGS,
} from "../types";

export class StorageManager {
  private static STORAGE_KEY = "mindful_spending_data";

  static async getData(): Promise<StorageData> {
    const result = await chrome.storage.local.get(this.STORAGE_KEY);
    return (
      result[this.STORAGE_KEY] || { purchases: [], settings: DEFAULT_SETTINGS }
    );
  }

  static async setData(data: StorageData): Promise<void> {
    await chrome.storage.local.set({ [this.STORAGE_KEY]: data });
  }

  static async getPurchases(): Promise<Purchase[]> {
    const data = await this.getData();
    return data.purchases;
  }

  static async addPurchase(purchase: Purchase): Promise<void> {
    const data = await this.getData();
    data.purchases.push(purchase);
    await this.setData(data);
  }

  static async updatePurchase(
    id: string,
    updates: Partial<Purchase>
  ): Promise<void> {
    const data = await this.getData();
    const index = data.purchases.findIndex((p) => p.id === id);
    if (index !== -1) {
      data.purchases[index] = { ...data.purchases[index], ...updates };
      await this.setData(data);
    }
  }

  static async getSettings(): Promise<UserSettings> {
    const data = await this.getData();
    return data.settings;
  }

  static async updateSettings(updates: Partial<UserSettings>): Promise<void> {
    const data = await this.getData();
    data.settings = { ...data.settings, ...updates };
    await this.setData(data);
  }

  static generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
