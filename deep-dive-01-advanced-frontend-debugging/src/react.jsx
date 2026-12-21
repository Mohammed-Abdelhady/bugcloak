import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { host, fixed, contacts, title, openChat, result } from './shared.js';

function Inbox() {
  const [chat, setChat] = useState('');
  const [text, setText] = useState('');
  useEffect(() => {
    setText('');
    if (!chat) return;
    let active = true;
    openChat(chat).then(data => {
      if (active && data) setText(result(data));
    });
    if (fixed) {
      return () => {
        active = false;
      };
    }
  }, [chat]);

  return (
    <>
      <nav className="contacts">
        {contacts.map(([id, name]) => (
          <button key={id} data-chat={id} onClick={() => setChat(id)}>
            {name}
          </button>
        ))}
        <button data-chat="" onClick={() => setChat('')}>
          Close
        </button>
      </nav>
      <h3 id="who">{title(chat)}</h3>
      <output aria-live="polite">{text}</output>
    </>
  );
}

createRoot(host).render(<Inbox />);
