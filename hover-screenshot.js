import { preview } from 'vite';
import puppeteer from 'puppeteer';

(async () => {
  const server = await preview({ preview: { port: 3003 } });
  
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:3003', { waitUntil: 'networkidle0' });

  await page.waitForSelector('#contact');
  await page.evaluate(() => {
    document.getElementById('contact').scrollIntoView();
  });
  
  // Wait a bit for animations
  await new Promise(r => setTimeout(r, 1000));

  // Hover over the email wrapper
  const wrapper = await page.$('.group');
  if (wrapper) {
    await wrapper.hover();
    await new Promise(r => setTimeout(r, 500)); // wait for opacity transition
  }

  await page.screenshot({ path: 'screenshot-email-copy.png' });
  await browser.close();
  
  server.httpServer.close();
  process.exit(0);
})();
