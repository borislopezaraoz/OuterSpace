// Most recently used algorihtm
class MRU {
  ranking = new Map(); // key → rank (higher = newer)
  counter = 0; // increasing counter

  constructor(key) {
    this.key = key;
  }

  use = (item) => this.ranking.set(item[this.key], this.counter++);

  sort = (items) => {
    const [known, unknown] = this.partition(items, (item) => this.ranking.has(item[this.key]));
    const rank = (item) => this.ranking.get(item[this.key]);
    known.sort((a, b) => rank(b) - rank(a));
    return known.concat(unknown);
  };

  partition = (items, pred) => {
    const yes = [], no = [];
    for (const i of items) (pred(i) ? yes : no).push(i);
    return [yes, no];
  };
}
