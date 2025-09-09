// KEYBOARD HANDLING
document.addEventListener('keydown', e => {
  switch (e.key) {
    case 'ArrowUp': nav.moveUp(); break;
    case 'ArrowDown': nav.moveDown(); break;
    case 'ArrowLeft': nav.moveLeft(); break;
    case 'ArrowRight': nav.moveRight(); break;
    case 'h': nav.moveLeft(); break;
    case 'l': nav.moveRight(); break;
    case 'j': nav.moveDown(); break;
    case 'k': nav.moveUp(); break;
  }
});
