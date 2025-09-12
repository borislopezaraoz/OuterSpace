const $ = (id) => document.getElementById(id);

// expands [['a','b'], value] into {a: value, b: value}
const expandToMap = (pairs) => Object.fromEntries(pairs.flatMap(([keys, value]) => keys.map((k) => [k, value])));

// convert any value to a string suitable for logging
const toLogString = (value) => {
   if (value instanceof Error) return value.stack || value.message;
   if (typeof value === 'string') return value;
   try {
      return JSON.stringify(value, null, 2);
   } catch {
      return String(value);
   }
};
