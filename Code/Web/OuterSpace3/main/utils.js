export const $ = (id) => document.getElementById(id);

// expands [['a','b'], value] into {a: value, b: value}
export const expandToMap = (pairs) => Object.fromEntries(pairs.flatMap(([keys, value]) => keys.map((k) => [k, value])));

export const toLogString = (value) => {
  const replacer = (_, val) => {
    if (val instanceof Map) return { type: 'Map', entries: [...val.entries()] };
    if (val instanceof Set) return { type: 'Set', values: [...val.values()] };
    if (val instanceof Error)
      return {
        message: val.message,
        name: val.name,
        stack: val.stack,
        ...val
      };
    return val;
  };

  try {
    return JSON.stringify(value, replacer, 2);
  } catch {
    return String(value);
  }
};
