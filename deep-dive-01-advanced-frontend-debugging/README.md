# Bugcloak · Advanced Frontend Debugging

Code for the Bugcloak Deep Dive "Advanced Frontend Debugging". You need Node 24, npm and Google Chrome.

```sh
git clone https://github.com/Mohammed-Abdelhady/bugcloak.git
cd bugcloak/deep-dive-01-advanced-frontend-debugging
npm ci
npm start
```

Open http://127.0.0.1:4173 in Chrome. The lab uses a local API, artificial delays and no credentials. Restart npm start after editing source. In another terminal run the checks from the same folder.

```sh
npm test
node investigate.mjs
node benchmark.mjs
```

The last two commands use the existing build. Run npm run build first if you edited files. Each check opens its own temporary local port.

## Investigate before reading the solution

For every case, write the observed result, your prediction, two plausible causes and the smallest test that rules one out. Keep the same inputs for the repair. Record one observation that would make you reconsider it.

1. **Wrong chat** — Run the race in Browser (Mom, then Boss). Inspect both response bodies in Network. Break on subtree changes to output. Compare with React, Vue and Angular. Which stop a fetch and which discard a delivery? Close the chat while Mom is pending.
2. **Advanced challenge** — Open /challenge.html. Compare chat, decrypt 3 then 1. Try Guard success, decrypt 1 then 3 and fail 2. Record Performance and open the Timings row: each bar is one decrypt job, from the moment its response was read until you settled it. Predict the messages and status after every click before trying Guard every write. Decrypt jobs are simulated and released manually. The snapshot label next to the chat name says which job wrote the messages; Mom's chat gains "Landed yet?" the second time it is opened.
3. **Equal-height cards** — Open /measure.html. Compare both equal-height buttons in Performance. Find the first forced layout. Keep the tallest card the same. Compare a capture with and without CPU throttling separately.
4. **Late dashboard** — On the same page compare sequential and concurrent loads. Sketch the waterfall before running. Read the wait and download columns. Change orders to depend on account and predict the new minimum duration.

## Independent exercise

Add a Close chat button to the decrypt case. After opening all three chats, close the chat. Then decrypt #1, fail #3 and decrypt #2. Assert an empty chat and Idle after every step. Do not delete the pending jobs. Next, open the same chats again and test that an older completion cannot replace the new one.

## What the checks prove

- test.mjs exercises both versions in each framework, then demonstrates stale success, failure and loading writes. It checks all six decrypt orders and eight success/failure combinations after every completion. This matrix covers three queued jobs.
- investigate.mjs records network status, performance marks and the actual DOM mutation locations with Chrome DevTools Protocol. Compare a normal run with one that pauses and resumes. The minified column can change on rebuild.
- benchmark.mjs runs one warmup plus five measured rounds at 1440 × 900. It alternates mode order, verifies the panel values and the tallest card and prints raw measurements with medians. Layout counters include setup and surrounding click work. Loop duration excludes setup and paint. Panel timing ends after parsing the bodies. Local timing is machine-dependent.

## Solutions

In the chat lab, inspect browser.js and vue.js for cancellation, react.jsx for closure lifetime and angular.ts for subscription lifetime. In challenge.js, compare the chat check with the intent ID. Check ownership in success, catch and finally. Close must invalidate the old ID even though it sends no request. In measure.js reset all cards before reading any height, and start independent fetches together.

After attempting the exercise, open http://127.0.0.1:4173/clear.html for the worked solution. In solutions/clear.js, the run token stops a closed sequence from starting more work after a fetch. The intent ID blocks old decrypt jobs. Run `node solutions/check.mjs` after building to test both boundaries and reopening with old work pending.
