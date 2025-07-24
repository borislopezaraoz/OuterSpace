// OuterSpace HUD JavaScript
console.log('OuterSpace HUD loaded');

// DOM references
const table = document.getElementById("window-table");

// Internal state
let windowList = [], selectedIndex = 0;

// Send message to Swift
const sendMessage = (msg) => window.webkit?.messageHandlers?.selection?.postMessage(msg);

// Handle response from Swift
window.handleSwiftResponse = (response) => {
    console.log('Received response from Swift:', response);
    
    if (response === 'window-shown') {
        console.log('Window is now visible');
        return;
    }
    
    // Try to parse JSON response for list-windows
    try {
        const windowData = JSON.parse(response);
        if (Array.isArray(windowData)) {
            updateWindowList(windowData);
            sendMessage('show');
        }
    } catch (e) {
        console.error('Failed to parse JSON response:', e);
    }
};

// Update window list and render
const updateWindowList = (data) => {
    // Filter for current workspace (focused workspace)
    const currentWorkspaceWindows = data.filter(win => win["workspace-is-focused"]);
    windowList = currentWorkspaceWindows;
    selectedIndex = 0;
    render();
};

// Keyboard navigation
document.addEventListener("keydown", (e) => {
    const handled = keyBindings[e.key]?.();
    if (handled) e.preventDefault();
});

const keyBindings = {
    j: () => move(1),
    k: () => move(-1),
    h: () => confirm(),
    Escape: () => cancel(),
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
    return true;
};

const confirm = () => {
    sendMessage(windowList[selectedIndex]?.["window-id"]);
    return true;
};

const cancel = () => {
    sendMessage(null);
    return true;
};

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

// Send initial message when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('Page loaded, sending list-windows message');
    sendMessage('list-windows');
});