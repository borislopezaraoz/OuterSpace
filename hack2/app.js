const $ = id => document.getElementById(id);
const toggleClass = (el, cls, flag) => el?.classList.toggle(cls, flag);
const createEl = (tag, cls, text) => { const el = document.createElement(tag); el.className = cls; if(text) el.textContent=text; return el; };
const createRow = (cls, text, parent) => { const r = createEl("div","row "+cls,text); if(parent) r.dataset.parent=parent; return r; };

// --- Multi-level Navigator Abstraction ---
class MultiLevelNav {
  constructor(levels) {
    this.levels = levels;
    this.state = { activeLevel: 0, cursors: Array(levels.length).fill(null) };
    this.init();
    document.body.addEventListener("keydown", e => this.handleKey(e));
  }

  init() {
    this.levels.forEach((lvl, i) => {
      lvl.items.forEach(item => {
        const row = lvl.makeRow(item);
        row.dataset.id = item.id;
        if (lvl.parent) row.dataset.parent = item[lvl.parent];
        if (lvl.isInitiallySelected?.(item)) this.state.cursors[i] = row;
        lvl.container.appendChild(row);
      });
      if (!this.state.cursors[i])
        this.state.cursors[i] = lvl.container.firstChild;
    });
    // mark active level container
    this.levels[this.state.activeLevel].container.classList.add("active");
    this.levels.forEach((_,i) => this.updateLevel(i));
  }

  updateLevel(levelIdx) {
    const lvl = this.levels[levelIdx];
    const cursor = this.state.cursors[levelIdx];
    Array.from(lvl.container.children).forEach(
      row => toggleClass(row,"selected",row === cursor));
    if (levelIdx + 1 < this.levels.length){
      const next = this.levels[levelIdx + 1];
      Array.from(next.container.children).forEach(r => {
        r.hidden = next.parent ? r.dataset.parent !== cursor.dataset.id : false;
      });
      const firstVisible = next.container.querySelector(":not([hidden])");
      if (firstVisible) this.state.cursors[levelIdx + 1] = firstVisible;
      this.updateLevel(levelIdx + 1);
    }
  }

  moveCursor(delta) {
    const lvl = this.levels[this.state.activeLevel];
    const rows = Array.from(lvl.container.children).filter(r => !r.hidden);
    const cur = this.state.cursors[this.state.activeLevel];
    const idx = rows.indexOf(cur);
    const next = rows[(idx + delta + rows.length) % rows.length];
    this.state.cursors[this.state.activeLevel]=next;
    this.updateLevel(this.state.activeLevel);
    next.scrollIntoView({block:"nearest"});
  }

  switchLevel(delta) {
    const nextLevel = this.state.activeLevel + delta;
    if (nextLevel < 0 || nextLevel >= this.levels.length) return;
    this.levels[this.state.activeLevel].container.classList.remove("active");
    this.state.activeLevel = nextLevel;
    const curLvlEl = this.levels[nextLevel].container;
    curLvlEl.classList.add("active");
    const cur = this.state.cursors[nextLevel];
    if (cur) {
      cur.scrollIntoView({block:"nearest"});
      this.updateLevel(nextLevel);
    }
  }

  handleKey(e){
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
    const action = keyMap[e.key];
    if (!action) return;
    if (action === "down")  this.moveCursor(+1);
    if (action === "up")    this.moveCursor(-1);
    if (action === "left")  this.switchLevel(-1);
    if (action === "right") this.switchLevel(+1);
    e.preventDefault();
  }
}











const prepareLevels = input => {
  const workspaceSet = new Set();
  const workspaceItems = [];
  const windowItems = [];

  input.forEach(win => {
    // add workspace if we haven't seen it
    if (!workspaceSet.has(win.workspace)) {
      workspaceSet.add(win.workspace);
      workspaceItems.push({
        id: win.workspace,
        name: win.workspace,
        focused: win["workspace-is-focused"]
      });
    }

    // add window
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


const createWindowRow = (win) => {
  return createElementFromHTML(`
    <div class="row">
      <div class="col app">${win.appName}</div>
      <div class="col title">${win.title}</div>
    </div>
  `);
};

const createElementFromHTML = (html) => {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  return template.content.firstChild;
}
