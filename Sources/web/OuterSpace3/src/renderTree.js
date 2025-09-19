/**
 * Render a Tree into a container
 * @param {Tree} tree - the Tree instance
 * @param {HTMLElement} container - the DOM element to render into
 * @param {function(Node): string} renderNode - optional function to render node content
 */
export function renderTree(tree, container, renderNode = node => node.value.kind) {
  container.innerHTML = '';

  if (!tree.cursor) return; // empty tree

  const wrapper = create('div', 'tree');
  let node = tree.root;

  while (node && node.children.length > 0) {
    const levelEl = create('div', 'level');

    node.children.forEach((child, idx) => {
      const nodeEl = create('div', 'node');
      nodeEl.innerHTML = renderNode(child);

      if (node.selected === idx) nodeEl.classList.add('selected');
      if (child === tree.cursor) nodeEl.classList.add('cursor');

      levelEl.appendChild(nodeEl);
    });

    wrapper.appendChild(levelEl);
    node = node.getSelected(); // go down to next level
  }

  container.appendChild(wrapper);
}

// --- helper ---
function create(tag, className = '') {
  const el = document.createElement(tag);
  if (className) el.className = className;
  return el;
}
