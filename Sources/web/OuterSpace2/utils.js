const $ = (id) => document.getElementById(id);

// convert list of windows to tree workspaces->windows
const buildWorkspacesWindowsTree = (data) => {
	const tree = new Map();
	data.forEach((item) => {
		const workspace =
			tree.get(item.workspace) ||
			tree
				.set(item.workspace, {
					kind: 'workspace',
					name: item.workspace,
					focused: item['workspace-is-focused'],
					items: [],
				})
				.get(item.workspace);
		workspace.items.push({
			kind: 'window',
			id: item['window-id'],
			title: item['window-title'],
			appName: item['app-name'],
		});
	});
	return Array.from(tree.values());
};
