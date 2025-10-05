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

const mru = MRU();

function handleMessageWindows({ windows, focusedWindowId, start }) {
  const tree = buildTree(windows, focusedWindowId);

  // TODO if MRU is not set -> MRU is disabled only alphabetical
  // TODO if MRU is set -> sort by MRU & alphabetical
  tree.setMRU(mru);

  const customLevelStyles = [{ width: '20%' }, { width: '80%' }];
  tree.setRenderer((t) => renderTree(t, document.getElementById('tree'), renderNode, customLevelStyles));
  tree.render();
  mouseTracker.reset();
  enableKeyboardListeners(tree);
  show(start);
}

// TODO instead this should be Node -> Element
// and include mouse events
function renderNode(node) {
  if (!node) return renderTitle('<node is null>');
  const value = node.value;
  if (!value) return renderTitle('<value is null>');

  switch (value.kind) {
    case 'workspace':
      const title = titleOverrides[value.key] || value.id;
      return renderTitle(`${title} (${node.children.length})`);

    case 'window':
      return `
        <img src="../../AppIcons/${encodeURIComponent(value.appName)}.png">
        ${renderTitle(titleOverrides[value.key] || value.title)}
      `;

    default:
      return renderTitle(`<wrong kind: ${value.kind}>`);
  }
}

function renderTitle(text) {
  return `<span class="title">${text}</span>`;
}
