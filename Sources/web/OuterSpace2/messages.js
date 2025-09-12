const mruWindows = new MRU();
const mruWorkspaces = new MRU();

const send = (message) => window.webkit?.messageHandlers?.sendMessageToSwift?.postMessage(message);

const show = () => send({ action: 'show' });
const log = (value) => send({ action: 'log', text: toLogString(value) });
const exit = () => send({ action: 'exit' });

const focusWindow = (windowId) => {
   mruWindows.use(windowId);
   send({ action: 'focusWindow', windowId });
};

const focusWorkspace = (workspace) => {
   mruWorkspaces.use(workspace);
   send({ action: 'focusWorkspace', workspace });
};
