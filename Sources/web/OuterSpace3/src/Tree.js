import Node from './Node.js';

export default class Tree {
  #root;
  #cursor;

  constructor(root, cursor = null) {
    this.#root = root;
    this.setCursor(cursor);
  }

  // Public API

  get root() {
    return this.#root;
  }
  get cursor() {
    return this.#cursor;
  }

  setCursor(node) {
    if (!node || node === this.#root) {
      this.#cursor = this.#root.firstRootChild();
      return;
    }
    if (!this.#isInTree(node)) {
      throw new Error('Cursor must be set to a node within the tree.');
    }
    this.#cursor = node;
  }

  parent() {
    this.setCursor(this.#cursor?.parent);
  }

  into() {
    this.setCursor(this.#cursor?.getSelected() || this.#cursor?.#firstRootChild());
  }

  next() {
    this.setCursor(this.#cursor?.parent?.next());
  }

  previous() {
    this.setCursor(this.#cursor?.parent?.previous());
  }

  pathToCursor() {
    if (!this.#cursor || this.#cursor === this.#root) return [];
    const path = [];
    let node = this.#cursor;
    while (node && node !== this.#root) {
      path.unshift(node);
      node = node.parent;
    }
    return path;
  }

  // Private helpers

  #isInTree(node) {
    if (!node) return false;
    let n = node;
    while (n) {
      if (n === this.#root) return true;
      n = n.parent;
    }
    return false;
  }
}
