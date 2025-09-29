class MRU {
  ranking = new Map();
  counter = 0;

  constructor(makeKey = (item) => `${item.kind}#${item.id}`) {
    this.makeKey = makeKey;
  }

  use(item) {
    if (!item) return;
    const key = this.makeKey(item);
    if (!key) return;
    this.ranking.set(key, this.counter++);
  }

  sort(items) {
    if (!Array.isArray(items) || !items.length) return;
    items.sort((a, b) => {
      const rankA = this.ranking.get(this.makeKey(a));
      const rankB = this.ranking.get(this.makeKey(b));
      if (rankA !== undefined && rankB !== undefined) return rankB - rankA;
      if (rankA !== undefined) return -1;
      if (rankB !== undefined) return 1;
      return 0;
    });
  }

  // Recursively sort nodes by MRU (based on node.value)
  sortNodes(node) {
    if (!node || !node.children) return;
    node.children.sort((a, b) => {
      const rankA = this.ranking.get(this.makeKey(a.value));
      const rankB = this.ranking.get(this.makeKey(b.value));
      if (rankA !== undefined && rankB !== undefined) return rankB - rankA;
      if (rankA !== undefined) return -1;
      if (rankB !== undefined) return 1;
      return 0;
    });
    for (const child of node.children) {
      this.sortNodes(child);
    }
  }
}

// global instance
const mru = new MRU();
