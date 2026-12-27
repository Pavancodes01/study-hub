// Animation of the microservices notes. See ../notes.js for the shapes.
(function () {
  const n = (id, label, sub, kind, x, y, w) => ({ id, label, sub, kind, x, y, w: w || 140 }), d = (from, to, label, kind) => ({ from, to, label, kind });
  const sync = { w: 860, h: 230, nodes: [n('u', 'User', '', 'client', 80, 115, 110), n('o', 'Order', '', 'service', 300, 115), n('p', 'Payment', '', 'service', 540, 115), n('m', 'E-mail', '', 'service', 780, 115, 120)], edges: [['u', 'o'], ['o', 'p'], ['p', 'm']] };
  const asyn = { w: 860, h: 300, nodes: [n('u', 'User', '', 'client', 80, 150, 110), n('o', 'Order', '', 'service', 290, 150), n('q', 'Broker', 'topic: orders', 'queue', 530, 150), n('p', 'Payment', '', 'service', 770, 70, 120), n('m', 'E-mail', '', 'service', 770, 235, 120)], edges: [['u', 'o'], ['o', 'q'], ['q', 'p'], ['q', 'm']] };
  registerAnim({ 'sync-async': { title: 'Call and wait, or send and go on', flows: [
    { name: 'Synchronous', title: 'REST or gRPC: everybody waits', diagram: sync, steps: [
      { title: 'A chain of calls', text: 'The user waits for Order, Order waits for Payment, Payment waits for E-mail.', on: ['o', 'p', 'm'], dots: [d('u', 'o', 'POST /orders'), d('o', 'p', 'pay'), d('p', 'm', 'send')] },
      { title: 'The answers come back', text: 'The waiting times **add up**. In return the caller knows the result at once.', on: ['u'], dots: [d('m', 'p', 'ok', 'res'), d('p', 'o', 'ok', 'res'), d('o', 'u', '201', 'res')] },
      { title: 'One service is down', text: 'E-mail does not answer, so Payment fails, so Order fails. The user cannot buy because of an e-mail.', bad: ['m', 'p', 'o'], set: { m: { sub: 'down' } }, dots: [d('p', 'm', 'send', 'err'), d('p', 'o', 'error', 'err'), d('o', 'u', '500', 'err')] }
    ] },
    { name: 'Asynchronous', title: 'Events: nobody waits', diagram: asyn, steps: [
      { title: 'Order tells what happened', text: 'It stores the order and sends one event to the broker.', on: ['o', 'q'], dots: [d('u', 'o', 'POST /orders'), d('o', 'q', 'OrderPlaced', 'evt')] },
      { title: 'The user has the answer already', text: '**202 Accepted**: we have your order, the rest follows. The data is only right a little later (eventual consistency).', on: ['u'], set: { q: { sub: '1 message' } }, dots: [d('o', 'u', '202', 'res')] },
      { title: 'Each one reads for itself', text: 'Payment and E-mail both get the event. Order does not know them. A new reader needs no change in Order.', on: ['p', 'm'], dots: [d('q', 'p', 'OrderPlaced', 'evt'), d('q', 'm', 'OrderPlaced', 'evt')] },
      { title: 'One service is down', text: 'The message waits in the broker. The order goes through anyway.', on: ['q', 'p'], bad: ['m'], set: { m: { sub: 'down' }, q: { sub: '1 waiting' } }, dots: [d('q', 'p', 'OrderPlaced', 'evt')] },
      { title: 'It catches up', text: 'E-mail is back and reads what it missed. It may get a message twice, so its work must be **idempotent**.', on: ['m'], dots: [d('q', 'm', 'OrderPlaced', 'evt')] }
    ] }
  ] } });
})();
