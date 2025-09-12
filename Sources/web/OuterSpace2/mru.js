// Most recently used algorihtm
class MRU {
  ranking = new Map(); // key → rank (higher = newer)
  counter = 0; // increasing counter

  use = (key) => this.ranking.set(key, this.counter++);

  sort = (items, attr) => {
    const [known, unknown] = this.partition(items, (item) => this.ranking.has(item[attr]));
    const rank = (item) => this.ranking.get(item[attr]);
    known.sort((a, b) => rank(b) - rank(a));
    return known.concat(unknown);
  };

  partition = (items, pred) => {
    const yes = [], no = [];
    for (const i of items) (pred(i) ? yes : no).push(i);
    return [yes, no];
  };
}
