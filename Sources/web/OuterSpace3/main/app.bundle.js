(() => {
  // Sources/web/OuterSpace3/main/testData.js
  var testData = [
    {
      "app-name": "GitHub Desktop",
      "window-id": 41755,
      "window-title": "GitHub Desktop",
      workspace: "task4",
      "workspace-is-focused": true
    },
    {
      "app-name": "Google Chrome",
      "window-id": 39532,
      "window-title": "Jasmine Spec Runner v5.10.0 - Google Chrome - Boris",
      workspace: "task4",
      "workspace-is-focused": true
    },
    {
      "app-name": "Google Chrome",
      "window-id": 31891,
      "window-title": "OuterSpace - Google Chrome - Boris",
      workspace: "task4",
      "workspace-is-focused": true
    },
    {
      "app-name": "Google Chrome",
      "window-id": 31894,
      "window-title": "lovable.dev - High memory usage - 899 MB - Google Chrome - Boris",
      workspace: "task3",
      "workspace-is-focused": false
    },
    {
      "app-name": "Microsoft Edge",
      "window-id": 31806,
      "window-title": "Eurostar CloudSQL migration top use cases analysis - Google Docs - Microsoft Edge - Spotify",
      workspace: "work",
      "workspace-is-focused": false
    },
    {
      "app-name": "Microsoft Edge",
      "window-id": 31803,
      "window-title": "Repository \u2013 BigQuery \u2013 Database Infrastruc\u2026 \u2013 Google Cloud console - Sleeping - Microsoft Edge - Spotify",
      workspace: "work",
      "workspace-is-focused": false
    },
    {
      "app-name": "Sublime Text",
      "window-id": 29738,
      "window-title": "example.js \u2014 OuterSpace",
      workspace: "task4",
      "workspace-is-focused": true
    },
    {
      "app-name": "Sublime Text",
      "window-id": 23414,
      "window-title": "plan.txt",
      workspace: "work",
      "workspace-is-focused": false
    },
    {
      "app-name": "iTerm2",
      "window-id": 38738,
      "window-title": "aerospace list-windows --monitor focused --json --format  | pbcopy",
      workspace: "task4",
      "workspace-is-focused": true
    }
  ];

  // Sources/web/OuterSpace3/main/Node.js
  var Node = class _Node {
    #value;
    #children = [];
    #selected = null;
    #parent = null;
    constructor(value) {
      this.#value = value;
    }
    // Public API
    get value() {
      return this.#value;
    }
    get children() {
      return this.#children;
    }
    get parent() {
      return this.#parent;
    }
    get selected() {
      return this.#selected ??= this.#children.length ? 0 : null;
    }
    get selectedChild() {
      return this.#children[this.selected] || null;
    }
    addChild(value, makeSelected = false) {
      if (value && value.constructor === _Node) {
        throw new Error("addChild expects a raw value, not a Node instance.");
      }
      const child = new _Node(value);
      child.#parent = this;
      this.#children.push(child);
      if (makeSelected) this.#selectIndex(this.#children.length - 1);
      return child;
    }
    next() {
      this.#moveSelection(1);
      return this.selectedChild;
    }
    previous() {
      this.#moveSelection(-1);
      return this.selectedChild;
    }
    select() {
      const p = this.#parent;
      if (!p) return;
      p.#selected = p.#children.indexOf(this);
    }
    /**
     * Moves the selected child to the first position in the parent.
     * Updates the selection and propagates the action recursively up the tree.
     */
    use() {
      const p = this.#parent;
      if (!p || p.selected === null) return;
      const siblings = p.#children;
      const i = p.selected;
      siblings.unshift(siblings.splice(i, 1)[0]);
      p.#selected = 0;
      p.use();
    }
    // Private helpers
    #selectIndex(index) {
      this.#selected = this.#inBounds(index) ? index : null;
    }
    #moveSelection(step) {
      const n = this.#children.length;
      if (n === 0) return;
      if (this.#selected === null) {
        this.#selected = step > 0 ? 0 : n - 1;
      } else {
        this.#selected = (this.#selected + step + n) % n;
      }
    }
    #inBounds(index) {
      return index >= 0 && index < this.#children.length;
    }
  };

  // Sources/web/OuterSpace3/main/Tree.js
  var Tree = class {
    #root;
    #cursor;
    #renderer;
    constructor(root, cursor = null) {
      this.#root = root;
      this.setCursor(cursor);
    }
    // Public API
    get root() {
      return this.#root;
    }
    get cursor() {
      return this.#cursor;
    }
    // Sets a renderer callback that will be called on every render.
    setRenderer(renderer) {
      this.#renderer = renderer;
    }
    // Sets the cursor to a specific node.
    // If no cursor is provided and no current cursor exists, it defaults to the root's first child.
    // Throws if the node is not in the tree.
    setCursor(cursor) {
      if (!this.#cursor && !cursor) this.#cursor = this.#root?.selectedChild;
      else if (!cursor || cursor === this.#root) {
      } else if (!this.#isInTree(cursor)) throw new Error("Cursor must be inside the tree.");
      else {
        this.#cursor = cursor;
        this.#cursor.select();
      }
      this.render();
    }
    // Calls the renderer callback, if any.
    render() {
      if (this.#renderer) this.#renderer(this);
    }
    // Moves the cursor to its parent node.
    parent() {
      this.setCursor(this.#cursor?.parent);
    }
    // Moves the cursor into its selected child (or first child if none selected).
    into() {
      this.setCursor(this.#cursor?.selectedChild);
    }
    // Moves the cursor to the next sibling of its parent.
    next() {
      this.setCursor(this.#cursor?.parent?.next());
    }
    // Moves the cursor to the previous sibling of its parent.
    previous() {
      this.setCursor(this.#cursor?.parent?.previous());
    }
    // Calls `use()` on the current cursor node, applies changes, and renders.
    useCursor() {
      this.#cursor.use();
      this.render();
      return this.#cursor;
    }
    // Returns an array of nodes from the root to the current cursor.
    // Excludes the root itself.
    pathToCursor() {
      if (!this.#cursor || this.#cursor === this.#root) return [];
      const path = [];
      let node = this.#cursor;
      while (node && node !== this.#root) {
        path.unshift(node);
        node = node.parent;
      }
      return path;
    }
    // Private helpers
    // Checks if a node is part of this tree (connected to root).
    #isInTree(node) {
      if (!node) return true;
      let n = node;
      while (n) {
        if (n === this.#root) return true;
        n = n.parent;
      }
      return false;
    }
  };

  // Sources/web/OuterSpace3/main/buildTree.js
  function buildTree(items, focusedWindowID = null) {
    const root = new Node({ kind: "root" });
    const workspaceMap = /* @__PURE__ */ new Map();
    let focusedNode = null;
    for (const item of items) {
      const { workspace: wsID, "workspace-is-focused": wsFocused, "window-id": winID } = item;
      let wsNode = workspaceMap.get(wsID);
      if (!wsNode) {
        wsNode = root.addChild(createWorkspace(wsID), wsFocused);
        workspaceMap.set(wsID, wsNode);
      }
      const winNode = wsNode.addChild(createWindow(item), winID === focusedWindowID);
      if (winID === focusedWindowID) focusedNode = winNode;
    }
    return new Tree(root, focusedNode);
  }
  var createWorkspace = (workspace) => ({ kind: "workspace", id: workspace });
  var createWindow = ({ "window-id": id, "window-title": title, "app-name": appName }) => ({
    kind: "window",
    id,
    title,
    appName
  });

  // Sources/web/OuterSpace3/main/renderTree.js
  function renderTree(tree2, container, renderNode2 = (node) => node.value.kind) {
    container.innerHTML = "";
    const wrapper = create("div", "tree");
    let node = tree2.root;
    while (node && node.children.length > 0) {
      const levelEl = create("div", "level");
      node.children.forEach((child, idx) => {
        const nodeEl = create("div", "node");
        nodeEl.innerHTML = renderNode2(child);
        if (node.selected === idx) nodeEl.classList.add("selected");
        if (child === tree2.cursor) nodeEl.classList.add("cursor");
        levelEl.appendChild(nodeEl);
      });
      wrapper.appendChild(levelEl);
      node = node.selectedChild;
    }
    container.appendChild(wrapper);
  }
  function create(tag, className = "") {
    const el = document.createElement(tag);
    if (className) el.className = className;
    return el;
  }

  // Sources/web/OuterSpace3/main/keyboard.js
  var expandToMap = (pairs) => Object.fromEntries(pairs.flatMap(([keys, value]) => keys.map((k) => [k, value])));
  var keyBindings = expandToMap([
    [["ArrowUp", "k", "KeyK"], (tree2) => tree2?.previous()],
    [["ArrowDown", "j", "KeyJ"], (tree2) => tree2?.next()],
    [["ArrowLeft", "h", "KeyH"], (tree2) => tree2?.parent()],
    [["ArrowRight", "l", "KeyL"], (tree2) => tree2?.into()],
    [[" ", "Enter"], (tree2) => focusSelectedNode(tree2)]
  ]);
  var _keydownHandler;
  var enableKeyboard = (tree2) => {
    if (!tree2) return;
    _keydownHandler = replaceEventListener("keydown", _keydownHandler, (e) => {
      const action = keyBindings[e.altKey ? e.code : e.key];
      if (action) {
        e.preventDefault();
        action(tree2);
      }
    });
  };
  var replaceEventListener = (type, oldHandler, newHandler) => {
    document.removeEventListener(type, oldHandler);
    document.addEventListener(type, newHandler);
    return newHandler;
  };
  var focusSelectedNode = (tree2) => {
    const node = tree2?.useCursor();
  };

  // Sources/web/OuterSpace3/main/app.js
  var $ = (id) => document.getElementById(id);
  function renderNode({ value: v }) {
    return v.kind === "workspace" ? v.id : v.kind === "window" ? v.title : "<unknown>";
  }
  var tree = buildTree(testData, 29738);
  tree.setRenderer((t) => renderTree(t, $("tree"), renderNode));
  tree.render();
  enableKeyboard(tree);
  var send = (message) => {
    window.webkit?.messageHandlers?.sendMessageToSwift?.postMessage(message);
    console.log(message);
  };
  var toLogString = (value) => {
    const replacer = (_, val) => {
      if (val instanceof Map) return { type: "Map", entries: [...val.entries()] };
      if (val instanceof Set) return { type: "Set", values: [...val.values()] };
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
  var log = (value) => send({ action: "log", text: toLogString(value) });
  window.receiveMessageFromSwift = (msg) => {
    log("message received");
  };
})();
//# sourceMappingURL=app.bundle.js.map
