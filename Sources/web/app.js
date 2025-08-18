// State
let windowList = [];
let selectedIndex = 0;

// Messaging to Swift
const send = (message) => window.webkit?.messageHandlers?.OuterSpace?.postMessage(message);

const show = () => send({ action: "show", height: getTableHeight() });
const exit = () => send({ action: "exit" });
const focus = (id) => send({ action: "focus", id });
const log = (object) => send({ action: "log", object: `${object}` });

// Update / Render
window.processMessageFromSwift = (raw) => {
  try {
    const msg = JSON.parse(raw);
    if (msg?.action === "window-list") processWindowListMessage(msg);
    else {
      log(`Unhandled action: ${msg?.action}`);
      exit();
    }
  } catch (e) {
    log(e);
    exit();
  }
};

const processWindowListMessage = ({ workspace, list, focus }) => {
    if (list.length == 0) {
        exit()
        return;
    }
    $("workspace").textContent = workspace;
    windowList = list;
    selectedIndex = list.findIndex(w => w["window-id"] === focus);
    $("windows").innerHTML = windowList.map((w, i) => rowHTML(w, i === selectedIndex)).join("");
    show();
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

document.addEventListener("keyup", e => e.key === "Alt" && exit());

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
