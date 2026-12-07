addSolutions('ms', {
  intro: 'A stack whose values stay sorted. When a new item breaks the order, pop until it fits: each popped item has just found its **next greater (or smaller)** element. Every index is pushed and popped once, so O(n). Store **indices**, not values, when you need distances.',
  problems: {
    84: {
      slug: 'largest-rectangle-in-histogram',
      title: 'Largest Rectangle in Histogram',
      idea: [
        'Keep an increasing stack of bar indices. When a shorter bar arrives at `i`, every taller bar popped can extend no further right than `i - 1`.',
        'Its left limit is the index now under it on the stack. Width = `i - left - 1`. A fake bar of height 0 at the end flushes the stack.'
      ],
      code: String.raw`
class Solution {
    public int largestRectangleArea(int[] heights) {
        Deque<Integer> st = new ArrayDeque<>();            // indices, heights increasing
        int best = 0, n = heights.length;
        for (int i = 0; i <= n; i++) {
            int cur = (i == n) ? 0 : heights[i];            // 0 at the end pops everything
            while (!st.isEmpty() && heights[st.peek()] > cur) {
                int h = heights[st.pop()];
                int left = st.isEmpty() ? -1 : st.peek();  // first shorter bar on the left
                best = Math.max(best, h * (i - left - 1));
            }
            st.push(i);
        }
        return best;
    }
}`,
      dry: {
        input: 'heights = [2,1,5,6,2,3]',
        cols: ['i', 'cur', 'popped (h)', 'width', 'area', 'stack after (heights)', 'best'],
        rows: [
          [0, 2, '–', '', '', '[2]', 0],
          [1, 1, '2', '1 - (-1) - 1 = 1', 2, '[1]', 2],
          [2, 5, '–', '', '', '[1, 5]', 2],
          [3, 6, '–', '', '', '[1, 5, 6]', 2],
          [4, 2, '6, then 5', '1, then 2', '6, 10', '[1, 2]', 10],
          [5, 3, '–', '', '', '[1, 2, 3]', 10],
          [6, '0 (end)', '3, 2, 1', '1, 4, 6', '3, 8, 6', '[]', 10]
        ],
        out: '10'
      },
      remember: [
        '**Increasing stack**: a bar is popped when a shorter bar appears (its right limit).',
        'Left limit = new stack top after popping, or -1. Width = `i - left - 1`.',
        'Loop to `i == n` with height 0 to empty the stack.'
      ],
      pattern: 'Monotonic Stack · increasing, previous/next smaller',
      java: [
        ['Deque<Integer> st = new ArrayDeque<>()', 'preferred stack in Java (Stack class is legacy, synchronized)'],
        ['st.push(x) / st.pop() / st.peek()', 'push and pop at the head'],
        ['st.isEmpty()', 'check before peek/pop']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'largestRectangleArea(new int[]{2,1,5,6,2,3})', expect: '10' }
    },

    496: {
      slug: 'next-greater-element-i',
      title: 'Next Greater Element I',
      idea: [
        'Run a decreasing stack over `nums2`. When `x` arrives, it is the next greater element of every smaller value it pops.',
        'Save those answers in a map, then look up each `nums1` value (default -1).'
      ],
      code: String.raw`
class Solution {
    public int[] nextGreaterElement(int[] nums1, int[] nums2) {
        Map<Integer, Integer> next = new HashMap<>();
        Deque<Integer> st = new ArrayDeque<>();             // values, decreasing
        for (int x : nums2) {
            while (!st.isEmpty() && st.peek() < x) next.put(st.pop(), x);
            st.push(x);
        }
        int[] res = new int[nums1.length];
        for (int i = 0; i < nums1.length; i++) res[i] = next.getOrDefault(nums1[i], -1);
        return res;
    }
}`,
      dry: {
        input: 'nums1 = [4,1,2], nums2 = [1,3,4,2]',
        cols: ['x', 'popped → next greater', 'stack after', 'map'],
        rows: [
          [1, '–', '[1]', '{}'],
          [3, '1 → 3', '[3]', '{1:3}'],
          [4, '3 → 4', '[4]', '{1:3, 3:4}'],
          [2, '–', '[4, 2]', '{1:3, 3:4}'],
          ['lookup', '4 → -1, 1 → 3, 2 → -1', '', '']
        ],
        out: '[-1, 3, -1]'
      },
      remember: [
        '**Decreasing stack** finds next greater: pop while top < x.',
        'Precompute for `nums2` into a map, then answer `nums1` by lookup.',
        'Anything left in the stack has no greater element → -1.'
      ],
      pattern: 'Monotonic Stack · next greater + map',
      java: [
        ['map.getOrDefault(k, -1)', '-1 when no greater element was recorded'],
        ['next.put(st.pop(), x)', 'pop and record in one line']
      ],
      time: 'O(n + m)', space: 'O(n)',
      test: { call: 'nextGreaterElement(new int[]{4,1,2}, new int[]{1,3,4,2})', expect: '[-1, 3, -1]' }
    },

    503: {
      slug: 'next-greater-element-ii',
      title: 'Next Greater Element II',
      idea: [
        'Circular array: loop `i` from 0 to `2n - 1` and use `nums[i % n]`. The second lap lets the tail find greater values at the front.',
        'Push indices only in the first lap. Default answer -1.'
      ],
      code: String.raw`
class Solution {
    public int[] nextGreaterElements(int[] nums) {
        int n = nums.length;
        int[] res = new int[n];
        Arrays.fill(res, -1);
        Deque<Integer> st = new ArrayDeque<>();              // indices, values decreasing
        for (int i = 0; i < 2 * n; i++) {
            int x = nums[i % n];
            while (!st.isEmpty() && nums[st.peek()] < x) res[st.pop()] = x;
            if (i < n) st.push(i);                           // second lap only answers
        }
        return res;
    }
}`,
      dry: {
        input: 'nums = [1,2,1]',
        cols: ['i', 'i % n', 'x', 'popped → answer', 'stack (indices)'],
        rows: [
          [0, 0, 1, '–', '[0]'],
          [1, 1, 2, 'idx 0 → 2', '[1]'],
          [2, 2, 1, '–', '[1, 2]'],
          [3, 0, 1, '–', '[1, 2]'],
          [4, 1, 2, 'idx 2 → 2', '[1]'],
          [5, 2, 1, '–', '[1] → idx 1 stays -1']
        ],
        out: '[2, -1, 2]'
      },
      remember: [
        '**Circular → loop twice** with `i % n`.',
        'Push only when `i < n`; `Arrays.fill(res, -1)` first.',
        'Stack holds indices so you can write `res[idx]`.'
      ],
      pattern: 'Monotonic Stack · circular next greater',
      java: [
        ['Arrays.fill(arr, -1)', 'set every slot to -1'],
        ['i % n', 'wrap the index around']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'nextGreaterElements(new int[]{1,2,1})', expect: '[2, -1, 2]' }
    },

    739: {
      slug: 'daily-temperatures',
      title: 'Daily Temperatures',
      idea: [
        'Keep a stack of days still waiting for a warmer day (temperatures decreasing).',
        'A warmer day pops every cooler day on top; the wait is `i - poppedDay`.'
      ],
      code: String.raw`
class Solution {
    public int[] dailyTemperatures(int[] temps) {
        int[] res = new int[temps.length];
        Deque<Integer> st = new ArrayDeque<>();              // days waiting, temps decreasing
        for (int i = 0; i < temps.length; i++) {
            while (!st.isEmpty() && temps[st.peek()] < temps[i]) {
                int day = st.pop();
                res[day] = i - day;
            }
            st.push(i);
        }
        return res;                                          // still waiting → 0 by default
    }
}`,
      dry: {
        input: 'temps = [73,74,75,71,69,72,76,73]',
        cols: ['i', 'temp', 'popped → wait', 'stack (temps)'],
        rows: [
          [0, 73, '–', '[73]'],
          [1, 74, 'day 0 → 1', '[74]'],
          [2, 75, 'day 1 → 1', '[75]'],
          [3, 71, '–', '[75, 71]'],
          [4, 69, '–', '[75, 71, 69]'],
          [5, 72, 'day 4 → 1, day 3 → 2', '[75, 72]'],
          [6, 76, 'day 5 → 1, day 2 → 4', '[76]'],
          [7, 73, '–', '[76, 73] → stay 0']
        ],
        out: '[1, 1, 4, 2, 1, 1, 0, 0]'
      },
      remember: [
        'Stack = **days still waiting**. Warmer day pops them.',
        'Answer = distance `i - day`, so store indices.',
        'Leftovers keep the default 0.'
      ],
      pattern: 'Monotonic Stack · next greater distance',
      java: [
        ['new int[n]', 'defaults to 0 = "no warmer day"'],
        ['int day = st.pop()', 'auto-unboxing Integer → int']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'dailyTemperatures(new int[]{73,74,75,71,69,72,76,73})', expect: '[1, 1, 4, 2, 1, 1, 0, 0]' }
    },

    901: {
      slug: 'online-stock-span',
      title: 'Online Stock Span',
      idea: [
        'Span = how many consecutive days (including today) had price ≤ today.',
        'Stack pairs `(price, span)`. A new price swallows every pair with price ≤ it and adds their spans to its own.'
      ],
      code: String.raw`
class StockSpanner {
    private final Deque<int[]> st = new ArrayDeque<>();   // {price, span}, prices decreasing

    public StockSpanner() {}

    public int next(int price) {
        int span = 1;
        while (!st.isEmpty() && st.peek()[0] <= price) span += st.pop()[1];  // absorb smaller days
        st.push(new int[]{price, span});
        return span;
    }
}`,
      dry: {
        input: 'next(100), next(80), next(60), next(70), next(60), next(75), next(85)',
        cols: ['price', 'absorbed (price:span)', 'span', 'stack after'],
        rows: [
          [100, '–', 1, '[100:1]'],
          [80, '–', 1, '[100:1, 80:1]'],
          [60, '–', 1, '[100:1, 80:1, 60:1]'],
          [70, '60:1', 2, '[100:1, 80:1, 70:2]'],
          [60, '–', 1, '[…, 70:2, 60:1]'],
          [75, '60:1, 70:2', 4, '[100:1, 80:1, 75:4]'],
          [85, '75:4, 80:1', 6, '[100:1, 85:6]']
        ],
        out: '[1, 1, 1, 2, 1, 4, 6]'
      },
      remember: [
        'Store **(price, span)** so popped days are not lost: their spans add up.',
        'Pop while top price `<=` today (equal prices count).',
        'Amortised O(1) per call.'
      ],
      pattern: 'Monotonic Stack · design class',
      java: [
        ['Deque<int[]>', 'stack of small arrays as pairs'],
        ['st.peek()[0]', 'read a field of the pair on top'],
        ['private final field', 'state kept between next() calls']
      ],
      time: 'O(1) amortised per call', space: 'O(n)',
      test: { run: 'StockSpanner s = new StockSpanner(); List<Integer> out = new ArrayList<>(); for (int p : new int[]{100,80,60,70,60,75,85}) out.add(s.next(p)); return out;', expect: '[1, 1, 1, 2, 1, 4, 6]' }
    },

    907: {
      slug: 'sum-of-subarray-minimums',
      title: 'Sum of Subarray Minimums',
      idea: [
        'Flip the question: for each `arr[i]`, in how many subarrays is it the minimum? `(i - left) × (right - i)`, where left/right are the nearest smaller elements.',
        'An increasing stack gives both: when `i` pops `mid`, `i` is mid\'s right limit and the new top is its left limit. Use `>=` on one side so equal values are not double-counted.'
      ],
      code: String.raw`
class Solution {
    public int sumSubarrayMins(int[] arr) {
        final long MOD = 1_000_000_007L;
        int n = arr.length;
        long res = 0;
        Deque<Integer> st = new ArrayDeque<>();                 // indices, values strictly increasing
        for (int i = 0; i <= n; i++) {
            int cur = (i == n) ? 0 : arr[i];                     // 0 flushes the stack (arr[i] >= 1)
            while (!st.isEmpty() && arr[st.peek()] >= cur) {
                int mid = st.pop();
                int left = st.isEmpty() ? -1 : st.peek();
                res = (res + (long) arr[mid] * (mid - left) * (i - mid)) % MOD;
            }
            st.push(i);
        }
        return (int) res;
    }
}`,
      dry: {
        input: 'arr = [3,1,2,4]',
        cols: ['i', 'cur', 'popped (val)', 'left', 'count = (mid-left)×(i-mid)', 'adds', 'res'],
        rows: [
          [0, 3, '–', '', '', '', 0],
          [1, 1, '0 (3)', -1, '1 × 1', 3, 3],
          [2, 2, '–', '', '', '', 3],
          [3, 4, '–', '', '', '', 3],
          [4, '0 (end)', '3 (4)', 2, '1 × 1', 4, 7],
          ['', '', '2 (2)', 1, '1 × 2', 4, 11],
          ['', '', '1 (1)', -1, '2 × 3', 6, 17]
        ],
        out: '17'
      },
      remember: [
        '**Contribution technique**: value × (subarrays where it is the min).',
        'Left = previous **strictly** smaller, right = next smaller **or equal** (pop on `>=`). This breaks ties once.',
        'Multiply in `long`, take `% MOD`.'
      ],
      pattern: 'Monotonic Stack · contribution counting',
      java: [
        ['1_000_000_007L', 'underscores for readability; L makes it a long'],
        ['(long) a * b * c', 'cast first so the product does not overflow int'],
        ['(int) res', 'narrow back after the modulo']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'sumSubarrayMins(new int[]{3,1,2,4})', expect: '17' }
    }
  }
});
