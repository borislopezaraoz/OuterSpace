let currentTree = null;
const activateTreeKeyboard = (tree) => {
  currentTree = tree;
};

// KEY BINDINGS
const keyBindings = expandToMap([
  // Global
  [['T', 't', 'KeyT'], () => nextTheme()],
  [['Escape'], () => exit()],

  // Navigation (require currentTree)
  [['ArrowUp', 'k', 'KeyK'], (nav) => nav?.previous()],
  [['ArrowDown', 'j', 'KeyJ'], (nav) => nav?.next()],
  [['ArrowLeft', 'h', 'KeyH'], (nav) => nav?.parent()],
  [['ArrowRight', 'l', 'KeyL'], (nav) => nav?.into()],

  // Focus selected item
  [[' ', 'Enter'], (nav) => focusSelectedNode(nav)],
]);

document.addEventListener('keydown', (e) => {
  const keyId = e.altKey ? e.code : e.key;
  const action = keyBindings[keyId];
  if (action) {
    action(currentTree);
    e.preventDefault();
  }
});

document.addEventListener('keyup', (e) => e.key === 'Alt' && focusSelectedNode(currentTree));

const focusSelectedNode = (nav) => {
  if (!nav) return;
  const node = nav.getSelectedNode();
  if (!node) return;
  focusNode(node);
};
