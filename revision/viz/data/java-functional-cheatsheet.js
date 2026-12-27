// Animations of the functional programming notes. See ../notes.js for the shapes.
(function () {
  const v = (name, value) => ({ name, value }), r = (name, ref) => ({ name, ref });
  const line = (first, second) => ({ w: 820, h: 200, nodes: [
    { id: 'in', label: 'Input', sub: '3', kind: 'client', x: 80, y: 100 }, { id: 'a', label: first[0], sub: first[1], kind: 'service', x: 300, y: 100, w: 130 }, { id: 'b', label: second[0], sub: second[1], kind: 'worker', x: 530, y: 100, w: 130 }, { id: 'out', label: 'Result', sub: '?', kind: 'client', x: 750, y: 100 }], edges: [['in', 'a'], ['a', 'b'], ['b', 'out']] });
  const f = ['f', 'x + 2'], g = ['g', 'x * 10'];
  const heads = ['even?', 'big?', 'both'], nums = [3, 8, 12, 20], dash = '·';
  const grid = (rows, cls) => ({ type: 'grid', name: 'isEven.and(isBig)', rowHeads: nums.map(String), colHeads: heads, rows, cls: cls || {} }), E = [dash, dash, dash];
  const fn = (id, text, fields) => ({ id, type: text, fields: fields.length ? fields : [v('captures', 'nothing')] }), M = vars => [{ frame: 'main', vars }];

  registerAnim({
    compose: {
      title: 'andThen and compose: same functions, other order',
      flows: [
        { name: 'f.andThen(g)', title: 'f.andThen(g).apply(3)', diagram: line(f, g), steps: [
          { title: 'Read it from left to right', text: '`f.andThen(g)` builds a **new function**. Nothing has run yet.', on: ['a', 'b'] },
          { title: 'f goes first', text: '3 enters `f`, which adds 2.', on: ['a'], dots: [{ from: 'in', to: 'a', label: '3' }] },
          { title: 'g gets the result of f', text: 'The 5 is handed on to `g`, which multiplies by 10.', on: ['b'], dots: [{ from: 'a', to: 'b', label: '5' }] },
          { title: '50 comes out', text: '(3 + 2) * 10 = **50**.', on: ['out'], set: { out: { sub: '50' } }, dots: [{ from: 'b', to: 'out', label: '50', kind: 'res' }] }
        ] },
        { name: 'f.compose(g)', title: 'f.compose(g).apply(3)', diagram: line(g, f), steps: [
          { title: 'Read it from right to left', text: '`f.compose(g)` means f **after** g, like f(g(x)) in maths.', on: ['a', 'b'] },
          { title: 'g goes first', text: '3 enters `g`, which multiplies by 10.', on: ['a'], dots: [{ from: 'in', to: 'a', label: '3' }] },
          { title: 'f gets the result of g', text: 'The 30 is handed on to `f`, which adds 2.', on: ['b'], dots: [{ from: 'a', to: 'b', label: '30' }] },
          { title: '32 comes out', text: '(3 * 10) + 2 = **32**. Same two functions, other result.', on: ['out'], set: { out: { sub: '32' } }, dots: [{ from: 'b', to: 'out', label: '32', kind: 'res' }] }
        ] }
      ]
    },
    predicates: {
      title: 'and() stops as soon as the answer is known',
      code: ['Predicate<Integer> isEven = n -> n % 2 == 0;', 'Predicate<Integer> isBig  = n -> n > 10;', '', 'Stream.of(3, 8, 12, 20)', '    .filter(isEven.and(isBig))', '    .toList();   // [12, 20]'],
      steps: [
        { panels: [grid([E, E, E, E])], line: [0, 1], msg: 'Two small tests. `isEven.and(isBig)` joins them into one new `Predicate`.' },
        { panels: [grid([['no', dash, 'no'], E, E, E], { '0,0': 'on-r', '0,2': 'gone' })], line: 4, msg: '3 is odd. The answer is already `false`, so `isBig` is **never called**. This is the same short cut as `&&`.' },
        { panels: [grid([['no', dash, 'no'], ['yes', 'no', 'no'], E, E], { '1,0': 'on-a', '1,1': 'on-r', '1,2': 'gone' })], line: 4, msg: '8 is even, so the second test has to run. It is not above 10.' },
        { panels: [grid([['no', dash, 'no'], ['yes', 'no', 'no'], ['yes', 'yes', 'yes'], E], { '2,0': 'on-a', '2,1': 'on-a', '2,2': 'on-hit' })], line: 4, msg: '12 passes both.' },
        { panels: [grid([['no', dash, 'no'], ['yes', 'no', 'no'], ['yes', 'yes', 'yes'], ['yes', 'yes', 'yes']], { '2,2': 'on-hit', '3,0': 'on-a', '3,1': 'on-a', '3,2': 'on-hit' })], line: [4, 5], ok: true, msg: '20 passes too. `or()` stops at the first `true`, and `negate()` turns the answer around. Put the cheap test first.' }
      ]
    },
    currying: { stages: [{
      title: 'Currying: each call remembers one argument',
      code: `import java.util.function.Function;

public class Main {
    public static void main(String[] args) {
        Function<Integer, Function<Integer, Integer>> add = a -> b -> a + b;
        Function<Integer, Integer> add5 = add.apply(5);
        System.out.println(add5.apply(3));
        System.out.println(add5.apply(10));
        System.out.println(add.apply(1).apply(2));
    }
}`,
      steps: [
        { line: 5, text: '`add` takes one number and returns **another function**. It has captured nothing yet.', stack: M([r('add', 'add')]), heap: [fn('add', 'a -> b -> a + b', [])], out: '' },
        { line: 6, text: '`apply(5)` does not add. It returns a new function that remembers `a = 5`.', stack: M([r('add', 'add'), r('add5', 'five')]), heap: [fn('add', 'a -> b -> a + b', []), fn('five', 'b -> a + b', [v('a', 5)])] },
        { line: 7, text: 'Now the second argument arrives: 5 + 3 = 8.', stack: M([r('add', 'add'), r('add5', 'five')]).concat([{ frame: 'add5', vars: [v('b', 3)] }]), out: '8\n' },
        { line: 8, text: 'The same function works again. `a` is still 5. This is **partial application**.', stack: M([r('add', 'add'), r('add5', 'five')]).concat([{ frame: 'add5', vars: [v('b', 10)] }]), out: '8\n15\n' },
        { line: 9, text: 'Both calls in one line. `apply(1)` makes a second function with its own `a`. After the line nobody refers to it.', stack: M([r('add', 'add'), r('add5', 'five')]), heap: [fn('add', 'a -> b -> a + b', []), fn('five', 'b -> a + b', [v('a', 5)]), Object.assign(fn('one', 'b -> a + b', [v('a', 1)]), { gone: true })], out: '8\n15\n3\n' }
      ]
    }] }
  });
})();
