const $ = (id) => document.getElementById(id);

// expands [['a','b'], action] into {a: action, b: action}
const createKeyMap = (bindings) =>
  Object.fromEntries(bindings.flatMap(([keys, action]) => keys.map((k) => [k, action])));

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
