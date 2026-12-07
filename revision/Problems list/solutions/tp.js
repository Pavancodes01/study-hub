addSolutions('tp', {
  intro: 'Two indexes walk the array instead of a nested loop. Ask four questions: where does each pointer start, when do I stop, which pointer moves in each case, and what do I return. Each move throws away items that can never be the answer.',
  problems: {
    11: {
      slug: 'container-with-most-water',
      title: 'Container With Most Water',
      idea: [
        'Start with the widest container: one pointer at each end. Area = `min(h[l], h[r]) * (r - l)`.',
        'Move the **shorter** wall inward. Moving the taller one can only shrink the width without raising the limiting height.'
      ],
      code: String.raw`
class Solution {
    public int maxArea(int[] height) {
        int l = 0, r = height.length - 1, best = 0;
        while (l < r) {
            int area = Math.min(height[l], height[r]) * (r - l);
            best = Math.max(best, area);
            if (height[l] < height[r]) l++;   // shorter wall limits the area: drop it
            else r--;
        }
        return best;
    }
}`,
      dry: {
        input: 'height = [1,8,6,2,5,4,8,3,7]',
        cols: ['l', 'r', 'h[l]', 'h[r]', 'area', 'best', 'move'],
        rows: [
          [0, 8, 1, 7, '1 × 8 = 8', 8, 'l++ (1 is shorter)'],
          [1, 8, 8, 7, '7 × 7 = 49', 49, 'r--'],
          [1, 7, 8, 3, '3 × 6 = 18', 49, 'r--'],
          [1, 6, 8, 8, '8 × 5 = 40', 49, 'tie → r--'],
          [1, 5, 8, 4, '4 × 4 = 16', 49, 'r--'],
          [1, 4, 8, 5, '5 × 3 = 15', 49, 'r--'],
          [1, 3, 8, 2, '2 × 2 = 4', 49, 'r--'],
          [1, 2, 8, 6, '6 × 1 = 6', 49, 'r-- → stop']
        ],
        out: '49'
      },
      remember: [
        'Start widest, then **move the shorter wall**.',
        'Area uses the shorter height times the gap `r - l`.',
        'On a tie, moving either side is fine.'
      ],
      pattern: 'Two Pointers · opposite ends, greedy move',
      java: [
        ['Math.min(a, b)', 'water level is set by the shorter wall'],
        ['Math.max(a, b)', 'keep the best area']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'maxArea(new int[]{1,8,6,2,5,4,8,3,7})', expect: '49' }
    },

    15: {
      slug: '3sum',
      title: '3Sum',
      idea: [
        'Sort. Fix the first number `nums[i]`, then find pairs in `i+1..n-1` that sum to `-nums[i]` with two pointers.',
        'Skip equal values for `i` and for `l` after a hit, so no triplet repeats.'
      ],
      code: String.raw`
class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> res = new ArrayList<>();
        for (int i = 0; i < nums.length - 2; i++) {
            if (nums[i] > 0) break;                              // smallest is positive: no zero sum
            if (i > 0 && nums[i] == nums[i - 1]) continue;       // same first number again
            int l = i + 1, r = nums.length - 1;
            while (l < r) {
                int sum = nums[i] + nums[l] + nums[r];
                if (sum < 0) l++;
                else if (sum > 0) r--;
                else {
                    res.add(Arrays.asList(nums[i], nums[l], nums[r]));
                    l++; r--;
                    while (l < r && nums[l] == nums[l - 1]) l++; // skip duplicate second numbers
                }
            }
        }
        return res;
    }
}`,
      dry: {
        input: 'nums = [-1,0,1,2,-1,-4] → sorted [-4,-1,-1,0,1,2]',
        cols: ['i (value)', 'l', 'r', 'sum', 'action'],
        rows: [
          ['0 (-4)', 1, 5, '-4-1+2 = -3', 'l++'],
          ['0 (-4)', '2, 3, 4', 5, '-3, -2, -1', 'always < 0 → l++ until l = r'],
          ['1 (-1)', 2, 5, '-1-1+2 = 0', 'add [-1,-1,2]; l=3, r=4'],
          ['1 (-1)', 3, 4, '-1+0+1 = 0', 'add [-1,0,1]; l=4, r=3 → stop'],
          ['2 (-1)', '', '', '', 'same as nums[1] → skip'],
          ['3 (0)', 4, 5, '0+1+2 = 3', 'r-- → stop']
        ],
        out: '[[-1, -1, 2], [-1, 0, 1]]'
      },
      remember: [
        '**Sort, fix one, two-pointer the rest.** Turns O(n³) into O(n²).',
        'Dedupe in two places: `i` (compare with `i-1`) and `l` after a match.',
        'Early exit: `nums[i] > 0` means no triplet can sum to 0.'
      ],
      pattern: 'Two Pointers · fix one + opposite ends',
      java: [
        ['Arrays.sort(int[])', 'dual-pivot quicksort, O(n log n), in place'],
        ['Arrays.asList(a, b, c)', 'quick fixed-size List for one triplet'],
        ['List<List<Integer>>', 'list of lists; ints are auto-boxed']
      ],
      time: 'O(n²)', space: 'O(1) extra (ignoring output and sort)',
      test: { call: 'threeSum(new int[]{-1,0,1,2,-1,-4})', expect: '[[-1, -1, 2], [-1, 0, 1]]' }
    },

    42: {
      slug: 'trapping-rain-water',
      title: 'Trapping Rain Water',
      idea: [
        'Water above a bar = `min(maxLeft, maxRight) - height`. With two pointers you know the smaller side for sure.',
        'If `h[l] < h[r]`, the left side is the limit: water at `l` is `leftMax - h[l]`. Otherwise do the same on the right.'
      ],
      code: String.raw`
class Solution {
    public int trap(int[] height) {
        int l = 0, r = height.length - 1;
        int leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            if (height[l] < height[r]) {            // right wall is taller: left side decides
                leftMax = Math.max(leftMax, height[l]);
                water += leftMax - height[l];
                l++;
            } else {                                 // left wall is taller: right side decides
                rightMax = Math.max(rightMax, height[r]);
                water += rightMax - height[r];
                r--;
            }
        }
        return water;
    }
}`,
      dry: {
        input: 'height = [4,2,0,3,2,5]',
        cols: ['l', 'r', 'h[l] vs h[r]', 'leftMax', 'water added', 'total'],
        rows: [
          [0, 5, '4 < 5', 4, '4 - 4 = 0', 0],
          [1, 5, '2 < 5', 4, '4 - 2 = 2', 2],
          [2, 5, '0 < 5', 4, '4 - 0 = 4', 6],
          [3, 5, '3 < 5', 4, '4 - 3 = 1', 7],
          [4, 5, '2 < 5', 4, '4 - 2 = 2', 9]
        ],
        out: '9'
      },
      remember: [
        'Water at i = `min(maxLeft, maxRight) - h[i]`.',
        'Move the side with the **smaller** height; its max is the true limit.',
        'Update the max first, then add `max - h` (never negative).'
      ],
      pattern: 'Two Pointers · opposite ends with running max',
      java: [
        ['Math.max(a, b)', 'running max wall on each side'],
        ['+=', 'add water as you go']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'trap(new int[]{4,2,0,3,2,5})', expect: '9' }
    },

    125: {
      slug: 'valid-palindrome',
      title: 'Valid Palindrome',
      idea: [
        'Pointers at both ends. Skip anything that is not a letter or digit.',
        'Compare lowercase chars; any mismatch means false. Meeting in the middle means true.'
      ],
      code: String.raw`
class Solution {
    public boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
            while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;
            l++;
            r--;
        }
        return true;
    }
}`,
      dry: {
        input: 's = "race a car"',
        cols: ['l', 'r', 's[l]', 's[r]', 'result'],
        rows: [
          [0, 9, 'r', 'r', 'match'],
          [1, 8, 'a', 'a', 'match'],
          [2, 7, 'c', 'c', 'match'],
          [3, '6 → 5', 'e', "' ' skipped → a", 'e ≠ a → return false']
        ],
        out: 'false'
      },
      remember: [
        'Skip non-alphanumerics **inside** the loop, guarded by `l < r`.',
        'Compare with `Character.toLowerCase` on both sides.',
        'No new string needed: O(1) space.'
      ],
      pattern: 'Two Pointers · opposite ends',
      java: [
        ['Character.isLetterOrDigit(c)', 'true for a-z, A-Z, 0-9 (and other Unicode letters)'],
        ['Character.toLowerCase(c)', 'lowercase version of one char'],
        ['s.charAt(i)', 'char at index i']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'isPalindrome("race a car")', expect: 'false' }
    },

    283: {
      slug: 'move-zeroes',
      title: 'Move Zeroes',
      idea: [
        '`write` marks where the next non-zero goes. `read` scans every element.',
        'When `read` finds a non-zero, swap it into `write` and advance `write`. Zeros drift to the end, and order is kept.'
      ],
      code: String.raw`
class Solution {
    public void moveZeroes(int[] nums) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            if (nums[read] != 0) {
                int tmp = nums[write];      // swap keeps the zeros at the back
                nums[write] = nums[read];
                nums[read] = tmp;
                write++;
            }
        }
    }
}`,
      dry: {
        input: 'nums = [0,1,0,3,12]',
        cols: ['read', 'nums[read]', 'write', 'array after', 'action'],
        rows: [
          [0, 0, 0, '[0,1,0,3,12]', 'zero → skip'],
          [1, 1, '0 → 1', '[1,0,0,3,12]', 'swap 0 ↔ 1'],
          [2, 0, 1, '[1,0,0,3,12]', 'zero → skip'],
          [3, 3, '1 → 2', '[1,3,0,0,12]', 'swap 1 ↔ 3'],
          [4, 12, '2 → 3', '[1,3,12,0,0]', 'swap 2 ↔ 4']
        ],
        out: '[1, 3, 12, 0, 0]'
      },
      remember: [
        '**Read / write pointers**: `write` = next slot for a keeper.',
        'Swap (not overwrite) so you do not need a second pass to fill zeros.',
        'Stable: non-zeros keep their order.'
      ],
      pattern: 'Two Pointers · read and write (same direction)',
      java: [
        ['int tmp = a[i]; a[i] = a[j]; a[j] = tmp;', 'manual swap; Java has no swap for int arrays'],
        ['void method', 'modify the array in place, return nothing']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { run: 'int[] a = {0,1,0,3,12}; new Solution().moveZeroes(a); return a;', expect: '[1, 3, 12, 0, 0]' }
    },

    31: {
      slug: 'next-permutation',
      title: 'Next Permutation',
      idea: [
        'From the right, find the first `i` with `nums[i] < nums[i+1]` (the "dip"). Everything right of it is decreasing.',
        'Swap `nums[i]` with the smallest bigger number on its right (scan from the end), then reverse the tail to make it as small as possible. No dip means the array is the last permutation: just reverse all.'
      ],
      code: String.raw`
class Solution {
    public void nextPermutation(int[] nums) {
        int n = nums.length, i = n - 2;
        while (i >= 0 && nums[i] >= nums[i + 1]) i--;     // find the dip from the right
        if (i >= 0) {
            int j = n - 1;
            while (nums[j] <= nums[i]) j--;               // rightmost number bigger than nums[i]
            swap(nums, i, j);
        }
        reverse(nums, i + 1, n - 1);                      // tail was decreasing → make it increasing
    }
    private void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
    private void reverse(int[] a, int l, int r) { while (l < r) swap(a, l++, r--); }
}`,
      dry: {
        input: 'nums = [1,3,5,4,2]',
        cols: ['step', 'array', 'note'],
        rows: [
          ['find dip', '[1,**3**,5,4,2]', '5>4>2 decreasing from the right; 3 < 5 → i = 1'],
          ['find j', '[1,3,5,**4**,2]', 'from the end: 2 ≤ 3 skip, 4 > 3 → j = 3'],
          ['swap i, j', '[1,4,5,3,2]', 'next bigger lead number'],
          ['reverse i+1..end', '[1,4,2,3,5]', 'smallest tail after the new lead']
        ],
        out: '[1, 4, 2, 3, 5]'
      },
      remember: [
        '**Dip → swap with next bigger → reverse tail.**',
        'Both scans go right to left; use `>=` / `<=` so duplicates work.',
        'No dip (`i = -1`) → reverse whole array (wraps to the smallest).'
      ],
      pattern: 'Two Pointers · reverse a suffix',
      java: [
        ['private helper methods', 'swap and reverse keep the main method short'],
        ['swap(a, l++, r--)', 'post-increment passes the old value, then moves the pointer']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { run: 'int[] a = {1,3,5,4,2}; new Solution().nextPermutation(a); return a;', expect: '[1, 4, 2, 3, 5]' }
    },

    26: {
      slug: 'remove-duplicates-from-sorted-array',
      title: 'Remove Duplicates from Sorted Array',
      idea: [
        'Sorted means duplicates sit next to each other. `write` is the length of the unique prefix.',
        'Copy `nums[read]` into `nums[write]` only when it differs from the last kept value `nums[write - 1]`.'
      ],
      code: String.raw`
class Solution {
    public int removeDuplicates(int[] nums) {
        if (nums.length == 0) return 0;
        int write = 1;                                   // nums[0] is always kept
        for (int read = 1; read < nums.length; read++) {
            if (nums[read] != nums[write - 1]) nums[write++] = nums[read];
        }
        return write;
    }
}`,
      dry: {
        input: 'nums = [1,1,2,3,3]',
        cols: ['read', 'nums[read]', 'last kept', 'write', 'array'],
        rows: [
          [1, 1, 1, 1, '[1,1,2,3,3] same → skip'],
          [2, 2, 1, '1 → 2', '[1,2,2,3,3] copy'],
          [3, 3, 2, '2 → 3', '[1,2,3,3,3] copy'],
          [4, 3, 3, 3, 'same → skip']
        ],
        out: 'k = 3, nums = [1, 2, 3]'
      },
      remember: [
        'Compare with the **last kept** value `nums[write - 1]`. Start `write` at 2 and compare with `nums[write - 2]` to keep at most 2 copies (LC 80).',
        'Return `write` = new length. The rest of the array does not matter.'
      ],
      pattern: 'Two Pointers · read and write',
      java: [
        ['nums[write++] = x', 'assign, then advance write'],
        ['return int length', 'LeetCode reads only the first k slots']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { run: 'int[] a = {1,1,2,3,3}; int k = new Solution().removeDuplicates(a); return "k = " + k + ", nums = " + Arrays.toString(Arrays.copyOf(a, k));', expect: 'k = 3, nums = [1, 2, 3]' }
    },

    88: {
      slug: 'merge-sorted-array',
      title: 'Merge Sorted Array',
      idea: [
        '`nums1` has empty space at the back. Fill from the **back** with the larger of the two last elements, so nothing gets overwritten.',
        'Stop when `nums2` is used up; leftovers from `nums1` are already in place.'
      ],
      code: String.raw`
class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m - 1, j = n - 1, k = m + n - 1;
        while (j >= 0) {                                  // nums2 left → keep placing
            if (i >= 0 && nums1[i] > nums2[j]) nums1[k--] = nums1[i--];
            else nums1[k--] = nums2[j--];
        }
    }
}`,
      dry: {
        input: 'nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3',
        cols: ['i (val)', 'j (val)', 'k', 'placed', 'nums1'],
        rows: [
          ['2 (3)', '2 (6)', 5, '6 from nums2', '[1,2,3,0,0,6]'],
          ['2 (3)', '1 (5)', 4, '5 from nums2', '[1,2,3,0,5,6]'],
          ['2 (3)', '0 (2)', 3, '3 from nums1', '[1,2,3,3,5,6]'],
          ['1 (2)', '0 (2)', 2, '2 from nums2 (tie)', '[1,2,2,3,5,6]'],
          ['1', '-1', '–', 'nums2 empty → stop', '']
        ],
        out: '[1, 2, 2, 3, 5, 6]'
      },
      remember: [
        '**Fill from the back** when the target array has spare space at the end.',
        'Loop on `j >= 0` only; leftover `nums1` items are already sorted in place.',
        'Check `i >= 0` before reading `nums1[i]`.'
      ],
      pattern: 'Two Pointers · two sequences, fill from the back',
      java: [
        ['nums1[k--] = nums1[i--]', 'copy, then move both pointers left'],
        ['void method', 'result lives in nums1']
      ],
      time: 'O(m + n)', space: 'O(1)',
      test: { run: 'int[] a = {1,2,3,0,0,0}; new Solution().merge(a, 3, new int[]{2,5,6}, 3); return a;', expect: '[1, 2, 2, 3, 5, 6]' }
    },

    75: {
      slug: 'sort-colors',
      title: 'Sort Colors',
      idea: [
        'Dutch national flag: three regions. `[0..lo)` are 0s, `[lo..mid)` are 1s, `(hi..end]` are 2s.',
        'Look at `nums[mid]`: 0 → swap to `lo`, move both. 1 → just `mid++`. 2 → swap to `hi`, move only `hi` (the swapped-in value is unchecked).'
      ],
      code: String.raw`
class Solution {
    public void sortColors(int[] nums) {
        int lo = 0, mid = 0, hi = nums.length - 1;
        while (mid <= hi) {
            if (nums[mid] == 0) swap(nums, lo++, mid++);
            else if (nums[mid] == 1) mid++;
            else swap(nums, mid, hi--);       // do not move mid: new nums[mid] not checked yet
        }
    }
    private void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
}`,
      dry: {
        input: 'nums = [2,0,2,1,1,0]',
        cols: ['lo', 'mid', 'hi', 'nums[mid]', 'action', 'array after'],
        rows: [
          [0, 0, 5, 2, 'swap mid ↔ hi, hi--', '[0,0,2,1,1,2]'],
          [0, 0, 4, 0, 'swap lo ↔ mid, lo++, mid++', '[0,0,2,1,1,2]'],
          [1, 1, 4, 0, 'swap lo ↔ mid, lo++, mid++', '[0,0,2,1,1,2]'],
          [2, 2, 4, 2, 'swap mid ↔ hi, hi--', '[0,0,1,1,2,2]'],
          [2, 2, 3, 1, 'mid++', ''],
          [2, 3, 3, 1, 'mid++ → mid > hi, stop', '']
        ],
        out: '[0, 0, 1, 1, 2, 2]'
      },
      remember: [
        '**lo, mid, hi**: 0 → swap low and move both; 1 → mid++; 2 → swap high, hi-- only.',
        'Loop while `mid <= hi`.',
        'One pass, no counting. (Counting sort with 3 counters also works in two passes.)'
      ],
      pattern: 'Two Pointers · three-way partition (Dutch flag)',
      java: [
        ['swap(nums, lo++, mid++)', 'arguments use old values, then both pointers advance'],
        ['private void swap(...)', 'small helper, reused three times']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { run: 'int[] a = {2,0,2,1,1,0}; new Solution().sortColors(a); return a;', expect: '[0, 0, 1, 1, 2, 2]' }
    },

    167: {
      slug: 'two-sum-ii-input-array-is-sorted',
      title: 'Two Sum II - Input Array Is Sorted',
      idea: [
        'Sorted input → pointers at both ends. Sum too small: `l++` makes it bigger. Too big: `r--` makes it smaller.',
        'Answer is **1-indexed**.'
      ],
      code: String.raw`
class Solution {
    public int[] twoSum(int[] numbers, int target) {
        int l = 0, r = numbers.length - 1;
        while (l < r) {
            int sum = numbers[l] + numbers[r];
            if (sum == target) return new int[]{l + 1, r + 1};   // 1-indexed
            if (sum < target) l++;
            else r--;
        }
        return new int[]{-1, -1};                                 // problem says one answer exists
    }
}`,
      dry: {
        input: 'numbers = [1,3,4,5,7,11], target = 9',
        cols: ['l', 'r', 'sum', 'action'],
        rows: [
          [0, 5, '1 + 11 = 12', 'too big → r--'],
          [0, 4, '1 + 7 = 8', 'too small → l++'],
          [1, 4, '3 + 7 = 10', 'too big → r--'],
          [1, 3, '3 + 5 = 8', 'too small → l++'],
          [2, 3, '4 + 5 = 9', 'found → [3, 4]']
        ],
        out: '[3, 4]'
      },
      remember: [
        'Sorted + pair sum → **opposite-end pointers**, not a HashMap.',
        'Small → `l++`, big → `r--`.',
        'Return indexes **+ 1**.'
      ],
      pattern: 'Two Pointers · opposite ends on sorted input',
      java: [
        ['new int[]{a, b}', 'array literal for the answer pair']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'twoSum(new int[]{1,3,4,5,7,11}, 9)', expect: '[3, 4]' }
    }
  }
});
