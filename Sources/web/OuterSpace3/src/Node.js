// Represents a node with ordered children and one optional selection.
export default class Node {
  #value;
  #children = [];
  #selected = null;
  #parent = null;

  constructor(value) {
    this.#value = value;
  }

  // Public API

  get value() {
    return this.#value;
  }
  get children() {
    return this.#children;
  }
  get parent() {
    return this.#parent;
  }
  get selected() {
    return this.#selected;
  }
  get selectedChild() {
    return this.#selected === null ? null : this.#children[this.#selected];
  }
  get firstChild() {
    return this.#children[0] || null;
  }
  addChild(value, makeSelected = false) {
    if (value && value.constructor === Node) {
      throw new Error('addChild expects a raw value, not a Node instance.');
    }

    const child = new Node(value);
    child.#parent = this;
    this.#children.push(child);
    if (makeSelected) this.#selectIndex(this.#children.length - 1);
    return child;
  }

  next() {
    this.#moveSelection(1);
    return this.selectedChild;
  }

  previous() {
    this.#moveSelection(-1);
    return this.selectedChild;
  }

  use() {
    const p = this.#parent;
    if (!p) return;
    p.#swapChildren(0, p.#selected);
    p.#selectIndex(0);
    p.use();
  }

  // only for testing
  _unselect() {
    this.#selected = null;
  }

  // Private helpers
  #swapChildren(i, j) {
    if (i === null || j === null || i === j) return;
    if (!this.#inBounds(i) ||!this.#inBounds(j)) return;
    const c = this.#children;
    [c[i], c[j]] = [c[j], c[i]];
  }

  #selectIndex(index) {
    this.#selected = this.#inBounds(index) ? index : null;
  }

  #moveSelection(step) {
    const n = this.#children.length;
    if (n === 0) return;
    if (this.#selected === null) {
      this.#selected = step > 0 ? 0 : n - 1;
    } else {
      this.#selected = (this.#selected + step + n) % n;
    }
  }

  #inBounds(index) {
    return index >= 0 && index < this.#children.length;
  }
}
