import { workspaceTree } from './example.js';
import { renderTree } from './renderTree.js';

const container = document.getElementById('tree-container');
renderTree(workspaceTree, container, (node) => {
  const v = node.value;
  if (v.kind === 'workspace') return `🗂 ${v.id}`;
  if (v.kind === 'window') return `🪟 ${v.title} (${v.appName})`;
  return v.kind;
});
