// External entry point: receives new list of windows
const updateWindowList = (data) => {
  windowList = data, selectedIndex = 0;
  render();
};

// DOM references
const table = document.getElementById("window-table");

// Internal state
let windowList = [], selectedIndex = 0;

// Keyboard navigation
document.addEventListener("keydown", (e) => {
  const handled = keyBindings[e.key]?.();
  e.preventDefault();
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
};

const confirm = () => sendMessage(windowList[selectedIndex]?.["window-id"]);
const cancel = () => sendMessage(null);

// send message to swift
const sendMessage = (msg) => window.webkit?.messageHandlers?.selection?.postMessage(msg);

const createRow = (win, isSelected) => {
  const row = document.createElement("tr");
  if (isSelected) row.classList.add("selected");
  row.appendChild(createCell(win["app-name"]));
  row.appendChild(createCell(win["window-title"]));
  return row;
};

const createCell = (text) => {
  const cell = document.createElement("td");
  cell.textContent = text;
  return cell;
};

const toggleSelected = (index, isSelected) => table.children[index]?.classList.toggle("selected", isSelected);
const scrollSelectedRowIntoView = () => table.children[selectedIndex]?.scrollIntoView({ block: "nearest" });
