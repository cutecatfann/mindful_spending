#!/usr/bin/env node

/**
 * Generate placeholder icons for the extension
 * Run with: node generate-icons.js
 */

const fs = require("fs");
const path = require("path");

const sizes = [16, 32, 48, 128];
const iconDir = path.join(__dirname, "icons");

// Create icons directory if it doesn't exist
if (!fs.existsSync(iconDir)) {
  fs.mkdirSync(iconDir);
}

console.log("📦 Generating placeholder icons...\n");

// Generate SVG icons that can be used as placeholders
sizes.forEach((size) => {
  const svg = `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="#6366f1" rx="${size * 0.15}"/>
  <text 
    x="50%" 
    y="50%" 
    font-family="Arial, sans-serif" 
    font-size="${size * 0.5}" 
    font-weight="bold"
    fill="white" 
    text-anchor="middle" 
    dominant-baseline="central"
  >🧘</text>
</svg>`.trim();

  const filename = path.join(iconDir, `icon${size}.svg`);
  fs.writeFileSync(filename, svg);
  console.log(`✅ Generated icon${size}.svg`);
});

console.log("\n✨ Done! SVG icons created in /icons directory");
console.log("\n⚠️  Note: Chrome extensions prefer PNG icons.");
console.log("   Convert these SVGs to PNG using:");
console.log("   - Online tool: https://svgtopng.com");
console.log("   - Or use your design tool (Figma, Sketch, etc.)");
console.log("   - Or use ImageMagick: convert icon.svg icon.png\n");
