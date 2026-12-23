// Photos go in: images/bridal/light, images/bridal/medium, images/bridal/heavy
// and the same three folders inside images/maggam.
const owner = location.hostname.split('.')[0];
const repo = location.pathname.split('/')[1] || `${owner}.github.io`;

const gallery = document.getElementById('gallery');
const statusText = document.getElementById('status');
const viewer = document.getElementById('viewer');
const tabs = document.querySelectorAll('[data-tab]');
const boxes = document.querySelectorAll('.filter input');
let designs = [];

const checked = name => [...boxes].filter(b => b.name === name && b.checked).map(b => b.value);

function show() {
  const types = checked('type');
  const levels = checked('level');
  let count = 0;

  designs.forEach(d => {
    const visible = (!types.length || types.includes(d.type)) &&
                    (!levels.length || levels.includes(d.level));
    d.card.hidden = !visible;
    if (visible) count++;
  });

  tabs.forEach(tab => {
    const active = tab.dataset.tab === 'all' ? !levels.length
      : levels.length === 1 && levels[0] === tab.dataset.tab;
    tab.setAttribute('aria-pressed', active);
  });

  statusText.textContent = count ? `${count} design${count > 1 ? 's' : ''}` : 'No designs here yet. Message us to ask.';
}

// Tapping a button shows only that kind of work
tabs.forEach(tab => tab.addEventListener('click', () => {
  boxes.forEach(b => { if (b.name === 'level') b.checked = b.value === tab.dataset.tab; });
  show();
}));

// The filter allows several choices together
boxes.forEach(b => b.addEventListener('change', show));
document.getElementById('clear').addEventListener('click', () => {
  boxes.forEach(b => b.checked = false);
  show();
});

function addDesign(path) {
  const match = path.match(/^images\/(bridal|maggam)\/(?:(light|medium|heavy)\/)?[^/]+\.(jpe?g|png|webp)$/i);
  if (!match) return;
  const type = match[1].toLowerCase();
  const level = (match[2] || '').toLowerCase();
  const src = path.split('/').map(encodeURIComponent).join('/');

  const card = document.createElement('article');
  const photo = document.createElement('button');
  const img = document.createElement('img');
  img.src = src;
  img.alt = `${level} ${type} design`;
  img.loading = 'lazy';
  photo.append(img);
  photo.addEventListener('click', () => {
    viewer.querySelector('img').src = src;
    viewer.showModal();
  });

  const ask = document.createElement('a');
  ask.className = 'btn';
  ask.textContent = 'Ask price';
  ask.target = '_blank';
  ask.rel = 'noopener';
  const link = new URL(src, location.href).href;
  ask.href = 'https://wa.me/919963629691?text=' +
    encodeURIComponent(`Namaste, I would like the price for this design: ${link}`);

  card.append(photo, ask);
  gallery.append(card);
  designs.push({ card, type, level });
}

async function load() {
  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`);
    if (!res.ok) throw new Error(res.status);
    (await res.json()).tree.forEach(file => addDesign(file.path));
    show();
  } catch (error) {
    statusText.textContent = 'Designs could not load right now. Message us on WhatsApp to see them.';
  }
}
load();
