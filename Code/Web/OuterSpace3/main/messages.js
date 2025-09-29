// MESSAGES TO SWIFT

function show() {
   send({ action: 'show' });
}

function log(value) {
   console.log(value);
   send({ action: 'log', text: toLogString(value) });
}

// TODO rename hide
function exit() {
   send({ action: 'exit' });
}

function focus(node) {
   send({ action: 'focus', value: node.value });
}

// HELPERS

function send(message) {
   window.webkit?.messageHandlers?.sendMessageToSwift?.postMessage(message);
   console.log(message);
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
