import { formatName, makeBatch, makeName, randomBelow } from './names.js';

const $ = (id) => document.getElementById(id);
const PAINT = ['#b8322a', '#1f5fa8', '#26734a', '#b5500f', '#0f6f78', '#7a3b78', '#4a5a66'];
const STORE = 'name-generator';

// Storage can be off or hold something unexpected; the page works without it.
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORE)) ?? {};
    return {
      separator: ['_', '-', ' ', ''].includes(data.separator) ? data.separator : '_',
      digits: data.digits === true,
      match: data.match === true,
      saved: Array.isArray(data.saved) ? data.saved.filter((s) => typeof s === 'string') : [],
    };
  } catch {
    return { separator: '_', digits: false, match: false, saved: [] };
  }
}
const state = load();
const store = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* not kept */ } };

const history = [];
let batch = [];
let paint = 0;
let toastTimer;

function toast(text) {
  $('toast').textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').textContent = ''; }, 2200);
}

async function copy(text, said) {
  try {
    await navigator.clipboard.writeText(text);
    toast(said);
  } catch {
    toast('Copying is blocked here. Select the name and copy it by hand.');
  }
}

const current = () => formatName(history.at(-1).name, state);

function showName() {
  const { name, color } = history.at(-1);
  const text = current();
  // Two parts, so that a phone can break the line after the separator.
  const first = name.adjective + state.separator;
  const parts = [first, text.slice(first.length)];
  $('name').replaceChildren(...parts.map((part) => {
    const span = document.createElement('span');
    span.textContent = part;
    return span;
  }));
  $('name').style.setProperty('--all', Math.max(text.length, 12));
  $('name').style.setProperty('--word', Math.max(...parts.map((p) => p.length), 7));
  $('box').style.setProperty('--c', color);
  $('fact').textContent = name.person.fact;
  $('back').disabled = history.length < 2;
  showSaveButton();
}

function showSaveButton() {
  const kept = state.saved.includes(current());
  $('save').textContent = kept ? 'Saved' : 'Save';
  $('save').disabled = kept;
}

function next() {
  paint = (paint + 1 + randomBelow(PAINT.length - 1)) % PAINT.length; // never the same colour twice running
  history.push({ name: makeName(state), color: PAINT[paint] });
  if (history.length > 200) history.shift();
  showName();
  $('box').classList.remove('in');
  void $('box').offsetWidth; // restarts the animation
  $('box').classList.add('in');
}

function showBatch() {
  $('stack').replaceChildren(...batch.map((name, i) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    const text = formatName(name, state);
    button.type = 'button';
    button.className = 'box';
    button.style.setProperty('--c', PAINT[(i * 3 + (i >> 2)) % PAINT.length]);
    button.textContent = text;
    button.title = name.person.fact;
    button.onclick = () => copy(text, `Copied ${text}`);
    li.append(button);
    return li;
  }));
}
function newBatch() { batch = makeBatch(12, state); showBatch(); }

function showSaved() {
  $('kept').hidden = !state.saved.length;
  $('saved').replaceChildren(...state.saved.map((text) => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = text;
    const button = (label, act) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.setAttribute('aria-label', `${label} ${text}`);
      b.onclick = act;
      return b;
    };
    li.append(span, button('Copy', () => copy(text, `Copied ${text}`)), button('Remove', () => {
      state.saved = state.saved.filter((s) => s !== text);
      store(); showSaved(); showSaveButton();
    }));
    return li;
  }));
}

$('next').onclick = next;
$('back').onclick = () => { history.pop(); showName(); };
$('copy').onclick = () => copy(current(), `Copied ${current()}`);
$('save').onclick = () => { state.saved.unshift(current()); store(); showSaved(); showSaveButton(); };
$('more').onclick = newBatch;
$('all').onclick = () => copy(batch.map((n) => formatName(n, state)).join('\n'), 'Copied all 12');

$('sep').value = state.separator;
$('digits').checked = state.digits;
$('match').checked = state.match;
$('sep').onchange = () => { state.separator = $('sep').value; store(); showName(); showBatch(); };
$('digits').onchange = () => { state.digits = $('digits').checked; store(); showName(); showBatch(); };
$('match').onchange = () => { state.match = $('match').checked; store(); next(); newBatch(); };

// Space makes a new name, unless a control has the focus and wants the key itself.
addEventListener('keydown', (event) => {
  if (event.code !== 'Space' || event.repeat || event.target.closest('button,select,input')) return;
  event.preventDefault();
  next();
});

next();
newBatch();
showSaved();
