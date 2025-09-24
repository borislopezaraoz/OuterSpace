const themes = ['matrix', 'terminal-light', 'monokai-dark', 'monokai-light', 'dracula'];

let currentTheme = 0;

function nextTheme() {
  document.body.classList.remove(`theme-${themes[currentTheme]}`);
  currentTheme = (currentTheme + 1) % themes.length;
  document.body.classList.add(`theme-${themes[currentTheme]}`);
}
