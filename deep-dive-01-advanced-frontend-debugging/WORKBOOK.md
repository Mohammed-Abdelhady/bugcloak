# Bugcloak Deep Dives 01 · Investigation sheet

Before each replay, write a prediction that could be wrong. Afterward, save one piece of evidence that would convince someone who disagrees with you.

## 1 · Whose messages are these?

| Observation                | Slow taps | Run the race | After the fix |
| -------------------------- | --------- | ------------ | ------------- |
| Last chat opened           |           |              |               |
| Messages returned for Boss |           |              |               |
| Last response received     |           |              |               |
| Last write accepted        |           |              |               |
| Final output               |           |              |               |

Break on subtree modifications to output. Record the source file, the line, the chat in the data and the chat in the header. Disable the breakpoint and reproduce the failure without pauses. Why might those two runs differ?

## 2 · Which job can write?

Open Advanced challenge and fill in each row before you click. Reload for each variant.

| Variant           | Action     | Expected output | Observed output | Expected status | Observed status |
| ----------------- | ---------- | --------------- | --------------- | --------------- | --------------- |
| Compare chat      | Decrypt #3 |                 |                 |                 |                 |
| Compare chat      | Decrypt #1 |                 |                 |                 |                 |
| Guard success     | Decrypt #1 |                 |                 |                 |                 |
| Guard success     | Decrypt #3 |                 |                 |                 |                 |
| Guard success     | Fail #2    |                 |                 |                 |                 |
| Guard every write | Fail #3    |                 |                 |                 |                 |
| Guard every write | Decrypt #1 |                 |                 |                 |                 |

Write a test that would reject a patch that hides every error. Then add a Close chat button. Leave the pending jobs in place. Prove your fix survives an older job failing after you reopen the same chat.

## 3 · A fast loop and a slow click

Record a single equal-heights click in Performance. Export only local lab traces. Compare two implementations under identical browser conditions.

| Mode                     | Layout count | Tallest card | Loop time | Input delay | Processing | Presentation |
| ------------------------ | ------------ | ------------ | --------- | ----------- | ---------- | ------------ |
| Measure inside the loop  |              |              |           |             |            |              |
| Reset, measure, then set |              |              |           |             |            |              |

Which measurement includes the reset? Identify the first line that invalidated geometry. What goes wrong if you skip the reset to auto, and which number would catch it?

## 4 · A queue nobody asked for

Compare sequential and concurrent panel loads in Network. If Waterfall is hidden, right-click a column heading and enable it. Change just one condition per run.

| Mode       | Account start | Orders start | Credits start | Data ready | Same values? |
| ---------- | ------------- | ------------ | ------------- | ---------- | ------------ |
| Sequential |               |              |               |            |              |
| Concurrent |               |              |               |            |              |

Draw the graph when orders needs an account ID. What is the ideal time before overhead if credits takes 220 ms? What if credits takes 3 seconds? Which panels should remain usable if credits fails?

## Final report

Write five sentences. What did the user observe? What was your initial prediction? Which measurement ruled it out? Where did you change the code? What regression test would catch the problem tomorrow?
