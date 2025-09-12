let currentNav = null;

const activateNavKeyboard = (nav) => {
  currentNav = nav;
};

// KEYBOARD BINDINGS: [keys] -> action
const keyBindings = createKeyMap([
  // Global bindings
  [['T', 't'], () => nextTheme()],
  [['Escape'], () => exit()],

  // Nav bindings (require currentNav)
  [['ArrowUp', 'k'], () => currentNav?.previous()],
  [['ArrowDown', 'j'], () => currentNav?.next()],
  [['ArrowLeft', 'h'], () => currentNav?.parent()],
  [['ArrowRight', 'l'], () => currentNav?.into()],
  [[' ', 'Enter'], () => focusSelectedItem(currentNav)],
]);

document.addEventListener('keydown', (e) => {
  const action = keyBindings[e.key];
  if (action) {
    action();
    e.preventDefault();
  }
});

// focus selected item
const focusSelectedItem = (nav) => {
  if (!nav) return;
  const node = nav.getSelectedNode();
  if (!node) return;
  if (node.kind === 'window') focusWindow(node.id);
  else if (node.kind === 'workspace') focusWorkspace(node.name);
};
