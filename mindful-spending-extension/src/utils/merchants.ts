export interface MerchantConfig {
  name: string;
  checkoutSelectors: string[];
  amountSelectors: string[];
  urlPatterns: RegExp[];
}

export const MERCHANTS: Record<string, MerchantConfig> = {
  amazon: {
    name: "Amazon",
    checkoutSelectors: [
      'input[name="placeYourOrder1"]',
      'input[aria-labelledby="orderSummaryPrimaryActionBtn-announce"]',
      'button[name="placeYourOrder1"]',
      "#buy-now-button",
      "#turbo-checkout-pyo-button",
      'span[id="turbo-checkout-pyo-button"]',
      'input[name="proceedToRetailCheckout"]',
      'input[value="Place your order"]',
      'button[value="Place your order"]',
    ],
    amountSelectors: [
      "#subtotals-marketplace-table .grand-total-price",
      ".grand-total-price",
      "#orderTotal",
      "#sc-subtotal-amount-activecart",
      ".a-color-price.hlb-price",
    ],
    urlPatterns: [
      /amazon\.com\/gp\/buy/,
      /amazon\.com\/checkout/,
      /amazon\.com\/gp\/cart/,
      /amazon\.com\/cart/,
      /amazon\.com\/checkout\/p\//,
    ],
  },
  target: {
    name: "Target",
    checkoutSelectors: [
      'button[data-test="placeOrderButton"]',
      'button[data-test="checkout-button"]',
      'button[data-test="addToCartButton"]',
      'button[data-test="orderPickupButton"]',
      'button[data-test="shippingButton"]',
      'button[id="checkout"]',
    ],
    amountSelectors: [
      '[data-test="order-total"]',
      '[data-test="cart-summary-total"]',
      ".h-text-lg.h-text-bold",
      '[data-test="taxesAndFeesAmount"]',
    ],
    urlPatterns: [
      /target\.com\/co-review/,
      /target\.com\/checkout/,
      /target\.com\/cart/,
      /target\.com\/c\//,
    ],
  },
  walmart: {
    name: "Walmart",
    checkoutSelectors: [
      'button[data-automation-id="place-order-button"]',
      'button[aria-label="Place order"]',
    ],
    amountSelectors: ['[data-automation-id="order-total"]', ".order-total"],
    urlPatterns: [/walmart\.com\/checkout/, /walmart\.com\/cart/],
  },
  bestbuy: {
    name: "Best Buy",
    checkoutSelectors: [
      'button.btn-primary[track-event="Place Your Order Click"]',
      'button[data-track="place-order"]',
    ],
    amountSelectors: [".cart-summary-total", ".order-total"],
    urlPatterns: [/bestbuy\.com\/checkout/, /bestbuy\.com\/cart/],
  },
  etsy: {
    name: "Etsy",
    checkoutSelectors: [
      "button[data-buy-box-checkout-button]",
      'button[value="Place order"]',
    ],
    amountSelectors: [".checkout-total", ".total-price"],
    urlPatterns: [/etsy\.com\/cart/, /etsy\.com\/checkout/],
  },
  sephora: {
    name: "Sephora",
    checkoutSelectors: [
      'button[data-at="add_to_basket"]',
      'button[data-at="proceed_to_checkout"]',
      'button[aria-label="Add to Basket"]',
      "button.css-1buyw80",
      "#checkout-button",
      'button[data-comp="Button "]',
      ".css-1x82jul button",
    ],
    amountSelectors: [
      '[data-at="cart_subtotal"]',
      '[data-at="order_total"]',
      ".css-n28hop",
      ".css-1x5tuak",
    ],
    urlPatterns: [
      /sephora\.com\/basket/,
      /sephora\.com\/checkout/,
      /sephora\.com\/buy/,
    ],
  },
  ulta: {
    name: "Ulta",
    checkoutSelectors: [
      'button[data-comp="AddToCart"]',
      "button.Button-module_buttonPrimary",
      "#checkout",
      'button[aria-label="Checkout"]',
      ".btn-standard-checkout",
      'button[data-testid="checkout-button"]',
    ],
    amountSelectors: [
      ".order-total-price",
      '[data-testid="order-total"]',
      ".cart-summary__total-price",
      ".Summary__totalPrice",
    ],
    urlPatterns: [
      /ulta\.com\/basket/,
      /ulta\.com\/checkout/,
      /ultabeauty\.com\/basket/,
      /ultabeauty\.com\/checkout/,
    ],
  },
};

export function detectMerchant(url: string): MerchantConfig | null {
  for (const config of Object.values(MERCHANTS)) {
    if (config.urlPatterns.some((pattern) => pattern.test(url))) {
      return config;
    }
  }
  return null;
}

export function extractAmount(merchant: MerchantConfig): number | undefined {
  for (const selector of merchant.amountSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      const text = element.textContent || "";
      const match = text.match(/\$?([\d,]+\.?\d*)/);
      if (match) {
        return parseFloat(match[1].replace(/,/g, ""));
      }
    }
  }
  return undefined;
}
