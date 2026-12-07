addSolutions('heap', {
  intro: 'A heap gives the smallest (or largest) item in O(log n). For "top K largest", keep a **min-heap of size K**: the root is the weakest of the winners, so it is the one to kick out. For a running median, keep two heaps that split the numbers in half.',
  problems: {
    215: {
      slug: 'kth-largest-element-in-an-array',
      title: 'Kth Largest Element in an Array',
      idea: [
        'Push every number into a min-heap and pop whenever it grows past k. The heap then holds the k largest numbers.',
        'The root (smallest of those k) is the k-th largest.'
      ],
      code: String.raw`
class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();   // min-heap
        for (int x : nums) {
            heap.offer(x);
            if (heap.size() > k) heap.poll();                  // drop the smallest
        }
        return heap.peek();
    }
}`,
      dry: {
        input: 'nums = [3,2,1,5,6,4], k = 2',
        cols: ['x', 'heap after offer', 'size > k?', 'heap after'],
        rows: [
          [3, '[3]', 'no', '[3]'],
          [2, '[2, 3]', 'no', '[2, 3]'],
          [1, '[1, 2, 3]', 'poll 1', '[2, 3]'],
          [5, '[2, 3, 5]', 'poll 2', '[3, 5]'],
          [6, '[3, 5, 6]', 'poll 3', '[5, 6]'],
          [4, '[4, 5, 6]', 'poll 4', '[5, 6] → peek 5']
        ],
        out: '5'
      },
      remember: [
        'K largest → **min-heap of size k**. K smallest → max-heap of size k.',
        'Offer, then poll if `size() > k`. Answer = `peek()`.',
        'Quickselect is O(n) average if they ask for faster.'
      ],
      pattern: 'Heap · top K with a size-k min-heap',
      java: [
        ['new PriorityQueue<>()', 'min-heap by natural order'],
        ['offer(x) / poll()', 'insert / remove the root, O(log n)'],
        ['peek()', 'look at the root, O(1)'],
        ['size()', 'current number of elements']
      ],
      time: 'O(n log k)', space: 'O(k)',
      test: { call: 'findKthLargest(new int[]{3,2,1,5,6,4}, 2)', expect: '5' }
    },

    295: {
      slug: 'find-median-from-data-stream',
      title: 'Find Median from Data Stream',
      idea: [
        '`low` is a max-heap with the smaller half, `high` a min-heap with the larger half. `low` may hold one extra.',
        'Add: push to `low`, move `low`\'s max to `high` (keeps order), then move one back if `high` got bigger. Median: top of `low`, or average of both tops.'
      ],
      code: String.raw`
class MedianFinder {
    private final PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder()); // max-heap
    private final PriorityQueue<Integer> high = new PriorityQueue<>();                          // min-heap

    public MedianFinder() {}

    public void addNum(int num) {
        low.offer(num);
        high.offer(low.poll());                     // biggest of the small half moves up
        if (high.size() > low.size()) low.offer(high.poll());   // keep low.size() >= high.size()
    }

    public double findMedian() {
        if (low.size() > high.size()) return low.peek();
        return (low.peek() + high.peek()) / 2.0;
    }
}`,
      dry: {
        input: 'addNum 5, 15, 1, 3 (findMedian after each)',
        cols: ['add', 'low (max-heap)', 'high (min-heap)', 'median'],
        rows: [
          [5, '[5]', '[]', '5.0'],
          [15, '[5]', '[15]', '(5 + 15) / 2 = 10.0'],
          [1, '[5, 1]', '[15]', '5.0'],
          [3, '[3, 1]', '[5, 15]', '(3 + 5) / 2 = 4.0']
        ],
        out: '[5.0, 10.0, 5.0, 4.0]'
      },
      remember: [
        '**Two heaps**: max-heap for the lower half, min-heap for the upper half.',
        'Always route through `low` then `high`, then rebalance: order and sizes stay right.',
        'Divide by `2.0` to get a double.'
      ],
      pattern: 'Heap · two heaps (running median)',
      java: [
        ['new PriorityQueue<>(Collections.reverseOrder())', 'max-heap'],
        ['new PriorityQueue<>((a, b) -> b - a)', 'also a max-heap (can overflow for extreme ints)'],
        ['/ 2.0', 'floating-point division']
      ],
      time: 'O(log n) add, O(1) median', space: 'O(n)',
      test: { run: 'MedianFinder m = new MedianFinder(); List<Double> out = new ArrayList<>(); for (int x : new int[]{5,15,1,3}) { m.addNum(x); out.add(m.findMedian()); } return out;', expect: '[5.0, 10.0, 5.0, 4.0]' }
    },

    347: {
      slug: 'top-k-frequent-elements',
      title: 'Top K Frequent Elements',
      idea: [
        'Count each number with a map. Keep a min-heap of numbers ordered by count, capped at size k.',
        'Whatever survives is the k most frequent. Poll them out (least frequent first) into the result from the back.'
      ],
      code: String.raw`
class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int x : nums) count.merge(x, 1, Integer::sum);
        PriorityQueue<Integer> heap = new PriorityQueue<>((a, b) -> Integer.compare(count.get(a), count.get(b))); // by count
        for (int x : count.keySet()) {
            heap.offer(x);
            if (heap.size() > k) heap.poll();                 // drop the least frequent
        }
        int[] res = new int[k];
        for (int i = k - 1; i >= 0; i--) res[i] = heap.poll();
        return res;
    }
}`,
      dry: {
        input: 'nums = [1,1,1,2,2,3], k = 2',
        cols: ['step', 'heap (num:count)', 'note'],
        rows: [
          ['count', '', '{1:3, 2:2, 3:1}'],
          ['offer 1', '[1:3]', ''],
          ['offer 2', '[2:2, 1:3]', 'root = lowest count'],
          ['offer 3', '[2:2, 1:3]', 'size 3 > 2 → poll 3:1'],
          ['poll into res', 'res[1] = 2, res[0] = 1', 'least frequent goes last']
        ],
        out: '[1, 2]'
      },
      remember: [
        '**Count → size-k min-heap by count**.',
        'Comparator reads the map: `(a, b) -> Integer.compare(count.get(a), count.get(b))`.',
        'O(n) alternative: bucket sort, index = frequency.'
      ],
      pattern: 'Heap · top K by frequency',
      java: [
        ['map.merge(x, 1, Integer::sum)', 'frequency count'],
        ['map.keySet()', 'distinct numbers'],
        ['new PriorityQueue<>(comparator)', 'heap with custom order; lambda can read the map']
      ],
      time: 'O(n log k)', space: 'O(n)',
      test: { call: 'topKFrequent(new int[]{1,1,1,2,2,3}, 2)', expect: '[1, 2]' }
    },

    767: {
      slug: 'reorganize-string',
      title: 'Reorganize String',
      idea: [
        'Greedy: always place the two most frequent remaining letters next to each other, so no letter repeats.',
        'A max-heap by count gives those two. If one letter is left with count > 1 at the end, it is impossible.'
      ],
      code: String.raw`
class Solution {
    public String reorganizeString(String s) {
        int[] cnt = new int[26];
        for (char c : s.toCharArray()) cnt[c - 'a']++;
        // {letter, count}: most frequent first, ties by letter
        PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> x[1] != y[1] ? Integer.compare(y[1], x[1]) : Integer.compare(x[0], y[0]));
        for (int i = 0; i < 26; i++) if (cnt[i] > 0) pq.offer(new int[]{i, cnt[i]});
        StringBuilder sb = new StringBuilder();
        while (pq.size() >= 2) {
            int[] a = pq.poll(), b = pq.poll();               // two different letters
            sb.append((char) ('a' + a[0])).append((char) ('a' + b[0]));
            if (--a[1] > 0) pq.offer(a);
            if (--b[1] > 0) pq.offer(b);
        }
        if (!pq.isEmpty()) {
            int[] a = pq.poll();
            if (a[1] > 1) return "";                          // same letter would touch itself
            sb.append((char) ('a' + a[0]));
        }
        return sb.toString();
    }
}`,
      dry: {
        input: 's = "aaabbc"',
        cols: ['round', 'heap before', 'take', 'result so far'],
        rows: [
          [1, 'a:3, b:2, c:1', 'a, b', 'ab'],
          [2, 'a:2, b:1, c:1', 'a, b', 'abab'],
          [3, 'a:1, c:1', 'a, c', 'ababac'],
          ['end', 'empty', '', 'ababac']
        ],
        out: '"ababac"'
      },
      remember: [
        '**Pop two, append two, push back** the ones with count left.',
        'Impossible when the top count > `(n + 1) / 2`; here it shows up as a leftover with count > 1.',
        'Same idea as Task Scheduler (621).'
      ],
      pattern: 'Heap · greedy by frequency',
      java: [
        ['PriorityQueue<int[]>', 'heap of {letter, count} pairs'],
        ['(char) (\'a\' + i)', 'index 0..25 back to a letter'],
        ['sb.append(x).append(y)', 'StringBuilder calls chain'],
        ['--a[1] > 0', 'decrement first, then test']
      ],
      time: 'O(n log 26) = O(n)', space: 'O(1) (26 letters)',
      test: { call: 'reorganizeString("aaabbc")', expect: 'ababac' }
    },

    621: {
      slug: 'task-scheduler',
      title: 'Task Scheduler',
      idea: [
        'The most frequent task decides the shape: `maxCount` blocks, each followed by `n` slots of cooldown, except the last block.',
        'Frame size = `(maxCount - 1) × (n + 1) + (number of tasks with maxCount)`. If there are more tasks than slots, no idle is needed: answer is `tasks.length`.'
      ],
      code: String.raw`
class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] cnt = new int[26];
        for (char t : tasks) cnt[t - 'A']++;
        int maxCount = 0, tied = 0;
        for (int c : cnt) {
            if (c > maxCount) { maxCount = c; tied = 1; }
            else if (c == maxCount) tied++;
        }
        int frame = (maxCount - 1) * (n + 1) + tied;     // blocks of the busiest task(s)
        return Math.max(frame, tasks.length);            // extra tasks fill idle slots or extend
    }
}`,
      dry: {
        input: 'tasks = [A,A,A,B,B,B], n = 2',
        cols: ['step', 'value', 'note'],
        rows: [
          ['counts', 'A:3, B:3', ''],
          ['maxCount, tied', '3, 2', 'A and B both appear 3 times'],
          ['frame', '(3 - 1) × (2 + 1) + 2 = 8', 'A B _ | A B _ | A B'],
          ['answer', 'max(8, 6) = 8', '2 idle slots']
        ],
        out: '8'
      },
      remember: [
        '**(maxCount - 1) × (n + 1) + tied**, then `max` with the task count.',
        'Picture: rows of length `n + 1`, the busiest task starts each row.',
        'Heap simulation (pop up to n+1 tasks per round) works too but is longer.'
      ],
      pattern: 'Greedy · frame by the most frequent (heap simulation also works)',
      java: [
        ["t - 'A'", 'uppercase letter → 0..25'],
        ['Math.max(a, b)', 'no idle needed when tasks overflow the frame']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'leastInterval(new char[]{\'A\',\'A\',\'A\',\'B\',\'B\',\'B\'}, 2)', expect: '8' }
    },

    703: {
      slug: 'kth-largest-element-in-a-stream',
      title: 'Kth Largest Element in a Stream',
      idea: [
        'Keep a min-heap with only the k largest values seen so far. Its root is the k-th largest.',
        'On `add`, offer the value and poll if the heap grew past k.'
      ],
      code: String.raw`
class KthLargest {
    private final PriorityQueue<Integer> heap = new PriorityQueue<>();
    private final int k;

    public KthLargest(int k, int[] nums) {
        this.k = k;
        for (int x : nums) add(x);
    }

    public int add(int val) {
        heap.offer(val);
        if (heap.size() > k) heap.poll();
        return heap.peek();
    }
}`,
      dry: {
        input: 'k = 3, nums = [4,5,8,2]; add 3, 5, 10, 9, 4',
        cols: ['call', 'heap after', 'returns'],
        rows: [
          ['init', '[4, 5, 8] (2 dropped)', ''],
          ['add(3)', '[4, 5, 8] (3 dropped)', 4],
          ['add(5)', '[5, 5, 8] (4 dropped)', 5],
          ['add(10)', '[5, 8, 10] (5 dropped)', 5],
          ['add(9)', '[8, 9, 10] (5 dropped)', 8],
          ['add(4)', '[8, 9, 10] (4 dropped)', 8]
        ],
        out: '[4, 5, 5, 8, 8]'
      },
      remember: [
        'Same as 215 but **kept alive** between calls.',
        'Constructor reuses `add` so the size rule lives in one place.',
        'Each add is O(log k).'
      ],
      pattern: 'Heap · size-k min-heap (design)',
      java: [
        ['this.k = k', 'store constructor arg in a field'],
        ['private final PriorityQueue', 'state shared across add() calls']
      ],
      time: 'O(log k) per add', space: 'O(k)',
      test: { run: 'KthLargest kl = new KthLargest(3, new int[]{4,5,8,2}); List<Integer> out = new ArrayList<>(); for (int v : new int[]{3,5,10,9,4}) out.add(kl.add(v)); return out;', expect: '[4, 5, 5, 8, 8]' }
    }
  }
});
