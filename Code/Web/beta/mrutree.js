// MRUTree: Tree with internal MRU tracking per level
class MRUTree extends Tree {
  static #levelMRUs = [];

  constructor(root, container, options = {}) {
    super(root, container, options);
    this.#sortByMRU(root); // initial full-tree sort
    this.renderAll();
  }

  // PUBLIC API

  // Activate (use) the currently selected node: updates MRUs and re-renders
  useSelectedNode() {
    let lastNode = null;
    MRUTree.#walkSelectedPathApplying(this.root, this.activeLevel, (node, level) => {
      this.#mruFor(level).use(node);
      lastNode = node;
    });
    // MRUTree.#walkSelectedPathApplying(this.root, this.activeLevel, (node, level) => {
    //   const mru = this.#mruFor(level);
    //   mru.sort(node.children);
    // });
    // this.renderAll();
    return lastNode;
  }

  // PRIVATE HELPERS

  #mruFor(level) {
    return MRUTree.#levelMRUs[level] ??= new MRU();
  }

  // Apply MRU recursively from root (for initial setup or full-tree re-sorting)
  #sortByMRU(root) {
    MRUTree.#walkTreeApplying(root, (node, level) => this.#mruFor(level).sort(node.children));
  }

  // Walk along the currently selected path
  static #walkSelectedPathApplying(root, activeLevel, callback) {
    let node = root;
    for (let level = 0; node && level <= activeLevel; level++) {
      node = node.__selectedNode; // this line should be at the end of the loop
      if (!node) break;
      callback(node, level);
    }
  }

  // Walk the whole tree recursively, passing node and its depth/level
  static #walkTreeApplying(node, callback, level = 0) {
    if (!node) return;
    callback(node, level);
    if (!node.children?.length) return;
    for (const child of node.children) {
      MRUTree.#walkTreeApplying(child, callback, level + 1);
    }
  }
}
