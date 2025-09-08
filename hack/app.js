const $ = id => document.getElementById(id);
const workspaceList = $("workspaces");
const windowList = $("windows");

const state = {
  activeList: windowList,
  workspaceCursor: null,
  windowCursor: null,
};

// BUILD UI
function buildUI(windows) {
  const workspaces = new Set();
  let focused = null;

  windows.forEach(win => {
    windowList.appendChild(makeWindowRow(win));
    workspaces.add(win.workspace);
    if (win["workspace-is-focused"]) focused = win.workspace;
  });

  workspaces.forEach(ws => workspaceList.appendChild(makeWorkspaceRow(ws, ws === focused)));

  const wsRow = workspaceList.querySelector(`.workspace[data-workspace="${focused}"]`) || workspaceList.firstChild;
  activateWorkspace(wsRow);
  state.activeList = windowList;
  const firstWin = windowList.querySelector(`.window[data-workspace="${wsRow.dataset.workspace}"]`);
  if (firstWin) setCursor(firstWin, windowList);
}

// ELEMENT CREATORS
function makeWorkspaceRow(ws, focused) {
  const row = createEl("div", "row workspace", ws);
  row.dataset.workspace = ws;
  if (focused) row.classList.add("selected");
  return row;
}

function makeWindowRow(win) {
  const row = createEl("div", "row window");
  row.dataset.workspace = win.workspace;
  row.dataset.id = win["window-id"];
  row.append(
    createEl("div", "col app", win["app-name"]),
    createEl("div", "col title", win["window-title"])
  );
  return row;
}

function createEl(tag, cls, text) {
  const el = document.createElement(tag);
  el.className = cls;
  if (text) el.textContent = text;
  return el;
}

function toggleClass(el, cls, flag) { el?.classList.toggle(cls, flag); }

// CURSOR HANDLING
function setCursor(row, list) {
  if (!row) return;
  const key = list === workspaceList ? "workspaceCursor" : "windowCursor";
  toggleClass(state[key], "selected", false);
  state[key] = row;
  toggleClass(state[key], "selected", true);
  row.scrollIntoView({ block: "nearest" });
}

function getCursor(list) {
  return list === workspaceList ? state.workspaceCursor : state.windowCursor;
}

// WORKSPACE ACTIVATION
function activateWorkspace(wsRow) {
  setCursor(wsRow, workspaceList);
  filterWindows(wsRow.dataset.workspace);
  const firstWin = windowList.querySelector(`.window[data-workspace="${wsRow.dataset.workspace}"]`);
  if (firstWin) setCursor(firstWin, windowList);
}

// FILTER WINDOWS
function filterWindows(workspace) {
  Array.from(windowList.children).forEach(row => row.hidden = row.dataset.workspace !== workspace);
}

// NAVIGATION UTILS
function moveIndex(current, length, dir) {
  if (dir === "ArrowUp") return (current - 1 + length) % length;
  if (dir === "ArrowDown") return (current + 1) % length;
  return current;
}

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
