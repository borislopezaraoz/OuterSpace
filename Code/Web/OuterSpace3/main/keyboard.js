// KEY BINDINGS
const keyBindings = expandToMap([
  // Global
  [['Escape', 'h', 'KeyH', 'Slash', '/'], () => exit()],
  // Navigation (require tree)
  [['ArrowUp', 'i', 'KeyI'], (tree) => tree?.previous()],
  [['ArrowDown', 'k', 'KeyK'], (tree) => tree?.next()],
  [['ArrowLeft', 'j', 'KeyJ'], (tree) => tree?.parent()],
  [['ArrowRight', 'l', 'KeyL'], (tree) => tree?.into()],
  [[' ', 'Enter'], (tree) => focusSelectedNode(tree)],
]);

// TODO fix bug: why cmd-v cmd-c cmd-l don't work?
// TODO themes, rename/close window

let _keydownHandler, _keyupHandler;

function enableKeyboard(tree) {
  if (!tree) return;
  _keydownHandler = replaceEventListener('keydown', _keydownHandler, (e) => {
    const action = keyBindings[e.altKey ? e.code : e.key];
    if (action) {
      e.preventDefault();
      action(tree);
    }
  });
  _keyupHandler = replaceEventListener('keyup', _keyupHandler, (e) => {
    if (e.key === 'Alt') {
      e.preventDefault();
      focusSelectedNode(tree);
    }
  });
}

function replaceEventListener(type, oldHandler, newHandler) {
  if (oldHandler) document.removeEventListener(type, oldHandler);
  document.addEventListener(type, newHandler);
  return newHandler;
}

function focusSelectedNode(tree) {
  const node = tree?.useCursor();
  if (node) focusNode(node);
}

// expands [['a','b'], value] into {a: value, b: value}
function expandToMap(pairs) {
  return Object.fromEntries(pairs.flatMap(([keys, value]) => keys.map((k) => [k, value])));
}
