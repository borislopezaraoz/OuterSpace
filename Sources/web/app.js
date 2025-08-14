// State
let windowList = [];
let selectedIndex = 0;

// Messaging to Swift
const sendMessage = (message) => window.webkit?.messageHandlers?.OuterSpace?.postMessage(message);
const listAllWindows = () => sendMessage({ action: "list-all-windows" });
const show = () => {
    if (windowList.length) sendMessage({ action: "show", height: getTableHeight() });
    else hide();
};
const hide = () => sendMessage({ action: "hide" });
const focusWindow = (windowId) => sendMessage({ action: "focus-window", windowId });
const focusAndHide = (windowId) => sendMessage({ action: "focus-and-hide", windowId });
const log = (text) => sendMessage({ action: "log", text: `${text}` });

// Update / Render
window.processMessageFromSwift = (rawMessage) => {
    try {
        const message = JSON.parse(rawMessage);
        if (!message) return;
        if (message.action === "window-list") {
            updateWindowList(message);
            show();
            // focusSelectedWindow();
        }
    } catch (error) {
        log(error);
    }
};

const updateWindowList = ({ workspace, list, focus }) => {
    $("workspace").textContent = workspace || "";
    windowList = list;
    selectedIndex = list.findIndex(w => w["window-id"] === focus);
    const winContainer = $("windows");
    winContainer.innerHTML = "";
    list.forEach((w, i) => winContainer.appendChild(createRow(w, i === selectedIndex)));
};

// Keyboard navigation
const keyBindings = {
    "KeyJ": () => moveAndFocus(1),
    "KeyK": () => moveAndFocus(-1)
};

document.addEventListener("keydown", e => {
    if (e.code in keyBindings && e.altKey) {
        keyBindings[e.code]?.();
        e.preventDefault();
    }
});

document.addEventListener("keyup", e => e.key === "Alt" && focusAndHide(selectedWindowId()));

// Selection / Focus
const move = (delta) => {
    if (!windowList.length) return;
    toggleSelected(selectedIndex, false);
    selectedIndex = (selectedIndex + delta + windowList.length) % windowList.length;
    toggleSelected(selectedIndex, true);
    scrollSelectedRowIntoView();
};

const moveAndFocus = (delta) => {
    move(delta);
    focusSelectedWindow();
};

const selectedWindowId = () => windowList[selectedIndex]?.["window-id"];
const focusSelectedWindow = () => focusWindow(selectedWindowId());

// Helpers / DOM
const createRow = (win, selected) => {
    const row = div("row" + (selected ? " selected" : ""));
    row.appendChild(div("col app", win["app-name"]));
    row.appendChild(div("col title", win["window-title"]));
    return row;
};

const div = (cls, text) => {
    const d = document.createElement("div");
    if (cls) d.className = cls;
    if (text) d.textContent = text;
    return d;
};

const toggleSelected = (i, sel) => $("windows").children[i]?.classList.toggle("selected", sel);
const scrollSelectedRowIntoView = () => $("windows").children[selectedIndex]?.scrollIntoView({ block: "nearest" });

// Utilities

const $ = id => document.getElementById(id);

const getTableHeight = (container = $("windows"), margin = 120) => {
    if (!container) return 0;
    const rect = container.getBoundingClientRect();
    return Math.round(rect.height + margin);
};
