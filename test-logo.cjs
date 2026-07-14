const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 500, height: 300 });
  await page.goto('file:///' + __dirname.replace(/\\/g, '/') + '/test-logo.html');
  await page.screenshot({ path: 'test-logo.png' });
  await browser.close();
})();
