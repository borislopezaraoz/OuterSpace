/**
 * Render a Tree into a container (only the selected path)
 * @param {Tree} tree - the Tree instance
 * @param {HTMLElement} container - the DOM element to render into
 * @param {function(Node): string} nodeRenderer - function to render node content
 */
function renderTree(tree, container, nodeRenderer) {

  function renderSelectedPath(parent) {
    if (!parent || parent.children.length === 0) return;
    const level = _createElement('level');
    container.appendChild(level);
    for (const child of parent.children) {
      level.appendChild(_getNodeElement(child, nodeRenderer, tree.isCursor(child)));
      if (child.isSelected) renderSelectedPath(child);
    }
  }

  if (typeof nodeRenderer !== 'function') throw new Error('nodeRenderer function is required.');
  container.innerHTML = '';
  // Recursively render the selected path starting from root
  renderSelectedPath(tree.root);
}

// --- HELPERS ---

function _getNodeElement(node, nodeRenderer, isCursor) {
  const element = node._element || (node._element = _createElement('node', nodeRenderer(node)));
  element.classList.toggle('selected', node.isSelected);
  element.classList.toggle('cursor', isCursor);
  // element.classList.add(node.value.kind);
  return element;
}

function _createElement(className = null, innerHTML = null) {
  const element = document.createElement('div');
  if (className) element.className = className;
  if (innerHTML) element.innerHTML = innerHTML;
  return element;
}
