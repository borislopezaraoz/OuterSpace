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
        if(lvl.idAttr) row.dataset.id = item[lvl.idAttr];
        lvl.containerEl.appendChild(row);
        if(!this.state.cursors[i] && lvl.isInitiallySelected?.(item)) this.state.cursors[i] = row;
      });
      if(!this.state.cursors[i]) this.state.cursors[i] = lvl.containerEl.firstChild;
    });
    // mark active level container
    this.levels[this.state.activeLevel].containerEl.classList.add("active");
    this.levels.forEach((_,i)=>this.updateLevel(i));
  }

  updateLevel(levelIdx) {
    const lvl = this.levels[levelIdx];
    const cursor = this.state.cursors[levelIdx];
    Array.from(lvl.containerEl.children).forEach(row => toggleClass(row,"selected",row===cursor));
    if(levelIdx+1<this.levels.length){
      const next = this.levels[levelIdx+1];
      Array.from(next.containerEl.children).forEach(r=>{
        r.hidden = next.parentAttr ? r.dataset.parent!==cursor.dataset.id : false;
      });
      const firstVisible = next.containerEl.querySelector(":not([hidden])");
      if(firstVisible) this.state.cursors[levelIdx+1]=firstVisible;
      this.updateLevel(levelIdx+1);
    }
  }

  moveCursor(dir) {
    const lvl = this.levels[this.state.activeLevel];
    const rows = Array.from(lvl.containerEl.children).filter(r=>!r.hidden);
    const cur = this.state.cursors[this.state.activeLevel];
    const idx = rows.indexOf(cur);
    const next = rows[(idx+(dir==="down"?1:-1)+rows.length)%rows.length];
    this.state.cursors[this.state.activeLevel]=next;
    this.updateLevel(this.state.activeLevel);
    next.scrollIntoView({block:"nearest"});
  }

  switchLevel(delta) {
    const nextLevel = this.state.activeLevel + delta;
    if(nextLevel < 0 || nextLevel >= this.levels.length) return;

    // remove active class from old level
    this.levels[this.state.activeLevel].containerEl.classList.remove("active");

    this.state.activeLevel = nextLevel;

    // add active class to new level
    const curLvlEl = this.levels[nextLevel].containerEl;
    curLvlEl.classList.add("active");

    const cur = this.state.cursors[nextLevel];
    if(cur){cur.scrollIntoView({block:"nearest"});this.updateLevel(nextLevel);}
  }

  handleKey(e){
    const keyMap={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",h:"left",j:"down",k:"up",l:"right"};
    const action=keyMap[e.key]; if(!action) return;
    if(action==="up"||action==="down") this.moveCursor(action);
    if(action==="left") this.switchLevel(-1);
    if(action==="right") this.switchLevel(1);
    e.preventDefault();
  }
}

// --- Example Usage ---
const levels = [
  // Level 0: Class
  {
    items:[
      {name:"Mammals", focused:true},
      {name:"Birds"},
      {name:"Reptiles"}
    ],
    containerEl:$("workspaces"),
    makeRow: cls => createRow("class", cls.name),
    isInitiallySelected: cls => cls.focused,
    idAttr:"name"
  },
  // Level 1: Order
  {
    items:[
      {name:"Carnivora", parent:"Mammals"},
      {name:"Primates", parent:"Mammals"},
      {name:"Passeriformes", parent:"Birds"},
      {name:"Falconiformes", parent:"Birds"},
      {name:"Squamata", parent:"Reptiles"}
    ],
    containerEl:$("windows"),
    makeRow: ord => createRow("order", ord.name, ord.parent),
    idAttr:"name",
    parentAttr:"parent"
  },
  // Level 2: Species
  {
    items:[
      {name:"Lion", parent:"Carnivora"},
      {name:"Tiger", parent:"Carnivora"},
      {name:"Human", parent:"Primates"},
      {name:"Crow", parent:"Passeriformes"},
      {name:"Eagle", parent:"Falconiformes"},
      {name:"Lizard", parent:"Squamata"},
      {name:"Snake", parent:"Squamata"}
    ],
    containerEl:$("tabs"),
    makeRow: sp => createRow("species", sp.name, sp.parent),
    idAttr:"name",
    parentAttr:"parent"
  }
];

new MultiLevelNav(levels);
