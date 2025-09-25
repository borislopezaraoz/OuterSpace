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
  let focusedNode = null;

  for (const item of items) {
    const { workspace: wsID, 'workspace-is-focused': wsFocused, 'window-id': winID } = item;

    // Workspace node
    let wsNode = workspaceMap.get(wsID);
    if (!wsNode) {
      wsNode = root.addChild(createWorkspace(wsID), wsFocused);
      workspaceMap.set(wsID, wsNode);
    }

    // Window node
    const winNode = wsNode.addChild(createWindow(item), winID === focusedWindowID);

    if (winID === focusedWindowID) focusedNode = winNode;
  }
  return new Tree(root, focusedNode);
}

// --- Helper creators ---
const createWorkspace = (workspace) => ({ kind: 'workspace', id: workspace });

const createWindow = ({ 'window-id': id, 'window-title': title, 'app-name': appName }) => ({
  kind: 'window',
  id: String(id),
  title,
  appName,
});
