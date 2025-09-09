const windowsTree = [
  { name: 'Editor', items: [{ name: 'File1.js' }, { name: 'File2.js' }] },
  { name: 'Browser', items: [{ name: 'Tab1' }, { name: 'Tab2' }] },
  { name: 'Terminal', items: [{ name: 'bash' }, { name: 'zsh' }] }
];

const nav = new MultiLevelNav(windowsTree, 'multilevel', {
  render: item => `<span>${item.name}</span>` // simple HTML string
});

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
