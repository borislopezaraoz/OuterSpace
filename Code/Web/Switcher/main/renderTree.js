// Mouse tracking
let hasMouseMoved = false;

// Global mousemove listener
document.addEventListener('mousemove', () => {
  hasMouseMoved = true;
});

// Call this whenever HUD opens
function resetMouseMovedFlag() {
  hasMouseMoved = false;
}

/**
 * Render a Tree into a container (only the selected path)
 * @param {Tree} tree - the Tree instance
 * @param {HTMLElement} container - the DOM element to render into
 * @param {function(Node): string} nodeRenderer - function to render node content
 * @param {Array<Object>} [levelStyles] - optional array of custom styles for each level
 */
function renderTree(tree, container, nodeRenderer, levelStyles = []) {
  function renderSelectedPath(parent, depth = 0) {
    if (!parent || parent.children.length === 0) return;
    const level = createLevel(depth, levelStyles);
    container.appendChild(level);
    for (const child of parent.children) {
      level.appendChild(_getNodeElement(tree, child, nodeRenderer));
      if (child.isSelected) renderSelectedPath(child, depth + 1);
    }
  }

  if (typeof nodeRenderer !== 'function') throw new Error('nodeRenderer function is required.');
  container.innerHTML = '';
  // Recursively render the selected path starting from root
  renderSelectedPath(tree.root);
}

// --- HELPERS ---

function _getNodeElement(tree, node, nodeRenderer) {
  const element = node._element || (node._element = _createElement('node', nodeRenderer(node)));
  element.classList.toggle('selected', node.isSelected);
  element.classList.toggle('cursor', tree.isCursor(node));
  element.onmouseenter = () => {
    if (hasMouseMoved) tree?.setCursor(node);
  };
  element.onclick = () => focusCursor(tree);
  return element;
}

function createLevel(depth, levelStyles) {
  const level = _createElement('level');
  if (levelStyles && levelStyles[depth]) Object.assign(level.style, levelStyles[depth]);
  return level;
}

function _createElement(className = null, innerHTML = null) {
  const element = document.createElement('div');
  if (className) element.className = className;
  if (innerHTML) element.innerHTML = innerHTML;
  return element;
}
