function $(id) {
  return document.getElementById(id);
}

function toLogString(value) {
  function replacer(_, val) {
    if (val instanceof Map) return { type: 'Map', entries: [...val.entries()] };
    if (val instanceof Set) return { type: 'Set', values: [...val.values()] };
    if (val instanceof Error)
      return {
        message: val.message,
        name: val.name,
        stack: val.stack,
        ...val,
      };
    return val;
  }

  try {
    return JSON.stringify(value, replacer, 2);
  } catch {
    return String(value);
  }
}
