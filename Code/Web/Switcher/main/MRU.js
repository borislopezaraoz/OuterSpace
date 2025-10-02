// Tracks most recently used values and sorts by usage
class MRU {
  ranks = new Map();
  tick = 0;

  // record usage (newest = highest tick)
  use(value) {
    if (!value) return;
    this.ranks.set(this.makeKey(value), this.tick++);
  }

  // sort children recursively
  sortNodes(node) {
    if (!node?.children?.length) return;
    node.children.sort((a, b) => this.#compare(a.value, b.value));
    node.children.forEach((child) => this.sortNodes(child));
  }

  // unique key for MRU tracking
  makeKey(value) {
    return `${value.kind}#${value.id}`;
  }

  // fallback key for stable sorting
  sortKey(value) {
    return value?.kind === 'window' ? value.title ?? '' : value?.id ?? '';
  }

  // compare by rank (newest first), fallback to key (A–Z)
  #compare(a, b) {
    const rankA = this.ranks.get(this.makeKey(a));
    const rankB = this.ranks.get(this.makeKey(b));

    if (rankA !== rankB) return (rankB ?? -1) - (rankA ?? -1);
    return this.sortKey(a).localeCompare(this.sortKey(b));
  }
}
