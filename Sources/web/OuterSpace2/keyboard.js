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
  [['ArrowUp', 'k', 'KeyK'], (tree) => tree?.previous()],
  [['ArrowDown', 'j', 'KeyJ'], (tree) => tree?.next()],
  [['ArrowLeft', 'h', 'KeyH'], (tree) => tree?.parent()],
  [['ArrowRight', 'l', 'KeyL'], (tree) => tree?.into()],

  // Focus selected item
  [[' ', 'Enter'], (tree) => focusSelectedNode(tree)],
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

const focusSelectedNode = (tree) => {
  if (!tree) return;
  const node = tree.useSelectedNode();
  if (!node) return;
  focusNode(node);
};
