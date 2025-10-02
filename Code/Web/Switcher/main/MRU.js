// Tracks most recently used values and sorts by usage
class MRU {
  ranks = new Map();
  tick = 0;

  // record usage (newest = highest tick)
  use(key) {
    if (!key) return;
    this.ranks.set(key, this.tick++);
  }

  // sort children recursively
  sortNodes(node) {
    // TODO this should not be here
    // TODO MRU only provides compare function Tree sorts itself
    if (!node?.children?.length) return;
    node.children.sort((a, b) => this.#compare(a.value.key, b.value.key));
    node.children.forEach((child) => this.sortNodes(child));
  }

  // fallback key for stable sorting
  sortKey(value) {
    // TODO this should not be here
    return value?.kind === 'window' ? (value.title ?? '') : (value?.id ?? '');
  }

  // compare by rank (newest first), fallback to key (A–Z)
  #compare(a, b) {
    const rankA = this.ranks.get(a);
    const rankB = this.ranks.get(b);
    if (rankA !== rankB) return (rankB ?? -1) - (rankA ?? -1);
    return this.sortKey(a).localeCompare(this.sortKey(b));
  }
}
