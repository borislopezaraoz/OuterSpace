// OuterSpace HUD JavaScript
console.log('OuterSpace HUD loaded');

// Send initial message when page loads
// document.addEventListener('DOMContentLoaded', () => listAllWindows());

// DOM references
const table = document.getElementById("window-table");

// Internal state
let windowList = [], selectedIndex = 0;

// Send message to Swift
const sendMessage = (obj) => window.webkit?.messageHandlers?.selection?.postMessage(obj);

// all actions
const listAllWindows = () => sendMessage({action: "list-all-windows"});
const show = () => sendMessage({action: "show", height: getTableHeight(table)});
const focusWindow = (windowId) => sendMessage({action: "focus-window", "window-id": windowId});
const focusAndHide = (windowId) => sendMessage({action: "focus-and-hide", "window-id": windowId});
const hide = () => sendMessage({action: "hide"});
const log = (msg) => sendMessage({action: "log", msg});

const getTableHeight = (table, margin = 50) => {
  if (!table) return 0;
  const rect = table.getBoundingClientRect();
  // TODO margin is a workaround, calculate exact height
  return Math.round(rect.height + margin);
};

function safeParseJSON(message) {
    try {
        return JSON.parse(message);
    } catch (err) {
        log(`Invalid JSON message from Swift: message=${message}, error=${err}`);
        return null;
    }
}

// Handle response from Swift
window.handleSwiftResponse = (message) => {
    const data = safeParseJSON(message);
    if (!data) return;
    log('Received response from Swift: ' + data.length);
    if (Array.isArray(data)) {
        updateWindowList(data);
        show();
        focusSelectedWindow();
    }
};

// Update window list and render
const updateWindowList = (data) => {
    // Filter for current workspace (focused workspace)
    // const currentWorkspaceWindows = data.filter(win => win["workspace-is-focused"]);
    // windowList = currentWorkspaceWindows;
    windowList = data;
    // select window that is selected (from data)
    selectedIndex = 0;
    render();
};

// Keyboard navigation
document.addEventListener("keydown", e => {
  if (e.key in keyBindings) {
    keyBindings[e.key]();
    e.preventDefault();
  }
});

const keyBindings = {
    j: () => moveAndFocus(1),
    k: () => moveAndFocus(-1),
    " ": () => focusAndHide(selectedWindowId()),
    Escape: () => hide(),
};

const render = () => {
    table.innerHTML = "";
    windowList.forEach((win, i) => table.appendChild(createRow(win, i === selectedIndex)));
};

// Change selection by delta
const move = (delta) => {
    if (!windowList.length) return;
    toggleSelected(selectedIndex, false);
    selectedIndex = (selectedIndex + delta + windowList.length) % windowList.length;
    toggleSelected(selectedIndex, true);
    scrollSelectedRowIntoView();
};

// Move and immediately focus window
const moveAndFocus = (delta) => {
    move(delta);
    focusSelectedWindow();
};

const selectedWindowId = () => windowList[selectedIndex]?.["window-id"];
const focusSelectedWindow = () => focusWindow(selectedWindowId());

const createRow = (win, isSelected) => {
    const row = document.createElement("tr");
    if (isSelected) row.classList.add("selected");
    row.appendChild(createCell(win["app-name"]));
    row.appendChild(createCell(win["window-title"]));
    return row;
};

const createCell = (text) => {
    const cell = document.createElement("td");
    cell.textContent = text || "";
    return cell;
};

const toggleSelected = (index, isSelected) => table.children[index]?.classList.toggle("selected", isSelected);
const scrollSelectedRowIntoView = () => table.children[selectedIndex]?.scrollIntoView({ block: "nearest" });
