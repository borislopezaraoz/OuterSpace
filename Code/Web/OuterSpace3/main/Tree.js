// Represents a tree with a root node, a cursor for navigation, and an optional renderer.
// The cursor can move through the tree, and actions can be applied to the current cursor node.
class Tree {
  #root;
  #cursor;
  #renderer;
  #mru;

  constructor(root, cursor, mru) {
    cursor?.use(mru);
    mru?.sortNodes(root);
    this.#root = root;
    this.setCursor(cursor);
    this.#mru = mru;
  }

  // Public API

  get root() {
    return this.#root;
  }

  get cursor() {
    return this.#cursor;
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
      /* no-op */
    } else if (!this.#isInTree(cursor)) {
      throw new Error('Cursor must be inside the tree.');
    } else {
      this.#cursor = cursor;
      this.#selectPathToRoot(cursor);
    }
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

  // Calls `use()` on the current cursor node, applies changes, and renders.
  useCursor() {
    this.#cursor.use(this.#mru);
    this.render();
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
