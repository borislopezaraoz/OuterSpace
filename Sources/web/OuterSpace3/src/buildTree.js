import Node from './Node.js';
import Tree from './Tree.js';

/**
 * Build a Tree: root -> workspaces -> windows
 * @param {Array} items - list of window objects
 * @param {number|null} focusedWindowID - optional focused window id
 * @returns {Tree} tree with cursor
 */
export function buildTree(items, focusedWindowID = null) {
  const root = new Node({ kind: 'root' });
  const workspaceMap = new Map();

  for (const item of items) {
    const wsID = item.workspace;

    // --- Workspace node ---
    let wsNode = workspaceMap.get(wsID);
    if (!wsNode) {
      const makeSelected = item['workspace-is-focused'] === true;
      wsNode = root.addChild(createWorkspace(wsID), makeSelected);
      workspaceMap.set(wsID, wsNode);
    }

    // --- Window node ---
    const makeSelected = item['window-id'] === focusedWindowID;
    wsNode.addChild(createWindow(item), makeSelected);
  }

  // --- Wrap in Tree ---
  const tree = new Tree(root);

  // Set cursor to focused window if provided
  if (focusedWindowID !== null) {
    for (const wsNode of root.children) {
      const winNode = wsNode.children.find(w => w.value.id === focusedWindowID);
      if (winNode) {
        tree.setCursor(winNode);
        break;
      }
    }
  } else {
    // Default cursor: first workspace's selected child, or first child
    tree.setCursor(root.getSelected() || root.children[0] || root);
  }

  return tree;
}

// --- Helper creators ---
const createWorkspace = (workspace) => ({ kind: 'workspace', id: workspace });
const createWindow = (item) => ({
  kind: 'window',
  id: item['window-id'],
  title: item['window-title'],
  appName: item['app-name'],
});
