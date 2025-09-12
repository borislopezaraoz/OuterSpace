const $ = (id) => document.getElementById(id);

// expands [['a','b'], value] into {a: value, b: value}
const expandToMap = (pairs) => Object.fromEntries(pairs.flatMap(([keys, value]) => keys.map((k) => [k, value])));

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

// convert any value to a string suitable for logging
const toLogString = (value) => {
   if (value instanceof Error) return value.stack || value.message;
   if (typeof value === 'string') return value;
   try {
      return JSON.stringify(value, null, 2);
   } catch {
      return String(value);
   }
};
