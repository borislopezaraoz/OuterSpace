const table = document.getElementById("window-list");
let windowList = [], selectedIndex = 0;

// Send message to Swift
const sendMessage = (message) => window.webkit?.messageHandlers?.OuterSpace?.postMessage(message);

// all actions
const listAllWindows = () => sendMessage({action: "list-all-windows"});

const show = () => {
    if (windowList.length)
        sendMessage({action: "show", height: getTableHeight(table)});
    else hide()
}

const focusWindow = (windowId) => sendMessage({action: "focus-window", windowId});
const focusAndHide = (windowId) => sendMessage({action: "focus-and-hide", windowId});
const hide = () => sendMessage({action: "hide"});
const log = (msg) => sendMessage({action: "log", msg});

const getTableHeight = (table, margin = 50) => {
  if (!table) return 0;
  const rect = table.getBoundingClientRect();
  // TODO margin is a workaround, calculate exact height
  return Math.round(rect.height + margin);
};

const safeParseJSON = (message) => {
    try {
        return JSON.parse(message);
    } catch (error) {
        log(`Invalid JSON message: message=${message}, error=${error}`);
        return null;
    }
}

window.processMessageFromSwift = (message) => {
    const payload = safeParseJSON(message);
    if (!payload) return;

    if (payload.action === "window-list") {
        updateWindowList(payload.list, payload.focus);
        show();
        focusSelectedWindow();
    }
};

const updateWindowList = (windows, focusedId) => {
    log("window list updated");
    windowList = windows;

    selectedIndex = windowList.findIndex(w => w["window-id"] === focusedId);
    if (selectedIndex === -1) selectedIndex = 0; // fallback

    table.innerHTML = "";
    windowList.forEach((win, idx) => {
        table.appendChild(createRow(win, idx === selectedIndex));
    });
};

// Keyboard navigation
document.addEventListener("keydown", e => {
  if (e.code in keyBindings && e.altKey) {
    keyBindings[e.code]?.();
    e.preventDefault();
  }
});

document.addEventListener("keyup", e => e.key === "Alt" && focusAndHide(selectedWindowId()));

const keyBindings = {
    "KeyJ": () => moveAndFocus(1),
    "KeyK": () => moveAndFocus(-1),
    // " ": () => focusAndHide(selectedWindowId()),
    // Escape: () => hide(),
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
