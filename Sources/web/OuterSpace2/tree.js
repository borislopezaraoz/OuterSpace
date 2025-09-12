class Tree {
  // PUBLIC API
  constructor(root, container, options = {}) {
    if (!container) throw new Error('Container not found');
    this.root = root;
    this.container = container;
    this.render = options.render || (node => '');
    this.columnWidths = options.columnWidths || [];
    this.activeLevel = options.activeLevel ?? 0;
    this.mrus = options.mrus || []; // optional MRU per level
    this.renderAll();
  }

  previous() { this._moveSibling(-1); }
  next() { this._moveSibling(1); }

  parent() {
    if (this.activeLevel > 0) {
      this.activeLevel--;
      this.renderAll();
    }
  }

  into() {
    const node = this.getSelectedNode();
    if (node?.children?.length) {
      this.activeLevel++;
      this._ensureSelected(node);
      this.renderAll();
    }
  }

  getSelectedNode(level = this.activeLevel) {
    let node = this.root;
    for (let d = 0; d <= level && node; d++) {
      node = this._selectedChild(node);
    }
    return node || null;
  }

  // RENDERING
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
    // Apply MRU sort if configured
    const mru = this.mrus[depth];
    if (mru) mru.sort(children);

    const col = this._create('div', 'tn-column');
    if (this.columnWidths[depth]) col.style.width = `${this.columnWidths[depth]}%`;

    const list = this._create('ul', 'tn-list');
    children.forEach(node => list.appendChild(this._renderItem(node, depth)));
    col.appendChild(list);
    return col;
  }

  _renderItem(node, depth) {
    const li = this._create('li');
    li.dataset.level = depth;

    const itemEl = this._create('div', 'tn-item');
    itemEl.innerHTML = this.render(node);

    const parent = depth === 0 ? this.root : this._getParentAtLevel(depth);
    const selectedNode = parent?.__selectedNode;

    if (node === selectedNode) itemEl.classList.add('selected');
    if (this.activeLevel === depth && node === selectedNode) itemEl.classList.add('cursor');

    li.appendChild(itemEl);
    return li;
  }

  // NAVIGATION HELPERS
  _moveSibling(delta) {
    const siblings = this._getChildrenAtLevel(this.activeLevel);
    if (!siblings?.length) return;

    const parent = this._getParentAtLevel(this.activeLevel);
    const selectedNode = parent.__selectedNode ?? siblings[0];
    const idx = (siblings.indexOf(selectedNode) + delta + siblings.length) % siblings.length;
    parent.__selectedNode = siblings[idx];

    this.renderAll();
  }

  _getChildrenAtLevel(level) {
    const node = this._traverseToLevel(level);
    return node?.children || [];
  }

  _getParentAtLevel(level) {
    return this._traverseToLevel(level) || { children: [] };
  }

  _traverseToLevel(level) {
    let node = this.root;
    for (let d = 0; d < level; d++) {
      node = this._selectedChild(node);
      if (!node) return null;
    }
    return node;
  }

  _selectedChild(node) {
    return node?.__selectedNode ?? node?.children?.[0] ?? null;
  }

  _ensureSelected(node) {
    if (!node.__selectedNode && node.children?.length) node.__selectedNode = node.children[0];
  }

  // HELPERS
  _create(tag, className = '') {
    const el = document.createElement(tag);
    if (className) el.className = className;
    return el;
  }
}
