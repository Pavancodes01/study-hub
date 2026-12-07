addSolutions('sw', {
  intro: 'Use when the question asks for the best **contiguous** subarray or substring. Grow the right edge every step. Shrink the left edge only when the window breaks the rule. Each index enters and leaves once, so it is O(n).',
  problems: {
    3: {
      slug: 'longest-substring-without-repeating-characters',
      title: 'Longest Substring Without Repeating Characters',
      idea: [
        'Keep a window `[left..right]` with no repeated characters. Remember where each character was last seen.',
        'When the new character already sits inside the window, jump `left` just past its old position. The window length after each step is a candidate answer.'
      ],
      code: String.raw`
class Solution {
    public int lengthOfLongestSubstring(String s) {
        int[] seen = new int[128];   // seen[c] = (last index of c) + 1, 0 = never seen
        int best = 0, left = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            left = Math.max(left, seen[c]);          // jump past the old copy, never move back
            best = Math.max(best, right - left + 1);
            seen[c] = right + 1;
        }
        return best;
    }
}`,
      dry: {
        input: 's = "abcabcbb"',
        cols: ['right', 'char', 'left', 'window', 'best', 'note'],
        rows: [
          [0, 'a', 0, 'a', 1, 'new char'],
          [1, 'b', 0, 'ab', 2, 'new char'],
          [2, 'c', 0, 'abc', 3, 'new char'],
          [3, 'a', 1, 'bca', 3, 'a seen at 0 → left = 1'],
          [4, 'b', 2, 'cab', 3, 'b seen at 1 → left = 2'],
          [5, 'c', 3, 'abc', 3, 'c seen at 2 → left = 3'],
          [6, 'b', 5, 'cb', 3, 'b seen at 4 → left = 5'],
          [7, 'b', 7, 'b', 3, 'b seen at 6 → left = 7']
        ],
        out: '3'
      },
      remember: [
        'Window = no duplicates. Store **last index + 1** of each char.',
        '`left = max(left, seen[c])`. The `max` stops `left` moving backwards when the old copy is already outside the window.',
        'Answer is checked on every step: `right - left + 1`.'
      ],
      pattern: 'Sliding Window · variable size, jump left',
      java: [
        ['s.charAt(i)', 'char at index i, O(1)'],
        ['int[128]', 'cheap map for ASCII chars; index with the char itself'],
        ['Math.max(a, b)', 'larger of two ints']
      ],
      time: 'O(n)', space: 'O(1) (128 ints)',
      test: { call: 'lengthOfLongestSubstring("abcabcbb")', expect: '3' }
    },

    76: {
      slug: 'minimum-window-substring',
      title: 'Minimum Window Substring',
      idea: [
        'Count what `t` needs. Expand `right` until the window covers every needed char (`missing == 0`).',
        'Then shrink from the left while it still covers everything, recording the smallest window. When a needed char drops out, go back to expanding.'
      ],
      code: String.raw`
class Solution {
    public String minWindow(String s, String t) {
        int[] need = new int[128];
        for (char c : t.toCharArray()) need[c]++;
        int missing = t.length();                 // chars of t not yet covered
        int left = 0, bestStart = 0, bestLen = Integer.MAX_VALUE;
        for (int right = 0; right < s.length(); right++) {
            if (need[s.charAt(right)]-- > 0) missing--;     // this char was still needed
            while (missing == 0) {                           // valid window: try to shrink
                if (right - left + 1 < bestLen) { bestLen = right - left + 1; bestStart = left; }
                if (++need[s.charAt(left)] > 0) missing++;   // dropped a char we needed
                left++;
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLen);
    }
}`,
      dry: {
        input: 's = "ADOBECODEBANC", t = "ABC"',
        cols: ['right', 'char', 'missing', 'window', 'what happens'],
        rows: [
          ['0–4', 'A D O B E', 1, 'ADOBE', 'A and B found, still missing C'],
          [5, 'C', 0, 'ADOBEC', 'valid → best = ADOBEC (6). Drop A → missing 1, left = 1'],
          ['6–9', 'O D E B', 1, 'DOBECODEB', 'extra B does not help (need[B] goes negative)'],
          [10, 'A', 0, 'DOBECODEBA', 'valid. Shrink: drop D, O, B (extra), E → CODEBA (6), not better. Drop C → missing 1, left = 6'],
          [11, 'N', 1, 'ODEBAN', 'not needed'],
          [12, 'C', 0, 'ODEBANC', 'valid. Shrink: drop O, D → EBANC (5) best; drop E → BANC (4) best; drop B → missing 1']
        ],
        out: '"BANC"'
      },
      remember: [
        '`need[c]` can go **negative**: that means extra copies in the window.',
        '`missing` counts only useful chars: decrement when `need[c] > 0` before taking it.',
        'Record the answer **inside** the shrink loop, before removing `s[left]`.'
      ],
      pattern: 'Sliding Window · expand until valid, shrink while valid',
      java: [
        ['t.toCharArray()', 'char[] copy of the string, handy for for-each'],
        ['Integer.MAX_VALUE', '"no answer yet" marker for a minimum'],
        ['s.substring(a, b)', 'chars a..b-1 (end is exclusive)'],
        ['need[c]-- > 0', 'post-decrement: compares the old value, then subtracts']
      ],
      time: 'O(|s| + |t|)', space: 'O(1) (128 ints)',
      test: { call: 'minWindow("ADOBECODEBANC", "ABC")', expect: 'BANC' }
    },

    239: {
      slug: 'sliding-window-maximum',
      title: 'Sliding Window Maximum',
      idea: [
        'Keep a deque of **indices** whose values are in decreasing order. The front is always the max of the current window.',
        'Before adding `i`, pop smaller values from the back: they can never be a max while `nums[i]` is around. Pop the front when it slides out of the window.'
      ],
      code: String.raw`
class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int n = nums.length;
        int[] res = new int[n - k + 1];
        Deque<Integer> dq = new ArrayDeque<>();   // indices; values decrease front → back
        for (int i = 0; i < n; i++) {
            if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();          // left the window
            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();  // smaller ones lose forever
            dq.offerLast(i);
            if (i >= k - 1) res[i - k + 1] = nums[dq.peekFirst()];
        }
        return res;
    }
}`,
      dry: {
        input: 'nums = [1,3,-1,-3,5,3,6,7], k = 3',
        cols: ['i', 'nums[i]', 'deque (values)', 'window max', 'note'],
        rows: [
          [0, 1, '[1]', '–', 'window not full yet'],
          [1, 3, '[3]', '–', '3 pops 1'],
          [2, -1, '[3, -1]', 3, 'first full window'],
          [3, -3, '[3, -1, -3]', 3, ''],
          [4, 5, '[5]', 5, '3 slides out; 5 pops -1, -3'],
          [5, 3, '[5, 3]', 5, ''],
          [6, 6, '[6]', 6, '6 pops 3 and 5'],
          [7, 7, '[7]', 7, '7 pops 6']
        ],
        out: '[3, 3, 5, 5, 6, 7]'
      },
      remember: [
        '**Monotonic deque**: store indices, values decreasing. Front = max.',
        'Two pops each step: front if out of window (`<= i - k`), back while `<= nums[i]`.',
        'Start writing answers once `i >= k - 1`.'
      ],
      pattern: 'Sliding Window + Monotonic Deque',
      java: [
        ['Deque<Integer> dq = new ArrayDeque<>()', 'faster than LinkedList; no nulls allowed'],
        ['peekFirst() / peekLast()', 'look at an end without removing (null if empty)'],
        ['pollFirst() / pollLast()', 'remove from an end (null if empty)'],
        ['offerLast(x)', 'add at the back']
      ],
      time: 'O(n)', space: 'O(k)',
      test: { call: 'maxSlidingWindow(new int[]{1,3,-1,-3,5,3,6,7}, 3)', expect: '[3, 3, 5, 5, 6, 7]' }
    },

    904: {
      slug: 'fruit-into-baskets',
      title: 'Fruit Into Baskets',
      idea: [
        'Translation: longest subarray with **at most 2 distinct values**.',
        'Count types in the window with a map. When a third type arrives, shrink from the left until one type count reaches 0 and is removed.'
      ],
      code: String.raw`
class Solution {
    public int totalFruit(int[] fruits) {
        Map<Integer, Integer> count = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < fruits.length; right++) {
            count.merge(fruits[right], 1, Integer::sum);
            while (count.size() > 2) {                       // 3 types: shrink
                int f = fruits[left++];
                if (count.merge(f, -1, Integer::sum) == 0) count.remove(f);
            }
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
      dry: {
        input: 'fruits = [1,2,3,2,2]',
        cols: ['right', 'fruit', 'count map', 'left', 'best'],
        rows: [
          [0, 1, '{1:1}', 0, 1],
          [1, 2, '{1:1, 2:1}', 0, 2],
          [2, 3, '{2:1, 3:1}', 1, 2],
          [3, 2, '{2:2, 3:1}', 1, 3],
          [4, 2, '{2:3, 3:1}', 1, 4]
        ],
        out: '4'
      },
      remember: [
        'Reword it: "longest window with at most **K = 2** distinct".',
        'Map size = number of distinct values. Remove a key when its count hits 0, or `size()` lies.',
        'Same template solves "at most K distinct characters".'
      ],
      pattern: 'Sliding Window · at most K distinct',
      java: [
        ['map.merge(k, 1, Integer::sum)', 'add 1 to the count (inserts 1 if absent); returns the new value'],
        ['map.merge(k, -1, Integer::sum)', 'subtract 1; returns the new value'],
        ['map.remove(k)', 'delete the key so size() stays correct'],
        ['map.size()', 'number of keys = distinct types']
      ],
      time: 'O(n)', space: 'O(1) (at most 3 keys)',
      test: { call: 'totalFruit(new int[]{1,2,3,2,2})', expect: '4' }
    },

    567: {
      slug: 'permutation-in-string',
      title: 'Permutation in String',
      idea: [
        'A permutation of `s1` has the same letter counts. Slide a window of exactly `s1.length()` over `s2`.',
        'Add the new right char, remove the char that falls off the left, and compare the two count arrays.'
      ],
      code: String.raw`
class Solution {
    public boolean checkInclusion(String s1, String s2) {
        int k = s1.length();
        if (k > s2.length()) return false;
        int[] need = new int[26], win = new int[26];
        for (int i = 0; i < k; i++) {
            need[s1.charAt(i) - 'a']++;
            win[s2.charAt(i) - 'a']++;
        }
        if (Arrays.equals(need, win)) return true;
        for (int i = k; i < s2.length(); i++) {
            win[s2.charAt(i) - 'a']++;        // char entering on the right
            win[s2.charAt(i - k) - 'a']--;    // char leaving on the left
            if (Arrays.equals(need, win)) return true;
        }
        return false;
    }
}`,
      dry: {
        input: 's1 = "ab", s2 = "eidbaooo"',
        cols: ['window', 'counts', 'same as need {a:1, b:1}?'],
        rows: [
          ['"ei"', '{e:1, i:1}', 'no'],
          ['"id"', '{i:1, d:1}', 'no'],
          ['"db"', '{d:1, b:1}', 'no'],
          ['"ba"', '{b:1, a:1}', 'yes → return true']
        ],
        out: 'true'
      },
      remember: [
        '"Permutation / anagram of" = **same counts**. Window size is fixed = `s1.length()`.',
        'Each slide: `win[in]++`, `win[out]--`, compare. 26-int compare is O(1).',
        'Guard: if `s1` is longer than `s2`, return false.'
      ],
      pattern: 'Sliding Window · fixed size + count array',
      java: [
        ["c - 'a'", "maps 'a'..'z' to 0..25"],
        ['Arrays.equals(a, b)', 'element-by-element compare of two arrays'],
        ['new int[26]', 'all zeros by default']
      ],
      time: 'O(26 · n) = O(n)', space: 'O(1)',
      test: { call: 'checkInclusion("ab", "eidbaooo")', expect: 'true' }
    },

    1004: {
      slug: 'max-consecutive-ones-iii',
      title: 'Max Consecutive Ones III',
      idea: [
        'Translation: longest window with **at most k zeros** (you flip those zeros).',
        'Count zeros in the window. When the count goes above k, move `left` until one zero has left.'
      ],
      code: String.raw`
class Solution {
    public int longestOnes(int[] nums, int k) {
        int left = 0, zeros = 0, best = 0;
        for (int right = 0; right < nums.length; right++) {
            if (nums[right] == 0) zeros++;
            while (zeros > k) {               // too many flips: shrink
                if (nums[left] == 0) zeros--;
                left++;
            }
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
      dry: {
        input: 'nums = [1,1,1,0,0,0,1,1,1,1,0], k = 2',
        cols: ['right', 'nums[right]', 'zeros', 'left', 'best', 'note'],
        rows: [
          ['0–2', '1 1 1', 0, 0, 3, ''],
          [3, 0, 1, 0, 4, 'flip #1'],
          [4, 0, 2, 0, 5, 'flip #2'],
          [5, 0, 3, 4, 5, '3 zeros: shrink past index 3 → left = 4, zeros = 2'],
          ['6–8', '1 1 1', 2, 4, 5, ''],
          [9, 1, 2, 4, 6, 'window [4..9]'],
          [10, 0, 3, 5, 6, 'shrink past index 4 → left = 5']
        ],
        out: '6'
      },
      remember: [
        '"Flip at most k" = "window may contain at most k bad items".',
        'Shrink only while `zeros > k`; decrement only when the leaving item is a zero.',
        'Same shape as 904 and 3: expand, `while (broken) shrink`, update best.'
      ],
      pattern: 'Sliding Window · at most k bad items',
      java: [
        ['Math.max(a, b)', 'track the best length'],
        ['right - left + 1', 'window length (both ends inclusive)']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'longestOnes(new int[]{1,1,1,0,0,0,1,1,1,1,0}, 2)', expect: '6' }
    },

    GfG: {
      title: 'First Negative Integer in Every Window of Size K',
      idea: [
        'Keep a queue of indices of the negative numbers inside the window, oldest first. The front is the first negative of the window.',
        'Each step: push `i` if `arr[i] < 0`, drop the front if it has slid out, then answer with the front or 0.'
      ],
      code: String.raw`
class Solution {
    public List<Integer> firstNegInt(int[] arr, int k) {
        List<Integer> res = new ArrayList<>();
        Deque<Integer> negs = new ArrayDeque<>();   // indices of negatives in the window, oldest first
        for (int i = 0; i < arr.length; i++) {
            if (arr[i] < 0) negs.offerLast(i);
            if (!negs.isEmpty() && negs.peekFirst() <= i - k) negs.pollFirst();  // slid out
            if (i >= k - 1) res.add(negs.isEmpty() ? 0 : arr[negs.peekFirst()]);
        }
        return res;
    }
}`,
      dry: {
        input: 'arr = [-8, 2, 3, -6, 10], k = 2',
        cols: ['i', 'arr[i]', 'queue (indices)', 'window', 'answer'],
        rows: [
          [0, -8, '[0]', '–', 'window not full'],
          [1, 2, '[0]', '[-8, 2]', -8],
          [2, 3, '[]', '[2, 3]', '0 (index 0 slid out)'],
          [3, -6, '[3]', '[3, -6]', -6],
          [4, 10, '[3]', '[-6, 10]', -6]
        ],
        out: '[-8, 0, -6, -6]'
      },
      remember: [
        'Queue holds **only negatives**, by index, in arrival order.',
        'Front left the window when `front <= i - k`.',
        'Empty queue → answer 0.'
      ],
      pattern: 'Sliding Window · fixed size + queue',
      java: [
        ['Deque<Integer> / ArrayDeque', 'use as a FIFO queue: offerLast + pollFirst'],
        ['list.add(x)', 'append to ArrayList'],
        ['cond ? a : b', 'pick 0 when the queue is empty']
      ],
      time: 'O(n)', space: 'O(k)',
      test: { call: 'firstNegInt(new int[]{-8,2,3,-6,10}, 2)', expect: '[-8, 0, -6, -6]' }
    }
  }
});
