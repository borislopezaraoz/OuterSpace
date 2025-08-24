// STATE
let windows = [];
let index = 0;
let pinned = false;
let windowTitleOverrides = {};
const mru = new MRU();

// MESSAGING
const send = (message) => window.webkit?.messageHandlers?.OuterSpace?.postMessage(message);

const show = () => send({ action: 'show', height: getContentHeight() });
const exit = () => send({ action: 'exit' });
const focus = () => send({ action: 'focus', windowId: selectedWindowId() });
const closeWindow = () => send({ action: 'close', windowId: selectedWindowId() });
const log = (object) => send({ action: 'log', object: `${object}` });
const mode = (mode) => send({ action: 'mode', mode });

// MESSAGE HANDLING
window.processMessageFromSwift = (msg) => {
  try {
    if (msg?.action === 'window-list') processWindowListMessage(msg);
    else if (msg?.action === 'focus-changed') {
      log(`focus change ${msg['focus']}`);
      if (msg['focus']) mru.use(msg['focus']);
    } else throw new SyntaxError(`Unhandled action: ${msg?.action}`);
  } catch (e) {
    log(e);
    exit();
  }
};

// WINDOW LIST
const processWindowListMessage = ({ workspace, list, focus, pinned }) => {
  windows = mru.sort(list);
  index = list.findIndex((w) => w['window-id'] === focus);
  setPinned(pinned);
  $('workspace').textContent = workspace;
  renderWindowList();
  show();
};

const renderWindowList = () => ($('windows').innerHTML = windows.map((w, i) => rowHTML(w, i === index)).join(''));

const rowHTML = (win, selected) => {
  const id = win['window-id'];
  const title = windowTitleOverrides[id] || win['window-title'] || win['app-name'];
  const overridden = id in windowTitleOverrides;
  return `
    <div class="row ${selected ? 'selected' : ''}">
      <div class="col app">${icon(win['app-name'])}</div>
      <div class="col title ${overridden ? 'overridden' : ''}">${title}</div>
    </div>
  `;
};

const icon = (name) => `<img src="img/${encodeURIComponent(name)}.png" class="app-icon">`;

// KEYBOARD
const keyBindings = {
  KeyJ: () => move(1),
  KeyK: () => move(-1),
  KeyH: () => setPinned(true),
  h: () => setPinned(true),
  AltLeft: () => setPinned(false),
  AltRight: () => setPinned(false),
  j: () => move(1),
  k: () => move(-1),
  Escape: () => exit(),
  ' ': () => exit(),
  KeyN: () => renameWindow(),
  n: () => renameWindow(),
  KeyR: () => resetWindowTitle(),
  r: () => resetWindowTitle(),
  w: () => closeWindow(),
  KeyW: () => closeWindow(),
};

const globalKeydown = (e) => {
  const key = e.altKey ? e.code : e.key;
  if (keyBindings[key]) {
    keyBindings[key]();
    e.preventDefault();
  }
};

document.addEventListener('keydown', globalKeydown);
document.addEventListener('keyup', (e) => !pinned && e.key === 'Alt' && exit());

// WINDOW ACTIONS
const selectedWindowTitleDiv = () => $('windows').children[index].querySelector('.title');

const renameWindow = () => {
  setPinned(true);
  document.removeEventListener('keydown', globalKeydown);
  mode('main');
  editElement(selectedWindowTitleDiv()).then((text) => {
    mode('O');
    document.addEventListener('keydown', globalKeydown);
    if (text === null) return;
    windowTitleOverrides[selectedWindowId()] = text;
    renderWindowList();
  });
};

const resetWindowTitle = () => {
  const id = selectedWindowId();
  if (!id) return;
  delete windowTitleOverrides[id];
  renderWindowList();
};

// SELECTION
const move = (delta) => {
  toggleSelected(index, false);
  index = (index + delta + windows.length) % windows.length;
  toggleSelected(index, true);
  scrollSelectedRowIntoView();
  focus();
};

// HELPERS
const selectedWindowId = () => windows[index]?.['window-id'];

const toggleClass = (el, className, flag) => el?.classList.toggle(className, flag);

const toggleSelected = (i, sel) => toggleClass($('windows')?.children[i], 'selected', sel);

const setPinned = (value) => {
  if (value == null) return;
  pinned = value;
  toggleClass($('hud'), 'pinned', pinned);
};

const scrollSelectedRowIntoView = () => $('windows').children[index]?.scrollIntoView({ block: 'nearest' });

// UTILITIES
const $ = (id) => document.getElementById(id);

const getContentHeight = () => {
  const win = $('windows');
  const paddingBottom = parseFloat(getComputedStyle(win).paddingBottom);
  return win.offsetTop + win.scrollHeight + paddingBottom;
};
