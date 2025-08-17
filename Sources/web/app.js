// State
let windowList = [];
let selectedIndex = 0;

// Messaging to Swift
const send = (message) => window.webkit?.messageHandlers?.OuterSpace?.postMessage(message);

const show = () => {
    if (windowList.length) send({ action: "show", height: getTableHeight() });
    else hide(); // hide -> returns aerospace to main mode
};
const hide = () => send({ action: "hide" });
const focus = (id) => send({ action: "focus", id });
const log = (object) => send({ action: "log", object: `${object}` });

// Update / Render
window.processMessageFromSwift = (rawMessage) => {
    try {
        const message = JSON.parse(rawMessage);
        if (!message) return;
        if (message.action === "window-list") {
            updateAndRenderWindowList(message);
            show();
        }
    } catch (error) {
        // TODO on error hide
        log(error);
    }
};

const updateAndRenderWindowList = ({ workspace, list, focus }) => {
    $("workspace").textContent = workspace || "";
    windowList = list;
    selectedIndex = list.findIndex(w => w["window-id"] === focus);
    $("windows").innerHTML = windowList.map((w, i) => rowHTML(w, i === selectedIndex)).join("");
};

const rowHTML = (win, selected) => `
  <div class="row${selected ? " selected" : ""}">
    <div class="col app">${win["app-name"]}</div>
    <div class="col title">${win["window-title"]}</div>
  </div>
`;

// Keyboard navigation
const keyBindings = { "KeyJ": () => move(1), "KeyK": () => move(-1) };

document.addEventListener("keydown", e => {
    if (e.code in keyBindings && e.altKey) {
        keyBindings[e.code]?.();
        e.preventDefault();
    }
});

document.addEventListener("keyup", e => e.key === "Alt" && hide());

// Selection / Focus
const move = (delta) => {
    if (!windowList.length) return;
    toggleSelected(selectedIndex, false);
    selectedIndex = (selectedIndex + delta + windowList.length) % windowList.length;
    toggleSelected(selectedIndex, true);
    scrollSelectedRowIntoView();
    focus(selectedWindowId());
};

const selectedWindowId = () => windowList[selectedIndex]?.["window-id"];

// Helpers / DOM
const toggleSelected = (i, sel) => $("windows").children[i]?.classList.toggle("selected", sel);
const scrollSelectedRowIntoView = () => $("windows").children[selectedIndex]?.scrollIntoView({ block: "nearest" });

// Utilities
const $ = id => document.getElementById(id);

const getTableHeight = (container = $("windows"), margin = 120) => {
    if (!container) return 0;
    const rect = container.getBoundingClientRect();
    return Math.round(rect.height + margin);
};
