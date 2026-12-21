import { host, fixed, contacts, title, openChat, result } from './shared.js';

const buttons = contacts
  .map(([id, name]) => `<button data-chat="${id}">${name}</button>`)
  .join('');
host.innerHTML = `
  <nav class="contacts">${buttons}<button data-chat="">Close</button></nav>
  <h3 id="who">No chat open</h3>
  <output aria-live="polite"></output>
`;

const who = host.querySelector('#who');
const output = host.querySelector('output');
let current;

host.querySelector('nav').onclick = async event => {
  const chat = event.target.dataset.chat;
  if (chat === undefined) return;
  if (fixed) current?.abort();
  who.textContent = title(chat);
  output.textContent = '';
  if (!chat) return;
  const controller = (current = new AbortController());
  const data = await openChat(chat, controller.signal);
  if (data && !controller.signal.aborted) output.textContent = result(data);
};
