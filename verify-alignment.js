import puppeteer from 'puppeteer';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.static(path.join(__dirname, 'dist')));

const server = app.listen(3001, async () => {
  console.log('Server running on port 3001');
  
  const browser = await puppeteer.launch();
  
  async function testBreakpoint(width, name) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 1080 });
    await page.goto('http://localhost:3001', { waitUntil: 'networkidle0' });

    await page.waitForSelector('#contact', { timeout: 10000 });
    await page.evaluate(() => {
      document.getElementById('contact').scrollIntoView();
    });
    
    // Wait for scroll & framer-motion animations
    await new Promise(r => setTimeout(r, 2500));

    const results = await page.evaluate(() => {
      // Find elements
      const contactSec = document.getElementById('contact');
      const heading = contactSec.querySelector('h2'); // Encore.
      // Next sibling is p, next is the motion.div wrapper of squiggle
      const squiggleContainer = heading.nextElementSibling.nextElementSibling;
      // CTA row is after the FlipReveal (which is the parent of heading/p/squiggle), so wait
      // Actually, CTA row is the next FlipReveal which contains the buttons
      const ctaRow = contactSec.querySelector('div.flex.flex-wrap.justify-center.gap-4');
      
      const hr = heading.getBoundingClientRect();
      const sr = squiggleContainer.getBoundingClientRect();
      const cr = ctaRow.getBoundingClientRect();

      const diagWidget = document.querySelector('.fixed.z-50.flex.flex-col.items-end');
      const dr = diagWidget ? diagWidget.getBoundingClientRect() : null;
      const diagRightOffset = dr ? window.innerWidth - dr.right : null;

      const btn = ctaRow.querySelector('a');
      const styles = window.getComputedStyle(btn);

      return {
        heading: { width: hr.width, left: hr.left, center: hr.left + hr.width / 2 },
        squiggle: { width: sr.width, left: sr.left, center: sr.left + sr.width / 2 },
        ctaRow: { width: cr.width, left: cr.left, center: cr.left + cr.width / 2 },
        diagnosticsRightOffset: diagRightOffset,
        buttonHoverProps: {
          transition: styles.transition,
        }
      };
    });

    console.log(`\n--- BREAKPOINT: ${name} (${width}px) ---`);
    console.log(`Heading Center:  ${results.heading.center}px`);
    console.log(`Squiggle Center: ${results.squiggle.center}px`);
    console.log(`CTA Row Center:  ${results.ctaRow.center}px`);
    
    const diff = Math.abs(results.heading.center - results.squiggle.center);
    console.log(`Center Alignment Diff: ${diff}px`);
    if (diff <= 2) {
      console.log('✅ Squiggle perfectly aligned horizontally.');
    } else {
      console.log('❌ Squiggle misaligned!');
    }
    
    console.log(`Diagnostics Widget Right Offset from Edge: ${results.diagnosticsRightOffset}px`);
    if (results.diagnosticsRightOffset >= 24) {
       console.log('✅ Diagnostics is safely inset from viewport edge.');
    } else {
       console.log('❌ Diagnostics is NOT safely inset!');
    }
    
    await page.screenshot({ path: `screenshot-${name}.png` });
    await page.close();
  }

  try {
    await testBreakpoint(1920, 'Desktop');
    await testBreakpoint(768, 'Tablet');
    await testBreakpoint(375, 'Mobile');
  } catch(e) {
    console.error(e);
  } finally {
    await browser.close();
    server.close();
    process.exit(0);
  }
});
