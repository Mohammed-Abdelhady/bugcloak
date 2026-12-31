// The smallest ticket shop: Maya buys seat B12 for 40 dollars.
// We switch the shop off after every single step and look what is written down.
//
//   node shop.mjs money-first     the bank takes the money, then the shop writes
//   node shop.mjs order-first     the shop writes the order, then asks the bank
//   node shop.mjs slow            nobody is switched off, everything is just slow
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

// Every step writes one line into one of two books: the book of the shop or the book of the bank.
const ways = {
  "money-first": [
    ["the bank takes 40 dollars", "bank", "INSERT INTO taken VALUES (17, 40)"],
    ["the order is written", "shop", "INSERT INTO orders VALUES (17, 'Maya', 'B12', 'paid')"],
    ["the seat gets its owner", "shop", "INSERT INTO owners VALUES ('B12', 17)"],
    ["the ticket is written", "shop", "INSERT INTO tickets VALUES (17)"],
  ],
  "order-first": [
    ["the order is written: waiting for the money", "shop", "INSERT INTO orders VALUES (17, 'Maya', 'B12', 'waiting')"],
    ["the bank takes 40 dollars", "bank", "INSERT INTO taken VALUES (17, 40)"],
    ["the order is marked as paid", "shop", "UPDATE orders SET state = 'paid' WHERE id = 17"],
    ["the seat gets its owner", "shop", "INSERT INTO owners VALUES ('B12', 17)"],
    ["the ticket is written", "shop", "INSERT INTO tickets VALUES (17)"],
  ],
};

// Three rules. Each one asks the two books and answers: how many times is it broken?
// Add your own rule here.
const rules = {
  "a seat has two owners": (shop) => count(shop, "(SELECT seat FROM owners GROUP BY seat HAVING count(*) > 1)"),
  "money was taken, and there is no order": (shop, bank) => (count(bank, "taken") > 0 && count(shop, "orders") === 0 ? 1 : 0),
  "an order is paid, and there is no ticket": (shop) => count(shop, "orders WHERE state = 'paid' AND id NOT IN (SELECT id FROM tickets)"),
};

function count(book, from) {
  return book.prepare(`SELECT count(*) AS n FROM ${from}`).get().n;
}

function openBooks(folder) {
  return { shop: new DatabaseSync(path.join(folder, "shop.db")), bank: new DatabaseSync(path.join(folder, "bank.db")) };
}

function emptyBooks() {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "shop-"));
  const { shop, bank } = openBooks(folder);
  shop.exec("CREATE TABLE orders(id, who, seat, state); CREATE TABLE owners(seat, id); CREATE TABLE tickets(id)");
  bank.exec("CREATE TABLE taken(id, dollars)");
  shop.close();
  bank.close();
  return folder;
}

function look(folder) {
  const { shop, bank } = openBooks(folder);
  const broken = Object.keys(rules).filter((name) => rules[name](shop, bank) > 0);
  shop.close();
  bank.close();
  return broken.length ? broken.join("; ") : "nobody is hurt";
}

const [, , way = "money-first", folder, stopAfter, wait] = process.argv;

if (folder) {
  // This part is the shop itself, in a process of its own, so that we can really switch it off.
  const books = openBooks(folder);
  for (const [i, [, book, sql]] of ways[way].entries()) {
    books[book].exec(sql);
    if (i + 1 === Number(stopAfter)) process.kill(process.pid, "SIGKILL");
    await new Promise((done) => setTimeout(done, Number(wait)));
  }
} else if (way === "slow") {
  const books = emptyBooks();
  const shop = spawn(process.execPath, [import.meta.filename, "money-first", books, "0", "1500"]);
  const finished = new Promise((done) => shop.once("exit", done));
  await new Promise((done) => setTimeout(done, 800));
  console.log("in the middle of the sale:", look(books));
  await finished;
  console.log("at the end:               ", look(books));
  fs.rmSync(books, { recursive: true });
} else if (ways[way]) {
  for (const [i, [name]] of ways[way].entries()) {
    const books = emptyBooks();
    spawnSync(process.execPath, [import.meta.filename, way, books, String(i + 1), "0"]);
    console.log(`switched off after step ${i + 1}, ${name}\n   ${look(books)}`);
    fs.rmSync(books, { recursive: true });
  }
} else {
  console.log("Try: money-first, order-first or slow");
}
