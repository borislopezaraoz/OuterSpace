// Tracks most recently used items and sorts by usage
class MRU {
  ranking = new Map();
  counter = 0;

  // record usage
  use(item) {
    if (!item) return;
    const key = this.makeKey(item);
    if (key) this.ranking.set(key, this.counter++);
  }

  // sort children recursively
  sortNodes(node) {
    if (!node || !node.children) return;
    node.children.sort((a, b) => this.#compare(a, b, (x) => x.value));
    for (const child of node.children) {
      this.sortNodes(child);
    }
  }

  // generate key
  makeKey(item) {
    return item ? `${item.kind}#${item.id}` : undefined;
  }

  // compare by rank
  #compare(a, b, extract = (x) => x) {
    const rankA = this.ranking.get(this.makeKey(extract(a)));
    const rankB = this.ranking.get(this.makeKey(extract(b)));
    if (rankA !== undefined && rankB !== undefined) return rankB - rankA;
    if (rankA !== undefined) return -1;
    if (rankB !== undefined) return 1;
    return 0;
  }
}

// global instance
const mru = new MRU();
