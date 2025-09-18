// Represents a node with an ordered list of children and one optional selection.
export default class Node {
  constructor(value) {
    this.value = value;
    this.children = [];
    this.selected = null;
  }

  // --- Public API ---

  addChild(value, makeSelected = false) {
    const child = this.#wrapValue(value);
    this.children.push(child);
    if (makeSelected) this.#selectIndex(this.children.length - 1);
    return child;
  }

  getSelected() {
    return this.selected === null ? null : this.children[this.selected];
  }

  next() {
    this.#moveSelection(1);
  }

  previous() {
    this.#moveSelection(-1);
  }

  // --- Private helpers ---

  #wrapValue(value) {
    if (value instanceof Node) {
      throw new Error('addChild expects a raw value, not a Node instance.');
    }
    return new Node(value);
  }

  #selectIndex(index) {
    this.selected = this.#inBounds(index) ? index : null;
  }

  #moveSelection(step) {
    const n = this.children.length;
    if (n === 0) return;
    if (this.selected === null) {
      this.selected = step > 0 ? 0 : n - 1;
    } else {
      this.selected = (this.selected + step + n) % n;
    }
  }

  #inBounds(index) {
    return index >= 0 && index < this.children.length;
  }
}
