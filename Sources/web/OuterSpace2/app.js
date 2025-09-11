const $ = (id) => document.getElementById(id);

// SEND MESSAGES
const send = (message) => window.webkit?.messageHandlers?.OuterSpace?.postMessage(message);
const show = () => send({ action: 'show' });
const log = (object) => send({ action: 'log', object: `${object}` });

// RECEIVE MESSAGES
window.receiveMessageFromSwift = (msg) => {
  try {
    switch (msg?.action) {
      case 'window-list':
        $('windows').textContent = msg.windows;
        show();
        break;
      default:
        throw new SyntaxError(`Unhandled action: ${msg?.action}`);
    }
  } catch (e) {
    log(e);
  }
};
