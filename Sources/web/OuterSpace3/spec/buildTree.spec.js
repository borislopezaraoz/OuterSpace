import Node from '../src/Node.js';
import { buildTree } from '../src/buildTree.js';

describe('buildTree', () => {
  const sampleItems = [
    {
      "app-name": "Google Chrome",
      "window-id": 1,
      "window-title": "Window A",
      "workspace": "task1",
      "workspace-is-focused": false
    },
    {
      "app-name": "Google Chrome",
      "window-id": 2,
      "window-title": "Window B",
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
      "app-name": "VS Code",
      "window-id": 4,
      "window-title": "Editor",
      "workspace": "task2",
      "workspace-is-focused": false
    }
  ];

  it('creates a root with workspaces as children', () => {
    const root = buildTree(sampleItems);

    expect(root.value.kind).toBe('root');
    expect(root.children.length).toBe(2);

    const workspaceKinds = root.children.map(c => c.value.kind);
    expect(workspaceKinds).toEqual(['workspace', 'workspace']);
  });

  it('groups windows under the right workspace', () => {
    const root = buildTree(sampleItems);
    const ws1 = root.children.find(c => c.value.id === 'task1');
    const ws2 = root.children.find(c => c.value.id === 'task2');

    expect(ws1.children.length).toBe(2);
    expect(ws1.children.map(c => c.value.id)).toEqual([1, 2]);

    expect(ws2.children.length).toBe(2);
    expect(ws2.children.map(c => c.value.id)).toEqual([3, 4]);
  });

  it('marks the workspace with workspace-is-focused as selected', () => {
    const root = buildTree(sampleItems);
    const selectedWs = root.getSelected();

    expect(selectedWs.value.kind).toBe('workspace');
    expect(selectedWs.value.id).toBe('task2');
  });

  it('marks the window matching focusedWindowID as selected', () => {
    const root = buildTree(sampleItems, 2);
    const ws1 = root.children.find(c => c.value.id === 'task1');
    const ws2 = root.children.find(c => c.value.id === 'task2');

    expect(ws1.getSelected().value.id).toBe(2);
    expect(ws2.getSelected()).toBeNull();
  });

  it('leaves windows unselected if no focusedWindowID is given', () => {
    const root = buildTree(sampleItems);
    for (const ws of root.children) {
      expect(ws.getSelected()).toBeNull();
    }
  });

  it('works with empty input', () => {
    const root = buildTree([]);
    expect(root.value.kind).toBe('root');
    expect(root.children.length).toBe(0);
    expect(root.getSelected()).toBeNull();
  });
});
