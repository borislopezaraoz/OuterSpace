// Tracks most recently used values and sorts by usage
class MRU {
  ranking = new Map();
  counter = 0;

  // record usage
  use(value) {
    if (!value) return;
    const key = this.makeKey(value);
    if (key) this.ranking.set(key, this.counter++);
  }

  // sort children recursively
  sortNodes(node) {
    if (!node || !node.children) return;
    node.children.sort((a, b) => this.#compare(a.value, b.value));
    node.children.forEach(child => this.sortNodes(child));
  }

  // unique key for MRU tracking
  makeKey(value) {
    return value ? `${value.kind}#${value.id}` : undefined;
  }

  // fallback key for stable sorting
  sortKey(value) {
    if (!value) return "";
    if (value.kind === "window") return value.title ?? "";
    return value.id ?? "";
  }

  // compare by rank (newest first), fallback to key (A–Z)
  #compare(a, b) {
    const rankA = this.ranking.get(this.makeKey(a));
    const rankB = this.ranking.get(this.makeKey(b));

    if (rankA !== rankB) {
      if (rankA === undefined) return 1;
      if (rankB === undefined) return -1;
      return rankB - rankA;
    }

    return this.sortKey(a).localeCompare(this.sortKey(b));
  }
}
