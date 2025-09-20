import { testData } from './testData.js';
import { buildTree } from './buildTree.js';
import { renderTree } from './renderTree.js';
import { enableKeyboard } from './keyboard.js';

const $ = (id) => document.getElementById(id);

function renderNode({ value: v }) {
  return v.kind === 'workspace' ? v.id : v.kind === 'window' ? v.title : '<unknown>';
}

const tree = buildTree(testData, 29738);
tree.setRenderer((t) => renderTree(t, $('tree'), renderNode));
tree.render();
enableKeyboard(tree);
