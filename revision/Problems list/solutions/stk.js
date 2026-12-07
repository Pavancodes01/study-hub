addSolutions('stk', {
  intro: 'A stack remembers what is still **open**: brackets waiting for a match, a string waiting to be repeated, asteroids still flying right. Design questions ask for O(1) operations: pair a HashMap (fast lookup) with a structure that keeps order (doubly linked list, stack of pairs).',
  problems: {
    20: {
      slug: 'valid-parentheses',
      title: 'Valid Parentheses',
      idea: [
        'Push the **expected closing** bracket for each opener. For a closer, the top of the stack must be exactly it.',
        'At the end the stack must be empty (nothing left open).'
      ],
      code: String.raw`
class Solution {
    public boolean isValid(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') st.push(')');
            else if (c == '[') st.push(']');
            else if (c == '{') st.push('}');
            else if (st.isEmpty() || st.pop() != c) return false;   // wrong or missing opener
        }
        return st.isEmpty();
    }
}`,
      dry: {
        input: 's = "([]){}"',
        cols: ['char', 'action', 'stack after'],
        rows: [
          ['(', "push ')'", '[)]'],
          ['[', "push ']'", '[), ]]'],
          [']', "pop ']' ✓", '[)]'],
          [')', "pop ')' ✓", '[]'],
          ['{', "push '}'", '[}]'],
          ['}', "pop '}' ✓", '[] → empty → true']
        ],
        out: 'true'
      },
      remember: [
        '**Push the expected closer**; then a closer just compares with `pop()`.',
        'Fail on empty stack at a closer, or non-empty stack at the end.',
        'Odd length can return false right away.'
      ],
      pattern: 'Stack · matching pairs',
      java: [
        ['Deque<Character> st = new ArrayDeque<>()', 'stack of boxed chars'],
        ['st.pop() != c', 'Character unboxes to char for the compare'],
        ['st.isEmpty()', 'everything matched']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'isValid("([]){}")', expect: 'true' }
    },

    146: {
      slug: 'lru-cache',
      title: 'LRU Cache',
      idea: [
        'HashMap `key → node` for O(1) lookup, plus a **doubly linked list** ordered by use: most recent right after `head`, least recent right before `tail`.',
        '`get` moves the node to the front. `put` updates or inserts at the front; past capacity, remove `tail.prev` from both list and map.'
      ],
      code: String.raw`
class LRUCache {
    private static class Node {
        int key, val;
        Node prev, next;
        Node(int k, int v) { key = k; val = v; }
    }
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0);   // sentinels
    private final int capacity;

    public LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    public int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        remove(n);
        addFront(n);                      // just used
        return n.val;
    }

    public void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) { n.val = value; remove(n); addFront(n); return; }
        if (map.size() == capacity) {     // evict least recently used
            Node lru = tail.prev;
            remove(lru);
            map.remove(lru.key);
        }
        n = new Node(key, value);
        map.put(key, n);
        addFront(n);
    }

    private void remove(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addFront(Node n) {
        n.next = head.next; n.prev = head;
        head.next.prev = n; head.next = n;
    }
}`,
      dry: {
        input: 'capacity 2: put(1,1), put(2,2), get(1), put(3,3), get(2), put(4,4), get(1), get(3), get(4)',
        cols: ['call', 'list (most → least recent)', 'returns'],
        rows: [
          ['put(1,1)', '1', ''],
          ['put(2,2)', '2, 1', ''],
          ['get(1)', '1, 2', 1],
          ['put(3,3)', '3, 1 (evict 2)', ''],
          ['get(2)', '3, 1', -1],
          ['put(4,4)', '4, 3 (evict 1)', ''],
          ['get(1)', '4, 3', -1],
          ['get(3)', '3, 4', 3],
          ['get(4)', '4, 3', 4]
        ],
        out: '[1, -1, -1, 3, 4]'
      },
      remember: [
        '**HashMap + doubly linked list** with dummy head and tail.',
        'Node stores its **key** so eviction can remove it from the map.',
        'Shortcut: `LinkedHashMap(cap, 0.75f, true)` + override `removeEldestEntry`, but interviewers usually want the manual list.'
      ],
      pattern: 'Design · HashMap + doubly linked list',
      java: [
        ['private static class Node', 'nested node type'],
        ['sentinel head / tail', 'no null checks when adding or removing'],
        ['map.remove(key)', 'drop the evicted key'],
        ['LinkedHashMap accessOrder = true', 'built-in LRU ordering']
      ],
      time: 'O(1) get and put', space: 'O(capacity)',
      test: { run: 'LRUCache c = new LRUCache(2); List<Integer> out = new ArrayList<>(); c.put(1,1); c.put(2,2); out.add(c.get(1)); c.put(3,3); out.add(c.get(2)); c.put(4,4); out.add(c.get(1)); out.add(c.get(3)); out.add(c.get(4)); return out;', expect: '[1, -1, -1, 3, 4]' }
    },

    155: {
      slug: 'min-stack',
      title: 'Min Stack',
      idea: [
        'Store pairs `{value, min of the stack up to here}`. The minimum is always on top, and popping restores the previous minimum automatically.'
      ],
      code: String.raw`
class MinStack {
    private final Deque<int[]> st = new ArrayDeque<>();   // {value, min so far}

    public MinStack() {}

    public void push(int val) {
        int min = st.isEmpty() ? val : Math.min(val, st.peek()[1]);
        st.push(new int[]{val, min});
    }
    public void pop() { st.pop(); }
    public int top() { return st.peek()[0]; }
    public int getMin() { return st.peek()[1]; }
}`,
      dry: {
        input: 'push(-2), push(0), push(-3), getMin(), pop(), top(), getMin()',
        cols: ['call', 'stack (top first) {val, min}', 'returns'],
        rows: [
          ['push(-2)', '{-2,-2}', ''],
          ['push(0)', '{0,-2} {-2,-2}', ''],
          ['push(-3)', '{-3,-3} {0,-2} {-2,-2}', ''],
          ['getMin()', '', -3],
          ['pop()', '{0,-2} {-2,-2}', ''],
          ['top()', '', 0],
          ['getMin()', '', -2]
        ],
        out: '[-3, 0, -2]'
      },
      remember: [
        '**Each entry remembers the min below it.**',
        'All operations O(1).',
        'Alternative: second stack that pushes only when `val <= currentMin`.'
      ],
      pattern: 'Design · stack of (value, running min)',
      java: [
        ['Deque<int[]>', 'stack of pairs'],
        ['st.peek()[1]', 'current minimum']
      ],
      time: 'O(1) all ops', space: 'O(n)',
      test: { run: 'MinStack s = new MinStack(); List<Integer> out = new ArrayList<>(); s.push(-2); s.push(0); s.push(-3); out.add(s.getMin()); s.pop(); out.add(s.top()); out.add(s.getMin()); return out;', expect: '[-3, 0, -2]' }
    },

    394: {
      slug: 'decode-string',
      title: 'Decode String',
      idea: [
        'Two stacks: repeat counts and the text built **before** each `[`.',
        'On `[`, push the count and the current text, then start fresh. On `]`, pop both: `previous + current × count`.'
      ],
      code: String.raw`
class Solution {
    public String decodeString(String s) {
        Deque<Integer> counts = new ArrayDeque<>();
        Deque<StringBuilder> texts = new ArrayDeque<>();
        StringBuilder cur = new StringBuilder();
        int k = 0;
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) k = k * 10 + (c - '0');          // multi-digit counts
            else if (c == '[') {
                counts.push(k); texts.push(cur);
                cur = new StringBuilder(); k = 0;
            } else if (c == ']') {
                StringBuilder prev = texts.pop();
                prev.append(cur.toString().repeat(counts.pop()));
                cur = prev;
            } else cur.append(c);
        }
        return cur.toString();
    }
}`,
      dry: {
        input: 's = "3[a2[c]]"',
        cols: ['char', 'action', 'counts', 'texts', 'cur'],
        rows: [
          ['3', 'k = 3', '[]', '[]', '""'],
          ['[', 'push 3 and ""', '[3]', '[""]', '""'],
          ['a', 'append', '[3]', '[""]', '"a"'],
          ['2', 'k = 2', '[3]', '[""]', '"a"'],
          ['[', 'push 2 and "a"', '[2, 3]', '["a", ""]', '""'],
          ['c', 'append', '[2, 3]', '["a", ""]', '"c"'],
          [']', '"a" + "c" × 2', '[3]', '[""]', '"acc"'],
          [']', '"" + "acc" × 3', '[]', '[]', '"accaccacc"']
        ],
        out: '"accaccacc"'
      },
      remember: [
        '**Push (count, text so far) on `[`; pop and repeat on `]`.**',
        'Build counts digit by digit: `k = k * 10 + d` ("12[a]").',
        'Recursion with an index pointer works too.'
      ],
      pattern: 'Stack · nested structure',
      java: [
        ['Character.isDigit(c)', 'true for 0-9'],
        ['str.repeat(n)', 'Java 11+: repeat a string n times'],
        ['Deque<StringBuilder>', 'stack of partial strings']
      ],
      time: 'O(output length)', space: 'O(output length)',
      test: { call: 'decodeString("3[a2[c]]")', expect: 'accaccacc' }
    },

    735: {
      slug: 'asteroid-collision',
      title: 'Asteroid Collision',
      idea: [
        'Stack holds survivors. A collision happens only when the new asteroid moves left (`< 0`) and the top moves right (`> 0`).',
        'Smaller top explodes (pop and keep checking); equal sizes both explode; bigger top destroys the new one.'
      ],
      code: String.raw`
class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        Deque<Integer> st = new ArrayDeque<>();
        for (int a : asteroids) {
            boolean alive = true;
            while (alive && a < 0 && !st.isEmpty() && st.peek() > 0) {
                if (st.peek() < -a) { st.pop(); continue; }   // top explodes, keep going
                if (st.peek() == -a) st.pop();                // both explode
                alive = false;                                // new one is gone
            }
            if (alive) st.push(a);
        }
        int[] res = new int[st.size()];
        for (int i = res.length - 1; i >= 0; i--) res[i] = st.pop();   // stack top is the last survivor
        return res;
    }
}`,
      dry: {
        input: 'asteroids = [10,2,-5]',
        cols: ['asteroid', 'top', 'result', 'stack after'],
        rows: [
          [10, '–', 'push', '[10]'],
          [2, 10, 'same direction → push', '[10, 2]'],
          [-5, 2, '2 < 5 → 2 explodes', '[10]'],
          [-5, 10, '10 > 5 → -5 explodes', '[10]']
        ],
        out: '[10]'
      },
      remember: [
        'Collide only when **top > 0 and new < 0**.',
        'Three cases: smaller top pops (loop), equal both die, bigger top wins.',
        'Fill the result array from the back when popping.'
      ],
      pattern: 'Stack · simulation',
      java: [
        ['st.peek() == -a', 'Integer vs int: unboxes, so == compares values'],
        ['continue inside while', 're-check the new top']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'asteroidCollision(new int[]{10,2,-5})', expect: '[10]' }
    },

    1249: {
      slug: 'minimum-remove-to-make-valid-parentheses',
      title: 'Minimum Remove to Make Valid Parentheses',
      idea: [
        'Push the index of every `(`. A `)` with an empty stack has no partner: mark it for removal. Otherwise pop its partner.',
        'Any `(` left on the stack also has no partner. Remove all marked chars.'
      ],
      code: String.raw`
class Solution {
    public String minRemoveToMakeValid(String s) {
        StringBuilder sb = new StringBuilder(s);
        Deque<Integer> open = new ArrayDeque<>();          // indices of unmatched '('
        for (int i = 0; i < sb.length(); i++) {
            char c = sb.charAt(i);
            if (c == '(') open.push(i);
            else if (c == ')') {
                if (open.isEmpty()) sb.setCharAt(i, '*');  // no partner
                else open.pop();
            }
        }
        while (!open.isEmpty()) sb.setCharAt(open.pop(), '*');
        return sb.toString().replace("*", "");          // input has only letters and parens
    }
}`,
      dry: {
        input: 's = "a)b(c)d"',
        cols: ['i', 'char', 'action', 'open stack'],
        rows: [
          [0, 'a', '', '[]'],
          [1, ')', 'no partner → mark', '[]'],
          [2, 'b', '', '[]'],
          [3, '(', 'push 3', '[3]'],
          [4, 'c', '', '[3]'],
          [5, ')', 'pop 3', '[]'],
          [6, 'd', '', '[] → nothing left to mark']
        ],
        out: '"ab(c)d"'
      },
      remember: [
        '**Stack of `(` indices**; unmatched `)` marked on the way, unmatched `(` marked at the end.',
        'Mark then remove in one pass: `replace("*", "")`.',
        'Counter version: left-to-right drops bad `)`, right-to-left drops extra `(`.'
      ],
      pattern: 'Stack · index matching',
      java: [
        ['sb.setCharAt(i, c)', 'overwrite one char in a StringBuilder'],
        ['str.replace("*", "")', 'remove every marker (literal, not regex)']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'minRemoveToMakeValid("a)b(c)d")', expect: 'ab(c)d' }
    }
  }
});
