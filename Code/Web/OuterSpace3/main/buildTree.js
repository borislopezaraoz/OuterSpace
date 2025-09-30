/**
 * Build a Tree: root -> workspaces -> windows
 * @param {Array} items - list of window objects
 * @param {number|null} focusedWindowID - optional focused window id
 * @returns {Tree} tree with cursor in focused window
 */
function buildTree(items, focusedWindowID = null) {
  const root = new Node({ kind: 'root' });
  const workspaceMap = new Map();
  let cursor = null;

  for (const item of items) {
    const { workspace: wsID, 'workspace-is-focused': wsFocused, 'window-id': winID } = item;

    // Workspace node
    let wsNode = workspaceMap.get(wsID);
    if (!wsNode) {
      wsNode = root.addChild(createWorkspace(wsID), wsFocused);
      workspaceMap.set(wsID, wsNode);
    }

    // Window node
    const isFocusedWindow = String(winID) === focusedWindowID;
    const winNode = wsNode.addChild(createWindow(item), isFocusedWindow);
    if (isFocusedWindow) cursor = winNode;
  }

  // TODO bug: sort is breaking selected index!
  mru.sortNodes(root);

  return new Tree(root, cursor);
}

// --- HELPERS ---

function createWorkspace(workspace) {
  return { kind: 'workspace', id: workspace };
}

function createWindow({ 'window-id': id, 'window-title': title, 'app-name': appName }) {
  return {
    kind: 'window',
    id: String(id),
    title,
    appName,
  };
}
