function send(message) {
   window.webkit?.messageHandlers?.sendMessageToSwift?.postMessage(message);
   console.log(message);
}

function show() {
   send({ action: 'show' });
}

function log(value) {
   send({ action: 'log', text: toLogString(value) });
}

function exit() {
   send({ action: 'exit' });
}

function focusNode(node) {
   send({ action: 'focusNode', node });
}
