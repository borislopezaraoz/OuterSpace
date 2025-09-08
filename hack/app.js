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

// NAVIGATION UTILS
const moveIndex = (current, length, dir) => {
  if (dir === "ArrowUp") return (current - 1 + length) % length;
  if (dir === "ArrowDown") return (current + 1) % length;
  return current;
};

// KEYBOARD HANDLING
document.body.addEventListener("keydown", e => {
  if (!e.key.startsWith("Arrow")) return;

  const list = state.activeList;
  const rows = Array.from(list.children).filter(r => !r.hidden);
  let idx = rows.indexOf(getCursor(list));

  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    idx = moveIndex(idx, rows.length, e.key);
    setCursor(rows[idx], list);
    if (list === workspaceList) activateWorkspace(rows[idx]);
    e.preventDefault();
    return;
  }

  if (e.key === "ArrowLeft" && list === windowList) {
    state.activeList = workspaceList;
    setCursor(state.workspaceCursor, workspaceList);
    e.preventDefault();
    return;
  }

  if (e.key === "ArrowRight" && list === workspaceList) {
    state.activeList = windowList;
    const firstWin = windowList.querySelector(`.window[data-workspace="${getCursor(workspaceList).dataset.workspace}"]`);
    if (firstWin) setCursor(firstWin, windowList);
    e.preventDefault();
    return;
  }
});
