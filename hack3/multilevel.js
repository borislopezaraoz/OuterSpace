class MultiLevelNav {
  /**
   * @param {Array} tree - array of items
   * @param {string} containerId - HTML element id
   * @param {Object} options
   *        options.render: function(item) => string (HTML)
   *        options.columnWidths: array of numbers (percentages)
   */
  constructor(tree, containerId, options = {}) {
    this.tree = Array.isArray(tree) ? tree : [];
    this.container = document.getElementById(containerId);
    if (!this.container) throw new Error(`Container "${containerId}" not found`);

    this.path = [0];       // selected index per level
    this.activeLevel = 0;  // focused column
    this.render = options.render || (item => item.name || '');
    this.columnWidths = options.columnWidths || [];

    this.renderAll();
  }

  // NAVIGATION: vertical
  moveUp()   { this._moveVertical(-1); }
  moveDown() { this._moveVertical(1); }

  // NAVIGATION: horizontal
  moveLeft() {
    if (this.activeLevel > 0) { this.activeLevel--; this.renderAll(); }
  }
  moveRight() {
    const node = this.getSelectedNode(this.activeLevel);
    if (node?.items?.length) {
      this.activeLevel++;
      if (this.path.length <= this.activeLevel) this.path.push(0);
      this.renderAll();
    }
  }

  // PUBLIC HELPER: get selected node at given level
  getSelectedNode(level = this.activeLevel) {
    let nodes = this.tree, selected = null;
    for (let d = 0; d <= level; d++) {
      const idx = this.path[d];
      selected = nodes[idx];
      if (!selected) return null;
      nodes = selected.items || [];
    }
    return selected;
  }

  //     RENDERING
  renderAll() {
    this.container.innerHTML = '';
    const wrapper = this._create('div', 'mln-columns');

    this._buildColumns().forEach((nodes, depth) => wrapper.appendChild(this._renderColumn(nodes, depth)));
    this.container.appendChild(wrapper);
  }

  _buildColumns() {
    const columns = [];
    let nodes = this.tree, depth = 0;

    while (nodes?.length) {
      columns.push(nodes);
      const idx = this.path[depth] ?? 0;
      const selected = nodes[idx];
      if (selected?.items?.length) {
        nodes = selected.items;
        depth++;
        if (this.path.length <= depth) this.path.push(0);
      } else break;
    }

    return columns;
  }

  _renderColumn(nodes, depth) {
    const col = this._create('div', 'mln-column');

    // fixed width if specified
    if (this.columnWidths[depth]) col.style.width = `${this.columnWidths[depth]}%`;

    const list = this._create('ul', 'mln-list');
    nodes.forEach((node, idx) => list.appendChild(this._renderItem(node, depth, idx)));
    col.appendChild(list);
    return col;
  }

  _renderItem(node, depth, idx) {
    const li = this._create('li');
    li.dataset.level = depth;
    li.dataset.index = idx;

    const itemEl = this._create('div', 'mln-item');
    itemEl.innerHTML = this.render(node);

    // path highlight
    if (this.path[depth] === idx) itemEl.classList.add('selected');
    // cursor highlight
    if (this.activeLevel === depth && this.path[depth] === idx) itemEl.classList.add('cursor');

    li.appendChild(itemEl);
    return li;
  }

  // PRIVATE: vertical movement with wrapping
  _moveVertical(delta) {
    const nodes = this._getNodesAtLevel(this.activeLevel);
    if (!nodes.length) return;

    let idx = this.path[this.activeLevel] ?? 0;
    idx = (idx + delta + nodes.length) % nodes.length; // wrap
    this.path[this.activeLevel] = idx;
    this.renderAll();
  }

  // PRIVATE: get nodes at a specific level
  _getNodesAtLevel(level) {
    let nodes = this.tree;
    for (let d = 0; d < level; d++) nodes = nodes[this.path[d]]?.items || [];
    return nodes || [];
  }

  // PRIVATE: helper to create element with optional class
  _create(tag, className = '') {
    const el = document.createElement(tag);
    if (className) el.className = className;
    return el;
  }
}
