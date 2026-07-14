import puppeteer from 'puppeteer';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.static(path.join(__dirname, 'dist')));

const server = app.listen(3000, async () => {
  console.log('Server running on port 3000');
  
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.toString()));

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });

  // Let the animations settle and React render fully
  await new Promise(r => setTimeout(r, 2000));

  // Find map markers
  const markers = await page.evaluate(() => {
    const els = document.querySelectorAll('g[aria-controls^="stamp-card-"]');
    return Array.from(els).map(el => {
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      return {
        id: el.getAttribute('aria-controls'),
        rect: {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height
        },
        style: {
          display: style.display,
          visibility: style.visibility,
          opacity: style.opacity
        },
        inDOM: document.body.contains(el)
      };
    });
  });

  console.log('MARKERS:', JSON.stringify(markers, null, 2));

  // Find cursor
  const cursor = await page.evaluate(() => {
    // The cursor portal should be in body > div[style*="z-index: 99999"]
    const el = document.querySelector('div[style*="z-index: 99999"]');
    if (!el) return { found: false };
    const svg = el.querySelector('svg');
    if (!svg) return { found: true, svg: false };
    const style = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return {
      found: true,
      svg: true,
      rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      style: {
        display: style.display,
        visibility: style.visibility,
        opacity: style.opacity
      }
    };
  });

  console.log('CURSOR:', JSON.stringify(cursor, null, 2));

  await page.screenshot({ path: 'screenshot.png', fullPage: true });

  await browser.close();
  server.close();
});
