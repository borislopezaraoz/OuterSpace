const $ = (id) => document.getElementById(id);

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
      children: Array.from(workspaces.values()),
      __selectedIndex: focusedIndex,
   };
};
