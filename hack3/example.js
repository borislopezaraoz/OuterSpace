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

const renderWindow = win => `<img src="img/${encodeURIComponent(win.appName)}.png"> ${win.title}`

// Usage
const nav = new TreeNav(buildWindowsTree(data), document.getElementById('multilevel'), {
  render: renderItem,
  columnWidths: [10, 20],
});
