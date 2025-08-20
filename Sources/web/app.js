// State
let windows = [];
let index = 0;

// Messaging to Swift
const send = (message) => window.webkit?.messageHandlers?.OuterSpace?.postMessage(message);

const show = () => send({ action: 'show', height: getContentHeight() });
const exit = () => send({ action: 'exit' });
const focus = () => send({ action: 'focus', windowId: windows[index]?.['window-id'] });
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

const processWindowListMessage = ({ workspace, list, focus }) => {
  if (list.length == 0) throw new RangeError('window list is empty');
  windows = list;
  index = list.findIndex((w) => w['window-id'] === focus);
  $('workspace').textContent = workspace;
  $('windows').innerHTML = windows.map((w, i) => rowHTML(w, i === index)).join('');
  show();
};

const appPathToName = (path) =>
  (path || 'Unknown')
    .replace(/^.*\//, '')
    .replace(/\.app$/, '')
    .trim();

const appNameToImg = (name) => `<img src="img/${encodeURIComponent(name)}.png" class="app-icon">`;
const icon = (win) => appNameToImg(appPathToName(win['app-bundle-path']));

const rowHTML = (win, selected) => `
  <div class="row${selected ? ' selected' : ''}">
    <div class="col app">${icon(win)}</div>
    <div class="col title">${win['window-title']}</div>
  </div>
`;

// Keyboard navigation
const keyBindings = { KeyJ: () => move(1), KeyK: () => move(-1) };

document.addEventListener('keydown', (e) => {
  if (e.code in keyBindings && e.altKey) {
    keyBindings[e.code]?.();
    e.preventDefault();
  }
});

document.addEventListener('keyup', (e) => e.key === 'Alt' && exit());

// Selection / Focus
const move = (delta) => {
  toggleSelected(index, false);
  index = (index + delta + windows.length) % windows.length;
  toggleSelected(index, true);
  scrollSelectedRowIntoView();
  focus();
};

// Helpers / DOM
const toggleSelected = (i, sel) => $('windows').children[i]?.classList.toggle('selected', sel);
const scrollSelectedRowIntoView = () => $('windows').children[index]?.scrollIntoView({ block: 'nearest' });

// Utilities
const $ = (id) => document.getElementById(id);

const getContentHeight = () => {
  const win = $('windows');
  const paddingBottom = parseFloat(getComputedStyle(win).paddingBottom);
  return win.offsetTop + win.scrollHeight + paddingBottom;
};
