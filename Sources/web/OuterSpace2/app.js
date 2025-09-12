// RECEIVE MESSAGES
window.receiveMessageFromSwift = (msg) => {
  try {
    switch (msg?.action) {
      case 'windows':
        handleMessageWindows(msg);
        break;
      default:
        throw new SyntaxError(`Unhandled action: ${msg?.action}`);
    }
  } catch (e) {
    log(e);
  }
};

// MESSAGE HANDLERS

const handleMessageWindows = ({ windows, focusedWindowId }) => {
  const root = buildTreeRoot(windows, focusedWindowId);
  sortByMRUs(root, mrus);
  const tree = new Tree(root, $('OuterSpace'), {
    render: renderItem,
    columnWidths: [20, 80],
    activeLevel: 1
  });
  activateTreeKeyboard(tree);
  show();
};

// converts a list of items to a 2-level tree: workspaces -> windows
const buildTreeRoot = (items, focusedWindowId) => {
  const workspaces = new Map();
  let focusedWorkspace = null;
  for (const item of items) {
    // get or create workspace
    let workspace = workspaces.get(item.workspace);
    if (!workspace) {
      workspace = createWorkspace(item.workspace);
      workspaces.set(item.workspace, workspace);
      // mark focused workspace
      if (item['workspace-is-focused']) focusedWorkspace = workspace;
    }
    // create window and add to workspace
    const window = createWindow(item);
    workspace.children.push(window);
    // mark focused window
    if (focusedWindowId === window.id) workspace.__selectedNode = window;
  }
  return {
    children: [...workspaces.values()],
    __selectedNode: focusedWorkspace,
  };
};

const createWorkspace = (name) => ({
  kind: 'workspace',
  name,
  children: [],
});

const createWindow = (item) => ({
  kind: 'window',
  id: item['window-id'],
  title: item['window-title'],
  appName: item['app-name'],
});

const sortByMRUs = (root, mrus) => {
  if (!root?.children?.length) return;
  mrus?.workspace?.sort(root.children);
  for (const ws of root.children) {
    if (ws?.children?.length) mrus?.window?.sort(ws.children);
  }
};

// RENDER

const renderItem = (item) =>
  item.kind === 'workspace' ? item.name : item.kind === 'window' ? renderWindow(item) : '<?>';

const renderWindow = (win) => `<img src="${icon(win?.appName)}"><span>${winLabel(win)}</span>`;
const icon = (appName) => `../AppIcons/${encodeURIComponent(appName)}.png`;
const winLabel = (win) => win?.title || win?.appName;
