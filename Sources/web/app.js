// State
let windows = [];
let index = 0;
let exitOnRelease = true;
let windowTitleOverrides = {};

// Messaging to Swift
const send = (message) => window.webkit?.messageHandlers?.OuterSpace?.postMessage(message);

const show = () => send({ action: 'show', height: getContentHeight() });
const exit = () => send({ action: 'exit' });
const focus = () => send({ action: 'focus', windowId: selectedWindowId() });
const log = (object) => send({ action: 'log', object: `${object}` });

// Update / Render
window.processMessageFromSwift = (msg) => {
  try {
    if (msg?.action === 'window-list') processWindowListMessage(msg);
    else throw new SyntaxError(`Unhandled action: ${msg?.action}`);
  } catch (e) {
    log(e);
    exit();
  }
};

const processWindowListMessage = ({ workspace, list, focus, exitOnRelease: exitFlag }) => {
  windows = list;
  index = list.findIndex((w) => w['window-id'] === focus);
  exitOnRelease = exitFlag;
  $('workspace').textContent = workspace;
  renderWindowList();
  show();
};

const renderWindowList = () => {
  $('windows').innerHTML = windows.map((w, i) => rowHTML(w, i === index)).join('');
};

const icon = (name) => `<img src="img/${encodeURIComponent(name)}.png" class="app-icon">`;
const title = (win) => windowTitleOverrides[win['window-id']] || win['window-title'] || win['app-name'];

const rowHTML = (win, selected) => `
  <div class="row ${selected ? 'selected' : ''}">
    <div class="col app">${icon(win['app-name'])}</div>
    <div class="col title">${title(win)}</div>
  </div>
`;

// Keyboard navigation
const keyBindings = {
  KeyJ: () => move(1),
  KeyK: () => move(-1),
  j: () => move(1),
  k: () => move(-1),
  Escape: () => exit(),
  ' ': () => exit(),
  n: () => renameWindow(),
};

const renameWindow = () => {
  promptText().then((text) => {
    if (text !== null) {
      windowTitleOverrides[selectedWindowId()] = text;
      renderWindowList();
    }
  });
};

document.addEventListener('keydown', (e) => {
  const key = e.altKey ? e.code : e.key;
  if (keyBindings[key]) {
    keyBindings[key]();
    e.preventDefault();
  }
});

document.addEventListener('keyup', (e) => exitOnRelease && e.key === 'Alt' && exit());

// Selection / Focus
const move = (delta) => {
  toggleSelected(index, false);
  index = (index + delta + windows.length) % windows.length;
  toggleSelected(index, true);
  scrollSelectedRowIntoView();
  focus();
};

// Helpers / DOM
const selectedWindowId = () => windows[index]?.['window-id'];
const toggleSelected = (i, sel) => $('windows').children[i]?.classList.toggle('selected', sel);
const scrollSelectedRowIntoView = () => $('windows').children[index]?.scrollIntoView({ block: 'nearest' });

// Utilities
const $ = (id) => document.getElementById(id);

const getContentHeight = () => {
  const win = $('windows');
  const paddingBottom = parseFloat(getComputedStyle(win).paddingBottom);
  return win.offsetTop + win.scrollHeight + paddingBottom;
};

function promptText() {
  return new Promise((resolve) => {
    const dialog = $('simple-dialog');
    const input = $('simple-dialog-input');

    dialog.style.display = 'block';
    input.value = '';
    input.focus();

    function onKey(e) {
      if (e.key === 'Enter') {
        cleanup();
        resolve(input.value);
      } else if (e.key === 'Escape') {
        cleanup();
        resolve(null);
      }
    }

    function cleanup() {
      dialog.style.display = 'none';
      input.removeEventListener('keydown', onKey);
    }

    input.addEventListener('keydown', onKey);
  });
}
