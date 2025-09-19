/**
 * Render a Tree into a container
 * @param {Tree} tree - the Tree instance
 * @param {HTMLElement} container - the DOM element to render into
 * @param {function(Node): string} renderItem - optional function to render node content
 */
export function renderTree(tree, container, renderItem = (node) => node.value.kind ?? node.value) {
  container.innerHTML = '';

  const wrapper = create('div', 'tn-columns');
  const path = tree.pathToCursor(); // nodes from root -> cursor

  // For each node in the path, render its children as a column
  for (const node of path) {
    const col = create('div', 'tn-column');
    const list = create('ul', 'tn-list');

    node.children.forEach((child, i) => {
      const li = create('li');
      const itemEl = create('div', 'tn-item');
      itemEl.innerHTML = renderItem(child);

      if (node.selected === i) {
        itemEl.classList.add('selected');
      }
      if (tree.cursor === child) {
        itemEl.classList.add('cursor');
      }

      li.appendChild(itemEl);
      list.appendChild(li);
    });

    col.appendChild(list);
    wrapper.appendChild(col);
  }

  container.appendChild(wrapper);
}

// --- helper ---
function create(tag, className = '') {
  const el = document.createElement(tag);
  if (className) el.className = className;
  return el;
}
