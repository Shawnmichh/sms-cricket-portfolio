import { preview } from 'vite';
import puppeteer from 'puppeteer';

(async () => {
  const server = await preview({ preview: { port: 3003 } });
  
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  // DESKTOP LAYOUT
  await page.setViewport({ width: 1280, height: 1000 });
  await page.goto('http://localhost:3003', { waitUntil: 'networkidle0' });

  await page.waitForSelector('#bio');
  await page.evaluate(() => {
    document.getElementById('bio').scrollIntoView();
  });
  
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: 'screenshot-bio-desktop.png' });

  // SPOTLIGHT
  // Find tracklist and hover its center
  const bioSection = await page.$('#bio');
  if (bioSection) {
    const box = await bioSection.boundingBox();
    // Move mouse to right column (tracklist)
    await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.7);
    await new Promise(r => setTimeout(r, 600)); // wait for transition
    await page.screenshot({ path: 'screenshot-bio-spotlight.png' });
  }

  // TABLET
  await page.setViewport({ width: 768, height: 1024 });
  await page.waitForSelector('#bio');
  await page.evaluate(() => {
    document.getElementById('bio').scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: 'screenshot-bio-tablet.png' });

  // MOBILE
  await page.setViewport({ width: 375, height: 812 });
  await page.evaluate(() => {
    document.getElementById('bio').scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: 'screenshot-bio-mobile.png' });

  await browser.close();
  
  server.httpServer.close();
  process.exit(0);
})();
