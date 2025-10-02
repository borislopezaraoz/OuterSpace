/**
 * Node represents an element in a tree with ordered children and optional selection.
 * Each Node stores a value, maintains a list of children, and tracks a selected child.
 * The `use()` method moves the selected child to the top and propagates this action up the tree.
 */
class Node {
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
    return (this.#selected ??= this.#children.length ? 0 : null);
  }

  get selectedChild() {
    return this.#children[this.selected] || null;
  }

  get isSelected() {
    return this.parent.selectedChild === this;
  }

  addChild(value, makeSelected = false) {
    if (value && value.constructor === Node) {
      throw new Error('addChild expects a raw value, not a Node instance.');
    }
    // TODO validate values always have kind and id?
    // TODO flag to disable validations to run faster?
    value.key = `${value.kind}#${value.id}`;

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

  select() {
    const p = this.#parent;
    if (!p) return;
    p.#selected = p.#children.indexOf(this);
  }

  use(mru) {
    // register this node as recently used so it shows up first next time
    mru?.use(this.value.key);
    // and all the parents from this node to root recursively
    this.#parent?.use(mru);
  }

  // Private helpers

  #selectIndex(index) {
    this.#selected = this.#inBounds(index) ? index : null;
  }

  #moveSelection(step) {
    const n = this.#children.length;
    if (n === 0) return;
    if (this.#selected === null) this.#selected = step > 0 ? 0 : n - 1;
    else this.#selected = (this.#selected + step + n) % n;
  }

  #inBounds(index) {
    return index >= 0 && index < this.#children.length;
  }
}
