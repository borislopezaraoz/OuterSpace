// GLOBAL KEYBOARD HANDLERS

// Theme rotation
const globalActionsMap = {
  T: nextTheme,
  t: nextTheme,
  Escape: () => exit(),
};

const themes = ['matrix', 'terminal-light', 'monokai-dark', 'monokai-light', 'dracula'];
let currentTheme = 0;

function nextTheme() {
  document.body.classList.remove(`theme-${themes[currentTheme]}`);
  currentTheme = (currentTheme + 1) % themes.length;
  document.body.classList.add(`theme-${themes[currentTheme]}`);
}

// Attach global keyboard listener
document.addEventListener('keydown', (e) => {
  const action = globalActionsMap[e.key];
  if (action) {
    action();
    e.preventDefault();
  }
});

// TREENAV KEYBOARD HANDLING

const navKeyActionsMap = (nav) => ({
  ArrowUp: () => nav.previous(),
  ArrowDown: () => nav.next(),
  ArrowLeft: () => nav.parent(),
  ArrowRight: () => nav.into(),
  h: () => nav.parent(),
  l: () => nav.into(),
  j: () => nav.next(),
  k: () => nav.previous(),
});

const navKeyboard = (nav) => {
  document.addEventListener('keydown', (e) => {
    const action = navKeyActionsMap(nav)[e.key];
    if (action) {
      action();
      e.preventDefault();
    }
  });
};
