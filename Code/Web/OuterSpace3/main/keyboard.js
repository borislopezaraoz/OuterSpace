// expands [['a','b'], value] into {a: value, b: value}
const expandToMap = (pairs) => Object.fromEntries(pairs.flatMap(([keys, value]) => keys.map((k) => [k, value])));

// KEY BINDINGS
const keyBindings = expandToMap([
  [['ArrowUp', 'k', 'KeyK'], (tree) => tree?.previous()],
  [['ArrowDown', 'j', 'KeyJ'], (tree) => tree?.next()],
  [['ArrowLeft', 'h', 'KeyH'], (tree) => tree?.parent()],
  [['ArrowRight', 'l', 'KeyL'], (tree) => tree?.into()],
  [[' ', 'Enter'], (tree) => focusSelectedNode(tree)],
]);

// TODO fix bug: why cmd-v cmd-c cmd-l don't work?
// TODO themes, rename/close window

let _keydownHandler;

export const enableKeyboard = (tree) => {
  if (!tree) return;
  _keydownHandler = replaceEventListener('keydown', _keydownHandler, (e) => {
    const action = keyBindings[e.altKey ? e.code : e.key];
    if (action) {
      e.preventDefault();
      action(tree);
    }
  });
};

const replaceEventListener = (type, oldHandler, newHandler) => {
  document.removeEventListener(type, oldHandler);
  document.addEventListener(type, newHandler);
  return newHandler;
};

const focusSelectedNode = (tree) => {
  const node = tree?.useCursor();
  // if (node) focusNode(node);
};
