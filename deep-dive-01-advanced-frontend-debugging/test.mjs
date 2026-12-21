import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { once } from 'node:events';
import { labServer } from './server.mjs';

const server = labServer().listen(0, '127.0.0.1');

await once(server, 'listening');
const browser = await chromium.launch({ channel: 'chrome' }).catch(err => {
  server.close();
  throw err;
});

const base = 'http://127.0.0.1:' + server.address().port;
const MOM = 'Did you eat?\nLove you. Call me when you land.';
const MOM3 = MOM + '\nLanded yet?';
const BOSS = 'Send me the Q4 report.\nI need it before the 10 AM meeting.';

try {
  for (const app of ['browser', 'react', 'vue', 'angular']) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    const errors = [];
    page.on('pageerror', e => {
      console.error(e.message);
      errors.push(e.message);
    });
    for (const mode of ['broken', 'fixed']) {
      await page.goto(base + '/?app=' + app + '&mode=' + mode);
      await page.waitForSelector('[data-chat="mom"]', { timeout: 5000 });
      await page.click('#race');
      await page.waitForSelector('#race:enabled', { timeout: 5000 });
      const output = await page.innerText('output');
      assert.equal(await page.innerText('#who'), 'Chat with Boss');
      assert.equal(output, mode === 'fixed' ? BOSS : MOM);
      console.log(app, mode, JSON.stringify(output));
      if (process.env.CAPTURE)
        await page.screenshot({
          path: process.env.CAPTURE + '/' + app + '-' + mode + '.png',
        });
      if (mode === 'fixed') {
        await page.click('[data-chat="mom"]');
        await page.waitForTimeout(100);
        await page.click('[data-chat=""]');
        await page.waitForTimeout(1400);
        assert.equal(await page.innerText('output'), '');
        assert.equal(await page.innerText('#who'), 'No chat open');
        await page.click('[data-chat="alex"]');
        await page.waitForFunction(
          () =>
            document.querySelector('output').textContent === 'Game tonight?',
          null,
          { timeout: 2500 },
        );
      }
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  async function start(guard) {
    await page.goto(base + '/challenge.html?guard=' + guard);
    await page.click('#start');
    await page.waitForSelector('#jobs div:nth-child(3)');
  }
  const settle = (id, fail = false) =>
    page
      .getByRole('button', { name: (fail ? 'Fail' : 'Decrypt') + ' #' + id })
      .click();
  await start('chat');
  await settle(3);
  await settle(1);
  assert.equal(await page.innerText('output'), MOM + '\n· snapshot #1');
  await start('partial');
  await settle(1);
  assert.equal(await page.innerText('#status'), 'Idle');
  await settle(3);
  await settle(2, true);
  assert.equal(await page.innerText('output'), 'Decrypt failed #2');
  console.log('Reproduced ABA, premature idle and stale failure');
  for (const order of ['123', '132', '213', '231', '312', '321']) {
    for (let mask = 0; mask < 8; mask++) {
      await start('full');
      let done = false;
      for (const id of order) {
        await settle(id, Boolean(mask & (1 << (Number(id) - 1))));
        done ||= id === '3';
        const label = order + ' mask ' + mask + ' after ' + id;
        assert.equal(
          await page.innerText('output'),
          done
            ? mask & 4
              ? 'Decrypt failed #3'
              : MOM3 + '\n· snapshot #3'
            : '',
          label,
        );
        assert.equal(
          await page.innerText('#status'),
          done ? 'Idle' : 'Decrypting #3',
          label,
        );
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    '48 schedules passed, output and loading checked at all 144 transitions',
  );
} finally {
  await browser.close();
  server.close();
}
