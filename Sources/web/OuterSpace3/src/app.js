import { workspaceTree } from './example.js';
import { renderTree } from './renderTree.js';

const $ = (id) => document.getElementById(id);

function renderNode({ value: v }) {
  return v.kind === 'workspace' ? v.id : v.kind === 'window' ? v.title : '<unknown>';
}

renderTree(workspaceTree, $('tree-container'), renderNode);
