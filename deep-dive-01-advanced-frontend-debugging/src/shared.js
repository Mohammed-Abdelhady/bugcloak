export const fixed =
  new URLSearchParams(location.search).get('mode') === 'fixed';

export const host = document.querySelector('#app');

export const contacts = [
  ['mom', 'Mom'],
  ['boss', 'Boss'],
  ['alex', 'Alex'],
];

export const label = chat => contacts.find(([id]) => id === chat)?.[1] || '';

export const title = chat =>
  chat ? 'Chat with ' + label(chat) : 'No chat open';

let sequence = 0;

function log(id, event, chat) {
  document.querySelector('#empty').hidden = true;
  const list = document.querySelector('#log');
  const line = document.createElement('li');
  const marker = document.createElement('b');
  marker.textContent = '#' + id;
  line.append(marker, '  ' + event.padEnd(10, '·') + '  ' + label(chat));
  list.append(line);
  if (list.children.length > 8) list.firstElementChild.remove();
}

export async function openChat(chat, signal) {
  const id = ++sequence;
  log(id, 'sent', chat);
  try {
    const response = await fetch(
      '/api/messages?chat=' + encodeURIComponent(chat),
      { signal },
    );
    if (!response.ok) throw Error('HTTP ' + response.status);
    const data = await response.json();
    log(id, 'received', chat);
    return { id, ...data };
  } catch (error) {
    log(id, error.name === 'AbortError' ? 'canceled' : 'failed', chat);
    if (error.name === 'AbortError') return null;
    return { id, chat, error: true };
  }
}

export function result(data) {
  // lab.css colors the bubbles by sender. Wait until the caller has written the text.
  queueMicrotask(() => (host.dataset.from = data.chat));
  log(data.id, 'render', data.chat);
  return data.error
    ? 'Request failed'
    : data.messages.join('\n') || 'No messages';
}

// Highlight the open chat, the same way in every framework.
host.addEventListener('click', event => {
  const picked = event.target.closest('[data-chat]');
  if (!picked) return;
  for (const button of host.querySelectorAll('[data-chat]'))
    button.removeAttribute('aria-current');
  if (picked.dataset.chat) picked.setAttribute('aria-current', 'true');
});

const button = document.querySelector('#race');
button.onclick = async () => {
  button.disabled = true;
  document.querySelector('#log').replaceChildren();
  for (const chat of ['', 'mom', 'boss']) {
    host.querySelector('[data-chat="' + chat + '"]').click();
    await new Promise(resolve =>
      setTimeout(resolve, chat === 'boss' ? 1400 : chat === 'mom' ? 300 : 180),
    );
  }
  button.disabled = false;
};
