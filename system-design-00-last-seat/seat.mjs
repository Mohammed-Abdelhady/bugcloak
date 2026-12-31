// 1,000 last seats, two buyers for each of them.
//
//   node seat.mjs            the shop looks in its book, and writes the name 5 ms later
//   node seat.mjs one-step   the database checks and writes in one step
import { DatabaseSync } from "node:sqlite";

const SEATS = 1000;
const AT_ONCE = 50; // so many seats are sold at the same time
const GAP = 5; // milliseconds between looking and writing
const oneStep = process.argv[2] === "one-step";

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE seat (n INTEGER PRIMARY KEY, owner TEXT)");
for (let n = 0; n < SEATS; n++) db.exec(`INSERT INTO seat VALUES (${n}, NULL)`);

const look = db.prepare("SELECT owner FROM seat WHERE n = ?");
const write = db.prepare("UPDATE seat SET owner = ? WHERE n = ?");
const writeIfFree = db.prepare("UPDATE seat SET owner = ? WHERE n = ? AND owner IS NULL");

// Both functions answer true when the shop says "it's yours".
async function buyInTwoSteps(who, n) {
  const free = look.get(n).owner === null;
  await sleep(GAP); // the other buyer can look right here
  if (!free) return false;
  write.run(who, n);
  return true;
}

async function buyInOneStep(who, n) {
  await sleep(GAP);
  return writeIfFree.run(who, n).changes === 1;
}

const buy = oneStep ? buyInOneStep : buyInTwoSteps;

let sorry = 0;
let twice = 0;

async function sell(n) {
  const maya = buy("Maya", n);
  const tom = sleep(Math.random() * 10).then(() => buy("Tom", n)); // up to 10 ms later
  const answers = await Promise.all([maya, tom]);
  if (answers.every(Boolean)) twice++;
  else sorry++;
}

console.log(`${SEATS} last seats, 2 buyers for each`);
for (let n = 0; n < SEATS; n += AT_ONCE) {
  await Promise.all(Array.from({ length: AT_ONCE }, (_, i) => sell(n + i)));
}
console.log(`one of them hears "sorry":  ${sorry}`);
console.log(`seats sold TWICE:           ${twice}`);
