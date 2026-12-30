"""Follow one purchase through a drawing, like a finger on paper.

    python3 walk.py                      the million-dollar drawing
    python3 walk.py shop:database        the same drawing with one line more
    python3 walk.py five                 the small drawing: five boxes, one ticket
    python3 walk.py cut                  six boxes: take out one after the other
    python3 walk.py mine.txt             your own drawing, one line of it per row: buyer:page

The walk starts at "buyer". See how far yours gets.
"""
import os
import sys
import time

MILLION = {
    "boxes": ["buyer", "website", "phone app", "gateway", "shop", "email", "statistics", "admin page", "database"],
    "lines": ["buyer:website", "buyer:phone app", "website:gateway", "phone app:gateway", "gateway:shop",
              "shop:email", "shop:statistics", "admin page:database"],
}
FIVE = {
    "boxes": ["buyer", "page", "shop", "database", "payment company"],
    "lines": ["buyer:page", "page:shop", "shop:database", "shop:payment company"],
}
SIX = {"boxes": FIVE["boxes"] + ["statistics"], "lines": FIVE["lines"] + ["statistics:database"]}


def walk(drawing, without=None):
    """Every box one purchase can reach. It starts at the buyer and follows each line in its direction."""
    if without == "buyer":
        return []
    seen, todo = ["buyer"], ["buyer"]
    while todo:
        here = todo.pop(0)
        for line in drawing["lines"]:
            a, b = line.split(":")
            if a == here and b != without and b not in seen:
                seen.append(b)
                todo.append(b)
    return seen


def show(drawing):
    seen = walk(drawing)
    for n, box in enumerate(seen, 1):
        print(n, box, flush=True)
        time.sleep(0.15)  # slow enough to watch it walk
    print("reached", len(seen), "of", len(drawing["boxes"]), "boxes")
    print("database:", "REACHED" if "database" in seen else "NEVER")


what = sys.argv[1] if len(sys.argv) > 1 else "million"
if what == "five":
    show(FIVE)
elif what == "cut":
    for box in SIX["boxes"]:
        got = walk(SIX, without=box)
        sold = all(b in got for b in FIVE["boxes"])  # asked, checked, remembered, paid
        print("without", box.ljust(16), "still sells" if sold else "no sale")
elif os.path.isfile(what):
    rows = [r.strip().lower() for r in open(what) if ":" in r and not r.startswith("#")]
    rows = [":".join(p.strip() for p in r.split(":", 1)) for r in rows]
    show({"boxes": list(dict.fromkeys(b for r in rows for b in r.split(":", 1))), "lines": rows})
elif ":" in what:
    show({"boxes": MILLION["boxes"], "lines": MILLION["lines"] + [what]})
else:
    show(MILLION)
