// Animations of the Angular notes. See ../notes.js for the shapes.
(function () {
  const n = (id, label, sub, kind, x, y, w) => ({ id, label, sub, kind, x, y, w: w || 140 }), d = (from, to, label, kind) => ({ from, to, label, kind });
  const flow = { w: 820, h: 320, nodes: [n('p', 'Parent', 'count = 1', 'service', 410, 70, 150), n('a', 'Child A', '@Input count = 1', 'client', 190, 245, 170), n('b', 'Child B', '@Input count = 1', 'client', 630, 245, 170)], edges: [['p', 'a'], ['p', 'b']] };
  const inj = { w: 840, h: 330, nodes: [n('c1', 'CartPage', 'component', 'client', 100, 80), n('c2', 'Header', 'component', 'client', 100, 250), n('i', 'Root injector', 'empty', 'lb', 410, 165, 160), n('s', 'CartService', 'not created', 'service', 710, 165, 150)], edges: [['c1', 'i'], ['c2', 'i'], ['i', 's']] };
  const search = { w: 860, h: 300, nodes: [n('k', 'Search box', '', 'client', 90, 150), n('m', 'switchMap', 'no request yet', 'lb', 340, 150, 150), n('s', 'Server', '', 'service', 620, 70), n('v', 'List', 'empty', 'client', 620, 235)], edges: [['k', 'm'], ['m', 's'], ['m', 'v']] };
  const guard = { w: 860, h: 300, nodes: [n('l', 'Link', '/admin', 'client', 90, 150, 120), n('r', 'Router', '', 'lb', 310, 150), n('g', 'authGuard', 'logged in?', 'key', 540, 60), n('a', 'AdminPage', 'not loaded', 'service', 760, 150), n('o', 'LoginPage', '', 'client', 540, 245)], edges: [['l', 'r'], ['r', 'g'], ['r', 'a'], ['r', 'o']] };
  const tree = c => ({ type: 'ntree', name: 'component tree', nodes: [['app', 'App'], ['nav', 'Nav', 'app'], ['list', 'List', 'app', 'OnPush'], ['menu', 'Menu', 'nav'], ['i1', 'Item 1', 'list'], ['i2', 'Item 2', 'list']].map(([id, label, parent, sub]) => ({ id, label, parent, sub, cls: c[id] })) });

  registerAnim({
    'component-flow': { title: 'Data goes down, events go up', flows: [{ name: 'Input and Output', title: 'A click in child A changes both children', diagram: flow, steps: [
      { title: 'Down with @Input', text: 'The parent owns `count` and hands it to both children: `[count]="count"`.', on: ['p'], dots: [d('p', 'a', '1'), d('p', 'b', '1')] },
      { title: 'Up with @Output', text: 'Somebody clicks in child A. It does not change `count` itself, it only reports: `add.emit()`.', on: ['a'], dots: [d('a', 'p', '(add)', 'evt')] },
      { title: 'The owner changes the data', text: 'The parent listens with `(add)="count = count + 1"`.', on: ['p'], set: { p: { sub: 'count = 2' } } },
      { title: 'Down again', text: 'Both children get the new value. There is **one owner**, so they can never disagree.', on: ['a', 'b'], set: { p: { sub: 'count = 2' }, a: { sub: '@Input count = 2' }, b: { sub: '@Input count = 2' } }, dots: [d('p', 'a', '2'), d('p', 'b', '2')] }
    ] }] },
    injector: { title: 'One service, shared by everybody who asks', flows: [{ name: 'Injection', title: 'Two components want CartService', diagram: inj, steps: [
      { title: 'Only a recipe', text: '`providedIn: \'root\'` tells the root injector how to create the service. It does not exist yet.', on: ['i'] },
      { title: 'The first one asks', text: '`CartPage` asks for it, and now the injector creates it.', on: ['c1', 's'], set: { i: { sub: '1 service' }, s: { sub: 'created' } }, dots: [d('c1', 'i', 'CartService?'), d('i', 's', 'new'), d('i', 'c1', 'the object', 'res')] },
      { title: 'The second one gets the same object', text: '`Header` gets the object that is already there. This is how two components share data.', on: ['c2', 's'], set: { i: { sub: '1 service' }, s: { sub: 'shared' } }, dots: [d('c2', 'i', 'CartService?'), d('i', 'c2', 'same object', 'res')] },
      { title: 'If you want your own', text: 'List the service in the `providers` of a component, and that component and its children get a **separate** object.', on: ['i'], set: { i: { sub: '1 service' }, s: { sub: 'shared' } } }
    ] }] },
    switchmap: { title: 'switchMap: only the newest request counts', flows: [{ name: 'Search', title: 'The user types "a", then "ab"', diagram: search, steps: [
      { title: 'First letter', text: 'The value "a" arrives and `switchMap` starts a request.', on: ['m'], set: { m: { sub: 'waits for "a"' } }, dots: [d('k', 'm', 'a'), d('m', 's', 'GET ?q=a')] },
      { title: 'Second letter, no answer yet', text: '"ab" arrives. `switchMap` **unsubscribes** from the first request, and `HttpClient` cancels it.', on: ['m'], bad: ['s'], set: { m: { sub: 'drops "a"' } }, dots: [d('k', 'm', 'ab'), d('m', 's', 'cancel', 'err')] },
      { title: 'A new request', text: 'Now it listens only to the request for "ab".', on: ['m', 's'], set: { m: { sub: 'waits for "ab"' } }, dots: [d('m', 's', 'GET ?q=ab')] },
      { title: 'The right answer is shown', text: 'A late answer for "a" can never overwrite it. `mergeMap` keeps all requests, `concatMap` puts them in a queue, `exhaustMap` ignores new ones while one is running.', on: ['v'], set: { m: { sub: 'done' }, v: { sub: 'results for "ab"' } }, dots: [d('s', 'm', '3 results', 'res'), d('m', 'v', '3 results', 'res')] }
    ] }] },
    'change-detection': {
      title: 'Default checks everything, OnPush skips what cannot have changed',
      steps: [
        { panels: [tree({ menu: 'on-hit' })], msg: 'Somebody clicks in `Menu`. Angular does not know what the click changed, so it checks the tree from the top.' },
        { panels: [tree({ app: 'on-l', nav: 'on-l', menu: 'on-l' })], msg: 'It goes down through `App`, `Nav` and `Menu` and compares every binding with its old value.' },
        { panels: [tree({ app: 'on-l', nav: 'on-l', menu: 'on-l', list: 'on-l', i1: 'on-l', i2: 'on-l' })], msg: '**Default**: `List` and all its items are checked too, although nothing changed there. With 1,000 items you feel it.' },
        { panels: [tree({ app: 'on-l', nav: 'on-l', menu: 'on-l', list: 'gone', i1: 'gone', i2: 'gone' })], msg: '**OnPush** on `List`: its inputs are the same objects as before, so the whole branch is skipped.' },
        { panels: [tree({ app: 'on-l', list: 'on-r' })], msg: 'The trap: `items.push(x)` changes the array but not the **reference**. `List` is skipped and the screen stays old.' },
        { panels: [tree({ app: 'on-l', nav: 'on-l', menu: 'on-l', list: 'win', i1: 'win', i2: 'win' })], ok: true, msg: '`items = [...items, x]` is a new array, so `List` is checked. An event inside it, the `async` pipe or `markForCheck()` also wake it up.' }
      ]
    },
    guard: { title: 'A guard decides before the page is opened', flows: [
      { name: 'Not logged in', title: 'The guard sends you to the login', diagram: guard, steps: [
        { title: 'A click on /admin', text: 'The router finds the route and sees `canActivate: [authGuard]`.', on: ['r'], dots: [d('l', 'r', '/admin')] },
        { title: 'The guard is asked first', text: 'Nobody is logged in. It returns a `UrlTree` to `/login` instead of `true`.', on: ['g'], bad: ['g'], dots: [d('r', 'g', 'may I?'), d('g', 'r', '/login', 'err')] },
        { title: 'Login instead of admin', text: '`AdminPage` was never created. A guard is only for comfort: the **server** still has to check every request.', on: ['o'], dots: [d('r', 'o', 'open')] }
      ] },
      { name: 'Logged in', title: 'The guard lets you through', diagram: guard, steps: [
        { title: 'The same click', text: 'The guard is asked again, for every navigation.', on: ['r', 'g'], set: { g: { sub: 'logged in' } }, dots: [d('l', 'r', '/admin'), d('r', 'g', 'may I?')] },
        { title: 'true', text: 'Now there is a user, so it returns `true`.', on: ['g'], set: { g: { sub: 'logged in' } }, dots: [d('g', 'r', 'true', 'res')] },
        { title: 'The page is opened', text: 'With `loadComponent` or `loadChildren` its code is downloaded only now. That is **lazy loading**.', on: ['a'], set: { g: { sub: 'logged in' }, a: { sub: 'loaded' } }, dots: [d('r', 'a', 'open')] }
      ] }
    ] }
  });
})();
