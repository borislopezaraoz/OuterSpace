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

function handleMessageWindows({ windows, focusedWindowId }) {
  const tree = buildTree(windows, focusedWindowId);
  tree.setRenderer((t) => renderTree(t, document.getElementById('tree'), renderNode));
  tree.render();
  enableKeyboard(tree);
  show();
}

function renderNode(node) {
  if (!node) return '<node is null>';
  const v = node.value;
  if (!v) return '<value is null>';
  return v.kind === 'workspace' ? v.id : v.kind === 'window' ? v.title : `<wrong kind: ${v.kind}>`;
}
