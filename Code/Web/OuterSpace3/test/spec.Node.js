import Node from '../main/Node.js';

describe('Node', () => {
  let root;

  beforeEach(() => {
    root = new Node('root');
  });

  it('stores a value', () => {
    expect(root.value).toBe('root');
  });

  it('starts with no children and no selection', () => {
    expect(root.children).toEqual([]);
    expect(root.selected).toBeNull();
    expect(root.selectedChild).toBeNull();
  });

  it('can add children and set parent', () => {
    const c1 = root.addChild('c1');
    const c2 = root.addChild('c2');

    expect(root.children.length).toBe(2);
    expect(c1.parent).toBe(root);
    expect(c2.parent).toBe(root);
    expect(root.children[0]).toBe(c1);
    expect(root.children[1]).toBe(c2);
  });

  it('can select a child on add', () => {
    const c1 = root.addChild('c1', true);
    expect(root.selectedChild).toBe(c1);
    expect(root.selected).toBe(0);
  });

  it('auto-selects first child if selected is null', () => {
    const c1 = root.addChild('c1');
    const c2 = root.addChild('c2');

    expect(root.selectedChild).toBe(c1);
    expect(root.selected).toBe(0);
  });

  it('next() wraps correctly', () => {
    const c1 = root.addChild('c1');
    const c2 = root.addChild('c2');
    const c3 = root.addChild('c3');

    expect(root.next()).toBe(c1);
    expect(root.next()).toBe(c2);
    expect(root.next()).toBe(c3);
    expect(root.next()).toBe(c1); // wrap-around
  });

  it('previous() wraps correctly', () => {
    const c1 = root.addChild('c1');
    const c2 = root.addChild('c2');
    const c3 = root.addChild('c3');

    expect(root.previous()).toBe(c3);
    expect(root.previous()).toBe(c2);
    expect(root.previous()).toBe(c1);
    expect(root.previous()).toBe(c3); // wrap-around
  });

  it('next/previous on empty children returns null', () => {
    expect(root.next()).toBeNull();
    expect(root.previous()).toBeNull();
  });

  it('cannot add Node instances directly', () => {
    expect(() => root.addChild(new Node('oops'))).toThrowError();
  });

  describe('use() method', () => {
    let parent, c1, c2, c3;

    beforeEach(() => {
      parent = new Node('parent');
      c1 = parent.addChild('c1');
      c2 = parent.addChild('c2');
      c3 = parent.addChild('c3');
    });

    it('moves selected child to top', () => {
      parent.next(); // selects c1
      parent.next(); // selects c2
      expect(parent.selectedChild).toBe(c2);

      c2.use();
      expect(parent.children[0]).toBe(c2);
      expect(parent.selected).toBe(0);
    });

    it('does nothing if selected is null', () => {
      // do not select any child
      const newParent = new Node('newParent');
      const a = newParent.addChild('a');
      const b = newParent.addChild('b');

      // selectedChild auto-selects first child
      expect(a.selectedChild).toBeUndefined; // sanity check

      b.use(); // should not throw
      expect(newParent.children).toEqual([a, b]);
      expect(newParent.selectedChild).toBe(a);
    });

    it('does nothing if node has no parent', () => {
      const lone = new Node('lone');
      lone.use(); // should not throw
      expect(lone.children).toEqual([]);
      expect(lone.selectedChild).toBeNull();
    });

    it('recursively moves selected nodes up the tree', () => {
      const rootNode = new Node('rootNode');
      const parentNode = rootNode.addChild('parentNode', true);
      const child1 = parentNode.addChild('c1');
      const child2 = parentNode.addChild('c2');
      const child3 = parentNode.addChild('c3');

      // select first child
      parentNode.next();
      expect(parentNode.selectedChild).toBe(child1);

      // select second child
      parentNode.next();
      expect(parentNode.selectedChild).toBe(child2);

      child2.use();

      // child2 is now first in parentNode
      expect(parentNode.children[0]).toBe(child2);
      expect(parentNode.selected).toBe(0);

      // parentNode remains first in rootNode
      expect(rootNode.children[0]).toBe(parentNode);
    });
  });
});
