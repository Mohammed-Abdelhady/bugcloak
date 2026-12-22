import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { once } from 'node:events';
import { labServer } from './server.mjs';

const server = labServer().listen(0, '127.0.0.1');

await once(server, 'listening');
const browser = await chromium.launch({ channel: 'chrome' }).catch(e => {
  server.close();
  throw e;
});

try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const session = await page.context().newCDPSession(page);
  await session.send('Performance.enable');
  const metrics = async () =>
    Object.fromEntries(
      (await session.send('Performance.getMetrics')).metrics.map(m => [
        m.name,
        m.value,
      ]),
    );
  await page.goto(
    'http://127.0.0.1:' + server.address().port + '/measure.html',
  );
  await page.evaluate(() => document.fonts.ready);
  const TALLEST = await (async () => {
    await page.click('#batch');
    await page.waitForFunction(() => window.measurement?.mode === 'batch');
    return page.evaluate(() => window.measurement.tallest);
  })();
  const samples = { thrash: [], batch: [], serial: [], parallel: [] };
  for (let round = 0; round <= 5; round++) {
    const order = Object.keys(samples);
    if (round % 2) order.reverse();
    for (const mode of order) {
      const before = await metrics();
      await page.click('#' + mode);
      await page.waitForFunction(m => window.measurement?.mode === m, mode, {
        timeout: 5000,
      });
      const sample = await page.evaluate(() => window.measurement);
      const after = await metrics();
      sample.layouts = after.LayoutCount - before.LayoutCount;
      sample.layoutMs = 1000 * (after.LayoutDuration - before.LayoutDuration);
      if (sample.panels) {
        assert.deepEqual(sample.panels, ['Maya', '3 orders', '42 credits']);
        assert.equal(sample.resources.length, 3);
      } else assert.equal(sample.tallest, TALLEST);
      if (round) samples[mode].push(sample);
    }
  }
  const median = values =>
    Number(values.toSorted((a, b) => a - b)[2].toFixed(1));
  const summary = Object.fromEntries(
    Object.entries(samples).map(([k, v]) => [
      k,
      {
        ms: median(v.map(s => s.ms)),
        layouts: median(v.map(s => s.layouts)),
        layoutMs: median(v.map(s => s.layoutMs)),
      },
    ]),
  );
  console.log(
    JSON.stringify(
      {
        chrome: browser.version(),
        platform: process.platform,
        arch: process.arch,
        summary,
        samples,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
  server.close();
}
