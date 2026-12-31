# Bugcloak · System Design 02 · Paid and forgotten

Code for lesson 2 of the System Design Foundation course, "Maya paid, and the shop forgot her". You need Node 24 or newer. Nothing to install.

```sh
git clone https://github.com/Mohammed-Abdelhady/bugcloak.git
cd bugcloak/system-design-02-paid-and-forgotten
```

Maya buys seat B12 for 40 dollars. The shop keeps one book (`shop.db`), the bank keeps another one (`bank.db`). One sale is four small writes, and `shop.mjs` switches the shop off after each of them. Then it opens both books and asks three rules what they see.

## 1. The bank first

```sh
node shop.mjs money-first
```

Four places to stop. After the first one the bank has the 40 dollars and the shop has never heard of Maya. After the second and the third she has paid and has no ticket.

## 2. The order first

```sh
node shop.mjs order-first
```

The shop writes "Maya, B12, waiting for the money" before it asks the bank. That makes five steps, and there is no place left where the money is gone and her name isn't written down. Look at step 2: the bank has the money, the order still says "waiting". Somebody can read that line and call the bank.

A paid order without a ticket still happens twice. We repair that one later in the course.

## 3. Slow is not the same as stopped

```sh
node shop.mjs slow
```

Nobody switches anything off, every step just takes a second and a half. In the middle it looks just as bad. At the end nobody is hurt.

## 4. Your own rule

`rules` in `shop.mjs` is a list of questions to the two books. Add one, for example "a seat has an owner, and nobody paid". Then change the order of the steps in `ways` until your rule and the others hurt as few people as possible.

What we leave out: there is one buyer and one seat, and the bank is only a second file.
