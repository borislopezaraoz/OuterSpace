import Node from '../src/Node.js';
import Tree from '../src/Tree.js';

describe('Tree', () => {
  let root, ws1, ws2, w1a, w1b, w2a;

  beforeEach(() => {
    root = new Node({ kind: 'root' });
    ws1 = root.addChild({ kind: 'workspace', id: 'w1' }, true);
    ws2 = root.addChild({ kind: 'workspace', id: 'w2' });
    w1a = ws1.addChild({ kind: 'window', id: 'w1a' }, true);
    w1b = ws1.addChild({ kind: 'window', id: 'w1b' });
    w2a = ws2.addChild({ kind: 'window', id: 'w2a' });
  });

  it('initializes cursor at the first selected child (never root)', () => {
    const tree = new Tree(root);
    tree.setCursor(ws1);
    expect(tree.cursor).toBe(ws1);
    expect(tree.cursor).not.toBe(root);
  });

  it('moves into selected child, or first child if none selected', () => {
    const tree = new Tree(root);
    tree.into();
    expect(tree.cursor).toBe(w1a);

    ws1._unselect();
    tree.setCursor(ws1);
    tree.into();
    expect(tree.cursor).toBe(ws1.firstChild); // fallback to first child
  });

  it('moves parent (but never to root)', () => {
    const tree = new Tree(root);
    tree.into(); // ws1 -> w1a
    tree.parent();
    expect(tree.cursor).toBe(ws1);

    tree.parent();
    expect(tree.cursor).toBe(ws1); // cannot move to root
  });

  it('cycles next/previous among siblings', () => {
    const tree = new Tree(root);
    tree.setCursor(ws1);

    tree.next();
    expect(tree.cursor).toBe(ws2);

    tree.previous();
    expect(tree.cursor).toBe(ws1);
  });

  it('updates cursor when cycling windows inside a workspace', () => {
    const tree = new Tree(root);
    tree.into(); // into ws1 -> w1a

    tree.next(); // next window
    expect(tree.cursor).toBe(w1b);

    tree.previous(); // back to w1a
    expect(tree.cursor).toBe(w1a);
  });

  it('pathToCursor returns full path from root to cursor, excluding root', () => {
    const tree = new Tree(root);
    tree.setCursor(ws1);
    tree.into(); // ws1 -> w1a
    expect(tree.pathToCursor()).toEqual([ws1, w1a]);
  });
});
