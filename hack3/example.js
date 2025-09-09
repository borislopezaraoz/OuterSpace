// example.js
// Demo usage of MultiLevelNav + keyboard navigation

const sampleTree = [
  { name: 'Fruits', color: 'orange', items: [
      { name: 'Citrus', color: 'yellow', items: [ { name: 'Orange', color: 'orange' }, { name: 'Lemon', color: 'yellow' } ] },
      { name: 'Berries', color: 'red', items: [ { name: 'Strawberry', color: 'red' }, { name: 'Blueberry', color: 'blue' } ] }
    ]
  },
  { name: 'Vegetables', color: 'green', items: [
      { name: 'Leafy', color: 'green', items: [ { name: 'Lettuce', color: 'green' }, { name: 'Spinach', color: 'darkgreen' } ] },
      { name: 'Root', color: 'brown', items: [ { name: 'Carrot', color: 'orange' }, { name: 'Beet', color: 'red' } ] }
    ]
  }
];

const nav = new MultiLevelNav(sampleTree, 'multilevel', {
  renderItem: item => `<span style="color:${item.color || '#0f0'}">${item.name}</span>`
});

window._demoNav = nav; // expose for console debugging

// ------------------------------
// Keyboard handling (external)
// ------------------------------
document.addEventListener('keydown', (e) => {
  switch (e.key) {
    // vertical navigation
    case 'ArrowUp':
    case 'k':
    case 'K':
      nav.moveCursor(-1, 0);
      e.preventDefault();
      break;

    case 'ArrowDown':
    case 'j':
    case 'J':
      nav.moveCursor(1, 0);
      e.preventDefault();
      break;

    // horizontal navigation
    case 'ArrowLeft':
    case 'h':
    case 'H':
      nav.moveCursor(0, -1);
      e.preventDefault();
      break;

    case 'ArrowRight':
    case 'l':
    case 'L':
      nav.moveCursor(0, 1);
      e.preventDefault();
      break;
  }
});
