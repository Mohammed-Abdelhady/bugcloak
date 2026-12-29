# The locked box: 22 questions your Mac answers without asking you

In December 2026 a developer found a hidden check inside the Claude desktop app. The check could ask a Windows PC 153 questions. I wanted to know how hard it is to write something like that, so I wrote a small one for my own Mac.

`ask.mjs` asks 22 questions of the same kind: serial number, user name, country, is the disk encrypted, which programs are listening. On my MacBook it got 22 answers in about half a second. No permission window came up, and it didn't need the admin password.

It only reads. It sends nothing and saves nothing. On the screen it shows the first two letters of an answer, and only dots for the private ones.

## Run it

You need a Mac and Node.js 18 or newer.

```sh
node ask.mjs
```

The file has 34 lines. Read it before you run it.

## What you will see

```text
Which machine is this?                     ••••••••••••
What is its serial number?                 ••••••••••
Which model?                               Ma••••••
...
22 questions, 22 answers, 0.5 seconds
```

You may get fewer than 22 answers. A Mac without a company profile, a VPN or a proxy still answers those questions, with "no". A desktop Mac without a screen has nothing to say about the screen.

## Where the comparison ends

This is my own program. It is not a copy of the hidden check and it doesn't contain a line of it. The hidden check was only opened for Windows, by the LiteLoaderCC developers: [their write-up, in Chinese](https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/docs/device-check-umber-finch-conclusions.md). Anthropic describes its test here: [Removing a fraud prevention test from Claude](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude).

Apps from the Mac App Store run in a sandbox and can't ask most of these questions. A program you download from a website can.
