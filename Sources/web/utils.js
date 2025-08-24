const $ = (id) => document.getElementById(id);

const toggleClass = (el, className, flag) => el?.classList.toggle(className, flag);

// EDITING
const editElement = (element) => {
  return new Promise((resolve) => {
    const text = element.textContent;
    element.innerHTML = `<input type="text" class="prompt-input" value="${text}">`;
    const input = element.querySelector('input');
    input.focus();
    input.select();

    const finishEdit = (e, value) => {
      e.preventDefault();
      e.stopPropagation();
      element.textContent = value ?? text;
      input.removeEventListener('keydown', onKey);
      resolve(value ?? null);
    };

    const onKey = (e) => {
      if (e.key === 'Enter') finishEdit(e, input.value);
      else if (e.key === 'Escape') finishEdit(e, null);
    };

    input.addEventListener('keydown', onKey);
  });
};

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
