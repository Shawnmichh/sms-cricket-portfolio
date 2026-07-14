import puppeteer from 'puppeteer';
import fs from 'fs';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.static(path.join(__dirname, 'dist')));

const server = app.listen(3003, async () => {
  console.log('Server running on port 3003');
  
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('http://localhost:3003', { waitUntil: 'networkidle0' });

  async function takeScreenshot(selector, filename, clickSelector = null) {
    if (clickSelector) {
        await page.waitForSelector(clickSelector, { timeout: 10000 });
        await page.click(clickSelector);
        await new Promise(r => setTimeout(r, 1000));
    } else {
        await page.waitForSelector(selector, { timeout: 10000 });
        if (selector === '#bio') {
            const html = await page.evaluate(() => document.querySelector('.grid.grid-cols-2.md\\:grid-cols-4').innerHTML);
            fs.writeFileSync('bio-stats.html', html);
        }
        await page.evaluate((sel) => {
            document.querySelector(sel).scrollIntoView();
        }, selector);
        await new Promise(r => setTimeout(r, 1000));
    }
    await page.screenshot({ path: filename });
  }

  try {
    await takeScreenshot('#bio', 'screenshot-bio.png');
    await takeScreenshot('#skills', 'screenshot-skills.png');
    await takeScreenshot('#experience', 'screenshot-experience.png');
    await takeScreenshot('#projects', 'screenshot-projects.png');
    
    // Click on the first project to open the Screening Room
    await takeScreenshot(null, 'screenshot-screening-room.png', 'div[aria-label="View details for Outora"]');
    
    // Close the modal
    await page.click('button[aria-label="Close modal"]');
    await new Promise(r => setTimeout(r, 1000));
    
    await takeScreenshot('#contact', 'screenshot-contact.png');
  } catch(e) {
    console.error(e);
  } finally {
    await browser.close();
    server.close();
    process.exit(0);
  }
});
