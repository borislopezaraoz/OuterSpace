function MRU(state = { ranks: {}, tick: 0 }) {
  // Defensive fallback in case state is invalid or partial
  const ranks = { ...(state?.ranks ?? {}) };
  let tick = Number(state?.tick) || 0;

  return {
    // Record usage (newest = highest rank)
    use: key => {
      if (key) ranks[key] = tick++;
    },

    // Comparator by MRU (newest first)
    comparator: (a, b) => (ranks[b] ?? -1) - (ranks[a] ?? -1),

    // Serialize to plain object (ready for JSON)
    toJSON: () => ({ ranks: { ...ranks }, tick }),
  };
}
