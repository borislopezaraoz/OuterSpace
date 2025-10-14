/**
 * Builds the root of the tree: root -> workspaces -> windows
 * @param {Array} items - list of window objects
 * @param {String|null} focusedWindowID - optional focused window id
 * @returns { root, cursor} root and cursor nodes
 */
function buildRoot(items, focusedWindowID) {
  const root = new Node({ kind: 'root' });
  const workspaces = {};
  let cursor = null;
  for (const item of items) {
    const { workspace: wsId, 'window-id': windowId } = item;
    const workspace = workspaces[wsId] ??= root.addChild(createWorkspace(wsId));
    const winNode = workspace.addChild(createWindow(item));
    if (String(windowId) === focusedWindowID) cursor = winNode;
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
