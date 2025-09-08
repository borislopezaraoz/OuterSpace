const $ = id => document.getElementById(id);
const workspaceList = $("workspaces");
const windowList = $("windows");

const state = {
  activeList: windowList,
  workspaceCursor: null,
  windowCursor: null,
};

// BUILD UI
const buildUI = windows => {
  const workspaces = new Set();
  let focusedWsRow = null;
  windows.forEach(win => {
    windowList.appendChild(makeWindowRow(win));
    if (!workspaces.has(win.workspace)) {
      workspaces.add(win.workspace);
      const isFocused = win["workspace-is-focused"];
      const wsRow = makeWorkspaceRow(win.workspace, isFocused);
      workspaceList.appendChild(wsRow);
      if (isFocused) focusedWsRow = wsRow;
    }
  });
  activateWorkspace(focusedWsRow ?? workspaceList.firstChild);
};

// ELEMENT CREATORS
const makeWorkspaceRow = (ws, focused) => {
  const row = createEl("div", `row workspace ${focused? 'selected':''}`, ws);
  row.dataset.workspace = ws;
  return row;
};

const makeWindowRow = win => {
  const row = createEl("div", "row window");
  row.dataset.workspace = win.workspace;
  row.dataset.id = win["window-id"];
  row.append(
    createEl("div", "col app", win["app-name"]),
    createEl("div", "col title", win["window-title"])
  );
  return row;
};

const createEl = (tag, cls, text) => {
  const el = document.createElement(tag);
  el.className = cls;
  if (text) el.textContent = text;
  return el;
};

const toggleClass = (el, cls, flag) => el?.classList.toggle(cls, flag);

// CURSOR HANDLING
const setCursor = (row, list) => {
  if (!row) return;
  const key = list === workspaceList ? "workspaceCursor" : "windowCursor";
  toggleClass(state[key], "selected", false);
  state[key] = row;
  toggleClass(state[key], "selected", true);
  row.scrollIntoView({ block: "nearest" });
};

const getCursor = list => list === workspaceList ? state.workspaceCursor : state.windowCursor;

// WORKSPACE ACTIVATION
const activateWorkspace = wsRow => {
  setCursor(wsRow, workspaceList);
  filterWindows(wsRow.dataset.workspace);
  const firstWin = windowList.querySelector(`.window[data-workspace="${wsRow.dataset.workspace}"]`);
  if (firstWin) setCursor(firstWin, windowList);
};

// FILTER WINDOWS
const filterWindows = workspace =>
  Array.from(windowList.children).forEach(row => row.hidden = row.dataset.workspace !== workspace);

// KEYBOARD HANDLING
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

const navigation = {
  up: list => moveCursor(list, -1),
  down: list => moveCursor(list, +1),
  left: () => switchList(windowList, workspaceList),
  right: () => switchList(workspaceList, windowList)
};

const moveCursor = (list, delta) => {
  const rows = Array.from(list.children).filter(r => !r.hidden);
  const cursor = getCursor(list);
  const idx = rows.indexOf(cursor);
  const next = rows[(idx + delta + rows.length) % rows.length];
  setCursor(next, list);
  if (list === workspaceList) activateWorkspace(next);
};

const switchList = (from, to) => {
  state.activeList = to;
  if (to === windowList) {
    const wsRow = getCursor(workspaceList);
    const firstWin = windowList.querySelector(`.window[data-workspace="${wsRow.dataset.workspace}"]`);
    if (firstWin) setCursor(firstWin, windowList);
  } else {
    setCursor(getCursor(workspaceList), workspaceList);
  }
};

document.body.addEventListener("keydown", e => {
  const action = keyMap[e.key];
  if (!action) return;
  navigation[action]?.(state.activeList);
  e.preventDefault();
});
