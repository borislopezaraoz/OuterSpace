window.addEventListener('load', () => ready() );

// GLOBAL STATE
let titleOverrides = {};
let mru = MRU();

// RECEIVE MESSAGES
function receiveMessageFromSwift(msg) {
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

function handleMessageWindows({ windows, focusedWindowId, start, state }) {
  if (state) {
    log("state received")
    // TODO delete old windows
    titleOverrides = state.titleOverrides ?? {};
    // TODO delete old windows
    mru = MRU(state.mru);
    log("setInterval")
    setInterval(window.state, 5000);
  }

  const { root, cursor } = buildRoot(windows, focusedWindowId);

  cursor?.use(mru);
  sortByMRU(root, mru);

  const tree = new Tree(root);
  tree.setCursor(cursor);

  // TODO if MRU is not set -> MRU is disabled only alphabetical
  // TODO if MRU is set -> sort by MRU & alphabetical
  tree.setMRU(mru);

  const customLevelStyles = [{ width: '25%' }, { width: '75%' }];
  tree.setRenderer((t) => renderTree(t, document.getElementById('tree'), renderNode, customLevelStyles));
  tree.render();
  mouseTracker.reset();
  enableKeyboardListeners(tree);
  show(start);
}

function sortByMRU(node, mru) {
  if (!node?.children?.length) return;
  node.children.sort((a, b) => mru.comparator(a.value.key, b.value.key));
  node.children.forEach((child) => sortByMRU(child, mru));
}

// TODO instead this should be Node -> Element
// and include mouse events
function renderNode(node) {
  if (!node) return renderTitle('<node is null>');
  const value = node.value;
  if (!value) return renderTitle('<value is null>');

  const title = getTitle(value);
  switch (value.kind) {
    case 'workspace':
      return renderTitle(title);

    case 'window':
      return `
        <img src="../../AppIcons/${encodeURIComponent(value.appName)}.png">
        ${renderTitle(title)}
      `;

    default:
      return renderTitle(`<wrong kind: ${value.kind}>`);
  }
}

function getTitle(value) {
  return titleOverrides?.[value.key] || value.title;
}

function renderTitle(text) {
  return `<span class="title">${text}</span>`;
}
