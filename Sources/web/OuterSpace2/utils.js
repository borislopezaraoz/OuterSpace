const $ = (id) => document.getElementById(id);

// converts list of windows to a 2 level tree: workspaces -> windows
const buildWorkspacesWindowsTree = (windows) => {
   const workspaces = new Map();
   let focusedIndex = -1;
   for (const win of windows) {
      if (!workspaces.has(win.workspace)) {
         workspaces.set(win.workspace, {
            kind: 'workspace',
            name: win['workspace'],
            children: [],
         });
         if (win['workspace-is-focused']) focusedIndex = workspaces.size - 1;
      }
      workspaces.get(win.workspace).children.push({
         kind: 'window',
         id: win['window-id'],
         title: win['window-title'],
         appName: win['app-name'],
      });
   }
   return {
      children: [...workspaces.values()],
      __selectedIndex: focusedIndex
   };
};
