// TreeNav: interactive multi-level tree navigation with column rendering
class TreeNav {

  // constructor
  constructor(tree, container, options = {}) {
    if (!Array.isArray(tree)) throw new Error('tree must be an array');
    if (!container) throw new Error('Container not found');

    this.root = { items: tree, __selectedIndex: 0 };
    this.container = container;
    this.render = options.render || (item => '<empty>');
    this.columnWidths = options.columnWidths || [];
    this.activeLevel = 0;

    this.renderAll();
  }

  // NAVIGATION
  // move to previous sibling
  previous() { this._moveSibling(-1); }
  // move to next sibling
  next() { this._moveSibling(1); }
  // move up to parent node
  parent() {
    if (this.activeLevel > 0) {
      this.activeLevel--;
      this.renderAll();
    }
  }
  // move into currently selected child
  into() {
    const node = this.getSelectedNode(this.activeLevel);
    if (node?.items?.length) {
      this.activeLevel++;
      if (node.__selectedIndex === undefined) node.__selectedIndex = 0;
      this.renderAll();
    }
  }

  // SELECTION
  // returns the node selected at given level
  getSelectedNode(level = this.activeLevel) {
    let node = this.root;
    for (let d = 0; d <= level && node; d++) {
      const idx = node.__selectedIndex ?? 0;
      node = node.items[idx];
    }
    return node || null;
  }

  // PRIVATE NAVIGATION
  // move selection along siblings
  _moveSibling(delta) {
    const nodes = this._getNodesAtLevel(this.activeLevel);
    if (!nodes?.length) return;

    const parent = this._getParentAtLevel(this.activeLevel);
    let idx = parent.__selectedIndex ?? 0;
    idx = (idx + delta + nodes.length) % nodes.length;
    parent.__selectedIndex = idx;

    this.renderAll();
  }

  // get nodes at a given level
  _getNodesAtLevel(level) {
    let node = this.root;
    for (let d = 0; d < level; d++) {
      const idx = node.__selectedIndex ?? 0;
      node = node.items[idx];
      if (!node) return [];
    }
    return node.items || [];
  }

  // get parent node at given level
  _getParentAtLevel(level) {
    let node = this.root;
    for (let d = 0; d < level; d++) {
      const idx = node.__selectedIndex ?? 0;
      node = node.items[idx];
      if (!node) return { items: [] };
    }
    return node;
  }

  // RENDERING
  // rebuild all columns
  renderAll() {
    this.container.innerHTML = '';
    const wrapper = this._create('div', 'tn-columns');
    this._buildColumns().forEach((nodes, depth) => wrapper.appendChild(this._renderColumn(nodes, depth)));
    this.container.appendChild(wrapper);
  }

  // build array of columns from tree
  _buildColumns() {
    const columns = [];
    let node = this.root;
    while (node?.items?.length) {
      columns.push(node.items);
      const idx = node.__selectedIndex ?? 0;
      node = node.items[idx];
    }
    return columns;
  }

  // render one column
  _renderColumn(nodes, depth) {
    const col = this._create('div', 'tn-column');
    if (this.columnWidths[depth]) col.style.width = `${this.columnWidths[depth]}%`;

    const list = this._create('ul', 'tn-list');
    nodes.forEach((node, idx) => list.appendChild(this._renderItem(node, depth, idx)));
    col.appendChild(list);
    return col;
  }

  // render one item
  _renderItem(node, depth, idx) {
    const li = this._create('li');
    li.dataset.level = depth;
    li.dataset.index = idx;

    const itemEl = this._create('div', 'tn-item');
    itemEl.innerHTML = this.render(node);

    const parent = depth === 0 ? this.root : this._getParentAtLevel(depth);
    const selectedIdx = parent.__selectedIndex ?? 0;

    if (idx === selectedIdx) itemEl.classList.add('selected');
    if (this.activeLevel === depth && idx === selectedIdx) itemEl.classList.add('cursor');

    li.appendChild(itemEl);
    return li;
  }

  // helper to create element
  _create(tag, className = '') {
    const el = document.createElement(tag);
    if (className) el.className = className;
    return el;
  }
}
