/**
 * Tree: interactive multi-level tree navigation with column rendering.
 *
 * Constructor:
 *   new Tree(tree, container, options)
 *
 * Arguments:
 *   - tree: root node of the tree. Each node can have:
 *       - children: array of child nodes
 *       - __selectedIndex: optional hint for initially selected child
 *   - container: DOM element to render the tree into
 *   - options (optional):
 *       - render: function(node) → string/HTML to render each node (default: empty string)
 *       - columnWidths: array of widths for each column (default: [])
 *       - activeLevel: depth of the tree where the cursor starts (0 = root) (default: 0)
 *
 * Navigation API:
 *   - previous() / next(): move selection among siblings
 *   - parent(): move up one level
 *   - into(): move down into selected child
 *
 * Selection:
 *   - getSelectedNode(level): returns the node currently selected at given depth
 *
 * Notes:
 *   - Only one path from root to leaf is selected at any time.
 *   - __selectedIndex is automatically clamped to valid range if out-of-bounds.
 */
class Tree {
  // ------------------------------
  // PUBLIC API
  // ------------------------------
  
  constructor(root, container, options = {}) {
    if (!container) throw new Error('Container not found');
    this.root = root;
    this.container = container;
    // optional parameters with defaults
    this.render = options.render || (node => '');
    this.columnWidths = options.columnWidths || [];
    this.activeLevel = options.activeLevel ?? 0;
    log(options.mrus);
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
