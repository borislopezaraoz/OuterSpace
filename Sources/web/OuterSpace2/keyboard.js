// TREENAV KEYBOARD HANDLING

const navKeyActionsMap = (nav) => ({
  ArrowUp: () => nav.previous(),
  ArrowDown: () => nav.next(),
  ArrowLeft: () => nav.parent(),
  ArrowRight: () => nav.into(),
  h: () => nav.parent(),
  l: () => nav.into(),
  j: () => nav.next(),
  k: () => nav.previous()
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

// THEMES KEYBOARD HANDLING

const themes = ['matrix', 'terminal-light', 'monokai-dark', 'monokai-light', 'dracula'];
let currentTheme = 0;

document.addEventListener('keydown', (e) => {
  if (e.key === 'T' || e.key === 't') {
    document.body.classList.remove(`theme-${themes[currentTheme]}`);
    currentTheme = (currentTheme + 1) % themes.length;
    document.body.classList.add(`theme-${themes[currentTheme]}`);
    e.preventDefault();
  }
});
