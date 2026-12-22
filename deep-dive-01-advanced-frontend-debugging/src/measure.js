const el = id => document.getElementById(id);

const blurbs = [
  'Desk lamp',
  'Noise-cancelling headphones with a carrying case',
  'USB-C cable',
  'Mechanical keyboard, hot-swappable switches, aluminum frame',
  'Mouse pad',
  'Laptop stand that folds flat and fits in any backpack',
];

const cards = Array.from({ length: 400 }, (_, i) => {
  const card = document.createElement('div');
  card.textContent = blurbs[i % blurbs.length] + ' · #' + (i + 1);
  return card;
});

el('cards').append(...cards);

function equalize(mode) {
  for (const card of cards) card.style.height = '40px';
  void el('cards').offsetHeight;
  performance.mark('resize-start');
  let tallest = 0;
  if (mode === 'thrash') {
    for (const card of cards) {
      card.style.height = 'auto';
      tallest = Math.max(tallest, card.offsetHeight);
    }
  } else {
    for (const card of cards) card.style.height = 'auto';
    for (const card of cards) tallest = Math.max(tallest, card.offsetHeight);
  }
  for (const card of cards) card.style.height = tallest + 'px';
  const ms = performance.measure(mode, 'resize-start').duration;
  el('summary').textContent =
    ms.toFixed(1) + ' ms · every card ' + tallest + ' px tall';
  return { mode, ms, tallest };
}

async function dashboard(mode) {
  performance.clearResourceTimings();
  const urls = ['/api/account', '/api/orders', '/api/credits'];
  async function read(url) {
    const response = await fetch(url);
    if (!response.ok) throw Error('HTTP ' + response.status);
    return (await response.json()).value;
  }
  const slots = document.querySelectorAll('#panels b');
  slots.forEach(slot => (slot.textContent = '…'));
  const start = performance.mark('panels-start').startTime;
  const panels = [];
  if (mode === 'serial') {
    for (const url of urls) panels.push(await read(url));
  } else panels.push(...(await Promise.all(urls.map(read))));
  const ms = performance.measure(mode, 'panels-start').duration;
  slots.forEach((slot, i) => (slot.textContent = panels[i]));
  await new Promise(resolve => setTimeout(resolve, 0));
  const resources = performance
    .getEntriesByType('resource')
    .filter(r => urls.includes(new URL(r.name).pathname))
    .map(r => ({
      path: new URL(r.name).pathname,
      start: r.startTime - start,
      wait: r.responseStart - r.requestStart,
      download: r.responseEnd - r.responseStart,
      bytes: r.encodedBodySize,
    }));
  const rows = resources.map(r => {
    const cells = [r.start, r.wait, r.download].map(x =>
      x.toFixed(1).padEnd(7),
    );
    return r.path.padEnd(13) + cells.join('');
  });
  el('waterfall').textContent =
    `Data ready in ${ms.toFixed(1)} ms\n\n` +
    'Endpoint     Start  Wait   Read\n' +
    rows.join('\n');
  return { mode, ms, panels, resources };
}

for (const mode of ['serial', 'parallel', 'thrash', 'batch']) {
  el(mode).onclick = async () => {
    const buttons = document.querySelectorAll('button');
    buttons.forEach(b => (b.disabled = true));
    window.measurement = null;
    try {
      window.measurement = await (['serial', 'parallel'].includes(mode)
        ? dashboard(mode)
        : equalize(mode));
    } finally {
      buttons.forEach(b => (b.disabled = false));
    }
  };
}
