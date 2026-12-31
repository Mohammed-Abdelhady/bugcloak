# Bugcloak · System Design 00 · The last seat

Code for the road map film, "System Design Roadmap for Beginners: Learn What Breaks Next". You need Node.js 22.13 or newer and nothing else.

```sh
git clone https://github.com/Mohammed-Abdelhady/bugcloak.git
cd bugcloak/system-design-00-last-seat
```

A shop has 1,000 seats left, each in a different concert. For every seat there are two buyers, Maya and Tom, and Tom taps up to 10 milliseconds after Maya.

## 1. Look first, write later

```sh
node seat.mjs
```

The shop looks in its book, sees that the seat is free, and writes the name 5 milliseconds later. When Tom looks in between, the seat still looks free to him too. In the film 508 of the 1,000 seats were sold twice. Your number will be a little different every time, somewhere around 500.

## 2. One step

```sh
node seat.mjs one-step
```

Now the database checks and writes in one step:

```sql
UPDATE seat SET owner = ? WHERE n = ? AND owner IS NULL
```

If this changes one row, the seat is yours. If it changes nothing, somebody was faster. Seats sold twice: 0.

## 3. Try to break it

Change `GAP` in `seat.mjs` to 2 and run the first command again. About 200 of 1,000 seats are still sold twice. A faster shop makes this bug rarer. It does not repair it.

With `GAP = 1` we saw 0 every time, and that is the dangerous one. The timers of this small program cannot count shorter than one millisecond, so Tom never lands in the gap. The two steps are still there. A test that finds nothing does not prove that the bug is gone.
