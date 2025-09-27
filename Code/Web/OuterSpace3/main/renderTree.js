/**
 * Render a Tree into a container
 * @param {Tree} tree - the Tree instance
 * @param {HTMLElement} container - the DOM element to render into
 * @param {function(Node): string} renderNode - optional function to render node content
 */
function renderTree(tree, container, renderNode = (node) => node.value.kind) {
  container.innerHTML = '';
  let node = tree.root;
  while (node && node.children.length > 0) {
    const levelElement = createElement('level');
    container.appendChild(levelElement);
    node.children.forEach((child) => {
      levelElement.appendChild(
        createNodeElement(child, renderNode, node.selectedChild === child, child === tree.cursor),
      );
    });
    node = node.selectedChild;
  }
}

// HELPERS

function createElement(className = '', innerHTML = '') {
  const el = document.createElement('div');
  if (className) el.className = className;
  if (innerHTML) el.innerHTML = innerHTML;
  return el;
}

function createNodeElement(node, renderNode, isSelected, isCursor) {
  const div = createElement('node', renderNode(node));
  div.classList.toggle('selected', isSelected);
  div.classList.toggle('cursor', isCursor);
  return div;
}
