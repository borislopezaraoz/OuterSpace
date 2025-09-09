class MultiLevelNav {
  /**
   * @param {Array} tree - array of items
   * @param {string} containerId - HTML element id
   * @param {Object} options
   *        options.renderItem: function(item) => HTMLElement|string
   */
  constructor(tree, containerId, options = {}) {
    this.tree = Array.isArray(tree) ? tree : [];
    this.container = document.getElementById(containerId);
    if (!this.container) throw new Error(`Container "${containerId}" not found`);

    this.path = [0];       // selected index per level
    this.activeLevel = 0;  // focused column
    this.renderItem = options.renderItem || (item => item.name || '');

    this.render();
  }

  _buildColumns() {
    const columns = [];
    let nodes = this.tree;
    let depth = 0;

    while (nodes && nodes.length) {
      columns.push(nodes);
      const idx = this.path[depth] ?? 0;
      const selected = nodes[idx];
      if (selected && Array.isArray(selected.items) && selected.items.length) {
        nodes = selected.items;
        depth++;
        if (this.path.length <= depth) this.path.push(0);
      } else {
        break;
      }
    }

    return columns;
  }

  render() {
    this.container.innerHTML = '';
    const wrapper = createEl('div', 'mln-columns');

    const columns = this._buildColumns();
    columns.forEach((nodes, depth) => {
      const col = createEl('div', 'mln-column');
      const list = createEl('ul', 'mln-list');

      nodes.forEach((node, idx) => {
        // wrap custom content inside <li>
        const li = createEl('li');
        li.dataset.level = depth;
        li.dataset.index = idx;

        let contentEl = createEl('div'); // container for custom content
        const content = this.renderItem(node);

        if (typeof content === 'string') {
          contentEl.innerHTML = content.trim();
        } else if (content instanceof HTMLElement) {
          contentEl.appendChild(content);
        } else {
          contentEl.textContent = '[Invalid renderItem output]';
        }

        contentEl.classList.add('mln-item');

        // path highlight
        if (this.path[depth] === idx) contentEl.classList.add('selected');

        // cursor highlight
        if (this.activeLevel === depth && this.path[depth] === idx) contentEl.classList.add('cursor');

        li.appendChild(contentEl);
        list.appendChild(li);
      });

      col.appendChild(list);
      wrapper.appendChild(col);
    });

    this.container.appendChild(wrapper);
  }

moveCursor(dx = 0, dy = 0) {
  // vertical move (up/down) with wrapping
  if (dx !== 0) {
    const nodes = this._getNodesAtLevel(this.activeLevel);
    const len = nodes.length;
    if (len === 0) return;

    let current = this.path[this.activeLevel] ?? 0;
    let newIndex = current + dx;

    // wrap logic
    if (newIndex >= len) newIndex = 0;
    if (newIndex < 0) newIndex = len - 1;

    this.path[this.activeLevel] = newIndex;
  }

  // horizontal move (left/right)
  if (dy !== 0) {
    if (dy > 0) {
      // move right (deeper)
      const currentNode = this.getSelectedNode(this.activeLevel);
      if (currentNode && Array.isArray(currentNode.items) && currentNode.items.length) {
        this.activeLevel++;
        if (this.path.length <= this.activeLevel) this.path.push(0);
      }
    } else {
      // move left (shallower)
      if (this.activeLevel > 0) this.activeLevel--;
    }
  }

  this.render();
}

  getSelectedNode(level = this.activeLevel) {
    let nodes = this.tree;
    let selected = null;
    for (let d = 0; d <= level; d++) {
      const idx = this.path[d];
      selected = nodes[idx];
      if (!selected) return null;
      nodes = selected.items || [];
    }
    return selected;
  }

  _getNodesAtLevel(level) {
    let nodes = this.tree;
    for (let d = 0; d < level; d++) {
      const idx = this.path[d];
      const parent = nodes[idx];
      nodes = (parent && parent.items) ? parent.items : [];
    }
    return nodes || [];
  }
}
