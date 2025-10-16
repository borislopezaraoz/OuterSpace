// MESSAGES TO SWIFT

function ready() {
   send({ action: 'ready' });
}

function show(start) {
   send({ action: 'show', start, height: getContentHeight() });
}

function log(value) {
   send({ action: 'log', text: toLogString(value) });
}

function hide() {
   send({ action: 'hide' });
}

function focus(value) {
   send({ action: 'focus', value });
}

function saveState() {
   send({
      action: 'state',
      state: {
         titleOverrides,
         mru: mru.toObject(),
      },
   });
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
            stack: val.stack, // TODO print nicer stack, replace `134\n`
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

function getContentHeight() {
  const element = document.getElementById("tree");
  const paddingBottom = parseFloat(getComputedStyle(element).paddingBottom);
  return element.offsetTop + element.scrollHeight + paddingBottom;
};
