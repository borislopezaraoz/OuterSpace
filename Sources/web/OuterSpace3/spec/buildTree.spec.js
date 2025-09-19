import Node from '../src/Node.js';
import Tree from '../src/Tree.js';
import { buildTree } from '../src/buildTree.js';

describe('buildTree', () => {
  const sampleItems = [
    {
      "app-name": "Chrome",
      "window-id": 1,
      "window-title": "Tab 1",
      "workspace": "task1",
      "workspace-is-focused": false
    },
    {
      "app-name": "Chrome",
      "window-id": 2,
      "window-title": "Tab 2",
      "workspace": "task1",
      "workspace-is-focused": false
    },
    {
      "app-name": "Terminal",
      "window-id": 3,
      "window-title": "Terminal A",
      "workspace": "task2",
      "workspace-is-focused": true
    },
    {
      "app-name": "VSCode",
      "window-id": 4,
      "window-title": "Editor",
      "workspace": "task2",
      "workspace-is-focused": false
    }
  ];

  it('creates a root node with workspaces as children', () => {
    const tree = buildTree(sampleItems);

    expect(tree.root.value.kind).toBe('root');
    expect(tree.root.children.length).toBe(2);
    const kinds = tree.root.children.map(c => c.value.kind);
    expect(kinds).toEqual(['workspace', 'workspace']);
  });

  it('groups windows under correct workspace', () => {
    const tree = buildTree(sampleItems);
    const ws1 = tree.root.children.find(c => c.value.id === 'task1');
    const ws2 = tree.root.children.find(c => c.value.id === 'task2');

    expect(ws1.children.map(c => c.value.id)).toEqual([1, 2]);
    expect(ws2.children.map(c => c.value.id)).toEqual([3, 4]);
  });

  it('marks workspace-is-focused as selected', () => {
    const tree = buildTree(sampleItems);
    const selectedWs = tree.root.getSelected();
    expect(selectedWs.value.id).toBe('task2');
  });

  it('sets cursor to focused window if focusedWindowID provided', () => {
    const tree = buildTree(sampleItems, 2);
    const ws1 = tree.root.children.find(c => c.value.id === 'task1');
    const ws2 = tree.root.children.find(c => c.value.id === 'task2');

    expect(tree.cursor.value.id).toBe(2); // cursor set to focused window
    expect(ws1.getSelected().value.id).toBe(2);
  });

  it('leaves windows unselected if no focusedWindowID given', () => {
    const tree = buildTree(sampleItems);
    for (const ws of tree.root.children) {
      expect(ws.getSelected()).toBeNull();
    }
  });

  it('works with empty input', () => {
    const tree = buildTree([]);
    expect(tree.root.value.kind).toBe('root');
    expect(tree.root.children.length).toBe(0);
    expect(tree.cursor).toBe(null);
  });
});
