const $ = id => document.getElementById(id);

const workspaceList = $("workspaces");
const windowList = $("windows");

const state = {
  selectedWorkspace: null,
  selectedWindow: null,
  activePane: "windows",
};

function buildUI(windowData) {
  const workspaces = new Set();
  let focusedWorkspace = null;

  windowData.forEach(win => {
    windowList.appendChild(makeWindowRow(win));
    workspaces.add(win.workspace);
    if (win["workspace-is-focused"]) focusedWorkspace = win.workspace;
  });

  workspaces.forEach(ws => workspaceList.appendChild(makeWorkspaceRow(ws, ws === focusedWorkspace)));

  initSelection(workspaceList, windowList, focusedWorkspace);
}

const makeWorkspaceRow = (workspace, isFocused) => {
  const row = createEl("div", "row workspace", workspace);
  row.dataset.workspace = workspace;
  if (isFocused) row.classList.add("selected");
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

function initSelection(workspaceList, windowList, focusedWorkspace) {
  const workspaceRow = workspaceList.querySelector(`.workspace[data-workspace="${focusedWorkspace}"]`) 
                       ?? workspaceList.firstChild;
  const windowRow = windowList.querySelector(`.window[data-workspace="${workspaceRow.dataset.workspace}"]`);
  selectWorkspace(workspaceRow);
  selectWindow(windowRow);
  state.activePane = "windows";
  filterWindows(workspaceRow.dataset.workspace);
}

const selectWorkspace = row => {
  toggleClass(state.selectedWorkspace, "selected", false);
  state.selectedWorkspace = row;
  toggleClass(state.selectedWorkspace, "selected", true);
};

const selectWindow = row => {
  toggleClass(state.selectedWindow, "selected", false);
  state.selectedWindow = row;
  toggleClass(state.selectedWindow, "selected", true);
};

const filterWindows = workspace => 
  Array.from(windowList.children).forEach(row => row.hidden = row.dataset.workspace !== workspace);

const createEl = (tag, cls, text) => {
  const el = document.createElement(tag);
  el.className = cls;
  if (text) el.textContent = text;
  return el;
};

const toggleClass = (el, cls, flag) => el?.classList.toggle(cls, flag);



// KEYBOARD


document.body.addEventListener("keydown", e => {
  if (!e.key.startsWith("Arrow")) return;
  state.activePane === "workspaces" ? navigateWorkspaces(e) : navigateWindows(e);
});

function navigateWorkspaces(e) {
  const rows = Array.from(workspaceList.children);
  const idx = moveIndex(rows.indexOf(state.selectedWorkspace), rows.length, e.key);
  selectWorkspace(rows[idx]);
  filterWindows(rows[idx].dataset.workspace);
  selectFirstWindow(rows[idx].dataset.workspace);
  rows[idx].scrollIntoView({ block: "nearest" });

  if (e.key === "ArrowRight") switchToWindows();
  e.preventDefault();
}

function navigateWindows(e) {
  const rows = Array.from(windowList.children).filter(r => !r.hidden);
  const idx = moveIndex(rows.indexOf(state.selectedWindow), rows.length, e.key);

  selectWindow(rows[idx]);
  rows[idx].scrollIntoView({ block: "nearest" });

  if (e.key === "ArrowLeft") switchToWorkspaces();
  e.preventDefault();
}

function moveIndex(current, length, key) {
  if (key === "ArrowUp") return (current - 1 + length) % length;
  if (key === "ArrowDown") return (current + 1) % length;
  return current;
}

function switchToWorkspaces() {
  state.activePane = "workspaces";
  selectWorkspace(state.selectedWorkspace);
  filterWindows(state.selectedWorkspace.dataset.workspace);
  selectFirstWindow(state.selectedWorkspace.dataset.workspace);
}

function switchToWindows() {
  state.activePane = "windows";
  const firstWin = windowList.querySelector(`.window[data-workspace="${state.selectedWorkspace.dataset.workspace}"]`);
  if (firstWin) selectWindow(firstWin);
}

function selectFirstWindow(workspace) {
  const firstWin = windowList.querySelector(`.window[data-workspace="${workspace}"]`);
  if (firstWin) selectWindow(firstWin);
}
