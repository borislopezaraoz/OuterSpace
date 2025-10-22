// KEY BINDINGS
const keyBindings = expandToMap([
  // Global
  [['Escape', 'Slash', '/'], () => hide()],
  // Navigation (require tree)
  [['ArrowUp', 'i', 'KeyI'], (tree) => tree?.previous()],
  [['ArrowDown', 'k', 'KeyK', 'Tab'], (tree) => tree?.next()],
  [['ArrowLeft', 'j', 'KeyJ'], (tree) => tree?.parent() || hide()],
  [['ArrowRight', 'l', 'KeyL'], (tree) => tree?.into() || focusCursor(tree)],
  [[' '], (tree) => focusCursor(tree)],
  [['Enter'], (tree) => renameCursor(tree)],
  [['r', 'KeyR'], (tree) => resetTitleOverride(tree)],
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
      e.stopPropagation();
      focusCursor(tree);
    }
  };
}

// EVENT HANDLERS
// TODO this file is too big and contains many unrelated things

function focusCursor(tree) {
  const value = tree?.useCursor()?.value;
  if (value) focus(value);
}

function resetTitleOverride(tree) {
  const key = tree?.cursor?.value?.key;
  delete titleOverrides[key];
  const cursor = tree?.cursor;
  cursor._element = null;
  tree?.render();
}

function renameCursor(tree) {
  // TODO aerospace mode main
  disableKeyboardListeners();
  const element = tree.cursor._element;
  const title = element.querySelector(':scope > .title');
  editElement(title).then((text) => {
    // TODO aerospace mode OuterSpace
    enableKeyboardListeners(tree);
    // TODO save only if text changed?
    if (text) titleOverrides[tree.cursor.value.key] = text;
  });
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

// TODO this should not be here, rename keyboard.js to to userEvents.js?
const mouseTracker = new MouseTracker();

// EDITING
// TODO cmd-c cmd-v cmd-x don't work in the text box, webkit issue
function editElement(el) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'prompt-input';
  input.value = el.textContent;

  el.replaceWith(input);
  input.focus();
  input.select();

  return new Promise((res) => {
    const finish = (value) => {
      if (value !== null) el.textContent = value;
      input.replaceWith(el);
      res(value);
    };

    input.addEventListener('keydown', (e) => {
      const value = e.key === 'Enter' ? input.value : e.key === 'Escape' ? null : undefined;
      if (value === undefined) return;
      e.preventDefault();
      e.stopPropagation();
      finish(value);
    });

    input.addEventListener('blur', () => finish(null), { once: true });
    document.addEventListener('mousemove', () => finish(null), { once: true });
  });
}
