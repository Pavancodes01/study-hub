// Animations of the REST API notes. See ../notes.js for the shapes.
(function () {
  const n = (id, label, sub, kind, x, y, w) => ({ id, label, sub, kind, x, y, w: w || 140 }), d = (from, to, label, kind) => ({ from, to, label, kind });
  const path = { w: 880, h: 330, nodes: [n('cl', 'Client', '', 'client', 80, 90, 110), n('ds', 'DispatcherServlet', 'front door', 'lb', 330, 90, 170), n('hm', 'HandlerMapping', 'who is responsible?', 'key', 330, 260, 170), n('co', 'Controller', 'your method', 'service', 620, 90), n('js', 'Jackson', 'object to JSON', 'worker', 620, 260), n('li', 'Product list', '', 'db', 810, 90, 110)], edges: [['cl', 'ds'], ['ds', 'hm'], ['ds', 'co'], ['ds', 'js'], ['co', 'li']] };
  const post = { w: 880, h: 230, nodes: [n('cl', 'Client', '', 'client', 80, 115, 110), n('js', 'Jackson', 'reads the body', 'worker', 310, 115), n('co', 'createProduct()', '@RequestBody', 'service', 560, 115, 160), n('li', 'Product list', '2 products', 'db', 800, 115, 120)], edges: [['cl', 'js'], ['js', 'co'], ['co', 'li']] };
  const miss = { w: 820, h: 220, nodes: [n('cl', 'Client', '', 'client', 90, 110, 120), n('co', 'Controller', '@DeleteMapping', 'service', 400, 110, 150), n('li', 'Product list', 'P1, P2', 'db', 720, 110, 130)], edges: [['cl', 'co'], ['co', 'li']] };
  const cols = ['name', 'price', 'category'], old = ['Laptop', '75000', 'electronics'], table = (rows, cls) => ({ type: 'grid', name: 'product P1', rowHeads: ['stored', 'sent'], colHeads: cols, rows, cls: cls || {} });

  registerAnim({
    request: { title: 'The way of a request through Spring Boot', flows: [{ name: 'GET', title: 'GET /api/products/P1', diagram: path, steps: [
      { title: 'One front door', text: 'Every request arrives at the `DispatcherServlet`. Spring Boot sets it up for you.', on: ['ds'], dots: [d('cl', 'ds', 'GET /api/products/P1')] },
      { title: 'Who is responsible?', text: '`HandlerMapping` compares method and path with all `@GetMapping`, `@PostMapping` and so on. No match gives a 404 here already.', on: ['hm'], dots: [d('ds', 'hm', 'GET + path'), d('hm', 'ds', 'getProductById', 'res')] },
      { title: 'Your method runs', text: 'The `P1` from the path becomes the argument marked with `@PathVariable`.', on: ['co', 'li'], dots: [d('ds', 'co', 'id = P1'), d('co', 'li', 'find P1')] },
      { title: 'You return an object', text: 'No JSON yet: a `ResponseEntity` with a status and a `Product`.', on: ['co'], dots: [d('li', 'co', 'Product', 'res'), d('co', 'ds', '200 + Product', 'res')] },
      { title: 'Jackson writes the JSON', text: '`@RestController` includes `@ResponseBody`: the object itself is the answer, not the name of a page.', on: ['js'], dots: [d('ds', 'js', 'Product'), d('js', 'ds', '{ "id": "P1" … }', 'res')] },
      { title: 'The answer goes out', text: 'You wrote one method. Everything around it is Spring.', on: ['cl'], dots: [d('ds', 'cl', '200 OK + JSON', 'res')] }
    ] }] },
    post: { title: 'POST: JSON in, new product out', flows: [{ name: 'POST', title: 'POST /api/products', diagram: post, steps: [
      { title: 'JSON arrives', text: 'The new product is in the **body**. The header `Content-Type: application/json` says how to read it.', on: ['js'], dots: [d('cl', 'js', '{ "name": "Phone" }')] },
      { title: 'JSON becomes an object', text: '`@RequestBody` asks for this step. Broken JSON gives a **400** and your method is not called.', on: ['co'], dots: [d('js', 'co', 'Product')] },
      { title: 'It is stored', text: 'The server gives it an id and adds it.', on: ['li'], set: { li: { sub: '3 products' } }, dots: [d('co', 'li', 'add')] },
      { title: '201 Created', text: 'Not 200: something new exists. Send the same POST again and you get **another** product, because POST is not idempotent.', on: ['cl'], set: { li: { sub: '3 products' } }, dots: [d('co', 'js', '201 + Product', 'res'), d('js', 'cl', '201 + JSON', 'res')] }
    ] }] },
    'put-patch': {
      title: 'PUT replaces everything, PATCH changes what you send',
      code: ['PUT /api/products/P1', '{ "name": "Laptop", "price": 70000 }', '', 'PATCH /api/products/P1', '{ "price": 70000 }'],
      steps: [
        { panels: [table([old, ['·', '·', '·']])], line: [], msg: 'The product as it is stored. Only the price should change.' },
        { panels: [table([old, ['Laptop', '70000', 'missing']], { '1,0': 'on-l', '1,1': 'on-l', '1,2': 'on-r' })], line: [0, 1], msg: '**PUT**: the client sends a whole product, but forgets the category.' },
        { panels: [table([['Laptop', '70000', 'null'], ['·', '·', '·']], { '0,1': 'on-a', '0,2': 'on-r' })], line: [0, 1], msg: 'The old product is replaced completely. The category is lost.' },
        { panels: [table([old, ['·', '70000', '·']], { '1,1': 'on-l' })], line: [3, 4], msg: '**PATCH** on the original: the client sends only the price.' },
        { panels: [table([['Laptop', '70000', 'electronics'], ['·', '·', '·']], { '0,1': 'on-a' })], line: [3, 4], ok: true, msg: 'Only the price is changed, the rest stays. Use PUT for a full new version and PATCH for single fields.' }
      ]
    },
    'not-found': { title: 'DELETE twice: 204, then 404', flows: [{ name: 'DELETE', title: 'DELETE /api/products/P1', diagram: miss, steps: [
      { title: 'The first call', text: 'The controller looks for P1 and removes it.', on: ['co', 'li'], set: { li: { sub: 'P2' } }, dots: [d('cl', 'co', 'DELETE P1'), d('co', 'li', 'remove P1')] },
      { title: '204 No Content', text: 'It worked, and there is nothing to send back. So the answer has no body.', on: ['cl'], set: { li: { sub: 'P2' } }, dots: [d('co', 'cl', '204', 'res')] },
      { title: 'The same call again', text: 'P1 is no longer there.', on: ['co'], bad: ['li'], set: { li: { sub: 'P2' } }, dots: [d('cl', 'co', 'DELETE P1'), d('co', 'li', 'remove P1', 'err')] },
      { title: '404 Not Found', text: 'The answer differs, but the **state of the server is the same** as after the first call. That is why DELETE counts as idempotent.', on: ['cl'], set: { li: { sub: 'P2' } }, dots: [d('co', 'cl', '404', 'err')] }
    ] }] }
  });
})();
