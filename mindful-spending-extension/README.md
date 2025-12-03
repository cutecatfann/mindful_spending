# Mindful Spending Browser Extension

A browser extension that adds intentional delays to online purchases, helping you make more conscious spending decisions.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Chrome or Chromium-based browser

### Installation

1. **Clone/Download this directory**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```
   
   This creates a `dist/` folder with the compiled extension.

4. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the `dist/` folder

5. **Test it out!**
   - Go to Amazon and add something to your cart
   - Proceed to checkout
   - The extension should intercept the "Place Order" button

## 💻 Development

### Project Structure

```
mindful-spending-extension/
├── src/
│   ├── background/         # Service worker
│   │   └── background.ts
│   ├── content/            # Injected into web pages
│   │   ├── content.ts
│   │   └── content.css
│   ├── popup/              # Extension popup UI
│   │   ├── popup.html
│   │   └── popup.ts
│   ├── types/              # TypeScript type definitions
│   │   └── index.ts
│   └── utils/              # Shared utilities
│       ├── storage.ts
│       └── merchants.ts
├── dist/                   # Built extension (generated)
├── icons/                  # Extension icons (you need to add these)
├── manifest.json          # Chrome extension manifest
├── webpack.config.js      # Build configuration
├── tsconfig.json          # TypeScript configuration
└── package.json
```

### Available Scripts

- `npm run build` - Production build
- `npm run dev` - Development build with watch mode
- `npm run type-check` - Check TypeScript types without building

### Development Workflow

1. Make changes to files in `src/`
2. Run `npm run dev` to watch for changes
3. Reload the extension in `chrome://extensions` (click the refresh icon)
4. Test your changes

### Adding New Merchants

Edit `src/utils/merchants.ts` and add a new merchant configuration:

```typescript
newstore: {
  name: 'New Store',
  checkoutSelectors: [
    'button[id="checkout-button"]',  // CSS selectors for checkout buttons
  ],
  amountSelectors: [
    '.total-price',  // CSS selectors for finding the total amount
  ],
  urlPatterns: [
    /newstore\.com\/checkout/,  // URL patterns to match
  ]
}
```

## 🎨 Icons

You need to create icon files in the `icons/` directory:
- `icon16.png` (16x16px)
- `icon32.png` (32x32px)
- `icon48.png` (48x48px)
- `icon128.png` (128x128px)

For now, you can use any placeholder images. Consider using:
- An emoji screenshot (🧘)
- A simple logo generator like [Favicon.io](https://favicon.io)
- Design your own in Figma/Canva

## 🐛 Troubleshooting

### Extension Not Detecting Checkout Pages

- Check if the merchant is in the supported list
- Open DevTools Console and look for `[Mindful Spending]` messages
- The merchant's site might have changed their button selectors

### Modal Not Appearing

- Refresh the page after loading the extension
- Check that the extension is enabled in `chrome://extensions`
- Look for errors in the console

### Build Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear dist and rebuild
rm -rf dist
npm run build
```

## 📄 License

MIT License - feel free to use this as inspiration for your own projects!

---

**Note**: This extension does NOT store credit card information or intercept actual payment data. It only prevents you from clicking the checkout button and logs metadata about your purchases (merchant, amount, timestamp).
