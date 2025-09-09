// ===============================
// UTILITY FUNCTIONS
// ===============================
const $ = id => document.getElementById(id);
const toggleClass = (el, cls, flag) => el?.classList.toggle(cls, flag);
const createEl = (tag, cls, text) => {
  const el = document.createElement(tag);
  el.className = cls;
  if (text) el.textContent = text;
  return el;
};
const createRow = (cls, text, parent) => {
  const r = createEl("div", "row " + cls, text);
  if (parent) r.dataset.parent = parent;
  return r;
};
const createElementFromHTML = html => {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  return template.content.firstChild;
};
const createWindowRow = win => createElementFromHTML(`
  <div class="row">
    <div class="col app">${win.appName}</div>
    <div class="col title">${win.title}</div>
  </div>
`);


// ===============================
// MULTI-LEVEL NAVIGATION CLASS
// ===============================
class MultiLevelNav {
  /**
   * @param {Array} levels - array of { id, items, container, makeRow, parent? }
   */
  constructor(levels) {
    this.levels = levels;

    // STATE: active level + selected index per level
    this.state = {
      activeLevel: 0,
      cursors: Array(levels.length).fill(0)
    };

    this.render(); // initial render

    // keyboard handling
    document.body.addEventListener("keydown", e => this.handleKey(e));
  }

  // ===============================
  // STATE TRANSFORMATIONS
  // ===============================
  moveCursor(delta) {
    const lvl = this.levels[this.state.activeLevel];
    const visible = this.getVisibleItems(this.state.activeLevel);
    let idx = this.state.cursors[this.state.activeLevel];
    idx = (idx + delta + visible.length) % visible.length;
    this.state.cursors[this.state.activeLevel] = idx;
    this.render();
  }

  switchLevel(delta) {
    let nextLevel = this.state.activeLevel + delta;
    if (nextLevel < 0 || nextLevel >= this.levels.length) return;
    this.state.activeLevel = nextLevel;
    this.render();
  }

  getVisibleItems(levelIdx) {
    const lvl = this.levels[levelIdx];
    if (!lvl.parent) return lvl.items;
    // filter by selected parent
    const parentLevel = levelIdx - 1;
    const parentIdx = this.state.cursors[parentLevel];
    const parentId = this.levels[parentLevel].items[parentIdx].id;
    return lvl.items.filter(item => item[lvl.parent] === parentId);
  }

  // ===============================
  // RENDERING
  // ===============================
  render() {
    this.levels.forEach((lvl, i) => {
      const container = lvl.container;
      container.innerHTML = "";

      const visible = this.getVisibleItems(i);
      visible.forEach((item, idx) => {
        const row = lvl.makeRow(item);
        row.dataset.id = item.id;
        if (i === this.state.activeLevel) row.classList.add("active");
        if (idx === this.state.cursors[i]) row.classList.add("selected");
        container.appendChild(row);
      });
    });
  }

  // ===============================
  // KEY HANDLING
  // ===============================
  handleKey(e) {
    const keyMap = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      h: "left",
      j: "down",
      k: "up",
      l: "right"
    };

    const handlers = {
      up: () => this.moveCursor(-1),
      down: () => this.moveCursor(+1),
      left: () => this.switchLevel(-1),
      right: () => this.switchLevel(+1)
    };

    const action = keyMap[e.key];
    if (action && handlers[action]) {
      handlers[action]();
      e.preventDefault();
    }
  }

  // ===============================
  // PUBLIC API
  // ===============================
  getSelection() {
    const levelIdx = this.state.activeLevel;
    const idx = this.state.cursors[levelIdx];
    const visible = this.getVisibleItems(levelIdx);
    return { levelIndex: levelIdx, itemId: visible[idx]?.id ?? null };
  }

  select(levelIdx, itemId) {
    const visible = this.getVisibleItems(levelIdx);
    const idx = visible.findIndex(item => item.id === itemId);
    if (idx >= 0) {
      this.state.cursors[levelIdx] = idx;
      this.state.activeLevel = levelIdx;
      this.render();
    }
  }
}


// ===============================
// EXAMPLE USAGE
// ===============================
const prepareLevels = input => {
  const workspaceSet = new Set();
  const workspaceItems = [];
  const windowItems = [];

  input.forEach(win => {
    if (!workspaceSet.has(win.workspace)) {
      workspaceSet.add(win.workspace);
      workspaceItems.push({
        id: win.workspace,
        name: win.workspace,
        focused: win["workspace-is-focused"]
      });
    }
    windowItems.push({
      id: win["window-id"],
      title: win["window-title"],
      workspace: win.workspace,
      appName: win["app-name"]
    });
  });

  return [
    {
      items: workspaceItems,
      container: $("workspaces"),
      makeRow: ws => createRow("workspace", ws.name),
      isInitiallySelected: ws => ws.focused
    },
    {
      items: windowItems,
      container: $("windows"),
      makeRow: win => createWindowRow(win),
      parent: "workspace"
    }
  ];
};
