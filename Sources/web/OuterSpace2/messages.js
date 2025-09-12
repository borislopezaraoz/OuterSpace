const mrus = {
   workspace: new MRU('name'),
   window: new MRU('id'),
};

const send = (message) => window.webkit?.messageHandlers?.sendMessageToSwift?.postMessage(message);

const show = () => send({ action: 'show' });
const log = (value) => send({ action: 'log', text: toLogString(value) });
const exit = () => send({ action: 'exit' });

const focusNode = (node) => {
   mrus[node.kind]?.use(node);
   send({ action: 'focusNode', node });
};
