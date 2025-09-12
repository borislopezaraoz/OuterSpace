const send = (message) => window.webkit?.messageHandlers?.sendMessageToSwift?.postMessage(message);

const show = () => send({ action: 'show' });
const log = (object) => send({ action: 'log', object: `${object}` });
const exit = () => send({ action: 'exit' });

const focusWindow = (windowId) => send({ action: 'focusWindow', windowId });
const focusWorkspace = (workspace) => send({ action: 'focusWorkspace', workspace });
