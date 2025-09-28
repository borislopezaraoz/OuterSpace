/**
 * Render a Tree into a container
 * @param {Tree} tree - the Tree instance
 * @param {HTMLElement} container - the DOM element to render into
 * @param {function(Node): string} nodeRenderer - optional function to render node content
 */
function renderTree(tree, container, nodeRenderer) {
  if (typeof nodeRenderer !== 'function') throw new Error('nodeRenderer function is required.');
  container.innerHTML = '';
  let node = tree.root;
  while (node && node.children.length > 0) {
    const levelElement = _createElement('level');
    container.appendChild(levelElement);
    node.children.forEach((child) => {
      levelElement.appendChild(
        _createNodeElement(child, nodeRenderer, node.selectedChild === child, child === tree.cursor),
      );
    });
    node = node.selectedChild;
  }
}

// HELPERS

function _createNodeElement(node, nodeRenderer, isSelected, isCursor) {
  const div = node._element || (node._element = _createElement('node', nodeRenderer(node)));
  div.classList.toggle('selected', isSelected);
  div.classList.toggle('cursor', isCursor);
  return div;
}

function _createElement(className = '', innerHTML = '') {
  const el = document.createElement('div');
  if (className) el.className = className;
  if (innerHTML) el.innerHTML = innerHTML;
  return el;
}
