const send = (message) => {
   window.webkit?.messageHandlers?.sendMessageToSwift?.postMessage(message);
   console.log(message);
}

const show = () => send({ action: 'show' });
const log = (value) => send({ action: 'log', text: toLogString(value) });
const exit = () => send({ action: 'exit' });
const focusNode = (node) => send({ action: 'focusNode', node });
