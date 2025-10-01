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

const mru = new MRU();

function handleMessageWindows({ windows, focusedWindowId }) {
  const tree = buildTree(windows, focusedWindowId, mru);
  const customLevelStyles = [{ width: '20%' }, { width: '80%' }];
  tree.setRenderer((t) => renderTree(t, document.getElementById('tree'), renderNode, customLevelStyles));
  tree.render();
  enableKeyboard(tree);
  show();
}

function renderNode(node) {
  if (!node) return renderTitle('<node is null>');
  const value = node.value;
  if (!value) return renderTitle('<value is null>');

  switch (value.kind) {
    case 'workspace':
      return renderTitle(value.id);

    case 'window':
      return `
        <img src="../../AppIcons/${encodeURIComponent(value.appName)}.png">
        ${renderTitle(value.title || value.appName)}
      `;

    default:
      return renderTitle(`<wrong kind: ${value.kind}>`);
  }
}

function renderTitle(text) {
  return `<span class="title">${text}</span>`;
}
