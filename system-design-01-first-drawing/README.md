# Bugcloak · System Design 01 · The first drawing

Code for lesson 1 of the system design course, "This shop can't sell one ticket". You need Python 3 and nothing else.

```sh
git clone https://github.com/Mohammed-Abdelhady/bugcloak.git
cd bugcloak/system-design-01-first-drawing
```

`walk.py` does what your finger does on paper: it starts at the buyer and follows every line of the drawing. A box that no line leads to is never reached.

## 1. The million-dollar drawing

```sh
python3 walk.py
```

Nine boxes, and it reaches seven of them. The database, the place where the sold seat should be written down, is not one of them.

## 2. One more line

```sh
python3 walk.py shop:database
```

The same drawing with a line from the shop to the database.

## 3. The small drawing

```sh
python3 walk.py five
```

Five boxes, and all of them are reached.

## 4. Take one box away

```sh
python3 walk.py cut
```

Six boxes. The program takes out one after the other and tells you if the shop still sells a ticket.

## 5. Your own drawing

Write your lines into `mine.txt`, one row for each line, and send the buyer through:

```sh
python3 walk.py mine.txt
```

The file we put there has a mistake in it. Find it before the program tells you.
