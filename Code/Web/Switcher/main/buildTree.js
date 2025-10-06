/**
 * Build a Tree: root -> workspaces -> windows
 * @param {Array} items - list of window objects
 * @param {String|null} focusedWindowID - optional focused window id
 * @param most recently used algoo impl
 * @returns {Tree} tree with cursor in focused window
 */
function buildRoot(items, focusedWindowID) {
  const root = new Node({ kind: 'root' });
  const workspaceMap = new Map();
  let cursor = null;

  for (const item of items) {
    const { workspace: wsID, 'window-id': winID } = item;

    // Workspace node
    let wsNode = workspaceMap.get(wsID);
    if (!wsNode) {
      wsNode = root.addChild(createWorkspace(wsID));
      workspaceMap.set(wsID, wsNode);
    }

    // Window node
    const winNode = wsNode.addChild(createWindow(item));
    if (String(winID) === focusedWindowID) cursor = winNode;
  }
  return { root, cursor };
}

// HELPERS

// All values that go to tree nodes must have: kind, id, key, title

function createWorkspace(workspace) {
  return {
    kind: 'workspace',
    id: workspace,
    key: `workspace#${workspace}`,
    title: workspace,
  };
}

function createWindow({ 'window-id': id, 'window-title': title, 'app-name': appName }) {
  return {
    kind: 'window',
    id: String(id),
    key: `window#${id}`,
    title: title || appName,
    appName,
  };
}
