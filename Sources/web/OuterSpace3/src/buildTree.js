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
  let focusedNode = null; // save focused window node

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
    const winNode = wsNode.addChild(createWindow(item), makeSelected);

    if (makeSelected) focusedNode = winNode; // save reference
  }

  // --- Wrap in Tree ---
  const tree = new Tree(root);

  // Set cursor directly
  tree.setCursor(focusedNode || root.getSelected() || root.children[0] || null);

  return tree;
}

// --- Helper creators ---

const createWorkspace = (workspace) => ({
  kind: 'workspace',
  id: workspace,
});

const createWindow = (item) => ({
  kind: 'window',
  id: item['window-id'],
  title: item['window-title'],
  appName: item['app-name'],
});
