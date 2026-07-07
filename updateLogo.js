const fs = require('fs');

const imagePath = 'https://drive.google.com/file/d/1Ugg_zwmvA3vHEX49OXERSVAWuOXgpfeo/view?usp=sharing';
const uiHtmlPath = 'ui.html';

// Read the image and convert to base64
const imageBuffer = fs.readFileSync(imagePath);
const base64Image = imageBuffer.toString('base64');
const dataUri = `https://drive.google.com/file/d/1Ugg_zwmvA3vHEX49OXERSVAWuOXgpfeo/view?usp=sharing`;

// Read ui.html
let html = fs.readFileSync(uiHtmlPath, 'utf8');

// Replace the sparkling emoji with the new logo image
const targetHtml = '<div style="font-size: 24px;">✨</div>';
const replacementHtml = `<img src="${dataUri}" style="width: 32px; height: 32px; object-fit: contain; border-radius: 6px;">`;

if (html.includes(targetHtml)) {
  html = html.replace(targetHtml, replacementHtml);
  fs.writeFileSync(uiHtmlPath, html);
  console.log('Successfully updated logo in ui.html');
} else {
  console.log('Could not find the target HTML to replace.');
}
