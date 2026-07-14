const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:3003', { waitUntil: 'networkidle0' });

  // Scroll to contact section
  await page.evaluate(() => {
    document.getElementById('contact').scrollIntoView();
  });
  
  // Wait a bit for animations
  await new Promise(r => setTimeout(r, 1000));

  // Hover over the email wrapper
  const wrapper = await page.$('.group\\/wrapper');
  if (wrapper) {
    await wrapper.hover();
    await new Promise(r => setTimeout(r, 500)); // wait for opacity transition
  }

  await page.screenshot({ path: 'screenshot-email-copy.png' });
  await browser.close();
})();
