// Core data types for the extension

export interface Purchase {
  id: string;
  url: string;
  merchant: string;
  amount?: number;
  delayHours: number;
  reflection?: string;
  status: "pending" | "completed" | "cancelled";
  createdAt: number;
  availableAt: number;
  completedAt?: number;
}

export interface UserSettings {
  defaultDelayHours: number;
  merchantDelays: Record<string, number>;
  enableReflection: boolean;
  enableNotifications: boolean;
}

export interface StorageData {
  purchases: Purchase[];
  settings: UserSettings;
}

export const DEFAULT_SETTINGS: UserSettings = {
  defaultDelayHours: 24,
  merchantDelays: {},
  enableReflection: true,
  enableNotifications: true,
};
