// Most recently used algorithm
class MRU {
  ranking = new Map(); // key → rank (higher = newer)
  counter = 0; // increasing counter

  constructor(key='id') {
    this.key = key;
  }

  // Record usage of an item
  use(item) {
    if (item?.[this.key] != null) this.ranking.set(item[this.key], this.counter++);
  }

  // Sorts the array in-place, known items first (descending), unknown items last
  sort(items) {
    if (!Array.isArray(items) || !items.length) return;
    items.sort((a, b) => {
      const rankA = this.ranking.get(a?.[this.key]);
      const rankB = this.ranking.get(b?.[this.key]);
      // both known
      if (rankA !== undefined && rankB !== undefined) return rankB - rankA;
      // a known, b unknown
      if (rankA !== undefined) return -1;
      // b known, a unknown
      if (rankB !== undefined) return 1;
      // both unknown, preserve order
      return 0;
    });
  }
}
