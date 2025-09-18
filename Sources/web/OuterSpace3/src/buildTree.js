import Node from './Node.js';

/**
 * Build a tree: root -> workspaces -> windows
 * @param {Array} items - list of window objects
 * @param {number|null} focusedWindowID - optional focused window id
 * @returns {Node} root node
 */
export function buildTree(items, focusedWindowID = null) {
  const root = new Node({ kind: 'root' });
  const workspaceMap = new Map();

  for (const item of items) {
    const wsID = item.workspace;

    // create workspace node if not exists
    let wsNode = workspaceMap.get(wsID);
    if (!wsNode) {
      const makeSelected = item['workspace-is-focused'] === true;
      wsNode = root.addChild(createWorkspace(wsID), makeSelected);
      workspaceMap.set(wsID, wsNode);
    }

    // add window node
    const makeSelected = item['window-id'] === focusedWindowID;
    wsNode.addChild(createWindow(item), makeSelected);
  }

  return root;
}

const createWorkspace = (workspace) => ({
  kind: 'workspace',
  id: workspace
});

const createWindow = (item) => ({
  kind: 'window',
  id: item['window-id'],
  title: item['window-title'],
  appName: item['app-name'],
});
