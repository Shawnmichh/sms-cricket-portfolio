const fs = require('fs');
const puppeteer = require('puppeteer');
const path = require('path');

const svgContent = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <path fill="#d4a054" fill-rule="evenodd" d="
    M 50,5 
    C 90,5 95,20 95,40 
    C 95,70 60,95 50,95 
    C 40,95 5,70 5,40 
    C 5,20 10,5 50,5 
    Z
    M 120,25 L 120,45 L 35,45 A 10,10 0 0 1 35,25 Z
    M -20,55 L -20,75 L 65,75 A 10,10 0 0 1 65,55 Z
  " />
</svg>`;

fs.writeFileSync(path.join(__dirname, 'public', 'favicon.svg'), svgContent);

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  // HTML with just the SVG filling the viewport
  const html = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0; padding:0; background:transparent;">
        ${svgContent.replace('<svg ', '<svg style="width:100vw; height:100vh; display:block;" ')}
      </body>
    </html>
  `;
  
  await page.setContent(html);
  
  // Generate 16x16
  await page.setViewport({ width: 16, height: 16 });
  await page.screenshot({ path: path.join(__dirname, 'public', 'favicon-16x16.png'), omitBackground: true });
  
  // Generate 32x32
  await page.setViewport({ width: 32, height: 32 });
  await page.screenshot({ path: path.join(__dirname, 'public', 'favicon-32x32.png'), omitBackground: true });
  
  // Generate 180x180 (Apple Touch Icon)
  // Apple touch icons usually require a background. Let's make it opaque charcoal or just keep it transparent?
  // Usually apple touch icons are opaque, let's use the site's dark charcoal background (#0D0F12) for the apple touch icon
  const appleHtml = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0; padding:0; background:#0D0F12; display:flex; justify-content:center; align-items:center; height:100vh;">
        ${svgContent.replace('<svg ', '<svg style="width:80vw; height:80vh; display:block;" ')}
      </body>
    </html>
  `;
  await page.setContent(appleHtml);
  await page.setViewport({ width: 180, height: 180 });
  await page.screenshot({ path: path.join(__dirname, 'public', 'apple-touch-icon.png') });
  
  await browser.close();
})();
