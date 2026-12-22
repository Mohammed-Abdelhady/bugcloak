import { chromium } from 'playwright-core';
import { once } from 'node:events';
import { labServer } from './server.mjs';
import assert from 'node:assert/strict';

const server = labServer().listen(0, '127.0.0.1');

await once(server, 'listening');
const browser = await chromium.launch({ channel: 'chrome' }).catch(e => {
  server.close();
  throw e;
});

try {
  for (const pause of [false, true]) {
    const page = await browser.newPage();
    const session = await page.context().newCDPSession(page);
    const send = (method, args) => session.send(method, args);
    const responses = [];
    const writes = [];
    const scripts = new Map();
    session.on('Network.responseReceived', ({ response }) => {
      if (response.url.includes('/api/messages'))
        responses.push([
          new URL(response.url).searchParams.get('chat'),
          response.status,
        ]);
    });
    await send('Network.enable');
    session.on('Debugger.scriptParsed', s => scripts.set(s.scriptId, s));
    if (pause) await send('Debugger.enable');
    await page.goto(
      'http://127.0.0.1:' +
        server.address().port +
        '/challenge.html?guard=chat',
    );
    await page.click('#start');
    await page.waitForSelector('#jobs div:nth-child(3)');
    if (pause) {
      await send('DOM.enable');
      const { root } = await send('DOM.getDocument');
      const { nodeId } = await send('DOM.querySelector', {
        nodeId: root.nodeId,
        selector: 'output',
      });
      session.on('Debugger.paused', async ({ reason, callFrames }) => {
        const { scriptId, lineNumber, columnNumber } = callFrames[0].location;
        writes.push({
          reason,
          script: new URL(scripts.get(scriptId).url).pathname,
          line: lineNumber + 1,
          column: columnNumber + 1,
        });
        await send('Debugger.resume');
      });
      await send('DOMDebugger.setDOMBreakpoint', {
        nodeId,
        type: 'subtree-modified',
      });
    }
    for (const id of [3, 1, 2])
      await page.getByText('Decrypt #' + id, { exact: true }).click();
    const marks = await page.evaluate(() =>
      performance.getEntriesByType('mark').map(m => m.name),
    );
    const result = await page.innerText('output');
    const snapshot = await page.innerText('#snapshot');
    console.log(
      JSON.stringify(
        { pause, responses, marks, writes, result, snapshot },
        null,
        2,
      ),
    );
    assert.deepEqual(responses, [
      ['mom', 200],
      ['boss', 200],
      ['mom', 200],
    ]);
    assert.deepEqual(
      marks.filter(x => x.endsWith('messages written')),
      ['chat 3 messages written', 'chat 1 messages written'],
    );
    assert.equal(snapshot, 'snapshot #1');
    if (pause)
      assert.ok(
        writes.filter(w => w.reason === 'DOM' && w.script === '/challenge.js')
          .length >= 2,
      );
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
