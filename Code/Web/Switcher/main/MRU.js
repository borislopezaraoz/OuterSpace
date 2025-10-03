const MRU = () => {
  const ranks = new Map();
  let tick = 0;

  return {
    // Record usage (newest = highest rank)
    use: key => key != null && ranks.set(key, tick++),

    // Comparator by MRU (newest first), 0 if undecided
    comparator: (a, b) => (ranks.get(b) ?? -1) - (ranks.get(a) ?? -1)
  };
};