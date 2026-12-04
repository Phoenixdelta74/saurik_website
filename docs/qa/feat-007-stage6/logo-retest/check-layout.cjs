const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../lib.cjs');

async function run() {
  const browser = await L.launch();
  const connection = await L.connect(browser);
  const results = [];

  try {
    await L.reset(connection);
    for (const [width, height, dpr] of L.WIDTHS) {
      await L.fresh(connection, { w: width, h: height, dpr, mobile: width < 768 });
      await L.nav(connection);
      const result = await connection.ev(String.raw`(async () => {
        const logo = document.querySelector('header img[alt="SAURIK Logo Mark"]');
        await logo.decode();
        await document.fonts.ready;
        const box = logo.getBoundingClientRect();
        const actions = [...document.querySelectorAll('.homepage-opening .hero .actions a')];
        return {
          width: innerWidth,
          overflow: document.documentElement.scrollWidth - innerWidth,
          logo: { src: new URL(logo.currentSrc).pathname, width: box.width, height: box.height },
          headlineFont: getComputedStyle(document.querySelector('h1')).fontFamily,
          tripuraSentences: document.querySelector('main').innerText.match(/on-site in Tripura\./g)?.length,
          actionsFit: actions.length === 2 && actions.every((a) => a.getBoundingClientRect().bottom <= innerHeight),
        };
      })()`);
      assert.equal(result.width, width);
      assert.equal(result.overflow, 0);
      assert.deepEqual(result.logo, { src: '/logo-mark-home.webp', width: 44, height: 44 });
      assert.match(result.headlineFont, /Inter Variable/);
      assert.equal(result.tripuraSentences, 3);
      if (width === 360) assert.equal(result.actionsFit, true);
      assert.deepEqual(connection.exceptions, []);
      assert.equal(connection.console.some((entry) => /hydration/i.test(entry.text)), false);
      results.push(result);
    }
    fs.writeFileSync(path.join(__dirname, 'layout-results.json'), JSON.stringify({ browser: browser.version, results }, null, 2));
    console.log('Homepage logo, hero and copy passed at all five widths.');
  } finally {
    connection.ws.close();
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
