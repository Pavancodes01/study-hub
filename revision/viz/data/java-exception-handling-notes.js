// Animations of the exception notes. See ../notes.js for the shapes.
(function () {
  const v = (name, value) => ({ name, value }), r = (name, ref) => ({ name, ref }), M = (...vars) => ({ frame: 'main', vars });
  const res = (id, state) => ({ id, type: 'Res', fields: [v('name', id), v('state', state)] }), ex = (id, type, msg, cause) => ({ id, type, fields: [v('message', msg), cause ? r('cause', cause) : v('cause', 'null')] });
  const blocks = (vals, cls, marks) => ({ type: 'array', name: 'catch blocks, from top to bottom', vals, cls: cls || {}, marks: marks || [] }), thrown = { type: 'array', name: 'thrown', vals: ['ArrayIndexOutOfBounds'], cls: { 0: 'on-r' }, ix: false }, L = ['Arithmetic', 'Runtime', 'Exception'];

  registerAnim({
    finally: { stages: [{
      title: 'A return in finally wins',
      code: `public class Main {
    static int pick() {
        try {
            return 1;
        } finally {
            return 2;
        }
    }

    public static void main(String[] args) {
        System.out.println(pick());
    }
}`,
      steps: [
        { line: 11, text: '`main` calls `pick()` and waits for a number.', stack: [M(), { frame: 'pick', vars: [] }], heap: [], out: '' },
        { line: 4, text: '`return 1` works out its value and puts it aside. The method does **not** leave yet, because there is a `finally`.', stack: [M(), { frame: 'pick', vars: [v('will return', 1)] }] },
        { line: 5, text: '`finally` runs before the method is left. That is true after a return, and after an exception too.', stack: [M(), { frame: 'pick', vars: [v('will return', 1)] }] },
        { line: 6, text: 'The second `return` **replaces** the first. An exception on its way out would be lost in the same way.', stack: [M(), { frame: 'pick', vars: [v('will return', 2)] }] },
        { line: 11, text: '`main` gets 2. Never return or throw in `finally`; use it only to clean up.', stack: [M()], out: '2\n' }
      ]
    }] },
    'catch-order': {
      title: 'Java takes the first catch that fits',
      code: ['try {', '    int x = data[9];', '} catch (ArithmeticException e) {', '    // 1', '} catch (RuntimeException e) {', '    // 2', '} catch (Exception e) {', '    // 3', '}'],
      steps: [
        { panels: [blocks(L), thrown], line: 1, msg: 'The array is shorter, so an `ArrayIndexOutOfBoundsException` is thrown.' },
        { panels: [blocks(L, {}, [{ i: 0, label: 'fits?', c: 'l' }]), thrown], line: 2, msg: 'Is it an `ArithmeticException`? No. Go on to the next block.' },
        { panels: [blocks(L, { 0: 'gone', 1: 'on-hit' }, [{ i: 1, label: 'fits!', c: 'hit' }]), thrown], line: [4, 5], msg: 'Is it a `RuntimeException`? **Yes**, a subclass counts. This block runs.' },
        { panels: [blocks(L, { 0: 'gone', 1: 'on-hit', 2: 'gone' }, [{ i: 1, label: 'fits!', c: 'hit' }]), thrown], line: [4, 5], msg: '`Exception` would fit as well, but it is never looked at. At most **one** catch block runs.' },
        { panels: [blocks(['Exception', 'Runtime', 'Arithmetic'], { 0: 'on-hit', 1: 'on-r', 2: 'on-r' }, [{ i: 0, label: 'takes all', c: 'hit' }]), thrown], line: [], msg: 'The other way round, `Exception` would catch everything and the rest could never run. The compiler refuses this: "exception has already been caught". So: **the most specific first**.' }
      ]
    },
    resources: { stages: [{
      title: 'try-with-resources closes in reverse order',
      code: `public class Main {
    record Res(String name) implements AutoCloseable {
        public void close() { System.out.println("close " + name); }
    }

    public static void main(String[] args) {
        try (Res file = new Res("file"); Res net = new Res("net")) {
            System.out.println("work");
            throw new IllegalStateException("boom");
        } catch (IllegalStateException e) {
            System.out.println("catch " + e.getMessage());
        } finally {
            System.out.println("finally");
        }
    }
}`,
      steps: [
        { line: 7, text: 'Two resources are opened, from left to right.', stack: [M(r('file', 'file'), r('net', 'net'))], heap: [res('file', 'open'), res('net', 'open')], out: '' },
        { line: 8, text: 'The body uses them.', out: 'work\n' },
        { line: 9, text: 'Something goes wrong. The exception wants to leave the block, but the resources come first.', heap: [res('file', 'open'), res('net', 'open'), ex('e', 'IllegalStateException', 'boom')] },
        { line: 3, text: 'The one opened **last** is closed first. It may depend on the ones before it.', stack: [M(r('file', 'file'), r('net', 'net')), { frame: 'close', vars: [r('this', 'net')] }], heap: [res('file', 'open'), res('net', 'closed'), ex('e', 'IllegalStateException', 'boom')], out: 'work\nclose net\n' },
        { line: 3, text: 'Then the first one. If a `close()` throws as well, that exception is kept as **suppressed** and does not hide the real one.', stack: [M(r('file', 'file'), r('net', 'net')), { frame: 'close', vars: [r('this', 'file')] }], heap: [res('file', 'closed'), res('net', 'closed'), ex('e', 'IllegalStateException', 'boom')], out: 'work\nclose net\nclose file\n' },
        { line: 11, text: 'Only now does `catch` run. Everything is already closed.', stack: [M(r('e', 'e'))], heap: [ex('e', 'IllegalStateException', 'boom')], out: 'work\nclose net\nclose file\ncatch boom\n' },
        { line: 13, text: '`finally` is last.', stack: [M()], heap: [], out: 'work\nclose net\nclose file\ncatch boom\nfinally\n' }
      ]
    }] },
    chaining: { stages: [{
      title: 'The new exception keeps the old one as its cause',
      code: `public class Main {
    static void load() { throw new IllegalStateException("db is down"); }

    static void order() {
        try {
            load();
        } catch (IllegalStateException e) {
            throw new RuntimeException("order failed", e);
        }
    }

    public static void main(String[] args) {
        try {
            order();
        } catch (RuntimeException e) {
            System.out.println(e.getMessage() + ": " + e.getCause().getMessage());
        }
    }
}`,
      steps: [
        { line: 2, text: 'Deep down, the database is not reachable.', stack: [M(), { frame: 'order', vars: [] }, { frame: 'load', vars: [] }], heap: [ex('low', 'IllegalStateException', 'db is down')], out: '' },
        { line: 7, text: '`order` catches it. To its caller "db is down" says little about the order.', stack: [M(), { frame: 'order', vars: [r('e', 'low')] }] },
        { line: 8, text: 'It throws a new exception that fits its own level and passes `e` on as the **cause**.', stack: [M(), { frame: 'order', vars: [r('e', 'low')] }], heap: [ex('low', 'IllegalStateException', 'db is down'), ex('top', 'RuntimeException', 'order failed', 'low')] },
        { line: 15, text: '`main` catches the new one. The frame of `order` is gone, but the first exception is still there, through `cause`.', stack: [M(r('e', 'top'))] },
        { line: 16, text: 'Both messages can be read. In a log this is the "Caused by:" part. Without `e` in the constructor it would be lost.', out: 'order failed: db is down\n' }
      ]
    }] }
  });
})();
