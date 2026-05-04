const fs = require('fs');
const path = require('path');

// Check if sharp is available
let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.error('sharp package not found. Install it with: npm install sharp');
  process.exit(1);
}

const iconPath = './src/images/appicon/playstore.png';
const sizes = {
  'mdpi': 48,
  'hdpi': 72,
  'xhdpi': 96,
  'xxhdpi': 144,
  'xxxhdpi': 192
};

const baseDir = './android/app/src/main/res';

async function resizeIcon() {
  try {
    console.log('Starting icon resize...');
    
    for (const [dpi, size] of Object.entries(sizes)) {
      const outputDir = path.join(baseDir, `mipmap-${dpi}`);
      const outputPath = path.join(outputDir, 'ic_launcher.png');
      
      // Create directory if it doesn't exist
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      
      await sharp(iconPath)
        .resize(size, size, {
          fit: 'contain',
          background: { r: 255, g: 255, b: 255, alpha: 0 }
        })
        .png()
        .toFile(outputPath);
      
      console.log(`✓ Created ${dpi} (${size}x${size}): ${outputPath}`);
    }
    
    console.log('\n✓ Icon resizing complete!');
    console.log('Run: npm run android');
  } catch (error) {
    console.error('Error resizing icon:', error.message);
    process.exit(1);
  }
}

resizeIcon();
