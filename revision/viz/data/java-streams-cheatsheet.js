// Animations of the streams notes. See ../notes.js for the shapes.
(function () {
  const arr = (name, vals, cls, marks) => ({ type: 'array', name, vals, cls: cls || {}, marks: marks || [], ix: false });
  const src = [5, 1, 4, 2], box = (...v) => arr('waiting inside sorted()', [v[0] ?? '', v[1] ?? '', v[2] ?? '']), res = (...v) => arr('result', [v[0] ?? '', v[1] ?? '', v[2] ?? '']);
  const one = (i, gone, next) => arr('source', src, Object.fromEntries(gone.map(k => [k, 'gone'])), i < 0 ? [] : [{ i, label: next || 'read', c: 'l' }]);

  const T = (list) => ({ type: 'ntree', name: 'fork, then join', nodes: list.map(([id, label, parent, cls, sub]) => ({ id, label, parent, cls, sub })) });
  const orders = [['pen', 'ink'], ['cup'], ['bag', 'map']], heads = ['A', 'B', 'C'];
  const lists = (name, k, rows) => ({ type: 'buckets', name, rows: rows || orders, heads, arrow: '', emptyText: 'empty', rowCls: k < 0 ? {} : { [k]: 'on-l' } }), out = (...v) => arr('one flat stream', Array.from({ length: 5 }, (_, i) => v[i] ?? ''));

  registerAnim({
    'sorted-stage': {
      title: 'filter and map work one by one, sorted() has to wait',
      code: ['List.of(5, 1, 4, 2).stream()', '    .filter(n -> n > 1)', '    .sorted()', '    .map(n -> n * 10)', '    .toList();'],
      steps: [
        { panels: [one(-1, []), box(), res()], line: 0, msg: '`filter` and `map` are **stateless**: each element passes alone. `sorted` is **stateful**: it cannot let anything go before it has seen everything.' },
        { panels: [one(0, []), box(5), res()], line: [1, 2], msg: '5 passes the filter and is kept inside `sorted`. `map` has not seen it yet.' },
        { panels: [one(1, [1]), box(5), res()], line: 1, msg: '1 is dropped by the filter.' },
        { panels: [one(2, [1]), box(5, 4), res()], line: [1, 2], msg: '4 has to wait as well. It may not be the smallest.' },
        { panels: [one(3, [1]), box(5, 4, 2), res()], line: [1, 2], msg: '2 is the last element. Only now can `sorted` do its work.' },
        { panels: [one(-1, [1]), box(2, 4, 5), res()], line: 2, msg: 'The whole buffer is sorted at once. On a huge stream this buffer is the memory cost; on an infinite stream it never ends.' },
        { panels: [one(-1, [1]), box('', 4, 5), res(20)], line: [3, 4], msg: 'From here on it is one by one again: 2 becomes 20.' },
        { panels: [one(-1, [1]), box(), res(20, 40, 50)], line: 4, ok: true, msg: 'The rest follows. Put `filter` **before** `sorted`, so that less has to wait and be sorted.' }
      ]
    },
    parallel: {
      title: 'A parallel stream splits the work and joins the results',
      code: ['int sum = IntStream.rangeClosed(1, 8)', '    .parallel()', '    .sum();'],
      steps: [
        { panels: [T([['r', '1..8', null, 'on-l']])], line: 0, vars: { sum: '–' }, msg: 'The numbers 1 to 8 are one piece of work.' },
        { panels: [T([['r', '1..8', null], ['a', '1..4', 'r', 'on-l'], ['b', '5..8', 'r', 'on-l']])], line: 1, vars: { sum: '–' }, msg: 'The source is split in two halves. A range or an ArrayList splits cheaply, a LinkedList does not.' },
        { panels: [T([['r', '1..8', null], ['a', '1..4', 'r'], ['b', '5..8', 'r'], ['c', '1..2', 'a', 'on-l', 'main'], ['d', '3..4', 'a', 'on-r', 'worker 1'], ['e', '5..6', 'b', 'on-a', 'worker 2'], ['f', '7..8', 'b', 'on-hit', 'worker 3']])], line: 1, vars: { sum: '–' }, msg: 'Split again. The pieces are worked on by threads of the **common ForkJoinPool**, and the calling thread helps.' },
        { panels: [T([['r', '1..8', null], ['a', '1..4', 'r'], ['b', '5..8', 'r'], ['c', '3', 'a', 'on-l', 'main'], ['d', '7', 'a', 'on-r', 'worker 1'], ['e', '11', 'b', 'on-a', 'worker 2'], ['f', '15', 'b', 'on-hit', 'worker 3']])], line: 2, vars: { sum: '–' }, msg: 'Every thread adds up its own piece. They finish in any order.' },
        { panels: [T([['r', '1..8', null], ['a', '10', 'r', 'win'], ['b', '26', 'r', 'win'], ['c', '3', 'a'], ['d', '7', 'a'], ['e', '11', 'b'], ['f', '15', 'b']])], line: 2, vars: { sum: '–' }, msg: 'The partial results are joined. This is only right because addition is **associative**: the grouping does not matter.' },
        { panels: [T([['r', '36', null, 'on-hit'], ['a', '10', 'r'], ['b', '26', 'r'], ['c', '3', 'a'], ['d', '7', 'a'], ['e', '11', 'b'], ['f', '15', 'b']])], line: 2, ok: true, vars: { sum: 36 }, msg: '36. For eight numbers the splitting costs far more than the adding. Parallel pays off with much data and real work per element.' }
      ]
    },
    reduce: {
      title: 'reduce() folds all elements into one value',
      code: ['int total = Stream.of(3, 1, 4, 2)', '    .reduce(0, (acc, n) -> acc + n);'],
      steps: [[-1, 0, 'The identity `0` is the first value of `acc`. It is also the answer for an empty stream.'], [0, 3, 'acc = 0 + 3.'], [1, 4, 'acc = 3 + 1. The old result goes in on the left, the next element on the right.'], [2, 8, 'acc = 4 + 4.'], [3, 10, 'acc = 8 + 2. No element is left, so 10 is the result. Without an identity, `reduce` returns an `Optional`.']].map(([i, acc, msg], k) => ({
        panels: [arr('stream', [3, 1, 4, 2], Object.fromEntries([0, 1, 2, 3].filter(x => x < i).map(x => [x, 'gone'])), i < 0 ? [] : [{ i, label: 'n', c: 'r' }]), arr('acc', [acc], { 0: k === 4 ? 'on-hit' : 'on-l' })], line: k ? 1 : [0, 1], ok: k === 4, vars: { acc, n: i < 0 ? '–' : [3, 1, 4, 2][i] }, msg
      }))
    },
    flatmap: {
      title: 'map() keeps the boxes, flatMap() empties them',
      sub: 'Three orders, each with a list of items.',
      code: ['orders.stream()', '    .map(o -> o.items())      // Stream<List<String>>', 'orders.stream()', '    .flatMap(o -> o.items().stream())', '    .toList();                // List<String>'],
      steps: [
        { panels: [lists('orders and their items', -1), out()], line: 0, msg: 'Each order holds its own list.' },
        { panels: [lists('after map: 3 lists', -1), out()], line: [0, 1], msg: 'With `map` one order becomes one list. You get **3 elements**, and each of them is still a list.' },
        { panels: [lists('orders and their items', 0, [[], ['cup'], ['bag', 'map']]), out('pen', 'ink')], line: 3, msg: '`flatMap` opens the first list and puts its items straight into the result stream.' },
        { panels: [lists('orders and their items', 1, [[], [], ['bag', 'map']]), out('pen', 'ink', 'cup')], line: 3, msg: 'The second order gives one item.' },
        { panels: [lists('orders and their items', 2, [[], [], []]), out('pen', 'ink', 'cup', 'bag', 'map')], line: [3, 4], ok: true, msg: '**5 elements**, no lists left. One in, zero or more out: that is `flatMap`. An empty list adds nothing.' }
      ]
    }
  });
})();
