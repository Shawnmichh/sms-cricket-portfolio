const puppeteer = require('puppeteer');
const http = require('http');
const handler = require('serve-handler');

const server = http.createServer((request, response) => {
  return handler(request, response, { public: 'dist' });
});

server.listen(3000, async () => {
  console.log('Server running on port 3000');
  const browser = await puppeteer.launch({ headless: "new" });
  
  async function testBreakpoint(width, name) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 1080 });
    await page.goto('http://localhost:3000/#contact', { waitUntil: 'networkidle0' });

    const results = await page.evaluate(() => {
      const heading = document.querySelector('h2.text-5xl'); // Encore.
      const squiggleContainer = document.querySelector('h2.text-5xl').nextElementSibling.nextElementSibling;
      const ctaRow = squiggleContainer.nextElementSibling;
      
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
    }
    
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
