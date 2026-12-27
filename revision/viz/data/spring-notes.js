// Animations of the Spring notes. See ../notes.js for the shapes.
(function () {
  const n = (id, label, sub, kind, x, y, w) => ({ id, label, sub, kind, x, y, w: w || 140 }), d = (from, to, label, kind) => ({ from, to, label, kind });
  const ioc = { w: 840, h: 320, nodes: [n('main', 'Your app', 'asks for a bean', 'client', 90, 160), n('ctx', 'Container', 'empty', 'lb', 350, 160, 150), n('pay', 'PaymentService', 'not created', 'service', 700, 70, 160), n('ord', 'OrderService', 'not created', 'service', 700, 250, 160)], edges: [['main', 'ctx'], ['ctx', 'pay'], ['ctx', 'ord'], ['pay', 'ord']] };
  const life = { w: 860, h: 330, nodes: [n('new', 'Constructor', '1', 'service', 100, 80), n('di', 'Injection', '2', 'service', 330, 80), n('before', 'Before init', 'BeanPostProcessor', 'worker', 570, 80, 160), n('post', '@PostConstruct', 'your start code', 'service', 750, 235, 160), n('after', 'After init', 'BeanPostProcessor', 'worker', 510, 235, 160), n('use', 'In use', 'ready', 'cache', 290, 235), n('end', '@PreDestroy', 'your clean-up', 'client', 90, 235)], edges: [['new', 'di'], ['di', 'before'], ['before', 'post'], ['post', 'after'], ['after', 'use'], ['use', 'end']] };
  const scope = (a, b) => ({ w: 820, h: 300, nodes: [n('c1', 'Caller 1', '', 'client', 90, 80), n('c2', 'Caller 2', '', 'client', 90, 220), n('ctx', 'Container', 'getBean()', 'lb', 370, 150, 150)].concat(a, b), edges: [['c1', 'ctx'], ['c2', 'ctx']].concat([].concat(a, b).map(x => ['ctx', x.id])) });
  const single = scope([n('b', 'Cart', 'object #1', 'service', 700, 150)], []), proto = scope([n('b1', 'Cart', 'object #1', 'service', 700, 80)], [n('b2', 'Cart', 'object #2', 'service', 700, 220)]);
  const proxy = { w: 860, h: 300, nodes: [n('c', 'Controller', '', 'client', 90, 150), n('p', 'Proxy', 'made by Spring', 'lb', 340, 150, 150), n('s', 'OrderService', 'your code', 'service', 600, 70, 150), n('db', 'Database', 'no transaction', 'db', 600, 235, 150)], edges: [['c', 'p'], ['p', 's'], ['p', 'db'], ['s', 'db']] };
  const layers = { w: 880, h: 220, nodes: [n('cl', 'Client', 'browser', 'client', 80, 110, 120), n('co', '@Controller', 'web layer', 'lb', 290, 110), n('se', '@Service', 'business rules', 'service', 500, 110), n('re', '@Repository', 'data access', 'worker', 700, 110), n('db', 'Database', '', 'db', 840, 110, 90)], edges: [['cl', 'co'], ['co', 'se'], ['se', 're'], ['re', 'db']] };
  const repo = { w: 840, h: 220, nodes: [n('s', 'UserService', 'your code', 'service', 90, 110), n('r', 'UserRepository', 'only an interface', 'worker', 360, 110, 170), n('t', 'MongoTemplate', 'runs the query', 'lb', 610, 110, 150), n('db', 'MongoDB', 'users', 'db', 780, 110, 100)], edges: [['s', 'r'], ['r', 't'], ['t', 'db']] };

  registerAnim({
    ioc: { title: 'The container creates the objects and connects them', flows: [{ name: 'Start of the app', title: 'OrderService needs a PaymentService', diagram: ioc, steps: [
      { title: 'Spring reads your classes', text: 'It finds `@Service` on two classes and notes what each one needs. No object exists yet.', on: ['ctx'], set: { ctx: { sub: '2 definitions' } } },
      { title: 'The one without needs comes first', text: '`OrderService` asks for a `PaymentService` in its constructor, so that one has to exist first.', on: ['pay'], set: { ctx: { sub: '1 bean' }, pay: { sub: 'created' } }, dots: [d('ctx', 'pay', 'new')] },
      { title: 'Create and inject', text: 'Spring calls `new OrderService(paymentService)`. Your class never writes `new PaymentService()`. This is **dependency injection**.', on: ['ord', 'pay'], set: { ctx: { sub: '2 beans' }, pay: { sub: 'created' }, ord: { sub: 'created' } }, dots: [d('ctx', 'ord', 'new'), d('pay', 'ord', 'injected', 'evt')] },
      { title: 'Your app gets a finished object', text: 'Control is **inverted**: the container calls the constructors, you only say what you need. In a test you pass a mock instead.', on: ['main', 'ord'], set: { ctx: { sub: '2 beans' }, pay: { sub: 'created' }, ord: { sub: 'ready' } }, dots: [d('main', 'ctx', 'getBean()'), d('ctx', 'main', 'OrderService', 'res')] }
    ] }] },
    'bean-life': { title: 'The life of one bean', flows: [{ name: 'Lifecycle', title: 'From the constructor to the clean-up', diagram: life, steps: [
      { title: 'Constructor', text: 'Spring creates the object. Injected fields are still `null` here.', on: ['new'] },
      { title: 'Injection', text: 'Setters and `@Autowired` fields are filled. Constructor arguments were already passed in the step before.', on: ['di'], dots: [d('new', 'di', 'object')] },
      { title: 'Before init', text: 'Every `BeanPostProcessor` may look at the bean before your start code.', on: ['before'], dots: [d('di', 'before', 'filled')] },
      { title: '@PostConstruct', text: 'Your start code runs. Everything is injected, so you can load a cache or check the settings.', on: ['post'], dots: [d('before', 'post', 'init')] },
      { title: 'After init', text: 'Here Spring may swap the bean for a **proxy**, for example for `@Transactional`.', on: ['after'], dots: [d('post', 'after', 'started')] },
      { title: 'In use', text: 'A singleton stays here as long as the app runs.', on: ['use'], dots: [d('after', 'use', 'ready', 'res')] },
      { title: '@PreDestroy', text: 'The container closes and your clean-up code runs. For **prototype** beans Spring does not call it.', on: ['end'], dots: [d('use', 'end', 'close()', 'evt')] }
    ] }] },
    scopes: { title: 'One shared object, or a new one each time', flows: [
      { name: 'singleton', title: 'singleton: one per container', diagram: single, steps: [
        { title: 'The bean is ready at the start', text: 'Singleton is the default. The object is normally created when the container starts.', on: ['b'] },
        { title: 'Caller 1 asks', text: 'It gets object #1.', on: ['c1', 'b'], dots: [d('c1', 'ctx', 'getBean()'), d('ctx', 'c1', '#1', 'res')] },
        { title: 'Caller 2 gets the same one', text: 'Both hold object #1. So **keep no data of a single user in its fields**: all threads share them.', on: ['c2', 'b'], dots: [d('c2', 'ctx', 'getBean()'), d('ctx', 'c2', '#1', 'res')] }
      ] },
      { name: 'prototype', title: 'prototype: a new one for each request to the container', diagram: proto, steps: [
        { title: 'Nothing is created yet', text: 'With `@Scope("prototype")` Spring only keeps the recipe.', on: ['ctx'], set: { b1: { sub: '–' }, b2: { sub: '–' } } },
        { title: 'Caller 1 asks', text: 'Spring creates object #1 and hands it over.', on: ['c1', 'b1'], set: { b2: { sub: '–' } }, dots: [d('c1', 'ctx', 'getBean()'), d('ctx', 'b1', 'new'), d('ctx', 'c1', '#1', 'res')] },
        { title: 'Caller 2 gets its own', text: 'A second object. A prototype injected into a singleton is still created **only once**, because the singleton is filled only once.', on: ['c2', 'b2'], dots: [d('c2', 'ctx', 'getBean()'), d('ctx', 'b2', 'new'), d('ctx', 'c2', '#2', 'res')] }
      ] }
    ] },
    proxy: { title: 'How @Transactional works: a proxy around your bean', flows: [
      { name: 'It works', title: 'placeOrder() runs in a transaction', diagram: proxy, steps: [
        { title: 'The controller calls the proxy', text: 'What was injected is not your class but a **proxy** with the same methods.', on: ['c', 'p'], dots: [d('c', 'p', 'placeOrder()')] },
        { title: 'Begin', text: 'The proxy opens a transaction first.', on: ['p', 'db'], set: { db: { sub: 'transaction open' } }, dots: [d('p', 'db', 'BEGIN')] },
        { title: 'Your code runs', text: 'Now your real method is called. Its SQL belongs to the open transaction.', on: ['s', 'db'], set: { db: { sub: '2 changes, not final' } }, dots: [d('p', 's', 'placeOrder()'), d('s', 'db', 'INSERT, UPDATE')] },
        { title: 'Commit', text: 'The method returned without an exception, so the proxy commits. Both changes become final together.', on: ['p', 'db'], set: { db: { sub: 'saved' } }, dots: [d('s', 'p', 'returns', 'res'), d('p', 'db', 'COMMIT')] }
      ] },
      { name: 'It fails', title: 'A RuntimeException rolls back', diagram: proxy, steps: [
        { title: 'Halfway through', text: 'The transaction is open and one change is made.', on: ['s', 'db'], set: { db: { sub: '1 change, not final' } }, dots: [d('p', 'db', 'BEGIN'), d('p', 's', 'placeOrder()'), d('s', 'db', 'INSERT')] },
        { title: 'Your code throws', text: 'The exception leaves your method and reaches the proxy.', on: ['p'], bad: ['s'], set: { db: { sub: '1 change, not final' } }, dots: [d('s', 'p', 'RuntimeException', 'err')] },
        { title: 'Rollback', text: 'The proxy undoes everything and passes the exception on. By default this happens for unchecked exceptions only; for checked ones add `rollbackFor`.', on: ['p', 'db'], set: { db: { sub: 'as before' } }, dots: [d('p', 'db', 'ROLLBACK', 'err'), d('p', 'c', 'exception', 'err')] },
        { title: 'The classic trap', text: 'If a method of the same class calls `this.placeOrder()`, the call does **not** go through the proxy. Then there is no transaction at all.', on: ['s'], bad: ['s'], set: { s: { sub: 'this.placeOrder()' } } }
      ] }
    ] },
    layers: { title: 'Three layers, each with its own stereotype', flows: [{ name: 'Request', title: 'GET /users/7 goes down and up again', diagram: layers, steps: [
      { title: 'Web layer', text: '`@Controller` or `@RestController` knows about HTTP: path, parameters, status code. It holds no business rules.', on: ['co'], dots: [d('cl', 'co', 'GET /users/7')] },
      { title: 'Business layer', text: '`@Service` decides: may this user be shown? This is also the place for `@Transactional`.', on: ['se'], dots: [d('co', 'se', 'find(7)')] },
      { title: 'Data layer', text: '`@Repository` talks to the database and turns its errors into Spring\'s `DataAccessException`.', on: ['re', 'db'], dots: [d('se', 're', 'findById(7)'), d('re', 'db', 'query')] },
      { title: 'Back up', text: 'All three are special kinds of `@Component`, so all are found by the component scan. The names say what a class is for.', on: ['cl'], dots: [d('db', 're', 'row', 'res'), d('re', 'se', 'User', 'res'), d('se', 'co', 'User', 'res'), d('co', 'cl', '200 JSON', 'res')] }
    ] }] },
    repository: { title: 'You write an interface, Spring writes the class', flows: [{ name: 'findByEmail', title: 'A query made from a method name', diagram: repo, steps: [
      { title: 'At the start', text: 'Spring finds `UserRepository extends MongoRepository` and creates a class for it. `save`, `findById` and `findAll` are ready.', on: ['r'], set: { r: { sub: 'class made by Spring' } } },
      { title: 'You call your own method', text: '`findByEmail` has no body. Spring reads its **name**: find, by, email.', on: ['s', 'r'], dots: [d('s', 'r', 'findByEmail("a@b.c")')] },
      { title: 'The name becomes a query', text: 'It is turned into `{ email: "a@b.c" }`. A wrong field name already fails when the app starts.', on: ['t', 'db'], dots: [d('r', 't', '{ email: … }'), d('t', 'db', 'find')] },
      { title: 'The document becomes an object', text: 'The answer is mapped to your `User` class. For harder questions use `@Query` or `MongoTemplate` yourself.', on: ['s'], dots: [d('db', 't', 'document', 'res'), d('t', 'r', 'User', 'res'), d('r', 's', 'Optional<User>', 'res')] }
    ] }] }
  });
})();
