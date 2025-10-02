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

// KEYBOARD LISTENERS

let _keyListeners = [];

function enableKeyboardListeners(tree) {
  if (!tree) return;
  disableKeyboardListeners();

  _keyListeners = [
    { type: 'keydown', handler: keyDownHandler(tree) },
    { type: 'keyup', handler: keyUpHandler(tree) },
  ];

  _keyListeners.forEach(({ type, handler }) => document.addEventListener(type, handler));
}

function disableKeyboardListeners() {
  _keyListeners.forEach(({ type, handler }) => document.removeEventListener(type, handler));
  _keyListeners = [];
}

function keyDownHandler(tree) {
  return (e) => {
    if (e.metaKey || e.ctrlKey) return;
    const action = keyBindings[e.altKey ? e.code : e.key];
    if (action) {
      e.preventDefault();
      action(tree);
    }
  };
}

function keyUpHandler(tree) {
  return (e) => {
    if (e.key === 'Alt') {
      e.preventDefault();
      focusCursor(tree);
    }
  };
}

// EVENT HANDLERS

function focusCursor(tree) {
  const value = tree?.useCursor()?.value;
  if (value) focus(value);
}

function renameCursor(tree) {
  disableKeyboardListeners();
  // TODO edit tree.cursor._element
  enableKeyboardListeners(tree)
}

// HELPERS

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
