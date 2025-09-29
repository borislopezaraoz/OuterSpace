/**
 * Render a Tree into a container (only the selected path)
 * @param {Tree} tree - the Tree instance
 * @param {HTMLElement} container - the DOM element to render into
 * @param {function(Node): string} nodeRenderer - function to render node content
 */
function renderTree(tree, container, nodeRenderer) {
  // Recursively render only the selected path
  function renderSelectedPath(parent) {
    if (!parent || parent.children.length === 0) return;
    const level = createElement('level');
    container.appendChild(level);
    for (const child of parent.children) {
      const isSelected = parent.selectedChild === child;
      level.appendChild(createNodeElement(child, nodeRenderer, isSelected, child === tree.cursor));
      if (isSelected) renderSelectedPath(child);
    }
  }

  if (typeof nodeRenderer !== 'function') throw new Error('nodeRenderer function is required.');
  container.innerHTML = '';
  renderSelectedPath(tree.root);
}

// --- HELPERS ---

function createNodeElement(node, nodeRenderer, isSelected, isCursor) {
  const nodeEl = node._element || (node._element = createElement('node', nodeRenderer(node)));
  nodeEl.classList.toggle('selected', isSelected);
  nodeEl.classList.toggle('cursor', isCursor);
  return nodeEl;
}

function createElement(className = null, innerHTML = null) {
  const element = document.createElement('div');
  if (className) element.className = className;
  if (innerHTML) element.innerHTML = innerHTML;
  return element;
}
