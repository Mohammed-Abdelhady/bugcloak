import { chromium } from 'playwright-core';
import { labServer } from '../server.mjs';
import { once } from 'node:events';
import assert from 'node:assert/strict';

const server = labServer().listen(0, '127.0.0.1');

await once(server, 'listening');
const browser = await chromium.launch({ channel: 'chrome' }).catch(e => {
  server.close();
  throw e;
});

try {
  const p = await browser.newPage({
    viewport: { width: 1260, height: 1000 },
    deviceScaleFactor: 1.5,
  });
  const shot = async name => {
    if (process.env.CAPTURE)
      await p.screenshot({ path: process.env.CAPTURE + '/' + name + '.png' });
  };
  const state = async (text = '', snapshot = '') => {
    assert.equal(await p.innerText('output'), text);
    assert.equal(await p.innerText('#snapshot'), snapshot);
    assert.equal(await p.innerText('#status'), 'Idle');
  };
  const finish = async id =>
    p
      .getByRole('button', {
        name: id < 0 ? 'Fail #' + -id : 'Decrypt #' + id,
        exact: true,
      })
      .click();
  const MOM3 = 'Did you eat?\nLove you. Call me when you land.\nLanded yet?';
  const url = 'http://127.0.0.1:' + server.address().port + '/clear.html';
  await p.goto(url);
  await p.click('#start');
  await p.waitForSelector('#jobs div:nth-child(3)');
  await shot('clearpending');
  await p.click('#close');
  await shot('clearidle');
  for (const id of [1, -3, 2]) {
    await finish(id);
    await state();
  }
  await shot('clearafter');
  await p.click('#start');
  await p.waitForSelector('#jobs div:nth-child(3)');
  await finish(7);
  await finish(-5);
  await finish(6);
  await state(MOM3, 'snapshot #7');
  await shot('clearfresh');
  await p.goto(url);
  await p.click('#start');
  await p.waitForSelector('#jobs div:nth-child(3)');
  await p.click('#close');
  await p.click('#start');
  await p.waitForSelector('#jobs div:nth-child(6)');
  await finish(7);
  for (const id of [-3, 2, 1, 5, 6]) {
    await finish(id);
    await state(MOM3, 'snapshot #7');
  }
  await p.goto(url);
  let release;
  const gate = new Promise(resolve => (release = resolve));
  await p.route(
    '**/api/messages*',
    async route => {
      await gate;
      await route.continue();
    },
    { times: 1 },
  );
  const requested = p.waitForRequest('**/api/messages*');
  await p.click('#start');
  await requested;
  await p.click('#close');
  const done = p.waitForResponse('**/api/messages*');
  release();
  await (await done).finished();
  await p.waitForTimeout(450);
  await state();
  assert.equal(await p.locator('#jobs div').count(), 0);
  console.log(
    'Passed Close during fetch, Close during decrypt, reopen and interleaved obsolete failures.',
  );
} finally {
  await browser.close();
  server.close();
}
