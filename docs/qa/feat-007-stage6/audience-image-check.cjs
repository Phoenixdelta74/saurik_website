const L = require('./lib.cjs');
const fs = require('node:fs');

(async () => {
  const browser = await L.launch();
  const page = await L.connect(browser);
  const results = [];
  try {
    for (const [width, height, dpr] of L.WIDTHS) {
      await L.reset(page, { w: width, h: height, dpr, mobile: width < 768 });
      await L.nav(page);
      const result = await page.ev(`(async () => {
        const section = document.querySelector('.lower-audience');
        section.scrollIntoView();
        const images = [...section.querySelectorAll('img')];
        await Promise.all(images.map(image => image.decode()));
        return {
          width: innerWidth,
          overflow: document.documentElement.scrollWidth - innerWidth,
          images: images.map(image => ({ src: image.currentSrc, loaded: image.naturalWidth, width: image.getBoundingClientRect().width, height: image.getBoundingClientRect().height, alt: image.alt })),
          text: section.innerText
        };
      })()`);
      if (result.overflow || result.images.length !== 3 || result.images.some(image => !image.loaded || !image.alt) || !result.text.includes('Example interface')) throw new Error(JSON.stringify(result));
      results.push(result);
    }
    fs.writeFileSync('docs/qa/feat-007-stage6/audience-image-results.json', JSON.stringify(results, null, 2));
    console.log('Audience images loaded with alt text and caption at five widths, with no horizontal overflow.');
  } finally {
    page.ws.close();
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
