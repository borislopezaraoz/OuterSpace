// Represents a tree with a root node, a cursor for navigation, and an optional renderer.
// The cursor can move through the tree, and actions can be applied to the current cursor node.
class Tree {
  #root;
  #cursor;
  #renderer;
  #mru;

  constructor(root, cursor) {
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

  setMRU(mru) {
    this.#mru = mru;
    this.useCursor();
    this.#sortByMRU(this.#root);
  }

  // sort children recursively
  // TODO optimization: sort only visible? when rendering?
  #sortByMRU(node) {
    if (!node?.children?.length) return;
    node.children.sort((a, b) => this.#mru.comparator(a.value.key, b.value.key));
    node.children.forEach((child) => this.#sortByMRU(child));
  }

  // Sets a renderer callback that will be called on every render.
  setRenderer(renderer) {
    this.#renderer = renderer;
  }

  // Sets the cursor to a specific node.
  // If no cursor is provided and no current cursor exists, it defaults to the root's first child.
  // Throws if the node is not in the tree.
  setCursor(cursor) {
    if (!this.#cursor && !cursor) {
      this.#cursor = this.#root?.selectedChild;
    } else if (!cursor || cursor === this.#root) {
      return;
    } else if (!this.#isInTree(cursor)) {
      throw new Error('Cursor must be inside the tree.');
    } else {
      this.#cursor = cursor;
      this.#selectPathToRoot(cursor);
    }
    // TODO we should not render here?
    this.render();
  }

  isCursor(node) {
    return this.cursor === node;
  }

  // Calls the renderer callback, if any.
  render() {
    if (this.#renderer) this.#renderer(this);
  }

  // Moves the cursor to its parent node.
  parent() {
    this.setCursor(this.#cursor?.parent);
  }

  // Moves the cursor into its selected child (or first child if none selected).
  into() {
    this.setCursor(this.#cursor?.selectedChild);
  }

  // Moves the cursor to the next sibling of its parent.
  next() {
    this.setCursor(this.#cursor?.parent?.next());
  }

  // Moves the cursor to the previous sibling of its parent.
  previous() {
    this.setCursor(this.#cursor?.parent?.previous());
  }

  useCursor() {
    if (!this.#mru) return;
    this.#cursor.use(this.#mru);
    log(this.#mru.ranks);
    return this.#cursor;
  }

  // Returns an array of nodes from the root to the current cursor.
  // Excludes the root itself.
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

  // Checks if a node is part of this tree (connected to root).
  #isInTree(node) {
    if (!node) return true;
    let n = node;
    while (n) {
      if (n === this.#root) return true;
      n = n.parent;
    }
    return false;
  }

  #selectPathToRoot(node) {
    for (let current = node; current; current = current.parent) {
      current.select();
    }
  }
}
