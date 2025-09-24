import { toLogString } from './utils.js';

const send = (message) => {
   window.webkit?.messageHandlers?.sendMessageToSwift?.postMessage(message);
   console.log(message);
}

export const show = () => send({ action: 'show' });
export const log = (value) => send({ action: 'log', text: toLogString(value) });
export const exit = () => send({ action: 'exit' });
export const focusNode = (node) => send({ action: 'focusNode', node });
