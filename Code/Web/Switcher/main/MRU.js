function MRU({ ranks = {}, tick = 0 } = {}) {
  return {
    use: key => key && (ranks[key] = tick++),
    comparator: (a, b) => (ranks[b] ?? -1) - (ranks[a] ?? -1),
    toJSON: () => ({ ranks: { ...ranks }, tick }),
  };
}
