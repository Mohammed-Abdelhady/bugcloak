import { createApp, ref, watch, h } from 'vue';
import {
  host,
  fixed,
  contacts,
  label,
  title,
  openChat,
  result,
} from './shared.js';

createApp({
  setup() {
    const chat = ref('');
    const text = ref('');
    watch(chat, async (value, previous, onCleanup) => {
      text.value = '';
      if (!value) return;
      const controller = new AbortController();
      if (fixed) onCleanup(() => controller.abort());
      const data = await openChat(value, controller.signal);
      if (data && !controller.signal.aborted) text.value = result(data);
    });

    const pick = id =>
      h(
        'button',
        { 'data-chat': id, onClick: () => (chat.value = id) },
        label(id) || 'Close',
      );

    return () => [
      h('nav', { class: 'contacts' }, [
        ...contacts.map(([id]) => pick(id)),
        pick(''),
      ]),
      h('h3', { id: 'who' }, title(chat.value)),
      h('output', { 'aria-live': 'polite' }, text.value),
    ];
  },
}).mount(host);
