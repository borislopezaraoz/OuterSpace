window.addEventListener('load', () => ready());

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
}

function handleMessageWindows({ windows, focusedWindowId, start, state }) {
  if (state) {
    // TODO delete old windows
    titleOverrides = state.titleOverrides ?? {};
    // TODO delete old windows
    mru = MRU(state.mru);
    setInterval(saveState, 5000);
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
  if (!node) return `NODE IS NULL`;
  const v = node.value;
  if (!v) return `VALUE IS NULL`;

  switch (v.kind) {
    case 'workspace':
      return getTitleSpan(v);
    case 'window':
      return `
        <img src="../../AppIcons/${encodeURIComponent(v.appName)}.png">
        ${getTitleSpan(v)}
      `;
    default:
      return `UNKNOWN KIND ${v.kind}`;
  }
}

function getTitleSpan(value) {
  const override = titleOverrides?.[value.key];
  const title = override || value.title;
  const cls = `title${override ? ' overridden' : ''}`;
  return `<span class="${cls}">${title}</span>`;
}
