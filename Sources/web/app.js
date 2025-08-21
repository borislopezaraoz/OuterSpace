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
const closeWindow = () => send({ action: 'close', windowId: selectedWindowId() });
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
  if (exitFlag != null) exitOnRelease = exitFlag;
  $('workspace').textContent = workspace;
  renderWindowList();
  show();
};

const renderWindowList = () => {
  $('windows').innerHTML = windows.map((w, i) => rowHTML(w, i === index)).join('');
  updateHudMode();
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
  KeyL: () => {
    exitOnRelease = false;
    updateHudMode();
  },
  AltLeft: () => {
    exitOnRelease = true;
    updateHudMode();
  },
  AltRight: () => {
    exitOnRelease = true;
    updateHudMode();
  },
  j: () => move(1),
  k: () => move(-1),
  Escape: () => exit(),
  ' ': () => exit(),
  n: () => renameWindow(),
  w: () => closeWindow(),
};

const renameWindow = () => {
  let selectWindowTitleDiv = $('windows').children[index].children[1];
  editElement(selectWindowTitleDiv).then((text) => {
    if (text !== null) windowTitleOverrides[selectedWindowId()] = text;
  });
};

const globalKeydown = (e) => {
  const key = e.altKey ? e.code : e.key;
  if (keyBindings[key]) {
    keyBindings[key]();
    e.preventDefault();
  }
};

document.addEventListener('keydown', globalKeydown);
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

const toggleClass = (el, className, flag) => el?.classList.toggle(className, flag);

const toggleSelected = (i, sel) => toggleClass($('windows')?.children[i], 'selected', sel);

const updateHudMode = () => {
  const hud = $('hud');
  toggleClass(hud, 'transient', exitOnRelease);
  toggleClass(hud, 'pinned', !exitOnRelease);
};

const scrollSelectedRowIntoView = () => $('windows').children[index]?.scrollIntoView({ block: 'nearest' });

// Utilities
const $ = (id) => document.getElementById(id);

const getContentHeight = () => {
  const win = $('windows');
  const paddingBottom = parseFloat(getComputedStyle(win).paddingBottom);
  return win.offsetTop + win.scrollHeight + paddingBottom;
};

const editElement = (element) => {
  document.removeEventListener('keydown', globalKeydown);
  return new Promise((resolve) => {
    const initialText = element.textContent.trim();

    element.innerHTML = `<input type="text" class="prompt-input" value="${initialText}">`;
    const input = element.querySelector('input');
    input.focus();
    input.select();

    function onKey(e) {
      switch (e.key) {
        case 'Enter':
          cleanup();
          element.textContent = input.value;
          resolve(input.value);
          break;
        case 'Escape':
          cleanup();
          element.textContent = initialText;
          resolve(null);
          break;
      }
    }

    function cleanup() {
      document.addEventListener('keydown', globalKeydown);
    }

    input.addEventListener('keydown', onKey);
  });
};
