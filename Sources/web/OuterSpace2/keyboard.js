const createKeyMap = (bindings, arg) =>
  Object.fromEntries(bindings.flatMap(([keys, action]) => keys.map((k) => [k, () => action(arg)])));

// THEMES
const themes = ['matrix', 'terminal-light', 'monokai-dark', 'monokai-light', 'dracula'];
let currentTheme = 0;

function nextTheme() {
  document.body.classList.remove(`theme-${themes[currentTheme]}`);
  currentTheme = (currentTheme + 1) % themes.length;
  document.body.classList.add(`theme-${themes[currentTheme]}`);
}

// GLOBAL KEYBOARD BINDINGS
const globalKeyBindings = [
  [['T', 't'], () => nextTheme()],
  [['Escape'], () => exit()],
];
const globalActionsMap = createKeyMap(globalKeyBindings);

document.addEventListener('keydown', (e) => {
  const action = globalActionsMap[e.key];
  if (action) {
    action();
    e.preventDefault();
  }
});

// TREENAV KEYBOARD HANDLERS
const navKeyBindings = [
  [['ArrowUp', 'k'], (nav) => nav.previous()],
  [['ArrowDown', 'j'], (nav) => nav.next()],
  [['ArrowLeft', 'h'], (nav) => nav.parent()],
  [['ArrowRight', 'l'], (nav) => nav.into()],
  [[' ', 'Enter'], (nav) => focusSelectedItem(nav)],
];
const navKeyActionsMap = (nav) => createKeyMap(navKeyBindings, nav);

const navKeyboard = (nav) => {
  document.addEventListener('keydown', (e) => {
    const action = navKeyActionsMap(nav)[e.key];
    if (action) {
      action();
      e.preventDefault();
    }
  });
};

// focus selected item
const focusSelectedItem = (nav) => {
  const node = nav.getSelectedNode();
  if (!node) return;
  if (node.kind === 'window') focusWindow(node.id);
  else if (node.kind === 'workspace') focusWorkspace(node.name);
};
