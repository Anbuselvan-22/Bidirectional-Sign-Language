const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const assetsDir = path.join(__dirname, '..', 'assets');
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

const bgColor = { r: 99, g: 102, b: 241, alpha: 1 }; // Indigo

async function generate() {
  // 1024x1024 icon
  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: bgColor }
  }).png().toFile(path.join(assetsDir, 'icon.png'));

  // 1024x1024 adaptive icon (foreground)
  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: bgColor }
  }).png().toFile(path.join(assetsDir, 'adaptive-icon.png'));

  // 1284x2778 splash
  await sharp({
    create: { width: 1284, height: 2778, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } }
  }).png().toFile(path.join(assetsDir, 'splash.png'));

  console.log('Generated icon.png, adaptive-icon.png, splash.png');
}

generate().catch(console.error);
