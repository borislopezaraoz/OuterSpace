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
  const tree = buildWorkspacesWindowsTree(windows, focusedWindowId);
  const nav = new TreeNav(tree, $('OuterSpace'), {
    render: renderItem,
    columnWidths: [20, 80],
    activeLevel: 1,
  });
  activateNavKeyboard(nav);
  show();
};

// converts a list of items to a 2-level tree: workspaces -> windows
const buildWorkspacesWindowsTree = (items, focusedWindowId) => {
   const workspaces = new Map();
   let focusedWorkspaceIndex = -1;
   for (const item of items) {
      // get or create workspace
      let workspace = workspaces.get(item.workspace);
      if (!workspace) {
         workspace = createWorkspace(item.workspace);
         workspaces.set(item.workspace, workspace);
         // mark focused workspace
         if (item['workspace-is-focused']) focusedWorkspaceIndex = workspaces.size - 1;
      }
      // create window and add to workspace
      const window = createWindow(item);
      workspace.children.push(window);
      // mark focused window
      if (focusedWindowId === window.id) workspace.__selectedIndex = workspace.children.length - 1;
   }
   return {
      children: [...workspaces.values()],
      __selectedIndex: focusedWorkspaceIndex,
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

// RENDER

const renderItem = (item) =>
  item.kind === 'workspace' ? item.name : item.kind === 'window' ? renderWindow(item) : '<?>';

const renderWindow = (win) => `<img src="${icon(win?.appName)}"><span>${winLabel(win)}</span>`;
const icon = (appName) => `../AppIcons/${encodeURIComponent(appName)}.png`;
const winLabel = (win) => win?.title || win?.appName;
