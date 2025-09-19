import Node from '../src/Node.js';

describe('Node', () => {
  let root;

  beforeEach(() => {
    root = new Node('root');
  });

  it('stores a value', () => {
    expect(root.value).toBe('root');
  });

  it('starts with no children and no selection', () => {
    expect(root.children.length).toBe(0);
    expect(root.selectedChild).toBeNull();
  });

  it('can add children', () => {
    const c1 = root.addChild('c1');
    const c2 = root.addChild('c2');

    expect(root.children.length).toBe(2);
    expect(root.children[0].value).toBe('c1');
    expect(root.children[1].value).toBe('c2');

    expect(c1.parent).toBe(root);
    expect(c2.parent).toBe(root);
  });

  it('can select a child on add', () => {
    const c1 = root.addChild('c1', true);
    expect(root.selectedChild).toBe(c1);
  });

  it('navigates selection with next()', () => {
    const c1 = root.addChild('c1');
    const c2 = root.addChild('c2');
    const c3 = root.addChild('c3');

    expect(root.next()).toBe(c1);
    expect(root.next()).toBe(c2);
    expect(root.next()).toBe(c3);
    expect(root.next()).toBe(c1); // wrap around
  });

  it('navigates selection with previous()', () => {
    const c1 = root.addChild('c1');
    const c2 = root.addChild('c2');
    const c3 = root.addChild('c3');

    expect(root.previous()).toBe(c3);
    expect(root.previous()).toBe(c2);
    expect(root.previous()).toBe(c1);
    expect(root.previous()).toBe(c3); // wrap around
  });

  it('ignores next/previous on empty children', () => {
    expect(root.next()).toBeNull();
    expect(root.previous()).toBeNull();
    expect(root.selectedChild).toBeNull();
  });

  it('throws if adding a Node instance directly', () => {
    expect(() => root.addChild(new Node('oops'))).toThrowError();
  });
});
