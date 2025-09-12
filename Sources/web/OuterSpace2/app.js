// RECEIVE MESSAGES
window.receiveMessageFromSwift = (msg) => {
  try {
    switch (msg?.action) {
      case 'windows':
        handleMessageWindows(msg.windows);
        break;
      default:
        throw new SyntaxError(`Unhandled action: ${msg?.action}`);
    }
  } catch (e) {
    log(e);
  }
};

// SEND MESSAGES
const send = (message) => window.webkit?.messageHandlers?.sendMessageToSwift?.postMessage(message);
const show = () => send({ action: 'show' });
const log = (object) => send({ action: 'log', object: `${object}` });

const handleMessageWindows = (windows) => {
  const tree = buildWorkspacesWindowsTree(windows);
  const nav = new TreeNav(tree, $('OuterSpace'), {
    render: renderItem,
    columnWidths: [20, 80],
    activeLevel: 1,
  });
  navKeyboard(nav);
  show();
};

const renderItem = (item) =>
  item.kind === 'workspace' ? item.name : item.kind === 'window' ? renderWindow(item) : '<?>';

const renderWindow = (win) => `<img src="${icon(win?.appName)}"><span>${winLabel(win)}</span>`;
const icon = (appName) => `../AppIcons/${encodeURIComponent(appName)}.png`;
const winLabel = (win) => win?.title || win?.appName;
