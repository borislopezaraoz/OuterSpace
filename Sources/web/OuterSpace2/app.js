// RECEIVE MESSAGES
window.receiveMessageFromSwift = (msg) => {
  try {
    switch (msg?.action) {
      case 'windows':
        handleMessageWindows(msg);
        break;
      default:
        throw new SyntaxError(`Unhandled action: ${msg?.action}`);
    }
  } catch (e) {
    log(e);
  }
};

const handleMessageWindows = ({ windows, focusedWindowId }) => {
  const tree = buildWorkspacesWindowsTree(windows, focusedWindowId);
  const nav = new TreeNav(tree, $('OuterSpace'), {
    render: renderItem,
    columnWidths: [20, 80],
    activeLevel: 1,
  });
  activateNavKeyboard(nav);
  show();
};

const renderItem = (item) =>
  item.kind === 'workspace' ? item.name : item.kind === 'window' ? renderWindow(item) : '<?>';

const renderWindow = (win) => `<img src="${icon(win?.appName)}"><span>${winLabel(win)}</span>`;
const icon = (appName) => `../AppIcons/${encodeURIComponent(appName)}.png`;
const winLabel = (win) => win?.title || win?.appName;
