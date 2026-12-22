const guard = new URLSearchParams(location.search).get('guard') || 'chat';
const tab = ['chat', 'partial', 'full'].includes(guard) ? guard : 'chat';
document
  .querySelector(`a[href="?guard=${tab}"]`)
  .setAttribute('aria-current', 'page');

const who = document.querySelector('#who');
const output = document.querySelector('output');
const status = document.querySelector('#status');
const snapshot = document.querySelector('#snapshot');
const jobs = document.querySelector('#jobs');
const session = Math.random().toString(36).slice(2);
const names = { mom: 'Mom', boss: 'Boss' };
let latest = 0;

function mark(id, event) {
  performance.mark('chat ' + id + ' ' + event);
  const row = document.createElement('li');
  row.textContent = '#' + id + '  ' + event;
  document.querySelector('#log').prepend(row);
}

function decrypt(id, messages) {
  return new Promise((resolve, reject) => {
    const row = document.createElement('div');
    row.style = 'display:flex;gap:8px;margin-bottom:8px';
    for (const action of ['Decrypt', 'Fail']) {
      const button = document.createElement('button');
      button.textContent = action + ' #' + id;
      button.onclick = () => {
        row.remove();
        performance.measure('decrypt #' + id, 'chat ' + id + ' body read');
        if (action === 'Decrypt') resolve(messages.join('\n'));
        else reject(Error('Decrypt failed'));
      };
      row.append(button);
    }
    jobs.append(row);
  });
}

async function complete(id, chat, messages) {
  const owns = () =>
    guard === 'chat' ? who.dataset.chat === chat : id === latest;
  try {
    const value = await decrypt(id, messages);
    if (owns()) {
      output.textContent = value;
      snapshot.textContent = 'snapshot #' + id;
      mark(id, 'messages written');
    } else mark(id, 'messages ignored');
  } catch (error) {
    if (guard === 'partial' || owns()) {
      output.textContent = error.message + ' #' + id;
      snapshot.textContent = '';
      mark(id, 'error written');
    } else mark(id, 'error ignored');
  } finally {
    if (guard === 'partial' || owns()) {
      status.textContent = 'Idle';
      mark(id, 'loading cleared');
    }
  }
}

document.querySelector('#start').onclick = async event => {
  event.target.disabled = true;
  for (const chat of ['mom', 'boss', 'mom']) {
    const id = ++latest;
    who.dataset.chat = chat;
    who.textContent = 'Chat with ' + names[chat];
    status.textContent = 'Decrypting #' + id;
    mark(id, 'opened ' + chat);
    const response = await fetch(
      '/api/messages?chat=' + chat + '&session=' + session,
    );
    const { messages } = await response.json();
    mark(id, 'body read');
    void complete(id, chat, messages);
  }
};
