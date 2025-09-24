import Node from '../main/Node.js';
import Tree from '../main/Tree.js';

describe('Tree', () => {
  let root, tree, c1, c2, c3;

  beforeEach(() => {
    root = new Node('root');
    c1 = root.addChild('c1');
    c2 = root.addChild('c2');
    c3 = root.addChild('c3');
    tree = new Tree(root); // cursor defaults to root.selectedChild or root
  });

  it('initializes with root and defaults cursor to first selectable child', () => {
    expect(tree.root).toBe(root);
    expect(tree.cursor).toBe(root.selectedChild || root);
  });

  it('can set and get the cursor', () => {
    tree.setCursor(c2);
    expect(tree.cursor).toBe(c2);

    // setting to null or root (no-op)
    tree.setCursor(null);
    expect(tree.cursor).toBe(c2);
    tree.setCursor(root);
    expect(tree.cursor).toBe(c2);
  });

  it('throws if cursor is outside the tree', () => {
    const external = new Node('external');
    expect(() => tree.setCursor(external)).toThrowError('Cursor must be inside the tree.');
  });

  it('cursor cannot move to root', () => {
    tree.setCursor(c1);
    tree.parent();
    expect(tree.cursor).toBe(c1);
  });

  it('moves cursor into selected child', () => {
    const sub = c1.addChild('sub');
    tree.setCursor(c1);
    tree.into();
    expect(tree.cursor).toBe(sub);
  });

  it('next() moves cursor to next sibling of parent', () => {
    tree.setCursor(c1);
    tree.next();
    expect(tree.cursor.value).toEqual('c2');

    tree.setCursor(c2);
    tree.next();
    expect(tree.cursor.value).toEqual('c3');
  });

  it('previous() moves cursor to previous sibling of parent', () => {
    tree.setCursor(c2);
    tree.previous();
    expect(tree.cursor.value).toEqual('c1');

    tree.setCursor(c3);
    tree.previous();
    expect(tree.cursor.value).toEqual('c2');
  });

  it('useCursor() calls use() and renders', () => {
    let renderedNode = null;
    tree.setRenderer((t) => { renderedNode = t.cursor; });

    tree.setCursor(c2);
    const used = tree.useCursor();

    expect(used.value).toEqual('c2');
    expect(c2.parent.children[0]).toBe(c2); // moved to first child
    expect(renderedNode.value).toEqual('c2');
  });

  it('pathToCursor returns array from root to cursor', () => {
    const sub = c1.addChild('sub');
    tree.setCursor(sub);

    const path = tree.pathToCursor();
    expect(path.length).toBe(2);
    expect(path[0].value).toEqual('c1');
    expect(path[1].value).toEqual('sub');
  });

  it('pathToCursor returns array', () => {
    tree.setCursor(root);
    expect(tree.pathToCursor()).toEqual([c1]);
  });

  it('handles nodes without children gracefully', () => {
    tree.setCursor(c3); // leaf node, no children
    tree.into();         // should remain the same
    expect(tree.cursor.value).toEqual('c3');
  });

  it('handles cursor at null gracefully', () => {
    const tree2 = new Tree(root, null);
    expect(tree2.cursor).toBe(root.selectedChild || root);
  });
});
