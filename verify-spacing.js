import puppeteer from 'puppeteer';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.static(path.join(__dirname, 'dist')));

const server = app.listen(3002, async () => {
  console.log('Server running on port 3002');
  
  const browser = await puppeteer.launch();
  
  async function testBreakpoint(width, name) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 1080 });
    await page.goto('http://localhost:3002', { waitUntil: 'networkidle0' });

    // Ensure all sections are rendered
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });
    await new Promise(r => setTimeout(r, 2000)); // wait for animations

    const results = await page.evaluate(() => {
      const sections = ['hero', 'bio', 'skills', 'projects', 'experience', 'contact'];
      const rects = {};
      sections.forEach(id => {
        const el = document.getElementById(id);
        if(el) {
          rects[id] = el.getBoundingClientRect();
          // get top padding
          const style = window.getComputedStyle(el);
          rects[id].computedPaddingTop = style.paddingTop;
          rects[id].computedPaddingBottom = style.paddingBottom;
          
          if(id === 'contact') {
            const innerDiv = el.querySelector('div.max-w-4xl');
            if(innerDiv) {
               const innerStyle = window.getComputedStyle(innerDiv);
               rects[id].innerPaddingTop = innerStyle.paddingTop;
               rects[id].innerPaddingBottom = innerStyle.paddingBottom;
            }
            const tickerFooter = el.querySelector('.border-t.border-base-700\\/50.pt-8');
            if(tickerFooter) {
               const tickerStyle = window.getComputedStyle(tickerFooter);
               rects[id].tickerPaddingBottom = tickerStyle.paddingBottom;
            }
          }
        }
      });

      // Ticker overlap check
      const ctaRow = document.querySelector('a[href^="mailto:"]') ? document.querySelector('a[href^="mailto:"]').closest('div.flex') : null;
      const ctaRect = ctaRow ? ctaRow.getBoundingClientRect() : null;
      
      const ticker = document.querySelector('.fixed.bottom-0');
      const tickerRect = ticker ? ticker.getBoundingClientRect() : null;
      const tickerStyle = ticker ? window.getComputedStyle(ticker) : null;

      const isTickerVisible = tickerStyle && tickerStyle.display !== 'none';
      const overlap = (isTickerVisible && ctaRect && tickerRect) 
        ? (ctaRect.bottom > tickerRect.top && ctaRect.top < tickerRect.bottom) 
        : false;

      return { rects, overlap, tickerRect, ctaRect };
    });

    console.log(`\n--- BREAKPOINT: ${name} (${width}px) ---`);
    console.log(JSON.stringify(results.rects, null, 2));
    if (results.overlap) {
       console.log('❌ Live Ticker OVERLAPS CTA buttons!');
    } else {
       console.log('✅ Live Ticker safely avoids CTA buttons.');
    }

    await page.screenshot({ path: `screenshot-spacing-${name}.png`, fullPage: true });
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
