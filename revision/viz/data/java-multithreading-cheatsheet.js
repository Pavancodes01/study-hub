// Animations of the multithreading notes. See ../notes.js for the shapes.
(function () {
  const life = { w: 860, h: 380, nodes: [
    { id: 'new', label: 'NEW', sub: 'not started', kind: 'client', x: 90, y: 190, w: 120 }, { id: 'run', label: 'RUNNABLE', sub: 'ready or running', kind: 'service', x: 370, y: 190, w: 160 }, { id: 'end', label: 'TERMINATED', sub: 'run() is over', kind: 'client', x: 760, y: 190, w: 150 },
    { id: 'time', label: 'TIMED_WAITING', sub: 'sleep, wait(ms)', kind: 'queue', x: 180, y: 50, w: 160 }, { id: 'block', label: 'BLOCKED', sub: 'wants a lock', kind: 'queue', x: 560, y: 50, w: 150 }, { id: 'wait', label: 'WAITING', sub: 'wait, join, park', kind: 'queue', x: 370, y: 335, w: 160 }],
    edges: [['new', 'run'], ['run', 'end'], ['run', 'time'], ['run', 'block'], ['run', 'wait']] };
  const rw = { w: 840, h: 330, nodes: [
    { id: 'r1', label: 'Reader 1', kind: 'client', x: 90, y: 60 }, { id: 'r2', label: 'Reader 2', kind: 'client', x: 90, y: 165 }, { id: 'w', label: 'Writer', kind: 'worker', x: 90, y: 270 },
    { id: 'lock', label: 'ReadWriteLock', sub: 'free', kind: 'lb', x: 420, y: 165, w: 160 }, { id: 'data', label: 'Price list', sub: 'v1', kind: 'db', x: 730, y: 165 }], edges: [['r1', 'lock'], ['r2', 'lock'], ['w', 'lock'], ['lock', 'data']] };

  registerAnim({
    lifecycle: { title: 'The six states of a thread', flows: [{ name: 'States', title: 'One thread from start to end', diagram: life, steps: [
      { title: 'NEW', text: '`new Thread(task)` only creates an object. No thread of the operating system exists yet.', on: ['new'] },
      { title: 'start()', text: 'Now it is **RUNNABLE**: it runs, or it is ready and waits for a CPU. Java does not tell the two apart. Calling `start()` a second time throws `IllegalThreadStateException`.', on: ['run'], dots: [{ from: 'new', to: 'run', label: 'start()' }] },
      { title: 'sleep(100)', text: 'The thread rests for a fixed time. It **keeps its locks** while it sleeps.', on: ['time'], dots: [{ from: 'run', to: 'time', label: 'sleep(100)' }] },
      { title: 'Time is up', text: 'After 100 ms it is ready again. When it really runs is up to the scheduler.', on: ['run'], dots: [{ from: 'time', to: 'run', label: '100 ms over', kind: 'res' }] },
      { title: 'synchronized, but the lock is taken', text: 'Another thread is inside the block. Ours is **BLOCKED** until the lock is free.', on: ['block'], dots: [{ from: 'run', to: 'block', label: 'lock is taken', kind: 'err' }] },
      { title: 'The lock is free', text: 'It gets the lock and enters the block.', on: ['run'], dots: [{ from: 'block', to: 'run', label: 'got the lock', kind: 'res' }] },
      { title: 'wait()', text: 'The thread **gives the lock back** and waits without a time limit. `join()` leads to this state too.', on: ['wait'], dots: [{ from: 'run', to: 'wait', label: 'wait()' }] },
      { title: 'notify()', text: 'Another thread calls `notify()`. Before it goes on, ours has to get the lock again, so it may be BLOCKED for a moment.', on: ['run'], dots: [{ from: 'wait', to: 'run', label: 'notify()', kind: 'evt' }] },
      { title: 'TERMINATED', text: '`run()` has returned or thrown. A finished thread cannot be started again.', on: ['end'], dots: [{ from: 'run', to: 'end', label: 'run() returns', kind: 'res' }] }
    ] }] },
    readwrite: { title: 'ReadWriteLock: many readers or one writer', flows: [{ name: 'Read and write', title: 'Two readers and a writer', diagram: rw, steps: [
      { title: 'Two readers at once', text: 'Reading does not disturb reading, so both get the **read lock**.', on: ['r1', 'r2', 'lock'], set: { lock: { sub: '2 readers' } }, dots: [{ from: 'r1', to: 'lock', label: 'readLock()' }, { from: 'r2', to: 'lock', label: 'readLock()' }, { from: 'lock', to: 'data', label: 'read v1' }] },
      { title: 'The writer has to wait', text: 'The **write lock** is exclusive. It is given out only when nobody reads.', on: ['w'], bad: ['w'], set: { lock: { sub: '2 readers' }, w: { sub: 'waiting' } }, dots: [{ from: 'w', to: 'lock', label: 'writeLock()', kind: 'err' }] },
      { title: 'The readers leave', text: 'Both call `unlock()`, always in a `finally` block.', on: ['r1', 'r2'], set: { lock: { sub: 'free' }, w: { sub: 'waiting' } }, dots: [{ from: 'r1', to: 'lock', label: 'unlock()', kind: 'res' }, { from: 'r2', to: 'lock', label: 'unlock()', kind: 'res' }] },
      { title: 'One writer, alone', text: 'Now the writer changes the data. Nobody can see a half-written state.', on: ['w', 'lock', 'data'], set: { lock: { sub: '1 writer' }, data: { sub: 'v2' } }, dots: [{ from: 'w', to: 'lock', label: 'writeLock()' }, { from: 'lock', to: 'data', label: 'write v2' }] },
      { title: 'A reader has to wait now', text: 'While somebody writes, readers wait too. This lock pays off when there is **much reading and little writing**.', on: ['r1'], bad: ['r1'], set: { lock: { sub: '1 writer' }, data: { sub: 'v2' }, r1: { sub: 'waiting' } }, dots: [{ from: 'r1', to: 'lock', label: 'readLock()', kind: 'err' }] },
      { title: 'Everybody sees v2', text: 'The writer unlocks, and the readers go on together with the new data.', on: ['r1', 'r2', 'data'], set: { lock: { sub: '2 readers' }, data: { sub: 'v2' } }, dots: [{ from: 'w', to: 'lock', label: 'unlock()', kind: 'res' }, { from: 'r1', to: 'lock', label: 'readLock()' }, { from: 'r2', to: 'lock', label: 'readLock()' }, { from: 'lock', to: 'data', label: 'read v2' }] }
    ] }] }
  });
})();
