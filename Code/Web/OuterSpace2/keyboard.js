// KEY BINDINGS
const keyBindings = expandToMap([
  // Global
  [['T', 't', 'KeyT'], () => nextTheme()],
  [['Escape', 'h', 'KeyH', 'Slash', '/'], () => exit()],
  // Navigation (require tree)
  [['ArrowUp', 'i', 'KeyI'], (tree) => tree?.previous()],
  [['ArrowDown', 'k', 'KeyK'], (tree) => tree?.next()],
  [['ArrowLeft', 'j', 'KeyJ'], (tree) => tree?.parent()],
  [['ArrowRight', 'l', 'KeyL'], (tree) => tree?.into()],
  [[' ', 'Enter'], (tree) => focusSelectedNode(tree)],
]);

let _keydownHandler, _keyupHandler;

const enableKeyboard = (tree) => {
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
};

const replaceEventListener = (type, oldHandler, newHandler) => {
  document.removeEventListener(type, oldHandler);
  document.addEventListener(type, newHandler);
  return newHandler;
};

// Focus the currently selected node
const focusSelectedNode = (tree) => {
  const node = tree?.useSelectedNode();
  if (node) focusNode(node);
};
