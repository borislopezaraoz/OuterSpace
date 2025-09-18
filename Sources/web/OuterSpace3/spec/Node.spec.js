import Node from '../src/Node.js';

describe('Node', () => {
  let root;

  beforeEach(() => {
    root = new Node('root');
  });

  it('starts with no children and no selection', () => {
    expect(root.children.length).toBe(0);
    expect(root.getSelected()).toBeNull();
    expect(root.selected).toBeNull();
  });

  it('adds children and returns the new Node', () => {
    const a = root.addChild('A');
    const b = root.addChild('B');

    expect(root.children.length).toBe(2);
    expect(root.children[0].value).toBe('A');
    expect(root.children[1].value).toBe('B');
    expect(a.value).toBe('A');
    expect(b.value).toBe('B');
  });

  it('can add and select a child', () => {
    const a = root.addChild('A', true);
    root.addChild('B');

    expect(root.getSelected()).toBe(a);
    expect(root.selected).toBe(0);
  });

  it('only one child can be selected at a time', () => {
    root.addChild('A', true);
    const b = root.addChild('B', true);

    expect(root.getSelected()).toBe(b);
    expect(root.selected).toBe(1);
  });

  it('next selects first child when nothing is selected', () => {
    root.addChild('A');
    root.addChild('B');

    root.next();
    expect(root.getSelected().value).toBe('A');
  });

  it('previous selects last child when nothing is selected', () => {
    root.addChild('A');
    root.addChild('B');

    root.previous();
    expect(root.getSelected().value).toBe('B');
  });

  it('next cycles through children with wrap-around', () => {
    root.addChild('A');
    root.addChild('B');
    root.addChild('C');

    root.next(); // A
    root.next(); // B
    root.next(); // C
    root.next(); // wrap back to A

    expect(root.getSelected().value).toBe('A');
  });

  it('previous cycles backwards with wrap-around', () => {
    root.addChild('A');
    root.addChild('B');
    root.addChild('C');

    root.previous(); // C
    root.previous(); // B
    root.previous(); // A
    root.previous(); // wrap back to C

    expect(root.getSelected().value).toBe('C');
  });

  it('next and previous do nothing when no children', () => {
    root.next();
    root.previous();
    expect(root.getSelected()).toBeNull();
  });

  it('throws when trying to add a Node instance', () => {
    const child = new Node('X');
    expect(() => root.addChild(child)).toThrowError(
      'addChild expects a raw value, not a Node instance.'
    );
  });

  it('keeps existing selection when adding unselected children', () => {
    const a = root.addChild('A', true);
    const b = root.addChild('B');
    const c = root.addChild('C');

    expect(root.getSelected()).toBe(a);
    expect(root.selected).toBe(0);
    expect(root.children[1]).toBe(b);
    expect(root.children[2]).toBe(c);
  });

  it('selection stays null if no child is added as selected', () => {
    root.addChild('A');
    root.addChild('B');
    expect(root.getSelected()).toBeNull();
    expect(root.selected).toBeNull();
  });

  it('changing selection to a later child clears earlier selection', () => {
    const a = root.addChild('A', true);
    const b = root.addChild('B', true);

    expect(root.getSelected()).toBe(b);
    expect(root.selected).toBe(1);
    expect(root.getSelected()).not.toBe(a);
  });

  it('selection index updates correctly when multiple children are added', () => {
    root.addChild('A');
    root.addChild('B', true); // select B
    root.addChild('C');
    root.addChild('D', true); // select D

    expect(root.getSelected().value).toBe('D');
    expect(root.selected).toBe(3);
  });

});
