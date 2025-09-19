import Node from './Node.js';

export default class Tree {
  #root;
  #cursor;

  constructor(root) {
    this.#root = root;
    // cursor never starts at root
    this.#cursor = root.getSelected() || root.children[0] || null;
  }

  // --- Public API ---

  get root() {
    return this.#root;
  }
  get cursor() {
    return this.#cursor;
  }

  setCursor(node) {
    // TODO check that node is in the tree
    if (node === this.#root) return; // optionally prevent root
    this.#cursor = node;
  }

  parent() {
    const p = this.#cursor?.parent;
    if (p && p !== this.#root) this.#cursor = p;
  }

  into() {
    const child = this.#cursor?.getSelected();
    if (child) this.#cursor = child;
  }

  next() {
    this.#cursor?.parent?.next();
    this.#cursor = this.#cursor?.parent?.getSelected() || this.#cursor;
  }

  previous() {
    this.#cursor?.parent?.previous();
    this.#cursor = this.#cursor?.parent?.getSelected() || this.#cursor;
  }

  pathToCursor() {
    if (!this.cursor || this.cursor === this.root) return [];
    const path = [];
    let node = this.cursor;
    while (node && node !== this.root) {
      path.unshift(node); // prepend so order is root→…→cursor
      node = node.parent;
    }
    return path; // list of Node instances, root excluded
  }
}
