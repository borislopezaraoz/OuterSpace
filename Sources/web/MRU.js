class MRU {
  rank = new Map(); // item → rank (higher = newer)
  counter = 0; // increasing counter

  constructor(key) {
    this.key = key;
  }

  useItem = (item) => this.rank.set(this.key(item), this.counter++);

  sortByMRU = (items) => {
    const [known, unknown] = this.partition(items, (i) => this.rank.has(this.key(i)));
    const rank = (i) => this.rank.get(this.key(i));
    known.sort((a, b) => rank(b) - rank(a));
    return known.concat(unknown);
  };

  partition = (items, pred) => {
    const yes = [], no = [];
    for (const i of items) (pred(i) ? yes : no).push(i);
    return [yes, no];
  };
}
