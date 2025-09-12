class MRU {
  ranking = new Map(); // key → rank (higher = newer)
  counter = 0; // increasing counter
  key;

  constructor(key) {
    this.key = key;
  }

  use(item) {
    this.ranking.set(item[this.key], this.counter++);
  }

  // sorts the array in place: known items by MRU, unknown last
  sort(items) {
    const known = [];
    const unknown = [];
    for (const i of items) {
      (this.ranking.has(i[this.key]) ? known : unknown).push(i);
    }
    known.sort((a, b) => this.ranking.get(b[this.key]) - this.ranking.get(a[this.key]));
    // overwrite the original array
    items.length = 0;
    items.push(...known, ...unknown);
  }
}
