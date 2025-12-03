import { StorageManager } from "../utils/storage";
import { Purchase } from "../types";

// Listen for alarm to check for purchases that are now available
chrome.alarms.create("checkPurchases", { periodInMinutes: 60 });

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "checkPurchases") {
    await checkPendingPurchases();
  }
});

async function checkPendingPurchases(): Promise<void> {
  const purchases = await StorageManager.getPurchases();
  const now = Date.now();

  for (const purchase of purchases) {
    if (purchase.status === "pending" && purchase.availableAt <= now) {
      // Notify user that a purchase is now available
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icons/icon128.png",
        title: "Purchase Available",
        message: `Your delayed purchase from ${purchase.merchant} is now available.`,
        priority: 2,
      });
    }
  }
}

// Handle extension install/update
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === "install") {
    // Initialize storage with defaults
    await StorageManager.getData();
    console.log("[Mindful Spending] Extension installed");
  }
});

// Keep service worker alive and handle messages
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "ping") {
    sendResponse({ status: "ok" });
    return true;
  }

  if (message.type === "closeTab") {
    // Close the tab that sent the message
    if (sender.tab?.id) {
      chrome.tabs.remove(sender.tab.id, () => {
        if (chrome.runtime.lastError) {
          // If we can't close (e.g., it's the last tab), send failure
          sendResponse({ success: false });
        } else {
          sendResponse({ success: true });
        }
      });
    } else {
      sendResponse({ success: false });
    }
    return true; // Keep the message channel open for async response
  }

  return true;
});

export {};
