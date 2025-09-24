import { testData } from './testData.js';
import { buildTree } from './buildTree.js';
import { renderTree } from './renderTree.js';
import { enableKeyboard } from './keyboard.js';

const $ = (id) => document.getElementById(id);

function renderNode(node) {
  if (!node) return "<node is null>";
  const v = node.value;
  if (!v) return "<value is null>";
  return v.kind === 'workspace' ? v.id : v.kind === 'window' ? v.title : `<wrong kind: ${v.kind}>`;
}

const tree = buildTree(testData, 29738);
tree.setRenderer((t) => renderTree(t, $('tree'), renderNode));
tree.render();
enableKeyboard(tree);



const send = (message) => {
   window.webkit?.messageHandlers?.sendMessageToSwift?.postMessage(message);
   console.log(message);
}

const toLogString = (value) => {
  const replacer = (_, val) => {
    if (val instanceof Map) return { type: 'Map', entries: [...val.entries()] };
    if (val instanceof Set) return { type: 'Set', values: [...val.values()] };
    if (val instanceof Error)
      return {
        message: val.message,
        name: val.name,
        stack: val.stack,
        ...val
      };
    return val;
  };

  try {
    return JSON.stringify(value, replacer, 2);
  } catch {
    return String(value);
  }
};

const log = (value) => send({ action: 'log', text: toLogString(value) });

// RECEIVE MESSAGES
window.receiveMessageFromSwift = (msg) => {
  log("message received");
};
