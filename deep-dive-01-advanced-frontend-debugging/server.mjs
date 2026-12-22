import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { pathToFileURL } from 'node:url';

const chats = {
  mom: ['Did you eat?', 'Love you. Call me when you land.'],
  boss: ['Send me the Q4 report.', 'I need it before the 10 AM meeting.'],
  alex: ['Game tonight?'],
};

const opened = new Map();
const types = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.map': 'application/json',
};

export function labServer() {
  return createServer(async (req, res) => {
    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    res.setHeader('Cache-Control', 'no-store');
    const panels = new Map([
      ['/api/account', [180, 'Maya']],
      ['/api/orders', [280, '3 orders']],
      ['/api/credits', [220, '42 credits']],
    ]);
    if (panels.has(pathname)) {
      const [delay, value] = panels.get(pathname);
      return setTimeout(() => {
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Server-Timing': 'wait;dur=' + delay,
        });
        res.end(JSON.stringify({ value }));
      }, delay);
    }
    if (pathname === '/api/messages') {
      const chat = (searchParams.get('chat') || '').slice(0, 20).toLowerCase();
      const session = searchParams.get('session');
      // lab 01: Mom's chat is slow. The challenge page (session) keeps every request fast.
      const delay = chat === 'mom' && !session ? 1250 : 120;
      const messages = [...(chats[chat] || [])];
      // challenge page: Mom sends a new message between the first and the second time you open her chat
      if (session && chat === 'mom') {
        const seen = (opened.get(session) || 0) + 1;
        opened.set(session, seen);
        if (seen > 1) messages.push('Landed yet?');
      }
      return setTimeout(() => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ chat, messages }, null, 2));
      }, delay);
    }
    const file = pathname === '/' ? 'index.html' : pathname.slice(1);
    if (/^[a-zA-Z0-9.-]+$/.test(file) && types[extname(file)]) {
      try {
        const data = await readFile(new URL('./dist/' + file, import.meta.url));
        res.writeHead(200, { 'Content-Type': types[extname(file)] });
        return res.end(data);
      } catch {}
    }
    res.writeHead(404).end();
  });
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const port = Number(process.env.PORT || 4173);
  labServer().listen(port, '127.0.0.1', () =>
    console.log('Lab ready at http://127.0.0.1:' + port),
  );
}
