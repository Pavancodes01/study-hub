// Java DSA code templates. Shared by dsa-templates.html (the sheet) and dsa-solutions.html ("Templates used" links).
// Block fields:
//   id      stable anchor: dsa-templates.html#t-<id>
//   used    problem numbers (lc in problems-data.js) whose solution uses this block
//   alt     problems where this block is a valid alternative to the solution shown
//   none    text for blocks no listed problem uses (LeetCode refs, not links)
//   mode    'members' = class-level code (fields, methods, classes); default = statements
//   ctx     extra local declarations the compile check needs (not shown on the page)
const TEMPLATE_INTRO = {
  title: 'Java DSA Code Templates',
  date: '7 Dec 2026',
  lede: 'Most DSA solutions are built from the same 20–30 small code blocks. A problem says **what** to find, and you plug a condition into one of these templates. Example: "pick the first negative number" = the **find first match** loop with the condition `a[i] < 0`.',
  steps: [
    'Read the problem and spot the key words ("first", "count", "subarray", "sorted", "top k").',
    'Pick the matching template from this sheet.',
    'Swap in your condition and what you return.'
  ]
};

const TEMPLATES = [
  // ───────────────────────────── DATA STRUCTURES ─────────────────────────────
  {
    id: 'array', num: 1, group: 'Data structures', title: 'Array (int[])',
    intro: 'Fixed size, index access in O(1). Almost every problem starts with one of these loops.',
    tip: 'Print for debugging: `System.out.println(Arrays.toString(a));`',
    blocks: [
      { id: 'arr-create', title: 'Create and fill', used: [503, 322, 743, 787],
        code: String.raw`
int[] a = new int[n];            // all zeros
int[] b = {3, 1, 4};
Arrays.fill(a, -1);              // set every slot
int[] copy = Arrays.copyOf(a, a.length);
int[] part = Arrays.copyOfRange(a, 2, 5); // index 2..4` },
      { id: 'arr-traverse', title: 'Traverse forward / backward', used: [238, 88, 2239],
        code: String.raw`
for (int i = 0; i < a.length; i++) { /* a[i] */ }
for (int i = a.length - 1; i >= 0; i--) { /* right to left */ }
for (int x : a) { /* value only, no index */ }` },
      { id: 'arr-first', title: 'Find FIRST element matching a condition', note: 'First negative, first even, first > k.', used: [28, 14, 55],
        code: String.raw`
int firstIdx = -1;
for (int i = 0; i < a.length; i++) {
    if (a[i] < 0) {          // <-- your condition
        firstIdx = i;
        break;               // stop at the first match
    }
}` },
      { id: 'arr-last', title: 'Find LAST match', note: 'Loop from the right and break, or keep overwriting.', used: [31, 763],
        code: String.raw`
int lastIdx = -1;
for (int i = 0; i < a.length; i++) if (a[i] < 0) lastIdx = i;` },
      { id: 'arr-count', title: 'Count / sum with a condition', used: [1004, 621, 1319],
        code: String.raw`
int count = 0; long sum = 0;     // long avoids overflow
for (int x : a) {
    if (x > 0) count++;
    sum += x;
}` },
      { id: 'arr-minmax', title: 'Min / max (value and index)', used: [875, 1011, 410, 14, 2239],
        code: String.raw`
int max = Integer.MIN_VALUE, maxIdx = -1;
for (int i = 0; i < a.length; i++) {
    if (a[i] > max) { max = a[i]; maxIdx = i; }
}` },
      { id: 'arr-running', title: 'Running value from the left (best so far, min so far)', used: [121, 42, 53],
        code: String.raw`
int minSoFar = Integer.MAX_VALUE, best = 0;
for (int x : a) {
    minSoFar = Math.min(minSoFar, x);
    best = Math.max(best, x - minSoFar);   // e.g. stock profit
}` },
      { id: 'arr-prefix', title: 'Prefix sum (sum of any range in O(1))', note: 'The solutions use the running-prefix form (product array in 238, running sum + map in 560).', used: [238, 560, 525],
        code: String.raw`
int[] pre = new int[n + 1];
for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
int rangeSum = pre[r + 1] - pre[l];        // sum of a[l..r]` },
      { id: 'arr-swap', title: 'Swap and reverse in place', mode: 'members', used: [31, 75, 283, 344, 557],
        code: String.raw`
void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
void reverse(int[] a, int l, int r) { while (l < r) swap(a, l++, r--); }` },
      { id: 'arr-neighbours', title: 'Check neighbours (peaks, sorted check, consecutive runs)', used: [122, 26, 15],
        code: String.raw`
for (int i = 1; i < a.length; i++) {
    if (a[i] < a[i - 1]) { /* not sorted at i */ }
}` },
      { id: 'arr-vote', title: 'Majority vote (Boyer-Moore)', note: 'Find the value that appears more than n/2 times in O(1) space.', used: [169],
        code: String.raw`
int candidate = 0, votes = 0;
for (int x : a) {
    if (votes == 0) candidate = x;
    votes += (x == candidate) ? 1 : -1;
}` },
      { id: 'arr-2d', title: '2D array: rows, columns, 4 directions', used: [200, 994, 130, 417, 79, 1091],
        code: String.raw`
int rows = g.length, cols = g[0].length;
for (int r = 0; r < rows; r++)
    for (int c = 0; c < cols; c++) { /* g[r][c] */ }

int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
for (int[] d : dirs) {
    int nr = r + d[0], nc = c + d[1];
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) { /* valid neighbour */ }
}` }
    ]
  },

  {
    id: 'list', num: 2, group: 'Data structures', title: 'ArrayList (dynamic array)',
    intro: 'Use it when you don\'t know the size up front, or when you return a `List<Integer>`.',
    blocks: [
      { id: 'list-basic', title: 'Create, add, read, update', used: [15, 102, 56, 763],
        code: String.raw`
List<Integer> list = new ArrayList<>();
list.add(5);                 // add at end, O(1)
list.add(0, 9);              // insert at index 0, O(n)
int x = list.get(i);         // read
list.set(i, 7);              // update
int size = list.size();
boolean has = list.contains(5);   // O(n) — use a HashSet if you do this a lot` },
      { id: 'list-remove', title: 'Remove (watch out!)', note: 'Backtracking undoes its last choice with remove-by-index.', used: [39, 46, 78],
        code: String.raw`
list.remove(list.size() - 1);       // remove by INDEX (int)
list.remove(Integer.valueOf(5));    // remove by VALUE (object)` },
      { id: 'list-traverse', title: 'Traverse', used: [1203, 721],
        code: String.raw`
for (int i = 0; i < list.size(); i++) { /* list.get(i) */ }
for (int x : list) { /* value */ }` },
      { id: 'list-removeif', title: 'Remove items while looping', note: 'Never `remove()` inside a for-each.', none: 'Not used in the list yet. Handy for filtering results in place.',
        code: String.raw`
list.removeIf(x -> x < 0);          // drop all negatives` },
      { id: 'list-collect', title: 'Collect results with a condition', used: [802, 417, 1268],
        code: String.raw`
List<Integer> res = new ArrayList<>();
for (int x : a) if (x % 2 == 0) res.add(x);` },
      { id: 'list-of-lists', title: 'List of lists (grouping, 3Sum results, adjacency list)', used: [15, 49, 39, 46, 78, 102, 207],
        ctx: 'int a = 1, b = 2, c = 3; List<Integer> current = new ArrayList<>();',
        code: String.raw`
List<List<Integer>> res = new ArrayList<>();
res.add(Arrays.asList(a, b, c));            // fixed-size row
res.add(new ArrayList<>(current));          // COPY a list you keep changing` },
      { id: 'list-convert', title: 'Convert', used: [56, 57, 986, 721],
        ctx: 'List<int[]> pairs = new ArrayList<>();',
        code: String.raw`
List<Integer> l = new ArrayList<>(Arrays.asList(1, 2, 3)); // literal → mutable list
int[] arr = list.stream().mapToInt(Integer::intValue).toArray(); // List<Integer> → int[]
int[][] grid = pairs.toArray(new int[0][]);                 // List<int[]> → int[][]
Collections.reverse(list);
Collections.sort(list);` }
    ]
  },

  {
    id: 'string', num: 3, group: 'Data structures', title: 'String and StringBuilder',
    intro: 'A String can\'t be changed. Building one with `+=` in a loop is O(n²), so use a StringBuilder to build text.',
    blocks: [
      { id: 'str-traverse', title: 'Traverse characters', used: [3, 125, 14, 13, 205],
        code: String.raw`
for (int i = 0; i < s.length(); i++) { char c = s.charAt(i); }
for (char c : s.toCharArray()) { /* c */ }` },
      { id: 'str-char', title: 'Character checks and conversions', used: [125, 394, 17, 752, 767],
        code: String.raw`
Character.isDigit(c);  Character.isLetter(c);  Character.isLetterOrDigit(c);
Character.toLowerCase(c);
int digit = c - '0';         // '7' → 7
int idx   = c - 'a';         // 'c' → 2 (for int[26])
char ch   = (char) ('a' + 2);  // 2 → 'c'` },
      { id: 'str-count26', title: 'Count characters with int[26]', note: 'Anagrams and frequency. Faster than a HashMap.', used: [242, 567, 76, 767, 621, 763],
        code: String.raw`
int[] cnt = new int[26];
for (char c : s.toCharArray()) cnt[c - 'a']++;
for (char c : t.toCharArray()) cnt[c - 'a']--;
// all zeros → s and t are anagrams` },
      { id: 'str-sb', title: 'StringBuilder: build, reverse, delete', used: [22, 17, 394, 1249, 297, 648, 767],
        code: String.raw`
StringBuilder sb = new StringBuilder();
sb.append('a').append(42).append("xy");
sb.insert(0, '-');
sb.deleteCharAt(sb.length() - 1);   // remove last char
sb.reverse();
sb.setCharAt(0, 'Z');
String out = sb.toString();` },
      { id: 'str-split', title: 'Split, trim, join', used: [648, 297],
        code: String.raw`
String[] words = s.trim().split("\\s+");   // split on one or more spaces
String joined  = String.join(" ", words);` },
      { id: 'str-substring', title: 'Substring and compare', used: [14, 76, 5, 648],
        code: String.raw`
s.substring(2, 5);          // chars at index 2..4
s.equals(t);                // NEVER use == for strings
s.compareTo(t);             // <0, 0, >0 (dictionary order)
s.indexOf("ab");            // -1 if not found
s.startsWith("pre");` },
      { id: 'str-sortchars', title: 'Sort the characters (anagram key)', used: [49],
        code: String.raw`
char[] arr = s.toCharArray();
Arrays.sort(arr);
String key = new String(arr);` },
      { id: 'str-palindrome', title: 'Palindrome check with two pointers', used: [125, 5],
        code: String.raw`
int l = 0, r = s.length() - 1;
while (l < r) {
    if (s.charAt(l) != s.charAt(r)) return false;
    l++; r--;
}
return true;` },
      { id: 'str-number', title: 'Number ↔ string', used: [297],
        code: String.raw`
int n = Integer.parseInt("123");
String t = String.valueOf(123);   // or Integer.toString(123)` }
    ]
  },

  {
    id: 'hashmap', num: 4, group: 'Data structures', title: 'HashMap',
    intro: 'Looks up a value by key in O(1) on average. Use it for "have I seen this?", "how many times?" and "where was it?".',
    tip: 'Need keys in sorted order? Use **TreeMap** (O(log n)): `firstKey()`, `lastKey()`, `floorKey(x)`, `ceilingKey(x)`. Used in 721 to group accounts in a stable order.',
    blocks: [
      { id: 'map-basic', title: 'Basic operations', used: [1, 138, 133, 677],
        code: String.raw`
Map<String, Integer> map = new HashMap<>();
map.put("a", 1);
int v = map.get("a");                 // null if missing — careful with int!
int w = map.getOrDefault("z", 0);     // safe read
boolean has = map.containsKey("a");
map.remove("a");` },
      { id: 'map-freq', title: 'Frequency count (the most used block)', used: [347, 904, 560],
        code: String.raw`
Map<Integer, Integer> freq = new HashMap<>();
for (int x : a) freq.put(x, freq.getOrDefault(x, 0) + 1);
// short form: freq.merge(x, 1, Integer::sum);` },
      { id: 'map-index', title: 'Value → index (Two Sum: look before you insert)', used: [1],
        code: String.raw`
Map<Integer, Integer> idx = new HashMap<>();
for (int i = 0; i < a.length; i++) {
    int need = target - a[i];
    if (idx.containsKey(need)) return new int[]{idx.get(need), i};
    idx.put(a[i], i);
}` },
      { id: 'map-group', title: 'Group items under a key (Group Anagrams)', used: [49, 721],
        code: String.raw`
Map<String, List<String>> groups = new HashMap<>();
for (String w : words) {
    String key = sortChars(w);
    groups.computeIfAbsent(key, k -> new ArrayList<>()).add(w);
}
return new ArrayList<>(groups.values());` },
      { id: 'map-prefix', title: 'Prefix sum + map (count subarrays with sum = k)', note: '525 stores the first index of each running count instead of how many times it appeared.', used: [560, 525],
        code: String.raw`
Map<Integer, Integer> seen = new HashMap<>();
seen.put(0, 1);                       // empty prefix
int sum = 0, count = 0;
for (int x : a) {
    sum += x;
    count += seen.getOrDefault(sum - k, 0);
    seen.merge(sum, 1, Integer::sum);
}` },
      { id: 'map-iterate', title: 'Iterate over entries', used: [721, 347],
        code: String.raw`
for (Map.Entry<Integer, Integer> e : freq.entrySet()) {
    int key = e.getKey(), val = e.getValue();
}
for (int key : freq.keySet()) { }
for (int val : freq.values()) { }` },
      { id: 'map-maxkey', title: 'Find the key with the max count', note: '621 does the same scan over an `int[26]` count.', used: [621],
        code: String.raw`
int bestKey = -1, bestCnt = 0;
for (var e : freq.entrySet())
    if (e.getValue() > bestCnt) { bestCnt = e.getValue(); bestKey = e.getKey(); }` }
    ]
  },

  {
    id: 'hashset', num: 5, group: 'Data structures', title: 'HashSet',
    intro: 'A bag of unique items that answers "is it in here?" in O(1). Use it when you only need yes/no, with no count or index.',
    tip: 'Need sorted unique values? Use **TreeSet**: `first()`, `last()`, `floor(x)`, `ceiling(x)`. 721 uses one to sort each account\'s emails.',
    blocks: [
      { id: 'set-basic', title: 'Basic operations', used: [128, 217, 752, 127],
        code: String.raw`
Set<Integer> set = new HashSet<>();
set.add(5);                  // returns false if 5 was already there
set.contains(5);
set.remove(5);
set.size();` },
      { id: 'set-dup', title: 'Duplicate check (stop at the first repeat)', used: [217],
        code: String.raw`
Set<Integer> seen = new HashSet<>();
for (int x : a) {
    if (!seen.add(x)) return true;   // add() == false → duplicate
}
return false;` },
      { id: 'set-distinct', title: 'Remove duplicates / count distinct', used: [128],
        code: String.raw`
Set<Integer> unique = new HashSet<>();
for (int x : a) unique.add(x);
int distinct = unique.size();` },
      { id: 'set-consec', title: 'Longest consecutive sequence', note: 'Only start counting at the beginning of a run.', used: [128],
        code: String.raw`
Set<Integer> s = new HashSet<>();
for (int x : a) s.add(x);
int best = 0;
for (int x : s) {
    if (!s.contains(x - 1)) {            // x starts a run
        int len = 1;
        while (s.contains(x + len)) len++;
        best = Math.max(best, len);
    }
}` },
      { id: 'set-intersect', title: 'Intersection / union of two arrays', none: 'Not in the list. LeetCode 349 Intersection of Two Arrays, 350.',
        code: String.raw`
Set<Integer> s1 = new HashSet<>(); for (int x : a) s1.add(x);
Set<Integer> common = new HashSet<>();
for (int x : b) if (s1.contains(x)) common.add(x);

Set<Integer> all = new HashSet<>(s1); all.addAll(common); // union
s1.retainAll(common);                                       // keep only common` },
      { id: 'set-visited', title: 'Visited set (grids, graphs, cycle checks)', used: [752, 127],
        code: String.raw`
Set<String> visited = new HashSet<>();
String key = r + "," + c;
if (visited.add(key)) { /* first time here */ }` }
    ]
  },

  {
    id: 'lhm', num: 6, group: 'Data structures', title: 'LinkedHashMap and LRU cache',
    intro: 'A HashMap that also remembers order: insertion order by default, or access order if you ask for it.',
    blocks: [
      { id: 'lhm-order', title: 'Keep insertion order (first unique character, ordered counts)', none: 'Not in the list. LeetCode 387 First Unique Character in a String.',
        code: String.raw`
Map<Character, Integer> cnt = new LinkedHashMap<>();
for (char c : s.toCharArray()) cnt.merge(c, 1, Integer::sum);
for (var e : cnt.entrySet())
    if (e.getValue() == 1) return e.getKey();   // first non-repeating char` },
      { id: 'lhm-lru-short', title: 'LRU cache in a few lines (good to mention in an interview)', mode: 'members', alt: [146],
        code: String.raw`
class LRUCache extends LinkedHashMap<Integer, Integer> {
    private final int cap;
    LRUCache(int cap) { super(cap, 0.75f, true); this.cap = cap; } // true = access order
    public int get(int key) { return super.getOrDefault(key, -1); }
    public void put(int key, int val) { super.put(key, val); }
    @Override protected boolean removeEldestEntry(Map.Entry<Integer, Integer> e) {
        return size() > cap;                     // evict least recently used
    }
}` },
      { id: 'lhm-lru-full', title: 'LRU cache from scratch (HashMap + doubly linked list)', note: 'What most interviewers want.', mode: 'members', used: [146],
        code: String.raw`
class LRUCache {
    class Node { int key, val; Node prev, next; Node(int k, int v) { key = k; val = v; } }
    private final int cap;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0);   // dummy ends

    LRUCache(int cap) { this.cap = cap; head.next = tail; tail.prev = head; }

    private void remove(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }

    public int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        remove(n); addFront(n);                  // mark as most recent
        return n.val;
    }

    public void put(int key, int val) {
        if (map.containsKey(key)) remove(map.get(key));
        Node n = new Node(key, val);
        map.put(key, n); addFront(n);
        if (map.size() > cap) {                  // evict from the back
            Node lru = tail.prev;
            remove(lru); map.remove(lru.key);
        }
    }
}` }
    ]
  },

  {
    id: 'stack', num: 7, group: 'Data structures', title: 'Stack (last in, first out)',
    intro: 'In Java, use `ArrayDeque` as a stack. It\'s faster than the old `Stack` class.',
    blocks: [
      { id: 'stack-basic', title: 'Basic operations', used: [20, 394, 735, 1249, 84],
        code: String.raw`
Deque<Integer> st = new ArrayDeque<>();
st.push(5);                 // add on top
int top = st.peek();        // look at top (null if empty)
int x = st.pop();           // remove top
boolean empty = st.isEmpty();   // ALWAYS check before pop/peek` },
      { id: 'stack-brackets', title: 'Matching brackets', used: [20, 1249],
        code: String.raw`
Deque<Character> st = new ArrayDeque<>();
for (char c : s.toCharArray()) {
    if (c == '(') st.push(')');
    else if (c == '[') st.push(']');
    else if (c == '{') st.push('}');
    else if (st.isEmpty() || st.pop() != c) return false;
}
return st.isEmpty();` },
      { id: 'stack-mono', title: 'Monotonic stack: next greater element', note: 'Daily Temperatures, stock span. For next smaller, flip `>` to `<`. For previous greater/smaller, read the top before you push.', used: [739, 496, 503, 901, 84, 907],
        code: String.raw`
int[] ans = new int[n];                    // 0 = none found
Deque<Integer> st = new ArrayDeque<>();    // holds INDICES, values decreasing
for (int i = 0; i < n; i++) {
    while (!st.isEmpty() && a[i] > a[st.peek()]) {
        int j = st.pop();
        ans[j] = i - j;                    // or a[i] for the value itself
    }
    st.push(i);
}` },
      { id: 'stack-rpn', title: 'Evaluate expression (Reverse Polish Notation)', none: 'Not in the list. LeetCode 150 Evaluate Reverse Polish Notation.',
        code: String.raw`
Deque<Integer> st = new ArrayDeque<>();
for (String t : tokens) {
    switch (t) {
        case "+" -> st.push(st.pop() + st.pop());
        case "*" -> st.push(st.pop() * st.pop());
        case "-" -> { int b = st.pop(), a = st.pop(); st.push(a - b); }
        case "/" -> { int b = st.pop(), a = st.pop(); st.push(a / b); }
        default  -> st.push(Integer.parseInt(t));
    }
}
return st.pop();` },
      { id: 'stack-min', title: 'Min stack (store the min alongside each value)', mode: 'members', used: [155],
        code: String.raw`
Deque<int[]> st = new ArrayDeque<>();      // {value, minSoFar}
void push(int x) { int m = st.isEmpty() ? x : Math.min(x, st.peek()[1]); st.push(new int[]{x, m}); }
int getMin() { return st.peek()[1]; }` },
      { id: 'stack-nested', title: 'Nested structure: push state on "[", pop on "]"', used: [394],
        code: String.raw`
Deque<Integer> counts = new ArrayDeque<>();
Deque<StringBuilder> texts = new ArrayDeque<>();
StringBuilder cur = new StringBuilder();
int num = 0;
for (char c : s.toCharArray()) {
    if (Character.isDigit(c)) num = num * 10 + (c - '0');
    else if (c == '[') { counts.push(num); texts.push(cur); cur = new StringBuilder(); num = 0; }
    else if (c == ']') { StringBuilder prev = texts.pop(); prev.append(cur.toString().repeat(counts.pop())); cur = prev; }
    else cur.append(c);
}` }
    ]
  },

  {
    id: 'queue', num: 8, group: 'Data structures', title: 'Queue and Deque',
    intro: 'A queue is first in, first out: join at the back, leave from the front. A deque lets you add and remove at both ends.',
    blocks: [
      { id: 'queue-basic', title: 'Queue basics', used: [102, 994, 207, 297],
        code: String.raw`
Queue<Integer> q = new ArrayDeque<>();     // or new LinkedList<>()
q.offer(5);                 // add to back
int front = q.peek();       // look at front (null if empty)
int x = q.poll();           // remove front (null if empty)` },
      { id: 'deque-basic', title: 'Deque basics', used: [239, 'GfG'],
        code: String.raw`
Deque<Integer> dq = new ArrayDeque<>();
dq.offerFirst(1);  dq.offerLast(2);
dq.peekFirst();    dq.peekLast();
dq.pollFirst();    dq.pollLast();` },
      { id: 'queue-window', title: 'Fixed window + queue of indices', note: 'First negative in every window of size k.', used: ['GfG'],
        code: String.raw`
Deque<Integer> q = new ArrayDeque<>();     // indices of negatives
List<Integer> res = new ArrayList<>();
for (int i = 0; i < a.length; i++) {
    if (a[i] < 0) q.offerLast(i);                              // 1. add new
    while (!q.isEmpty() && q.peekFirst() <= i - k) q.pollFirst(); // 2. drop out-of-window
    if (i >= k - 1) res.add(q.isEmpty() ? 0 : a[q.peekFirst()]);  // 3. answer
}` },
      { id: 'deque-mono', title: 'Monotonic deque: max of every window', note: 'Sliding Window Maximum.', used: [239],
        code: String.raw`
Deque<Integer> dq = new ArrayDeque<>();    // indices, values decreasing
int[] res = new int[n - k + 1];
for (int i = 0; i < n; i++) {
    if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();       // out of window
    while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();    // smaller ones are useless
    dq.offerLast(i);
    if (i >= k - 1) res[i - k + 1] = a[dq.peekFirst()];                 // front = max
}` },
      { id: 'queue-bfs', title: 'BFS level by level (grids, trees, shortest path in steps)', used: [994, 1091, 102, 199, 127, 752],
        code: String.raw`
Queue<int[]> q = new ArrayDeque<>();
q.offer(new int[]{sr, sc});
boolean[][] seen = new boolean[rows][cols];
seen[sr][sc] = true;
int steps = 0;
while (!q.isEmpty()) {
    int size = q.size();                   // everything at this level
    for (int s = 0; s < size; s++) {
        int[] cur = q.poll();
        // for each valid neighbour (nr, nc) not seen: seen = true; q.offer(...)
    }
    steps++;
}` },
      { id: 'queue-twostacks', title: 'Queue using two stacks', mode: 'members', none: 'Not in the list. LeetCode 232 Implement Queue using Stacks.',
        code: String.raw`
Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();
void push(int x) { in.push(x); }
int pop() { if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop()); return out.pop(); }` }
    ]
  },

  {
    id: 'heap', num: 9, group: 'Data structures', title: 'Heap (PriorityQueue)',
    intro: 'Always gives you the smallest (or largest) item in O(log n). Use it for "top k", "kth largest", "merge k" and "running median".',
    blocks: [
      { id: 'heap-basic', title: 'Min-heap and max-heap', used: [215, 295, 253],
        code: String.raw`
PriorityQueue<Integer> minH = new PriorityQueue<>();                          // smallest on top
PriorityQueue<Integer> maxH = new PriorityQueue<>(Collections.reverseOrder()); // largest on top
minH.offer(5);
int top = minH.peek();      // look
int x = minH.poll();        // remove top` },
      { id: 'heap-kth', title: 'Kth largest: keep a min-heap of size k', note: 'For the kth smallest, use a max-heap of size k instead.', used: [215, 703, 347],
        code: String.raw`
PriorityQueue<Integer> h = new PriorityQueue<>();
for (int x : a) {
    h.offer(x);
    if (h.size() > k) h.poll();     // throw away the smallest
}
return h.peek();                    // kth largest` },
      { id: 'heap-custom', title: 'Heap with a custom order (by frequency, by distance)', used: [347, 767, 23, 743],
        code: String.raw`
// int[] {value, freq}: smallest freq on top
PriorityQueue<int[]> h = new PriorityQueue<>((x, y) -> Integer.compare(x[1], y[1]));

// map entries by value, largest first
PriorityQueue<Map.Entry<Integer,Integer>> pq =
    new PriorityQueue<>((e1, e2) -> Integer.compare(e2.getValue(), e1.getValue()));
pq.addAll(freq.entrySet());

// points by distance², farthest on top (keep k closest)
PriorityQueue<int[]> far = new PriorityQueue<>(
    (p, q) -> Integer.compare(q[0]*q[0] + q[1]*q[1], p[0]*p[0] + p[1]*p[1]));` },
      { id: 'heap-mergek', title: 'Merge k sorted lists', used: [23],
        code: String.raw`
PriorityQueue<ListNode> h = new PriorityQueue<>((x, y) -> Integer.compare(x.val, y.val));
for (ListNode node : lists) if (node != null) h.offer(node);
ListNode dummy = new ListNode(0), tail = dummy;
while (!h.isEmpty()) {
    ListNode n = h.poll();
    tail.next = n; tail = n;
    if (n.next != null) h.offer(n.next);
}
return dummy.next;` },
      { id: 'heap-median', title: 'Running median with two heaps', mode: 'members', used: [295],
        code: String.raw`
PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder()); // smaller half
PriorityQueue<Integer> high = new PriorityQueue<>();                          // bigger half
void add(int x) {
    low.offer(x);
    high.offer(low.poll());                         // balance values
    if (high.size() > low.size()) low.offer(high.poll()); // balance sizes
}
double median() {
    return low.size() > high.size() ? low.peek() : (low.peek() + high.peek()) / 2.0;
}` }
    ]
  },

  {
    id: 'linked', num: 10, group: 'Data structures', title: 'Linked List',
    intro: 'Nodes joined by `next` pointers. Most answers come down to four moves: a dummy node, reversing, slow/fast pointers, and walking with `prev`.',
    tip: 'Java\'s built-in `LinkedList` works as a list, a queue and a deque: `addFirst`, `addLast`, `removeFirst`, `removeLast`, `getFirst`, `getLast`.',
    blocks: [
      { id: 'll-node', title: 'Node class', mode: 'members', used: [2, 21, 206],
        code: String.raw`
class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }` },
      { id: 'll-traverse', title: 'Traversal', used: [2, 138, 141],
        code: String.raw`
ListNode cur = head;
while (cur != null) {
    // use cur.val
    cur = cur.next;
}` },
      { id: 'll-first', title: 'Find first node matching a condition', none: 'Not in the list. Same walk as LeetCode 203 Remove Linked List Elements.',
        code: String.raw`
ListNode cur = head;
while (cur != null && !(cur.val < 0)) cur = cur.next;   // stops at first negative (or null)` },
      { id: 'll-dummy', title: 'Dummy node (when the head itself might change or be deleted)', note: 'The solutions use the dummy-head idea to build a new list (dummy + tail).', used: [2, 21, 23],
        code: String.raw`
ListNode dummy = new ListNode(0);
dummy.next = head;
ListNode prev = dummy, cur = head;
while (cur != null) {
    if (cur.val == target) prev.next = cur.next;   // delete cur
    else prev = cur;
    cur = cur.next;
}
return dummy.next;` },
      { id: 'll-reverse', title: 'Reverse a list', used: [206],
        code: String.raw`
ListNode prev = null, cur = head;
while (cur != null) {
    ListNode next = cur.next;   // 1. save
    cur.next = prev;            // 2. flip
    prev = cur;                 // 3. move prev
    cur = next;                 // 4. move cur
}
return prev;                    // new head` },
      { id: 'll-slowfast', title: 'Slow / fast pointers: middle and cycle', used: [141],
        code: String.raw`
ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) return true;      // cycle found
}
// no cycle; slow is now the middle` },
      { id: 'll-nth', title: 'N-th node from the end (fast goes n steps ahead)', none: 'Not in the list. LeetCode 19 Remove Nth Node From End of List.',
        code: String.raw`
ListNode dummy = new ListNode(0); dummy.next = head;
ListNode fast = dummy, slow = dummy;
for (int i = 0; i <= n; i++) fast = fast.next;
while (fast != null) { fast = fast.next; slow = slow.next; }
slow.next = slow.next.next;              // remove nth from end
return dummy.next;` },
      { id: 'll-merge', title: 'Merge two sorted lists', used: [21],
        code: String.raw`
ListNode dummy = new ListNode(0), tail = dummy;
while (l1 != null && l2 != null) {
    if (l1.val <= l2.val) { tail.next = l1; l1 = l1.next; }
    else                  { tail.next = l2; l2 = l2.next; }
    tail = tail.next;
}
tail.next = (l1 != null) ? l1 : l2;
return dummy.next;` }
    ]
  },

  {
    id: 'sorting', num: 11, group: 'Data structures', title: 'Sorting and custom comparators',
    intro: 'Sorting is often step 1 (intervals, 3Sum, greedy). A comparator returns a negative number when `a` should come before `b`.',
    tip: 'Prefer `Integer.compare(x, y)` over `x - y`: subtraction can overflow for big or negative numbers.',
    blocks: [
      { id: 'sort-builtin', title: 'Built-in sorts', used: [15, 49, 1268, 39],
        code: String.raw`
Arrays.sort(a);                                  // int[] ascending
Arrays.sort(a, 2, 5);                            // only index 2..4
Collections.sort(list);                          // List ascending
list.sort(Collections.reverseOrder());           // List descending
Integer[] boxed = {3, 1, 2};
Arrays.sort(boxed, Collections.reverseOrder());  // descending needs Integer[], not int[]` },
      { id: 'sort-2d', title: 'Sort 2D array / objects by a field', used: [56, 435, 452, 253],
        code: String.raw`
Arrays.sort(intervals, (x, y) -> Integer.compare(x[0], y[0]));  // by start
Arrays.sort(intervals, (x, y) -> Integer.compare(x[1], y[1]));  // by end` },
      { id: 'sort-twokeys', title: 'Sort by two keys (first by one field, ties by another)', note: '767 orders its heap by count, then by letter.', used: [767],
        ctx: 'List<Person> list = new ArrayList<>();',
        code: String.raw`
Arrays.sort(people, (p, q) -> p[0] != q[0]
        ? Integer.compare(q[0], p[0])     // height descending
        : Integer.compare(p[1], q[1]));   // then k ascending

// Comparator chaining style
list.sort(Comparator.comparing(Person::getAge).thenComparing(Person::getName));` },
      { id: 'sort-strings', title: 'Sort strings by a custom rule (Largest Number)', none: 'Not in the list. LeetCode 179 Largest Number.',
        code: String.raw`
String[] s = new String[n];
for (int i = 0; i < n; i++) s[i] = String.valueOf(nums[i]);
Arrays.sort(s, (x, y) -> (y + x).compareTo(x + y));` },
      { id: 'sort-entries', title: 'Sort map entries by value', alt: [347],
        code: String.raw`
List<Map.Entry<Integer,Integer>> entries = new ArrayList<>(freq.entrySet());
entries.sort((e1, e2) -> Integer.compare(e2.getValue(), e1.getValue()));   // highest count first` },
      { id: 'sort-counting', title: 'Counting sort (values in a small range, O(n + range))', alt: [75],
        code: String.raw`
int[] cnt = new int[101];
for (int x : a) cnt[x]++;
int i = 0;
for (int v = 0; v <= 100; v++) while (cnt[v]-- > 0) a[i++] = v;` },
      { id: 'sort-merge', title: 'Merge sort (write it once by hand; interviewers ask)', mode: 'members', none: 'Not in the list. LeetCode 912 Sort an Array; the merge step is 21 / 88.',
        code: String.raw`
void mergeSort(int[] a, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(a, l, m); mergeSort(a, m + 1, r);
    int[] tmp = new int[r - l + 1];
    int i = l, j = m + 1, k = 0;
    while (i <= m && j <= r) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i <= m) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    System.arraycopy(tmp, 0, a, l, tmp.length);
}` }
    ]
  },

  // ───────────────────────────── PATTERNS ─────────────────────────────
  {
    id: 'twoptr', num: 12, group: 'Patterns', title: 'Two pointers and sliding window', sol: ['tp', 'sw'],
    intro: 'These patterns run on arrays and strings. Two pointers means two indices moving toward each other or in the same direction. A sliding window is a range `[left, right]` that grows and shrinks.',
    tip: '**Which one?** Window size given (k) means a fixed window. "Longest/shortest with a condition" means a variable window. A sorted array with a pair to find means opposite ends.',
    blocks: [
      { id: 'tp-opposite', title: 'Opposite ends (sorted array, palindrome, container)', used: [167, 11, 42, 125, 15, 344],
        code: String.raw`
int l = 0, r = a.length - 1;
while (l < r) {
    int sum = a[l] + a[r];
    if (sum == target) return new int[]{l, r};
    else if (sum < target) l++;     // need bigger
    else r--;                       // need smaller
}` },
      { id: 'tp-readwrite', title: 'Read / write pointer (move zeroes, remove duplicates, filter in place)', used: [283, 26],
        code: String.raw`
int w = 0;                          // next slot to write
for (int r = 0; r < a.length; r++) {
    if (a[r] != 0) a[w++] = a[r];   // keep it
}
while (w < a.length) a[w++] = 0;` },
      { id: 'tp-twoarrays', title: 'Two arrays side by side (merge, intersection of sorted arrays)', used: [88, 986, 21],
        code: String.raw`
int i = 0, j = 0;
while (i < a.length && j < b.length) {
    if (a[i] == b[j]) { /* match */ i++; j++; }
    else if (a[i] < b[j]) i++;
    else j++;
}` },
      { id: 'tp-threeway', title: 'Three-way partition (Dutch flag)', used: [75],
        code: String.raw`
int lo = 0, mid = 0, hi = a.length - 1;
while (mid <= hi) {
    if (a[mid] == 0) swap(a, lo++, mid++);
    else if (a[mid] == 1) mid++;
    else swap(a, mid, hi--);        // new a[mid] not checked yet
}` },
      { id: 'sw-fixed', title: 'Fixed-size window (max sum / average of k consecutive)', used: [567, 'GfG', 239],
        code: String.raw`
int sum = 0, best = Integer.MIN_VALUE;
for (int i = 0; i < a.length; i++) {
    sum += a[i];                        // add new element
    if (i >= k) sum -= a[i - k];        // drop element leaving the window
    if (i >= k - 1) best = Math.max(best, sum);
}` },
      { id: 'sw-variable', title: 'Variable-size window (longest / shortest subarray that satisfies a rule)', note: 'For the shortest window, flip it: shrink while **valid** and record the answer inside the while loop (76).', used: [3, 904, 1004, 76],
        code: String.raw`
int left = 0, best = 0;
Map<Character, Integer> cnt = new HashMap<>();
for (int right = 0; right < s.length(); right++) {
    char c = s.charAt(right);
    cnt.merge(c, 1, Integer::sum);                 // 1. expand
    while (cnt.get(c) > 1) {                       // 2. shrink while INVALID
        char d = s.charAt(left++);
        cnt.merge(d, -1, Integer::sum);
    }
    best = Math.max(best, right - left + 1);       // 3. record answer
}` }
    ]
  },

  {
    id: 'bsearch', num: 13, group: 'Patterns', title: 'Binary search and intervals', sol: ['bs', 'intv'],
    intro: 'Use binary search when the data is sorted, or when the answer has a yes/no cut-off ("can we do it with speed x?"). For interval problems, sort by start or end first, then sweep once.',
    blocks: [
      { id: 'bs-exact', title: 'Exact match', used: [33],
        code: String.raw`
int lo = 0, hi = a.length - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;      // avoids overflow
    if (a[mid] == target) return mid;
    else if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return -1;` },
      { id: 'bs-lower', title: 'Lower bound: first index with a[i] >= target', note: 'Insert position, first occurrence.', used: [34, 300],
        code: String.raw`
int lo = 0, hi = a.length;             // hi = length, not length - 1
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid;
}
return lo;                             // last occurrence = lowerBound(target + 1) - 1` },
      { id: 'bs-answer', title: 'Search on the answer (Koko bananas, ship capacity, min max)', used: [875, 1011, 410],
        code: String.raw`
int lo = minPossible, hi = maxPossible;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (canDo(mid)) hi = mid;          // works → try smaller
    else lo = mid + 1;                 // fails → need bigger
}
return lo;                             // smallest value that works` },
      { id: 'bs-rotated', title: 'Rotated sorted array: one half is always sorted', used: [33],
        code: String.raw`
int lo = 0, hi = a.length - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == target) return mid;
    if (a[lo] <= a[mid]) {                                   // left half sorted
        if (a[lo] <= target && target < a[mid]) hi = mid - 1; else lo = mid + 1;
    } else {                                                 // right half sorted
        if (a[mid] < target && target <= a[hi]) lo = mid + 1; else hi = mid - 1;
    }
}
return -1;` },
      { id: 'bs-partition', title: 'Binary search on a cut (median of two sorted arrays)', note: 'Search how many items the shorter array puts on the left; the other array fills the rest of the half.', used: [4],
        ctx: 'int[] p = {1, 3}, q = {2};',
        code: String.raw`
int m = p.length, half = (m + q.length + 1) / 2;   // p is the shorter array
int lo = 0, hi = m;
while (lo <= hi) {
    int i = lo + (hi - lo) / 2, j = half - i;      // i from p, j from q on the left
    int pL = i == 0 ? Integer.MIN_VALUE : p[i - 1], pR = i == m ? Integer.MAX_VALUE : p[i];
    int qL = j == 0 ? Integer.MIN_VALUE : q[j - 1], qR = j == q.length ? Integer.MAX_VALUE : q[j];
    if (pL <= qR && qL <= pR) break;               // correct cut: answer from pL, qL, pR, qR
    else if (pL > qR) hi = i - 1;                  // took too many from p
    else lo = i + 1;
}` },
      { id: 'iv-merge', title: 'Merge overlapping intervals', used: [56, 57],
        code: String.raw`
Arrays.sort(iv, (x, y) -> Integer.compare(x[0], y[0]));
List<int[]> res = new ArrayList<>();
for (int[] cur : iv) {
    if (res.isEmpty() || res.get(res.size() - 1)[1] < cur[0]) res.add(cur);  // no overlap
    else res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], cur[1]); // extend
}
return res.toArray(new int[0][]);` },
      { id: 'iv-overlap', title: 'Overlap check and intersection of two intervals', used: [986, 57],
        code: String.raw`
boolean overlap = a[0] <= b[1] && b[0] <= a[1];
int start = Math.max(a[0], b[0]), end = Math.min(a[1], b[1]);   // valid if start <= end` },
      { id: 'iv-greedy-end', title: 'Greedy by end time (max non-overlapping, min arrows)', used: [435, 452],
        code: String.raw`
Arrays.sort(iv, (x, y) -> Integer.compare(x[1], y[1]));
int count = 0, lastEnd = Integer.MIN_VALUE;
for (int[] cur : iv) {
    if (cur[0] >= lastEnd) { count++; lastEnd = cur[1]; }   // keep it
}` },
      { id: 'iv-sweep', title: 'Meeting rooms / max overlap at once (sweep start and end times)', note: '253\'s solution uses a min-heap of end times; this sweep is the other standard answer.', alt: [253],
        code: String.raw`
int[] starts = new int[n], ends = new int[n];   // fill with each meeting's start / end
Arrays.sort(starts); Arrays.sort(ends);
int rooms = 0, best = 0, j = 0;
for (int i = 0; i < starts.length; i++) {
    while (ends[j] <= starts[i]) { rooms--; j++; }   // j never passes i: those meetings started earlier
    rooms++; best = Math.max(best, rooms);
}` },
      { id: 'iv-heap', title: 'Rooms in use: min-heap of end times', used: [253],
        code: String.raw`
Arrays.sort(iv, (x, y) -> Integer.compare(x[0], y[0]));
PriorityQueue<Integer> ends = new PriorityQueue<>();
for (int[] m : iv) {
    if (!ends.isEmpty() && ends.peek() <= m[0]) ends.poll();   // reuse the room that frees first
    ends.offer(m[1]);
}
int rooms = ends.size();` }
    ]
  },

  {
    id: 'trees', num: 14, group: 'Patterns', title: 'Trees', sol: ['tree', 'bfs'],
    intro: 'One recursive function per problem: trust it on the left and right subtrees, then combine at the node. Decide what it **returns** to the parent and what it **records** globally.',
    blocks: [
      { id: 'tree-node', title: 'TreeNode and the three DFS orders', mode: 'members', used: [104, 297, 98],
        code: String.raw`
class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }

void dfs(TreeNode node) {
    if (node == null) return;
    // pre-order: work here (serialize, copy)
    dfs(node.left);
    // in-order: work here (BST in sorted order)
    dfs(node.right);
    // post-order: work here (heights, sums from children)
}` },
      { id: 'tree-height', title: 'Return height, record the answer (diameter, max path)', mode: 'members', used: [543, 124, 104],
        code: String.raw`
int best = 0;
int height(TreeNode node) {
    if (node == null) return 0;
    int l = height(node.left), r = height(node.right);
    best = Math.max(best, l + r);          // answer that bends through this node
    return 1 + Math.max(l, r);             // what the parent can use
}` },
      { id: 'tree-bfs', title: 'Level-order BFS', used: [102, 199],
        code: String.raw`
List<List<Integer>> levels = new ArrayList<>();
Deque<TreeNode> q = new ArrayDeque<>();
if (root != null) q.offer(root);
while (!q.isEmpty()) {
    List<Integer> level = new ArrayList<>();
    for (int s = q.size(); s > 0; s--) {   // exactly one level
        TreeNode node = q.poll();
        level.add(node.val);
        if (node.left != null) q.offer(node.left);
        if (node.right != null) q.offer(node.right);
    }
    levels.add(level);
}` },
      { id: 'tree-bst', title: 'BST check with (low, high) bounds', mode: 'members', used: [98],
        code: String.raw`
boolean valid(TreeNode node, long low, long high) {
    if (node == null) return true;
    if (node.val <= low || node.val >= high) return false;
    return valid(node.left, low, node.val) && valid(node.right, node.val, high);
}
// call: valid(root, Long.MIN_VALUE, Long.MAX_VALUE)` },
      { id: 'tree-inorder-iter', title: 'Iterative in-order with a stack', alt: [98], none: 'Also LeetCode 94 Binary Tree Inorder Traversal, 230 Kth Smallest in a BST.',
        code: String.raw`
Deque<TreeNode> st = new ArrayDeque<>();
TreeNode cur = root;
while (cur != null || !st.isEmpty()) {
    while (cur != null) { st.push(cur); cur = cur.left; }   // go left as far as possible
    cur = st.pop();
    // visit cur.val (sorted order in a BST)
    cur = cur.right;
}` },
      { id: 'tree-lca', title: 'Lowest common ancestor', mode: 'members', used: [236],
        code: String.raw`
TreeNode lca(TreeNode root, TreeNode p, TreeNode q) {
    if (root == null || root == p || root == q) return root;
    TreeNode l = lca(root.left, p, q), r = lca(root.right, p, q);
    if (l != null && r != null) return root;    // split here
    return l != null ? l : r;
}` }
    ]
  },

  {
    id: 'graphs', num: 15, group: 'Patterns', title: 'Graphs', sol: ['graph', 'bfs'],
    intro: 'Build an adjacency list, then DFS or BFS with a visited set. Weighted shortest path: Dijkstra (non-negative) or Bellman-Ford (limited edges). A grid is a graph with 4 neighbours per cell.',
    blocks: [
      { id: 'g-adj', title: 'Build an adjacency list from an edge list', used: [207, 210, 310, 743, 1203],
        code: String.raw`
List<List<Integer>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
for (int[] e : edges) {
    adj.get(e[0]).add(e[1]);
    adj.get(e[1]).add(e[0]);       // drop this line for a directed graph
}` },
      { id: 'g-dfs', title: 'DFS with a visited array', mode: 'members', used: [133, 802, 547],
        code: String.raw`
boolean[] visited;
List<List<Integer>> adj;
void dfs(int u) {
    visited[u] = true;
    for (int v : adj.get(u)) if (!visited[v]) dfs(v);
}
// components: for each u not visited → count++, dfs(u)` },
      { id: 'g-flood', title: 'Grid flood fill (islands, regions)', mode: 'members', used: [200, 130, 417, 79],
        code: String.raw`
void fill(char[][] g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
    g[r][c] = '0';                         // mark visited
    fill(g, r + 1, c); fill(g, r - 1, c); fill(g, r, c + 1); fill(g, r, c - 1);
}` },
      { id: 'g-multibfs', title: 'Multi-source BFS (all starts in the queue at time 0)', used: [994],
        code: String.raw`
Deque<int[]> q = new ArrayDeque<>();
for (int r = 0; r < grid.length; r++)
    for (int c = 0; c < grid[0].length; c++)
        if (grid[r][c] == 2) q.offer(new int[]{r, c});   // every source
int minutes = 0;
while (!q.isEmpty()) {
    for (int s = q.size(); s > 0; s--) { int[] cur = q.poll(); /* spread to neighbours */ }
    minutes++;
}` },
      { id: 'g-dijkstra', title: 'Dijkstra with a PriorityQueue', used: [743],
        ctx: 'List<List<int[]>> wadj = new ArrayList<>(); int startNode = 0;',
        code: String.raw`
int[] dist = new int[n];
Arrays.fill(dist, Integer.MAX_VALUE);
dist[startNode] = 0;
PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> Integer.compare(x[0], y[0]));  // {dist, node}
pq.offer(new int[]{0, startNode});
while (!pq.isEmpty()) {
    int[] cur = pq.poll();
    int d = cur[0], u = cur[1];
    if (d > dist[u]) continue;                       // stale entry
    for (int[] e : wadj.get(u))                      // e = {v, weight}
        if (d + e[1] < dist[e[0]]) { dist[e[0]] = d + e[1]; pq.offer(new int[]{dist[e[0]], e[0]}); }
}` },
      { id: 'g-bellman', title: 'Bellman-Ford with k rounds (at most k + 1 edges)', used: [787],
        code: String.raw`
int[] price = new int[n];
Arrays.fill(price, Integer.MAX_VALUE);
price[src] = 0;
for (int round = 0; round <= k; round++) {
    int[] next = price.clone();                      // read last round, write a copy
    for (int[] f : flights)
        if (price[f[0]] != Integer.MAX_VALUE && price[f[0]] + f[2] < next[f[1]])
            next[f[1]] = price[f[0]] + f[2];
    price = next;
}` }
    ]
  },

  {
    id: 'unionfind', num: 16, group: 'Patterns', title: 'Union Find', sol: ['uf'],
    intro: 'Keeps groups. `find(x)` returns the group leader; `union(a, b)` joins two groups and returns false if they were already joined (a cycle or a repeat).',
    blocks: [
      { id: 'uf-core', title: 'parent[], find with path halving, union', mode: 'members', used: [547, 684, 721, 947, 990, 1319],
        code: String.raw`
int[] parent;
void init(int n) { parent = new int[n]; for (int i = 0; i < n; i++) parent[i] = i; }
int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }   // path halving
    return x;
}
boolean union(int a, int b) {
    int ra = find(a), rb = find(b);
    if (ra == rb) return false;            // already together → cycle / redundant
    parent[ra] = rb;
    return true;
}` },
      { id: 'uf-size', title: 'Union by size (keeps trees shallow)', mode: 'members', none: 'Drop-in upgrade for the union above; the list\'s solutions skip it for brevity.',
        code: String.raw`
int[] parent, size;
int find(int x) { while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
boolean union(int a, int b) {
    int ra = find(a), rb = find(b);
    if (ra == rb) return false;
    if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }   // attach smaller under bigger
    parent[rb] = ra;
    size[ra] += size[rb];
    return true;
}` },
      { id: 'uf-count', title: 'Count components', mode: 'members', used: [547, 947, 1319],
        code: String.raw`
int[] parent;
int find(int x) { while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
int countGroups(int n, int[][] edges) {
    parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    int groups = n;
    for (int[] e : edges) {
        int ra = find(e[0]), rb = find(e[1]);
        if (ra != rb) { parent[ra] = rb; groups--; }   // each real merge removes one group
    }
    return groups;
}` }
    ]
  },

  {
    id: 'topo', num: 17, group: 'Patterns', title: 'Topological sort', sol: ['top'],
    intro: 'Order tasks so every dependency comes first. Edge direction: `prerequisite → task`. Fewer than n nodes out of Kahn\'s queue means a cycle.',
    blocks: [
      { id: 'topo-kahn', title: 'Kahn\'s algorithm (order + cycle check)', used: [207, 210, 269, 1203],
        ctx: 'List<List<Integer>> adj = new ArrayList<>(); int[] indeg = new int[n];',
        code: String.raw`
Deque<Integer> q = new ArrayDeque<>();
for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
List<Integer> order = new ArrayList<>();
while (!q.isEmpty()) {
    int u = q.poll();
    order.add(u);
    for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
}
boolean hasCycle = order.size() < n;` },
      { id: 'topo-dfs', title: '3-colour DFS (cycle detection, safe nodes)', mode: 'members', used: [802],
        code: String.raw`
int[] state;                     // 0 new, 1 on current path, 2 done
boolean safe(int[][] g, int u) {
    if (state[u] != 0) return state[u] == 2;
    state[u] = 1;
    for (int v : g[u]) if (!safe(g, v)) return false;   // hit a node on the path → cycle
    state[u] = 2;
    return true;
}` },
      { id: 'topo-leaves', title: 'Leaf trimming on an undirected tree (find the centre)', used: [310],
        ctx: 'List<List<Integer>> adj = new ArrayList<>(); int[] deg = new int[n];',
        code: String.raw`
List<Integer> leaves = new ArrayList<>();
for (int i = 0; i < n; i++) if (deg[i] == 1) leaves.add(i);
int remaining = n;
while (remaining > 2) {
    remaining -= leaves.size();
    List<Integer> next = new ArrayList<>();
    for (int leaf : leaves)
        for (int nb : adj.get(leaf)) if (--deg[nb] == 1) next.add(nb);
    leaves = next;
}` }
    ]
  },

  {
    id: 'trie', num: 18, group: 'Patterns', title: 'Trie', sol: ['trie'],
    intro: 'A tree of characters for prefix questions. Insert and lookup cost O(word length), no matter how many words are stored.',
    blocks: [
      { id: 'trie-node', title: 'Node and insert', mode: 'members', used: [208, 211, 212, 648, 677, 1268],
        code: String.raw`
class Node { Node[] next = new Node[26]; boolean end; }
Node root = new Node();
void insert(String w) {
    Node n = root;
    for (char c : w.toCharArray()) {
        if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
        n = n.next[c - 'a'];
    }
    n.end = true;
}` },
      { id: 'trie-search', title: 'Search and startsWith', mode: 'members', used: [208, 648, 677],
        code: String.raw`
class Node { Node[] next = new Node[26]; boolean end; }
Node root = new Node();
Node walk(String s) {
    Node n = root;
    for (char c : s.toCharArray()) {
        n = n.next[c - 'a'];
        if (n == null) return null;          // path breaks
    }
    return n;
}
boolean search(String w)     { Node n = walk(w); return n != null && n.end; }
boolean startsWith(String p) { return walk(p) != null; }` },
      { id: 'trie-wildcard', title: 'Wildcard search (\'.\' matches any letter)', mode: 'members', used: [211],
        code: String.raw`
class Node { Node[] next = new Node[26]; boolean end; }
boolean dfs(Node n, String w, int i) {
    if (n == null) return false;
    if (i == w.length()) return n.end;
    char c = w.charAt(i);
    if (c != '.') return dfs(n.next[c - 'a'], w, i + 1);
    for (Node child : n.next) if (dfs(child, w, i + 1)) return true;
    return false;
}` }
    ]
  },

  {
    id: 'backtrack', num: 19, group: 'Patterns', title: 'Backtracking', sol: ['dfs'],
    intro: 'Build answers one choice at a time: **choose → explore → un-choose**. Always add a **copy** of the path to the result.',
    blocks: [
      { id: 'bt-skeleton', title: 'The skeleton', mode: 'members', used: [39, 46, 78, 22, 17],
        code: String.raw`
List<List<Integer>> res = new ArrayList<>();
void backtrack(int[] nums, int start, List<Integer> path) {
    if (/* path is complete */ path.size() == nums.length) { res.add(new ArrayList<>(path)); return; }
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);                  // choose
        backtrack(nums, i + 1, path);       // explore
        path.remove(path.size() - 1);       // un-choose
    }
}` },
      { id: 'bt-subsets', title: 'Subsets (record every node)', mode: 'members', used: [78],
        code: String.raw`
List<List<Integer>> res = new ArrayList<>();
void subsets(int[] nums, int start, List<Integer> path) {
    res.add(new ArrayList<>(path));         // every path is a subset
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);
        subsets(nums, i + 1, path);
        path.remove(path.size() - 1);
    }
}` },
      { id: 'bt-perm', title: 'Permutations with used[]', mode: 'members', used: [46],
        code: String.raw`
List<List<Integer>> res = new ArrayList<>();
void permute(int[] nums, boolean[] used, List<Integer> path) {
    if (path.size() == nums.length) { res.add(new ArrayList<>(path)); return; }
    for (int i = 0; i < nums.length; i++) {          // from 0 every level
        if (used[i]) continue;
        used[i] = true;  path.add(nums[i]);
        permute(nums, used, path);
        used[i] = false; path.remove(path.size() - 1);
    }
}` },
      { id: 'bt-comb', title: 'Combinations: reuse (i) vs no reuse (i + 1)', mode: 'members', used: [39],
        code: String.raw`
List<List<Integer>> res = new ArrayList<>();
void combo(int[] c, int remain, int start, List<Integer> path) {   // c sorted
    if (remain == 0) { res.add(new ArrayList<>(path)); return; }
    for (int i = start; i < c.length; i++) {
        if (c[i] > remain) break;                    // prune: the rest are bigger
        path.add(c[i]);
        combo(c, remain - c[i], i, path);            // i = reuse allowed; i + 1 = each once
        path.remove(path.size() - 1);
    }
}` },
      { id: 'bt-dups', title: 'Skip duplicates after sorting', none: 'Not in the list. LeetCode 40 Combination Sum II, 90 Subsets II. 15 (3Sum) uses the same skip outside recursion.',
        ctx: 'int start = 0;',
        code: String.raw`
Arrays.sort(nums);
for (int i = start; i < nums.length; i++) {
    if (i > start && nums[i] == nums[i - 1]) continue;   // same value at this level → skip
    // choose nums[i], recurse with i + 1, un-choose
}` },
      { id: 'bt-grid', title: 'Grid search: mark, explore 4 ways, restore', mode: 'members', used: [79, 212],
        code: String.raw`
boolean dfs(char[][] b, String w, int r, int c, int k) {
    if (k == w.length()) return true;
    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != w.charAt(k)) return false;
    char tmp = b[r][c];
    b[r][c] = '#';                                   // in use
    boolean found = dfs(b, w, r + 1, c, k + 1) || dfs(b, w, r - 1, c, k + 1)
                 || dfs(b, w, r, c + 1, k + 1) || dfs(b, w, r, c - 1, k + 1);
    b[r][c] = tmp;                                   // restore
    return found;
}` },
      { id: 'bt-string', title: 'Build a string with constraints (StringBuilder + undo)', mode: 'members', used: [22, 17],
        code: String.raw`
List<String> res = new ArrayList<>();
void build(int n, int open, int close, StringBuilder sb) {
    if (sb.length() == 2 * n) { res.add(sb.toString()); return; }
    if (open < n)     { sb.append('('); build(n, open + 1, close, sb); sb.deleteCharAt(sb.length() - 1); }
    if (close < open) { sb.append(')'); build(n, open, close + 1, sb); sb.deleteCharAt(sb.length() - 1); }
}` }
    ]
  },

  {
    id: 'dp', num: 20, group: 'Patterns', title: 'Dynamic programming', sol: ['dp'],
    intro: 'Define the state in words (`dp[i]` = best answer for the first i items), write the transition from smaller states, set the base case, pick the fill order. If only the last one or two values matter, use variables.',
    blocks: [
      { id: 'dp-rolling', title: '1D with two rolling variables (climb stairs, house robber)', used: [70, 198],
        code: String.raw`
int prev2 = 0, prev1 = 0;                 // dp[i-2], dp[i-1]
for (int x : nums) {
    int cur = Math.max(prev1, prev2 + x); // skip vs take (stairs: prev1 + prev2)
    prev2 = prev1;
    prev1 = cur;
}
int answer = prev1;` },
      { id: 'dp-kadane', title: 'Kadane: best subarray ending here', used: [53, 121],
        code: String.raw`
int cur = nums[0], best = nums[0];
for (int i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);   // start fresh or extend
    best = Math.max(best, cur);
}` },
      { id: 'dp-unbounded', title: 'Unbounded knapsack (coin change: fewest coins)', used: [322],
        code: String.raw`
int[] dp = new int[amount + 1];
Arrays.fill(dp, amount + 1);              // "infinity" that cannot overflow
dp[0] = 0;
for (int s = 1; s <= amount; s++)
    for (int coin : coins)
        if (coin <= s) dp[s] = Math.min(dp[s], dp[s - coin] + 1);
int res = dp[amount] > amount ? -1 : dp[amount];` },
      { id: 'dp-01', title: '0/1 knapsack: loop capacity DOWNWARD', none: 'Not in the list. LeetCode 416 Partition Equal Subset Sum, 494 Target Sum.',
        ctx: 'int cap = 10; int[] wt = {1, 2}, val = {3, 4};',
        code: String.raw`
int[] dp = new int[cap + 1];
for (int i = 0; i < wt.length; i++)
    for (int w = cap; w >= wt[i]; w--)            // downward → each item used once
        dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);` },
      { id: 'dp-grid', title: '2D grid paths', none: 'Not in the list. LeetCode 62 Unique Paths, 64 Minimum Path Sum.',
        ctx: 'int m = 3;',
        code: String.raw`
int[][] dp = new int[m][n];
for (int r = 0; r < m; r++)
    for (int c = 0; c < n; c++)
        dp[r][c] = (r == 0 || c == 0) ? 1 : dp[r - 1][c] + dp[r][c - 1];` },
      { id: 'dp-lcs', title: 'Two strings table (LCS, edit distance)', none: 'Not in the list. LeetCode 1143 Longest Common Subsequence, 72 Edit Distance.',
        code: String.raw`
int[][] dp = new int[s.length() + 1][t.length() + 1];
for (int i = 1; i <= s.length(); i++)
    for (int j = 1; j <= t.length(); j++)
        dp[i][j] = s.charAt(i - 1) == t.charAt(j - 1)
                 ? dp[i - 1][j - 1] + 1
                 : Math.max(dp[i - 1][j], dp[i][j - 1]);` },
      { id: 'dp-memo', title: 'Top-down: recursion + memo', mode: 'members', alt: [70], none: 'Also LeetCode 139 Word Break.',
        code: String.raw`
Integer[] memo;                           // null = not computed yet
int ways(int i) {
    if (i <= 1) return 1;
    if (memo[i] != null) return memo[i];
    return memo[i] = ways(i - 1) + ways(i - 2);
}` },
      { id: 'dp-lis', title: 'LIS in O(n log n): tails + lower bound', used: [300],
        code: String.raw`
int[] tails = new int[nums.length];
int size = 0;
for (int x : nums) {
    int lo = 0, hi = size;
    while (lo < hi) { int mid = (lo + hi) >>> 1; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
    tails[lo] = x;
    if (lo == size) size++;
}` },
      { id: 'dp-palin', title: 'Expand around centre (palindromes)', used: [5],
        code: String.raw`
int start = 0, len = 0;
for (int i = 0; i < s.length(); i++)
    for (int odd = 0; odd < 2; odd++) {
        int l = i, r = i + odd;
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }
        if (r - l - 1 > len) { len = r - l - 1; start = l + 1; }
    }
String longest = s.substring(start, start + len);` }
    ]
  },

  {
    id: 'greedy', num: 21, group: 'Patterns', title: 'Greedy', sol: ['grd', 'heap'],
    intro: 'Make the locally best choice and never look back. Signs: one pass with a running best (farthest reach, current tank, min so far), often after a sort.',
    blocks: [
      { id: 'gr-reach', title: 'Farthest reach (jump game)', used: [55, 45],
        code: String.raw`
int reach = 0;
for (int i = 0; i < nums.length; i++) {
    if (i > reach) return false;              // stuck
    reach = Math.max(reach, i + nums[i]);
}
return true;` },
      { id: 'gr-levels', title: 'Fewest jumps: BFS levels on an array', used: [45],
        code: String.raw`
int jumps = 0, end = 0, farthest = 0;
for (int i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i == end) { jumps++; end = farthest; }    // range used up → must jump
}` },
      { id: 'gr-reset', title: 'Reset the start on failure (gas station)', used: [134],
        ctx: 'int[] gas = {1}, cost = {1};',
        code: String.raw`
int total = 0, tank = 0, start = 0;
for (int i = 0; i < gas.length; i++) {
    int diff = gas[i] - cost[i];
    total += diff; tank += diff;
    if (tank < 0) { start = i + 1; tank = 0; }    // nothing before i + 1 can work
}
int answer = total >= 0 ? start : -1;` },
      { id: 'gr-partition', title: 'Extend to the last occurrence (partition labels)', used: [763],
        code: String.raw`
int[] last = new int[26];
for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;
List<Integer> sizes = new ArrayList<>();
int start = 0, end = 0;
for (int i = 0; i < s.length(); i++) {
    end = Math.max(end, last[s.charAt(i) - 'a']);
    if (i == end) { sizes.add(end - start + 1); start = i + 1; }
}` },
      { id: 'gr-gains', title: 'Collect every gain', used: [122],
        code: String.raw`
int profit = 0;
for (int i = 1; i < a.length; i++) if (a[i] > a[i - 1]) profit += a[i] - a[i - 1];` },
      { id: 'gr-frame', title: 'Frame by the most frequent item (task scheduler)', used: [621],
        ctx: 'int[] cnt = new int[26]; int len = 6;',
        code: String.raw`
int maxCount = 0, tied = 0;
for (int c : cnt) {
    if (c > maxCount) { maxCount = c; tied = 1; }
    else if (c == maxCount) tied++;
}
int slots = Math.max((maxCount - 1) * (n + 1) + tied, len);` }
    ]
  },

  {
    id: 'bits', num: 22, group: 'Patterns', title: 'Bit manipulation', sol: ['str'],
    intro: 'Treat an int as 32 switches. XOR cancels pairs, masks pick bits, and `x & (x - 1)` drops the lowest set bit.',
    blocks: [
      { id: 'bit-xor', title: 'XOR cancels pairs (find the single number)', used: [136],
        code: String.raw`
int res = 0;
for (int x : a) res ^= x;       // a ^ a = 0, a ^ 0 = a` },
      { id: 'bit-ops', title: 'Check, set, clear, toggle bit i', none: 'Not in the list. LeetCode 191 Number of 1 Bits, 338 Counting Bits.',
        code: String.raw`
boolean on = (x >> i & 1) == 1;
x |= 1 << i;        // set
x &= ~(1 << i);     // clear
x ^= 1 << i;        // toggle` },
      { id: 'bit-lowbit', title: 'Drop the lowest set bit / power of two', none: 'Not in the list. LeetCode 191, 231 Power of Two.',
        code: String.raw`
int bits = 0;
for (int y = x; y != 0; y &= y - 1) bits++;    // counts set bits
boolean powerOfTwo = x > 0 && (x & (x - 1)) == 0;
int builtin = Integer.bitCount(x);` },
      { id: 'bit-mask', title: 'Loop over all subsets with a bitmask', alt: [78],
        code: String.raw`
List<List<Integer>> all = new ArrayList<>();
for (int mask = 0; mask < (1 << n); mask++) {
    List<Integer> subset = new ArrayList<>();
    for (int j = 0; j < n; j++) if ((mask >> j & 1) == 1) subset.add(nums[j]);
    all.add(subset);
}` }
    ]
  },

  {
    id: 'strtricks', num: 23, group: 'Patterns', title: 'String scans', sol: ['str', 'hash'],
    intro: 'Small one-pass tricks that come up in string warm-ups.',
    blocks: [
      { id: 'st-vertical', title: 'Vertical scan (common prefix)', used: [14],
        code: String.raw`
String first = words[0];
String prefix = first;
outer:
for (int i = 0; i < first.length(); i++)
    for (String w : words)
        if (i == w.length() || w.charAt(i) != first.charAt(i)) { prefix = first.substring(0, i); break outer; }` },
      { id: 'st-lookahead', title: 'Look ahead one char (Roman numerals)', used: [13],
        ctx: 'int[] value = new int[128];',
        code: String.raw`
int total = 0;
for (int i = 0; i < s.length(); i++) {
    int v = value[s.charAt(i)];
    if (i + 1 < s.length() && v < value[s.charAt(i + 1)]) total -= v;   // IV, CM ...
    else total += v;
}` },
      { id: 'st-match', title: 'Try every start (find substring)', used: [28],
        code: String.raw`
int found = -1;
for (int i = 0; i + t.length() <= s.length() && found < 0; i++) {
    int j = 0;
    while (j < t.length() && s.charAt(i + j) == t.charAt(j)) j++;
    if (j == t.length()) found = i;
}
// built-in: s.indexOf(t)` },
      { id: 'st-words', title: 'Reverse each word in place', used: [557],
        code: String.raw`
char[] ch = s.toCharArray();
int start = 0;
for (int i = 0; i <= ch.length; i++)
    if (i == ch.length || ch[i] == ' ') {
        for (int l = start, r = i - 1; l < r; l++, r--) { char tmp = ch[l]; ch[l] = ch[r]; ch[r] = tmp; }
        start = i + 1;
    }` },
      { id: 'st-bijection', title: 'Two-way mapping (isomorphic): same history at every index', used: [205],
        code: String.raw`
int[] lastS = new int[256], lastT = new int[256];
for (int i = 0; i < s.length(); i++) {
    char x = s.charAt(i), y = t.charAt(i);
    if (lastS[x] != lastT[y]) return false;
    lastS[x] = lastT[y] = i + 1;
}
return true;` }
    ]
  }
];

