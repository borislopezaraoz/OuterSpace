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
