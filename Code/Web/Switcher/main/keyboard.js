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
// TODO this file is too big and contains many unrelated things

function focusCursor(tree) {
  const value = tree?.useCursor()?.value;
  if (value) focus(value);
}

const titleOverrides = {};

function renameCursor(tree) {
  // TODO aerospace mode main
  disableKeyboardListeners();
  const element = tree.cursor._element;
  const title = element.querySelector(':scope > .title');
  editElement(title).then((text) => {
    // TODO aerospace mode OuterSpace
    enableKeyboardListeners(tree);
    if (text === null) return;
    // TODO all nodes/values? should have key=kind#id ?
    titleOverrides[tree.cursor.value.key] = text;
    log(titleOverrides);
    // TODO ugly
    tree.cursor._element = null;
    tree.render();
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
// TODO why cmd-c cmd-v cmd-x don't work in the text box?
// TODO why esc closes HUD? should only exit edit go back to HUD
function editElement(el) {
  el.innerHTML = `<input type="text" class="prompt-input" value="${el.textContent}">`;
  const input = el.querySelector('input');
  input.focus();
  input.select();
  return new Promise((res) => {
    input.addEventListener('keydown', (e) => {
      let value = e.key === 'Enter' ? input.value : e.key === 'Escape' ? null : undefined;
      if (value === undefined) return;
      e.preventDefault();
      res(value);
    });
  });
}
