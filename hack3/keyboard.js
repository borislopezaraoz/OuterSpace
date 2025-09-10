// KEYBOARD HANDLING
const keyMap = {
  ArrowUp:    () => nav.previous(),
  ArrowDown:  () => nav.next(),
  ArrowLeft:  () => nav.parent(),
  ArrowRight: () => nav.into(),
  h:          () => nav.parent(),
  l:          () => nav.into(),
  j:          () => nav.next(),
  k:          () => nav.previous(),
};

document.addEventListener('keydown', e => {
  const action = keyMap[e.key];
  if (action) action();
});


// theme names without prefix
const themes = [
  "matrix",
  "terminal-light",
  "monokai-dark",
  "monokai-light",
  "dracula"
];

let currentTheme = 0;

document.addEventListener("keydown", (e) => {
  if (e.key === "T" || e.key === "t") {
    document.body.classList.remove(`theme-${themes[currentTheme]}`);
    currentTheme = (currentTheme + 1) % themes.length;
    document.body.classList.add(`theme-${themes[currentTheme]}`);
  }
});
