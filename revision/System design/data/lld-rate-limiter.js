// Rate limiter, object design. Same shape as lld/data/designs/*.js, without drills.
(function(){
var SRC = String.raw`import java.util.*;
import java.util.concurrent.*;
import java.util.function.LongSupplier;

interface RateLimiter { boolean allow(String key); }           // one method: that is the whole contract

class TokenBucketLimiter implements RateLimiter {              // allows short bursts
    private static class Bucket { double tokens; long last; }
    private final int capacity;
    private final double tokensPerMs;
    private final LongSupplier clock;
    private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();
    TokenBucketLimiter(int limit, long windowMs, LongSupplier clock) {
        this.capacity = limit; this.tokensPerMs = (double) limit / windowMs; this.clock = clock;
    }
    public boolean allow(String key) {
        Bucket b = buckets.computeIfAbsent(key, k -> {
            Bucket n = new Bucket(); n.tokens = capacity; n.last = clock.getAsLong(); return n;
        });
        synchronized (b) {                                     // lock one key, not the whole limiter
            long now = clock.getAsLong();
            b.tokens = Math.min(capacity, b.tokens + (now - b.last) * tokensPerMs);   // refill lazily
            b.last = now;
            if (b.tokens < 1) return false;
            b.tokens -= 1;
            return true;
        }
    }
}

class SlidingWindowLimiter implements RateLimiter {            // exact, but remembers every request
    private final int limit;
    private final long windowMs;
    private final LongSupplier clock;
    private final ConcurrentHashMap<String, Deque<Long>> hits = new ConcurrentHashMap<>();
    SlidingWindowLimiter(int limit, long windowMs, LongSupplier clock) {
        this.limit = limit; this.windowMs = windowMs; this.clock = clock;
    }
    public boolean allow(String key) {
        Deque<Long> q = hits.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (q) {
            long now = clock.getAsLong();
            while (!q.isEmpty() && q.peekFirst() <= now - windowMs) q.pollFirst();    // drop old requests
            if (q.size() >= limit) return false;
            q.addLast(now);
            return true;
        }
    }
}

enum Algorithm { TOKEN_BUCKET, SLIDING_WINDOW }
record Rule(Algorithm algorithm, int limit, long windowMs) {}

class RateLimiterFactory {                                     // the only place that knows the classes
    static RateLimiter create(Rule r, LongSupplier clock) {
        return switch (r.algorithm()) {
            case TOKEN_BUCKET -> new TokenBucketLimiter(r.limit(), r.windowMs(), clock);
            case SLIDING_WINDOW -> new SlidingWindowLimiter(r.limit(), r.windowMs(), clock);
        };
    }
}

class RateLimiterService {                                     // what the API layer calls
    private final Map<String, RateLimiter> byEndpoint = new ConcurrentHashMap<>();
    private final LongSupplier clock;
    RateLimiterService(LongSupplier clock) { this.clock = clock; }
    void setRule(String endpoint, Rule rule) { byEndpoint.put(endpoint, RateLimiterFactory.create(rule, clock)); }
    boolean allow(String user, String endpoint) {
        RateLimiter limiter = byEndpoint.get(endpoint);
        return limiter == null || limiter.allow(user);         // no rule means no limit
    }
}

class RateLimiterDemo {
    public static void main(String[] args) {
        long[] now = {0};                                      // fake clock: tests never sleep
        RateLimiterService service = new RateLimiterService(() -> now[0]);
        service.setRule("/search", new Rule(Algorithm.TOKEN_BUCKET, 2, 1000));
        service.setRule("/login", new Rule(Algorithm.SLIDING_WINDOW, 2, 1000));

        System.out.println("search " + service.allow("maya", "/search") + " " + service.allow("maya", "/search") + " " + service.allow("maya", "/search"));
        System.out.println("ravi " + service.allow("ravi", "/search"));
        now[0] = 500;
        System.out.println("after 500 ms " + service.allow("maya", "/search") + " " + service.allow("maya", "/search"));

        System.out.println("login " + service.allow("maya", "/login") + " " + service.allow("maya", "/login") + " " + service.allow("maya", "/login"));
        now[0] = 1500;
        System.out.println("after 1000 ms " + service.allow("maya", "/login"));
    }
}`;
var dg = { kind: 'class', w: 880, h: 500, classes: [
  { id: 'svc', name: 'RateLimiterService', x: 20, y: 30, w: 290, fields: ['- byEndpoint: Map<String, RateLimiter>', '- clock: LongSupplier'], methods: ['+ setRule(endpoint, rule)', '+ allow(user, endpoint)'] },
  { id: 'lim', name: 'RateLimiter', stereo: 'interface', x: 400, y: 30, w: 190, fields: [], methods: ['+ allow(key): boolean'] },
  { id: 'tb', name: 'TokenBucketLimiter', x: 310, y: 230, w: 250, fields: ['- capacity: int', '- tokensPerMs: double', '- buckets: ConcurrentHashMap'], methods: ['+ allow(key): boolean'] },
  { id: 'sw', name: 'SlidingWindowLimiter', x: 600, y: 230, w: 250, fields: ['- limit: int', '- windowMs: long', '- hits: ConcurrentHashMap'], methods: ['+ allow(key): boolean'] },
  { id: 'fac', name: 'RateLimiterFactory', x: 20, y: 230, w: 230, fields: [], methods: ['+ create(rule, clock)'] },
  { id: 'rule', name: 'Rule', stereo: 'record', x: 20, y: 370, w: 230, fields: ['algorithm: Algorithm', 'limit: int', 'windowMs: long'], methods: [] },
  { id: 'bucket', name: 'Bucket', x: 345, y: 400, w: 180, fields: ['tokens: double', 'last: long'], methods: [] }
], rels: [
  { from: 'svc', to: 'lim', type: 'aggregation', tm: '*' },
  { from: 'tb', to: 'lim', type: 'implements' },
  { from: 'sw', to: 'lim', type: 'implements' },
  { from: 'svc', to: 'fac', type: 'dependency' },
  { from: 'fac', to: 'rule', type: 'dependency' },
  { from: 'tb', to: 'bucket', type: 'composition', tm: '*' }
] };
var seq = { kind: 'seq', w: 840, parts: [{ id: 'g', name: 'API filter' }, { id: 's', name: 'RateLimiterService' }, { id: 't', name: 'TokenBucketLimiter' }, { id: 'b', name: 'Bucket (maya)' }], msgs: [
  { from: 'g', to: 's', label: 'allow("maya", "/search")', text: 'Every request passes the filter first. It asks one yes-or-no question.', code: ['boolean allow(String user, String endpoint)'] },
  { from: 's', to: 't', label: 'allow("maya")', text: 'The service finds the limiter for this endpoint. It does not know which algorithm is behind it.', code: ['return limiter == null || limiter.allow(user);'] },
  { from: 't', to: 'b', label: 'computeIfAbsent, then lock', text: '`computeIfAbsent` makes exactly one bucket per user, even with parallel first requests. Then only this bucket is locked, so other users are not slowed down.', code: ['Bucket b = buckets.computeIfAbsent(key, k -> {', 'synchronized (b) {'] },
  { from: 't', to: 'b', label: 'refill: 0 + 500 × 0.002 = 1', text: 'No background timer. We work out how many tokens were earned since the last call: 500 ms at 2 tokens per second is 1 token.', code: ['b.tokens = Math.min(capacity, b.tokens + (now - b.last) * tokensPerMs);'] },
  { from: 't', to: 'b', label: 'take 1 token', text: 'One token is there, so take it. Refill, check and take all happen inside the same lock.', code: ['if (b.tokens < 1) return false;', 'b.tokens -= 1;'] },
  { from: 't', to: 's', label: 'true', ret: true, text: 'Allowed.', code: ['return true;'] },
  { from: 's', to: 'g', label: 'true', ret: true, text: 'The filter lets the request through. On `false` it would answer `429 Too Many Requests`.', code: ['return limiter == null || limiter.allow(user);'] }
] };
registerDesign({
  slug: 'rate-limiter', order: 13, title: 'Rate limiter',
  one: 'Answer one question, ==may this user make this request now==, with algorithms that can be swapped per endpoint and a lock per user.',
  reqs: { func: ['Allow or reject a request for a user and endpoint', 'Different limits per endpoint', 'At least two algorithms, chosen by configuration', 'Change a rule while running'], nonfunc: ['Correct when many threads call at once', 'One user must not slow down another', 'Tests run without sleeping'], out: ['sharing limits across servers', 'saving state on restart', 'dashboards'] },
  entities: [['limiter', '`RateLimiter` (interface)', 'Yes or no for one key'], ['algorithm', '`TokenBucketLimiter`, `SlidingWindowLimiter`', 'One way of counting each'], ['state per user', '`Bucket`, or a queue of times', 'What the algorithm remembers'], ['rule', '`Rule` (record) + `Algorithm` (enum)', 'Settings only, no behaviour'], ['creation', '`RateLimiterFactory`', 'Turns a rule into a limiter'], ['entry point', '`RateLimiterService`', 'Picks the limiter for the endpoint'], ['time', '`LongSupplier` clock', 'Real clock in production, fake one in tests']],
  diagramNotes: ['The service only knows the `RateLimiter` interface. Which algorithm runs is decided in one place, the factory.', 'Time is passed in as a `LongSupplier`, so a test moves the clock forward by changing a number.'],
  flowNotes: ['This is the call at 500 ms in the demo: Maya used both tokens at time 0 and has earned one back.'],
  flows: [
    { name: 'Class diagram', title: 'Rate limiter classes', diagram: dg, progressive: true, code: '@main', steps: [
      { title: 'Start with the question', add: ['lim'], on: ['lim'], text: 'One interface with one method. Everything else hides behind it.', code: ['interface RateLimiter'] },
      { title: 'Token bucket', add: ['tb', 'bucket'], on: ['tb'], rels: ['tb-lim', 'tb-bucket'], text: 'Each user has a bucket that refills steadily. It allows a short burst up to the capacity and stores only two numbers.', code: ['class TokenBucketLimiter implements RateLimiter', 'private static class Bucket'] },
      { title: 'Sliding window', add: ['sw'], on: ['sw'], rels: ['sw-lim'], text: 'Keeps the time of every request in the last window. Exact, but uses more memory. Same interface, so callers do not change.', code: ['class SlidingWindowLimiter implements RateLimiter', 'while (!q.isEmpty()'] },
      { title: 'Rules and a factory', add: ['rule', 'fac'], on: ['fac'], rels: ['fac-rule'], text: 'A rule is plain data that can come from a config file. The factory is the only code that names the concrete classes.', code: ['record Rule(', 'class RateLimiterFactory'] },
      { title: 'The service', add: ['svc'], on: ['svc'], rels: ['svc-lim', 'svc-fac'], text: 'Holds one limiter per endpoint. Changing a rule replaces one map entry while requests keep running.', code: ['class RateLimiterService', 'void setRule('] }
    ]},
    { name: 'One request', title: 'Maya calls /search at 500 ms', diagram: seq, code: '@main' }
  ],
  patterns: [['Strategy', '`RateLimiter` and its classes', 'Swap the algorithm per endpoint without touching callers.'], ['Factory', '`RateLimiterFactory`', 'Turn configuration into the right class in one place.'], ['Dependency injection', 'The clock', 'Tests control time.']],
  code: { file: 'RateLimiterDemo.java', src: SRC, expect: 'search true true false\nravi true\nafter 500 ms true false\nlogin true true false\nafter 1000 ms true' },
  concurrency: [['Two threads take the last token', 'Refill, check and take run inside one `synchronized (b)` block.'], ['Two first requests create two buckets', '`computeIfAbsent` runs once per key.'], ['One lock slows everybody', 'The lock is on the user\'s bucket, so different users never wait for each other.'], ['Rule changed during traffic', '`byEndpoint` is a `ConcurrentHashMap`; a request uses the old limiter or the new one. Counts start fresh after a change.']],
  extensions: [['Limits shared by many servers', '`RedisLimiter implements RateLimiter`, running the same steps in one Lua script.'], ['Several limits at once (10 per second and 1,000 per day)', '`CompositeLimiter` that holds a list. Check all of them before taking from any.'], ['Free and paid plans', 'Look the rule up by plan and endpoint instead of endpoint only.'], ['Tell the client when to retry', 'Return a small `Decision(allowed, retryAfterMs)` record instead of a boolean.']],
  probe: [
    ['Token bucket or sliding window: which one and when?', ['Token bucket for normal API traffic: it allows small bursts and keeps two numbers per user. Sliding window when the limit must be exact, like login attempts, because it never lets extra requests through. It stores one timestamp per request.']],
    ['What is wrong with a simple counter per minute?', ['The edge of the window. A user can send the full limit in the last second of one minute and again in the first second of the next, so double the limit in two seconds.']],
    ['Why not make `allow` synchronized?', ['Then every user waits on one lock. Locking the bucket means only requests from the same user wait for each other.']],
    ['Does the map grow forever?', ['Yes, one entry per user ever seen. Remove idle entries: a bucket that has been idle for a full window is full again, so dropping it loses nothing. In production I would use a Caffeine cache with expire-after-access.']]
  ],
  say: ['`RateLimiter` is one interface, and each algorithm is a strategy behind it.', 'A factory turns a rule from configuration into the right limiter.', 'Each user has their own bucket and their own lock, so the check is safe and users do not block each other.', 'The clock is passed in, so tests do not sleep.'],
  facts: [['algorithm', 'Strategy'], ['creation', 'Factory from a Rule'], ['lock', 'one per key'], ['refill', 'lazy, on each call'], ['time', 'injected clock']]
});
})();
