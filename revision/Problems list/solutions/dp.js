addSolutions('dp', {
  intro: 'DP = recursion where the same sub-question repeats, so you store each answer once. Steps: define the **state** in words (`dp[i]` = best answer for the first i items), write the **transition** from smaller states, set the **base case**, and pick the order to fill. If a state needs only the last one or two values, keep two variables instead of an array.',
  problems: {
    70: {
      slug: 'climbing-stairs',
      title: 'Climbing Stairs',
      idea: [
        'To stand on step i you came from step i-1 (one step) or i-2 (two steps): `ways(i) = ways(i-1) + ways(i-2)`. It is Fibonacci.',
        'Only the last two values matter, so keep two variables.'
      ],
      code: String.raw`
class Solution {
    public int climbStairs(int n) {
        int a = 1, b = 1;          // ways to reach step i-2 and step i-1 (start: step 0 and 1)
        for (int i = 2; i <= n; i++) {
            int c = a + b;
            a = b;
            b = c;
        }
        return b;
    }
}`,
      dry: {
        input: 'n = 5',
        cols: ['step i', 'ways(i-2)', 'ways(i-1)', 'ways(i)'],
        rows: [
          [2, 1, 1, 2],
          [3, 1, 2, 3],
          [4, 2, 3, 5],
          [5, 3, 5, 8]
        ],
        out: '8'
      },
      remember: [
        '**dp[i] = dp[i-1] + dp[i-2]**, base dp[0] = dp[1] = 1.',
        'Rolling variables → O(1) space.',
        'k steps allowed → sum of the last k values.'
      ],
      pattern: 'DP · 1D Fibonacci',
      java: [
        ['int a = 1, b = 1', 'two rolling states'],
        ['for (int i = 2; i <= n; i++)', 'n = 1 skips the loop and returns 1']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'climbStairs(5)', expect: '8' }
    },

    198: {
      slug: 'house-robber',
      title: 'House Robber',
      idea: [
        'At each house: **skip** it (keep the best so far) or **rob** it (best up to two houses back + this house).',
        '`dp[i] = max(dp[i-1], dp[i-2] + nums[i])`, kept in two variables.'
      ],
      code: String.raw`
class Solution {
    public int rob(int[] nums) {
        int prev2 = 0, prev1 = 0;                 // best up to i-2, best up to i-1
        for (int x : nums) {
            int cur = Math.max(prev1, prev2 + x); // skip vs rob
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
}`,
      dry: {
        input: 'nums = [2,7,9,3,1]',
        cols: ['house', 'value', 'skip (prev1)', 'rob (prev2 + x)', 'best'],
        rows: [
          [0, 2, 0, 2, 2],
          [1, 7, 2, 7, 7],
          [2, 9, 7, 11, 11],
          [3, 3, 11, 10, 11],
          [4, 1, 11, 12, 12]
        ],
        out: '12'
      },
      remember: [
        '**max(skip, rob)** = `max(prev1, prev2 + x)`.',
        'Shift: `prev2 = prev1; prev1 = cur`.',
        'Circular street (LC 213): run twice, without first / without last.'
      ],
      pattern: 'DP · take or skip',
      java: [
        ['Math.max(a, b)', 'choose the better option']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'rob(new int[]{2,7,9,3,1})', expect: '12' }
    },

    53: {
      slug: 'maximum-subarray',
      title: 'Maximum Subarray',
      idea: [
        'Kadane: `cur` = best sum of a subarray **ending here**. Either extend the previous one or start fresh at this element.',
        'A negative running sum only hurts what comes next, so drop it.'
      ],
      code: String.raw`
class Solution {
    public int maxSubArray(int[] nums) {
        int cur = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            cur = Math.max(nums[i], cur + nums[i]);   // start fresh or extend
            best = Math.max(best, cur);
        }
        return best;
    }
}`,
      dry: {
        input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]',
        cols: ['i', 'x', 'cur = max(x, cur + x)', 'best'],
        rows: [
          [0, -2, -2, -2],
          [1, 1, 1, 1],
          [2, -3, -2, 1],
          [3, 4, '4 (fresh)', 4],
          [4, -1, 3, 4],
          [5, 2, 5, 5],
          [6, 1, 6, 6],
          [7, -5, 1, 6],
          [8, 4, 5, 6]
        ],
        out: '6'
      },
      remember: [
        '**cur = max(x, cur + x); best = max(best, cur).**',
        'Start both at `nums[0]` so all-negative arrays work.',
        'Subarray is [4,-1,2,1].'
      ],
      pattern: 'DP · Kadane (best ending here)',
      java: [
        ['int cur = nums[0]', 'not 0: handles all-negative input']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'maxSubArray(new int[]{-2,1,-3,4,-1,2,1,-5,4})', expect: '6' }
    },

    5: {
      slug: 'longest-palindromic-substring',
      title: 'Longest Palindromic Substring',
      idea: [
        'Every palindrome has a centre: one char (odd length) or a gap between two chars (even length). There are `2n - 1` centres.',
        'Expand from each centre while both ends match, and keep the longest.'
      ],
      code: String.raw`
class Solution {
    public String longestPalindrome(String s) {
        int start = 0, len = 0, n = s.length();
        for (int i = 0; i < n; i++) {
            for (int odd = 0; odd < 2; odd++) {        // centre (i, i) then (i, i + 1)
                int l = i, r = i + odd;
                while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) { l--; r++; }
                if (r - l - 1 > len) { len = r - l - 1; start = l + 1; }   // l, r went one too far
            }
        }
        return s.substring(start, start + len);
    }
}`,
      dry: {
        input: 's = "babad"',
        cols: ['centre', 'expands to', 'length', 'best'],
        rows: [
          ['b (0)', 'b', 1, 'b'],
          ['a (1)', 'bab', 3, 'bab'],
          ['b (2)', 'aba', 3, 'bab (not longer)'],
          ['a (3)', 'a', 1, 'bab'],
          ['d (4)', 'd', 1, 'bab'],
          ['even gaps', 'no matching pairs', 0, 'bab']
        ],
        out: '"bab"'
      },
      remember: [
        '**Expand around 2n − 1 centres.** O(n²) time, O(1) space.',
        'After the loop the window is `[l + 1, r - 1]`, length `r - l - 1`.',
        'DP table `dp[i][j] = s[i]==s[j] && dp[i+1][j-1]` also works, with O(n²) space.'
      ],
      pattern: 'DP / Two Pointers · expand around centre',
      java: [
        ['s.substring(start, start + len)', 'end index is exclusive'],
        ['for (int odd = 0; odd < 2; odd++)', 'odd and even centres in one loop']
      ],
      time: 'O(n²)', space: 'O(1)',
      test: { call: 'longestPalindrome("babad")', expect: 'bab' }
    },

    300: {
      slug: 'longest-increasing-subsequence',
      title: 'Longest Increasing Subsequence',
      idea: [
        '`tails[k]` = the smallest possible tail of an increasing subsequence of length `k + 1`. It stays sorted.',
        'For each x, binary-search the first tail ≥ x and replace it (or append if x is bigger than all). The length of `tails` is the answer.'
      ],
      code: String.raw`
class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] tails = new int[nums.length];
        int size = 0;
        for (int x : nums) {
            int lo = 0, hi = size;
            while (lo < hi) {                       // first tail >= x
                int mid = (lo + hi) >>> 1;
                if (tails[mid] < x) lo = mid + 1;
                else hi = mid;
            }
            tails[lo] = x;                          // smaller tail for length lo + 1
            if (lo == size) size++;                 // x extended the longest one
        }
        return size;
    }
}`,
      dry: {
        input: 'nums = [10,9,2,5,3,7,101,18]',
        cols: ['x', 'position', 'tails after', 'size'],
        rows: [
          [10, 0, '[10]', 1],
          [9, 0, '[9]', 1],
          [2, 0, '[2]', 1],
          [5, '1 (append)', '[2, 5]', 2],
          [3, 1, '[2, 3]', 2],
          [7, '2 (append)', '[2, 3, 7]', 3],
          [101, '3 (append)', '[2, 3, 7, 101]', 4],
          [18, 3, '[2, 3, 7, 18]', 4]
        ],
        out: '4'
      },
      remember: [
        '**tails + lower bound** → O(n log n).',
        '`tails` is not the actual subsequence, only its length is right.',
        'O(n²) DP: `dp[i] = 1 + max(dp[j])` for `j < i, nums[j] < nums[i]`.'
      ],
      pattern: 'DP + Binary Search · patience sorting',
      java: [
        ['(lo + hi) >>> 1', 'overflow-safe midpoint'],
        ['Arrays.binarySearch', 'can replace the manual loop (returns -(insertion) - 1 when missing)']
      ],
      time: 'O(n log n)', space: 'O(n)',
      test: { call: 'lengthOfLIS(new int[]{10,9,2,5,3,7,101,18})', expect: '4' }
    },

    322: {
      slug: 'coin-change',
      title: 'Coin Change',
      idea: [
        '`dp[a]` = fewest coins to make amount a. For each coin c ≤ a: `dp[a] = min(dp[a], dp[a - c] + 1)`.',
        'Fill a = 1..amount. Use `amount + 1` as "impossible" (more coins than could ever be needed).'
      ],
      code: String.raw`
class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);              // "infinity"
        dp[0] = 0;
        for (int a = 1; a <= amount; a++)
            for (int c : coins)
                if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`,
      dry: {
        input: 'coins = [1,2,5], amount = 11',
        cols: ['amount', 'via 1', 'via 2', 'via 5', 'dp'],
        rows: [
          [1, 'dp[0]+1 = 1', '–', '–', 1],
          [2, 2, 'dp[0]+1 = 1', '–', 1],
          [3, 2, 2, '–', 2],
          [4, 3, 2, '–', 2],
          [5, 3, 3, 'dp[0]+1 = 1', 1],
          [6, 2, 3, 2, 2],
          ['7–10', '…', '…', '…', '2, 3, 3, 2'],
          [11, 'dp[10]+1 = 3', 'dp[9]+1 = 4', 'dp[6]+1 = 3', 3]
        ],
        out: '3'
      },
      remember: [
        '**dp[a] = min over coins of dp[a − c] + 1**, dp[0] = 0.',
        'Fill with `amount + 1` (not MAX_VALUE: `+ 1` would overflow).',
        'Greedy (biggest coin first) fails for coins like [1,3,4], amount 6.'
      ],
      pattern: 'DP · unbounded knapsack (min count)',
      java: [
        ['Arrays.fill(dp, amount + 1)', 'safe "infinity"'],
        ['new int[amount + 1]', 'index = amount, 0..amount']
      ],
      time: 'O(amount · coins)', space: 'O(amount)',
      test: { call: 'coinChange(new int[]{1,2,5}, 11)', expect: '3' }
    }
  }
});
