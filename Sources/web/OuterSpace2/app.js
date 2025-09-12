const $ = (id) => document.getElementById(id);

// SEND MESSAGES
const send = (message) => window.webkit?.messageHandlers?.sendMessageToSwift?.postMessage(message);
const show = () => send({ action: 'show' });
const log = (object) => send({ action: 'log', object: `${object}` });

// RECEIVE MESSAGES
window.receiveMessageFromSwift = (msg) => {
  try {
    switch (msg?.action) {
      case 'windows':
        const nav = new TreeNav(buildWindowsTree(msg.windows), $('OuterSpace'), {
          render: renderItem,
          columnWidths: [20, 80],
        });

        // KEYBOARD HANDLING
        const keyMap = {
          ArrowUp:    () => nav.previous(),
          ArrowDown:  () => nav.next(),
          ArrowLeft:  () => nav.parent(),
          ArrowRight: () => nav.into(),
          h:          () => nav.parent(),
          l:          () => nav.into(),
          j:          () => nav.next(),
          k:          () => nav.previous(),
        };

        document.addEventListener('keydown', e => {
          const action = keyMap[e.key];
          if (action) {
            action();
            e.preventDefault();
          }
        });

        // theme names without prefix
        const themes = [
          "matrix",
          "terminal-light",
          "monokai-dark",
          "monokai-light",
          "dracula"
        ];

        let currentTheme = 0;

        document.addEventListener("keydown", (e) => {
          if (e.key === "T" || e.key === "t") {
            document.body.classList.remove(`theme-${themes[currentTheme]}`);
            currentTheme = (currentTheme + 1) % themes.length;
            document.body.classList.add(`theme-${themes[currentTheme]}`);
            e.preventDefault();
          }
        });

        show();
        break;
      default:
        throw new SyntaxError(`Unhandled action: ${msg?.action}`);
    }
  } catch (e) {
    log(e);
  }
};

const buildWindowsTree = data => {
  const tree = new Map();

  data.forEach(item => {
    const workspace = tree.get(item.workspace) 
      || tree.set(item.workspace, {
           kind: 'workspace',
           name: item.workspace,
           focused: item['workspace-is-focused'],
           items: []
         }).get(item.workspace);

    workspace.items.push({
      kind: 'window',
      id: item['window-id'],
      title: item['window-title'],
      appName: item['app-name']
    });
  });

  return Array.from(tree.values());
};

const renderItem = item =>
  item.kind === 'workspace' ? item.name :
  item.kind === 'window'    ? renderWindow(item) :
  '<empty>';

const renderWindow = win => {
  const imgSrc = `../AppIcons/${encodeURIComponent(win.appName)}.png`;
  return `<img src="${imgSrc}"> ${win.title || win.appName}`;
}
