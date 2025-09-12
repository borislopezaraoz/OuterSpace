let currentNav = null;
const activateNavKeyboard = (nav) => { currentNav = nav; };

// KEY BINDINGS
const keyBindings = expandToMap([
  // Global
  [['T', 't'], () => nextTheme()],
  [['Escape'], () => exit()],

  // Navigation (require currentNav)
  [['ArrowUp', 'k', 'KeyK'], (nav) => nav?.previous()],
  [['ArrowDown', 'j', 'KeyJ'], (nav) => nav?.next()],
  [['ArrowLeft', 'h', 'KeyH'], (nav) => nav?.parent()],
  [['ArrowRight', 'l', 'KeyL'], (nav) => nav?.into()],

  // Focus selected item
  [[' ', 'Enter'], (nav) => focusSelectedItem(nav)],
]);

document.addEventListener('keydown', (e) => {
  const keyId = e.altKey ? e.code : e.key;
  const action = keyBindings[keyId];
  if (action) {
    action(currentNav);
    e.preventDefault();
  }
});

document.addEventListener('keyup', (e) => {
  if (e.key === 'Alt' && currentNav) focusSelectedItem(currentNav);
});

const focusSelectedItem = (nav) => {
  if (!nav) return;
  const node = nav.getSelectedNode();
  if (!node) return;
  if (node.kind === 'window') focusWindow(node.id);
  else if (node.kind === 'workspace') focusWorkspace(node.name);
};
