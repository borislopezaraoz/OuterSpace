const windowsTree = [
  { name: 'Editor', items: [
      { name: 'File1.js' }, 
      { name: 'A very long filename that should be truncated.js' }
    ] 
  },
  { name: 'Browser', items: [
      { name: 'Tab1' }, 
      { name: 'A very long tab title that will be truncated in the view' }
    ] 
  },
  { name: 'Terminal', items: [
      { name: 'bash' }, 
      { name: 'A very very long terminal session name that needs truncation' }
    ] 
  }
];

const nav = new MultiLevelNav(windowsTree, 'multilevel', {
  render: item => `<span>${item.name}</span>`,
  columnWidths: [30, 35, 35] // fixed widths in %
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
