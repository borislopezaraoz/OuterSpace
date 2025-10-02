// KEY BINDINGS
const keyBindings = expandToMap([
  // Global
  [['Escape', 'h', 'KeyH', 'Slash', '/'], () => hide()],
  // Navigation (require tree)
  [['ArrowUp', 'i', 'KeyI'], (tree) => tree?.previous()],
  [['ArrowDown', 'k', 'KeyK'], (tree) => tree?.next()],
  [['ArrowLeft', 'j', 'KeyJ'], (tree) => tree?.parent()],
  [['ArrowRight', 'l', 'KeyL'], (tree) => tree?.into()],
  [[' ', 'Enter'], (tree) => focusCursor(tree)],
  [['n', 'KeyN'], (tree) => renameCursor(tree)],
]);

let _keydownHandler, _keyupHandler;

function enableKeyboard(tree) {
  if (!tree) return;
  _keydownHandler = replaceEventListener('keydown', _keydownHandler, (e) => {
    if (e.metaKey || e.ctrlKey) return;
    const action = keyBindings[e.altKey ? e.code : e.key];
    if (action) {
      e.preventDefault();
      action(tree);
    }
  });
  _keyupHandler = replaceEventListener('keyup', _keyupHandler, (e) => {
    if (e.key === 'Alt') {
      e.preventDefault();
      focusCursor(tree);
    }
  });
}

function replaceEventListener(type, oldHandler, newHandler) {
  if (oldHandler) document.removeEventListener(type, oldHandler);
  document.addEventListener(type, newHandler);
  return newHandler;
}

function focusCursor(tree) {
  const value = tree?.useCursor()?.value;
  if (value) focus(value);
}

function renameCursor(tree) {
  // disable global keyboard handler
  log("renameCursor");
  log(tree.cursor.value);
}

// expands [['a','b'], value] into {a: value, b: value}
function expandToMap(pairs) {
  return Object.fromEntries(pairs.flatMap(([keys, value]) => keys.map((k) => [k, value])));
}

// this is to avoid the mouse moving the cursor on HUD show
class MouseTracker {
  #moved = false;
  constructor() {
    document.addEventListener('mousemove', () => (this.#moved = true));
  }
  reset() {
    this.#moved = false;
  }
  get moved() {
    return this.#moved;
  }
}

const mouseTracker = new MouseTracker();
