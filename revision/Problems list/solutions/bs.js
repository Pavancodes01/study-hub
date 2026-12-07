addSolutions('bs', {
  intro: 'Use when the input is sorted, or when the answer is a number and "can I do it with X?" is yes for every X above some point (monotonic). Each step throws away half the search space. Write `mid = lo + (hi - lo) / 2` to avoid overflow, and decide up front whether `hi` is inclusive.',
  problems: {
    33: {
      slug: 'search-in-rotated-sorted-array',
      title: 'Search in Rotated Sorted Array',
      idea: [
        'After any split, **one half is always sorted**. Check which one by comparing `nums[lo]` with `nums[mid]`.',
        'If the target lies inside the sorted half\'s range, search there; otherwise search the other half.'
      ],
      code: String.raw`
class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {                          // left half is sorted
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {                                              // right half is sorted
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }
}`,
      dry: {
        input: 'nums = [4,5,6,7,0,1,2], target = 0',
        cols: ['lo', 'hi', 'mid (val)', 'sorted half', 'target in it?', 'move'],
        rows: [
          [0, 6, '3 (7)', 'left [4..7]', 'no', 'lo = 4'],
          [4, 6, '5 (1)', 'left [0..1]', 'yes (0 ≤ 0 < 1)', 'hi = 4'],
          [4, 4, '4 (0)', '', '', 'found → 4']
        ],
        out: '4'
      },
      remember: [
        '**One side is always sorted.** `nums[lo] <= nums[mid]` → left is sorted.',
        'Range check on the sorted side only; else go to the other side.',
        'Use `<=` in `nums[lo] <= nums[mid]` so a 1- or 2-element range works.'
      ],
      pattern: 'Binary Search · rotated array',
      java: [
        ['lo + (hi - lo) / 2', 'mid without int overflow'],
        ['while (lo <= hi)', 'inclusive range; stops when empty']
      ],
      time: 'O(log n)', space: 'O(1)',
      test: { call: 'search(new int[]{4,5,6,7,0,1,2}, 0)', expect: '4' }
    },

    34: {
      slug: 'find-first-and-last-position-of-element-in-sorted-array',
      title: 'Find First and Last Position of Element in Sorted Array',
      idea: [
        'Write one `lowerBound(x)`: the first index with `a[i] >= x`.',
        'First position = `lowerBound(target)`. Last position = `lowerBound(target + 1) - 1`. Check the first one really equals target.'
      ],
      code: String.raw`
class Solution {
    public int[] searchRange(int[] nums, int target) {
        int first = lowerBound(nums, target);
        if (first == nums.length || nums[first] != target) return new int[]{-1, -1};
        return new int[]{first, lowerBound(nums, target + 1) - 1};
    }
    // first index i with a[i] >= x (a.length if none)
    private int lowerBound(int[] a, int x) {
        int lo = 0, hi = a.length;                // hi is exclusive
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }
}`,
      dry: {
        input: 'nums = [5,7,7,8,8,10], target = 8',
        cols: ['call', 'lo', 'hi', 'mid (val)', 'move'],
        rows: [
          ['lowerBound(8)', 0, 6, '3 (8)', '8 ≥ 8 → hi = 3'],
          ['', 0, 3, '1 (7)', '7 < 8 → lo = 2'],
          ['', 2, 3, '2 (7)', '7 < 8 → lo = 3 → returns 3'],
          ['lowerBound(9)', 0, 6, '3 (8)', '8 < 9 → lo = 4'],
          ['', 4, 6, '5 (10)', '10 ≥ 9 → hi = 5'],
          ['', 4, 5, '4 (8)', '8 < 9 → lo = 5 → returns 5, last = 4']
        ],
        out: '[3, 4]'
      },
      remember: [
        '**lowerBound** = first `>= x`. Template: `hi = n`, `while (lo < hi)`, `a[mid] < x ? lo = mid + 1 : hi = mid`.',
        'Last occurrence = `lowerBound(x + 1) - 1`.',
        'Check `first < n && nums[first] == target` before trusting it.'
      ],
      pattern: 'Binary Search · lower bound',
      java: [
        ['(lo + hi) >>> 1', 'unsigned shift: safe mid even if lo + hi overflows'],
        ['Arrays.binarySearch(a, x)', 'built-in, but returns any match, not the first; not enough here']
      ],
      time: 'O(log n)', space: 'O(1)',
      test: { call: 'searchRange(new int[]{5,7,7,8,8,10}, 8)', expect: '[3, 4]' }
    },

    875: {
      slug: 'koko-eating-bananas',
      title: 'Koko Eating Bananas',
      idea: [
        'Binary search on the **answer** (speed k). If Koko finishes at speed k, she also finishes at any faster speed: monotonic.',
        'Hours at speed k = sum of `ceil(pile / k)`. Find the smallest k with hours ≤ h.'
      ],
      code: String.raw`
class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int lo = 1, hi = 0;
        for (int p : piles) hi = Math.max(hi, p);     // speed = biggest pile always works
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (hours(piles, mid) <= h) hi = mid;     // fast enough: try slower
            else lo = mid + 1;
        }
        return lo;
    }
    private long hours(int[] piles, int k) {
        long total = 0;
        for (int p : piles) total += (p + k - 1) / k; // ceil(p / k)
        return total;
    }
}`,
      dry: {
        input: 'piles = [3,6,7,11], h = 8',
        cols: ['lo', 'hi', 'mid', 'hours at mid', 'move'],
        rows: [
          [1, 11, 6, '1+1+2+2 = 6', '≤ 8 → hi = 6'],
          [1, 6, 3, '1+2+3+4 = 10', '> 8 → lo = 4'],
          [4, 6, 5, '1+2+2+3 = 8', '≤ 8 → hi = 5'],
          [4, 5, 4, '1+2+2+3 = 8', '≤ 8 → hi = 4'],
          [4, 4, '', '', 'lo == hi → 4']
        ],
        out: '4'
      },
      remember: [
        '"Minimum speed / capacity such that…" → **binary search the answer**.',
        'Range: `1..max(piles)`. Feasible → `hi = mid`, else `lo = mid + 1`.',
        'Ceil without doubles: `(p + k - 1) / k`. Sum in `long`.'
      ],
      pattern: 'Binary Search · on the answer',
      java: [
        ['(p + k - 1) / k', 'integer ceiling division'],
        ['long total', 'sum can exceed int range with big piles'],
        ['for (int p : piles)', 'for-each over an array']
      ],
      time: 'O(n log max)', space: 'O(1)',
      test: { call: 'minEatingSpeed(new int[]{3,6,7,11}, 8)', expect: '4' }
    },

    1011: {
      slug: 'capacity-to-ship-packages-within-d-days',
      title: 'Capacity To Ship Packages Within D Days',
      idea: [
        'Binary search the ship capacity between `max(weights)` (must carry the heaviest) and `sum(weights)` (one day).',
        'For a capacity, count days greedily: load in order, start a new day when the next package does not fit.'
      ],
      code: String.raw`
class Solution {
    public int shipWithinDays(int[] weights, int days) {
        int lo = 0, hi = 0;
        for (int w : weights) { lo = Math.max(lo, w); hi += w; }
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (daysNeeded(weights, mid) <= days) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
    private int daysNeeded(int[] weights, int cap) {
        int d = 1, load = 0;
        for (int w : weights) {
            if (load + w > cap) { d++; load = 0; }    // start a new day
            load += w;
        }
        return d;
    }
}`,
      dry: {
        input: 'weights = [1,2,3,4,5,6,7,8,9,10], days = 5',
        cols: ['lo', 'hi', 'mid', 'days needed', 'move'],
        rows: [
          [10, 55, 32, '2 ([1..7] [8,9,10])', 'hi = 32'],
          [10, 32, 21, '3', 'hi = 21'],
          [10, 21, 15, '5 ([1..5] [6,7] [8] [9] [10])', 'hi = 15'],
          [10, 15, 12, 6, 'lo = 13'],
          [13, 15, 14, 6, 'lo = 15 → stop']
        ],
        out: '15'
      },
      remember: [
        'Low bound = **heaviest package**, high = **sum**.',
        'Greedy day count: overflow → `d++`, reset load.',
        'Same template as Koko and Split Array (410).'
      ],
      pattern: 'Binary Search · on the answer + greedy check',
      java: [
        ['Math.max(lo, w)', 'heaviest package'],
        ['hi += w', 'total weight']
      ],
      time: 'O(n log sum)', space: 'O(1)',
      test: { call: 'shipWithinDays(new int[]{1,2,3,4,5,6,7,8,9,10}, 5)', expect: '15' }
    },

    4: {
      slug: 'median-of-two-sorted-arrays',
      title: 'Median of Two Sorted Arrays',
      idea: [
        'Cut both arrays so the left parts hold half of all elements: take `i` from the shorter array `a` and `j = half - i` from `b`.',
        'The cut is right when `aLeft ≤ bRight` and `bLeft ≤ aRight`. Binary search `i` on the shorter array. Median comes from the four border values.'
      ],
      code: String.raw`
class Solution {
    public double findMedianSortedArrays(int[] a, int[] b) {
        if (a.length > b.length) return findMedianSortedArrays(b, a);   // search the shorter one
        int m = a.length, n = b.length, half = (m + n + 1) / 2;
        int lo = 0, hi = m;
        while (lo <= hi) {
            int i = (lo + hi) / 2, j = half - i;            // i from a, j from b go left
            int aL = i == 0 ? Integer.MIN_VALUE : a[i - 1];
            int aR = i == m ? Integer.MAX_VALUE : a[i];
            int bL = j == 0 ? Integer.MIN_VALUE : b[j - 1];
            int bR = j == n ? Integer.MAX_VALUE : b[j];
            if (aL <= bR && bL <= aR) {                      // correct cut
                if ((m + n) % 2 == 1) return Math.max(aL, bL);
                return (Math.max(aL, bL) + (double) Math.min(aR, bR)) / 2;
            } else if (aL > bR) hi = i - 1;                  // took too many from a
            else lo = i + 1;                                 // took too few from a
        }
        return 0;
    }
}`,
      dry: {
        input: 'a = [1,3,8,9,15], b = [7,11,18,19,21,25] → m = 5, n = 6, half = 6',
        cols: ['lo', 'hi', 'i', 'j', 'aL | aR', 'bL | bR', 'check'],
        rows: [
          [0, 5, 2, 4, '3 | 8', '19 | 21', 'bL 19 > aR 8 → too few from a → lo = 3'],
          [3, 5, 4, 2, '9 | 15', '11 | 18', '9 ≤ 18 and 11 ≤ 15 ✓; odd total → max(9, 11) = 11']
        ],
        out: '11.0'
      },
      remember: [
        'Binary search the **cut in the shorter array**; `j = half - i`.',
        'Valid cut: `aL <= bR && bL <= aR`. Edges use `MIN_VALUE` / `MAX_VALUE`.',
        'Odd total → `max(aL, bL)`. Even → average of `max(lefts)` and `min(rights)`.'
      ],
      pattern: 'Binary Search · partition two arrays',
      java: [
        ['Integer.MIN_VALUE / MAX_VALUE', 'sentinels for "nothing on this side"'],
        ['(double) x', 'cast before dividing to keep the .5'],
        ['recursive swap call', 'one-liner to make sure a is the shorter array']
      ],
      time: 'O(log min(m, n))', space: 'O(1)',
      test: { call: 'findMedianSortedArrays(new int[]{1,3,8,9,15}, new int[]{7,11,18,19,21,25})', expect: '11.0' }
    },

    410: {
      slug: 'split-array-largest-sum',
      title: 'Split Array Largest Sum',
      idea: [
        'Guess the largest allowed piece sum `cap`. Greedily cut whenever the running sum would exceed `cap` and count pieces.',
        'Fewer or equal pieces than `k` → `cap` works, try smaller. Search between `max(nums)` and `sum(nums)`.'
      ],
      code: String.raw`
class Solution {
    public int splitArray(int[] nums, int k) {
        int lo = 0, hi = 0;
        for (int x : nums) { lo = Math.max(lo, x); hi += x; }
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (pieces(nums, mid) <= k) hi = mid;     // cap is enough
            else lo = mid + 1;
        }
        return lo;
    }
    private int pieces(int[] nums, int cap) {
        int count = 1, sum = 0;
        for (int x : nums) {
            if (sum + x > cap) { count++; sum = 0; }
            sum += x;
        }
        return count;
    }
}`,
      dry: {
        input: 'nums = [7,2,5,10,8], k = 2',
        cols: ['lo', 'hi', 'mid', 'pieces', 'move'],
        rows: [
          [10, 32, 21, '2 ([7,2,5] [10,8])', 'hi = 21'],
          [10, 21, 15, '3 ([7,2,5] [10] [8])', 'lo = 16'],
          [16, 21, 18, '2 ([7,2,5] [10,8])', 'hi = 18'],
          [16, 18, 17, '3', 'lo = 18 → stop']
        ],
        out: '18'
      },
      remember: [
        '"Minimise the maximum" → **binary search the answer**.',
        'Feasibility = greedy count of pieces ≤ k.',
        'Same code shape as 1011 (ship packages): only the names change.'
      ],
      pattern: 'Binary Search · on the answer (minimise the max)',
      java: [
        ['helper returning int', 'keeps the binary search loop readable']
      ],
      time: 'O(n log sum)', space: 'O(1)',
      test: { call: 'splitArray(new int[]{7,2,5,10,8}, 2)', expect: '18' }
    }
  }
});