// Quick pick: words in the problem → section (id) to open.
const QUICK_PICK = [
  ['"first / last element that…"', 'Array loop + break', 'arr-first'],
  ['"count", "how many times", "frequency"', 'HashMap or int[26]', 'map-freq'],
  ['"seen before", "duplicate", "unique"', 'HashSet', 'set-dup'],
  ['"pair that sums to" (unsorted)', 'HashMap value → index', 'map-index'],
  ['"pair that sums to" (sorted)', 'Two pointers', 'tp-opposite'],
  ['"k consecutive", "every window of size k"', 'Fixed sliding window', 'sw-fixed'],
  ['"longest / shortest subarray or substring"', 'Variable sliding window', 'sw-variable'],
  ['"subarray sum = k" (with negatives)', 'Prefix sum + HashMap', 'map-prefix'],
  ['"next greater / smaller"', 'Monotonic stack', 'stack-mono'],
  ['"max / min in every window"', 'Monotonic deque', 'deque-mono'],
  ['"brackets", "undo", "nested"', 'Stack', 'stack-brackets'],
  ['"top k", "kth largest", "merge k"', 'Heap', 'heap-kth'],
  ['"sorted" + "find", or "minimum x that works"', 'Binary search', 'bs-answer'],
  ['"intervals", "meetings", "overlap"', 'Sort + sweep', 'iv-merge'],
  ['"recently used", "keep order"', 'LinkedHashMap', 'lhm-lru-full'],
  ['"depth", "path", "ancestor" in a tree', 'Tree DFS (return vs record)', 'tree-height'],
  ['"level by level", "fewest steps"', 'BFS with a queue', 'queue-bfs'],
  ['"islands", "regions", "connected cells"', 'Grid flood fill', 'g-flood'],
  ['"connected groups", "redundant edge"', 'Union Find', 'uf-core'],
  ['"prerequisites", "dependency order"', 'Topological sort', 'topo-kahn'],
  ['"cheapest / shortest path" with weights', 'Dijkstra / Bellman-Ford', 'g-dijkstra'],
  ['"prefix", "starts with", "dictionary of words"', 'Trie', 'trie-node'],
  ['"all combinations / subsets / permutations"', 'Backtracking', 'bt-skeleton'],
  ['"number of ways", "min cost", "max value" with choices', 'Dynamic programming', 'dp-rolling'],
  ['"appears once" (others twice)', 'XOR', 'bit-xor'],
  ['"more than n/2 times"', 'Boyer-Moore vote', 'arr-vote']
];

const GOTCHAS = [
  'Compare strings and Integer objects with `.equals()`, never `==`. `==` on two Integers outside -128..127 is false (only that range is cached).',
  '`map.get(key)` returns null when the key is missing. Unboxing that into an `int` throws NullPointerException, so use `getOrDefault`.',
  '`list.remove(5)` removes **index** 5. Use `list.remove(Integer.valueOf(5))` to remove the value 5.',
  'Use `long` for sums and products that can pass about 2.1 billion (`Integer.MAX_VALUE`).',
  'Write `mid = lo + (hi - lo) / 2`, not `(lo + hi) / 2`, to avoid overflow.',
  'Use `Integer.compare(a, b)` in comparators, not `a - b`.',
  'Check `isEmpty()` before `pop()`, `peek()`, `poll()` or `get(0)`.',
  'Never add to or remove from a collection inside a for-each over it. Use `removeIf` or an index loop.',
  'Use `ArrayDeque` for stacks and queues, not `Stack` or `Vector`.',
  '`Arrays.sort(int[])` can\'t take a comparator. Use `Integer[]` or a List for custom order.',
  '`Arrays.asList(...)` returns a fixed-size list. Wrap it in `new ArrayList<>(...)` before you add to it.'
];
