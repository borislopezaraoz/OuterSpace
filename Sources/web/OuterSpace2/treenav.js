/**
 * TreeNav: interactive multi-level tree navigation with column rendering.
 *
 * Usage:
 *   - Construct with a tree of nodes, a container element, and optional render function.
 *   - Each node can have:
 *       - children: array of child nodes (formerly 'items')
 *       - __selectedIndex: internal hint for the initially selected child
 *   - Navigation API:
 *       - previous() / next(): move selection among siblings
 *       - parent(): move up a level
 *       - into(): move down into selected child
 *   - Selection:
 *       - getSelectedNode(level): returns the currently selected node at a given depth
 */
class TreeNav {
  // ------------------------------
  // PUBLIC API
  // ------------------------------
  
  constructor(tree, container, render, columnWidths) {
    if (!container) throw new Error('Container not found');

    this.root = tree;                     // root node
    this.container = container;           // DOM container
    this.render = render || (node => ''); // render function for each node
    this.columnWidths = columnWidths || []; 
    this.activeLevel = 0;                 // current navigation depth

    this.renderAll();
  }

  // Navigation API
  previous() { this._moveSibling(-1); }
  next() { this._moveSibling(1); }
  parent() {
    if (this.activeLevel > 0) {
      this.activeLevel--;
      this.renderAll();
    }
  }
  into() {
    const node = this.getSelectedNode(this.activeLevel);
    if (node?.children?.length) {
      this.activeLevel++;
      this._selectedIndex(node); // ensure valid index
      this.renderAll();
    }
  }

  // Returns the selected node at a given level
  getSelectedNode(level = this.activeLevel) {
    let node = this.root;
    for (let d = 0; d <= level && node; d++) {
      node = this._selectedChild(node);
    }
    return node || null;
  }

  // ------------------------------
  // RENDERING
  // ------------------------------

  renderAll() {
    this.container.innerHTML = '';
    const wrapper = this._create('div', 'tn-columns');
    this._buildColumns().forEach((children, depth) => {
      wrapper.appendChild(this._renderColumn(children, depth));
    });
    this.container.appendChild(wrapper);
  }

  _buildColumns() {
    const columns = [];
    let node = this.root;
    while (node?.children?.length) {
      columns.push(node.children);
      node = this._selectedChild(node);
    }
    return columns;
  }

  _renderColumn(children, depth) {
    const col = this._create('div', 'tn-column');
    if (this.columnWidths[depth]) col.style.width = `${this.columnWidths[depth]}%`;

    const list = this._create('ul', 'tn-list');
    children.forEach((node, idx) => list.appendChild(this._renderItem(node, depth, idx)));
    col.appendChild(list);
    return col;
  }

  _renderItem(node, depth, idx) {
    const li = this._create('li');
    li.dataset.level = depth;
    li.dataset.index = idx;

    const itemEl = this._create('div', 'tn-item');
    itemEl.innerHTML = this.render(node);

    const parent = depth === 0 ? this.root : this._getParentAtLevel(depth);
    const selectedIdx = this._selectedIndex(parent);

    if (idx === selectedIdx) itemEl.classList.add('selected');
    if (this.activeLevel === depth && idx === selectedIdx) itemEl.classList.add('cursor');

    li.appendChild(itemEl);
    return li;
  }

  // ------------------------------
  // PRIVATE NAVIGATION
  // ------------------------------

  _moveSibling(delta) {
    const siblings = this._getChildrenAtLevel(this.activeLevel);
    if (!siblings?.length) return;

    const parent = this._getParentAtLevel(this.activeLevel);
    let idx = this._selectedIndex(parent);
    idx = (idx + delta + siblings.length) % siblings.length;
    parent.__selectedIndex = idx;

    this.renderAll();
  }

  _getChildrenAtLevel(level) {
    let node = this.root;
    for (let d = 0; d < level; d++) {
      node = this._selectedChild(node);
      if (!node) return [];
    }
    return node.children || [];
  }

  _getParentAtLevel(level) {
    let node = this.root;
    for (let d = 0; d < level; d++) {
      node = this._selectedChild(node);
      if (!node) return { children: [] };
    }
    return node;
  }

  // ------------------------------
  // HELPERS
  // ------------------------------

  _create(tag, className = '') {
    const el = document.createElement(tag);
    if (className) el.className = className;
    return el;
  }

  // Ensure __selectedIndex is valid for a node
  _selectedIndex(node) {
    if (!node?.children?.length) return 0;
    let idx = node.__selectedIndex ?? 0;
    if (idx < 0 || idx >= node.children.length) idx = 0;
    node.__selectedIndex = idx;
    return idx;
  }

  // Return the currently selected child node
  _selectedChild(node) {
    return node?.children?.[this._selectedIndex(node)] || null;
  }
}
