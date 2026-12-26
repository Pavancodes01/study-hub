section('dp', 'Dynamic Programming', {
  intro: 'Solve small cases, save the answers, build bigger ones from them. Always answer four questions: What does dp[i] mean? How do you get it from smaller ones? What are the start values? Where is the final answer?',
  clues: [['Count the ways', 'Add the ways of the smaller cases'], ['Smallest or largest result, choices depend on each other', 'min / max over the choices'], ['Two texts', '2D table, one text per side'], ['Take or leave each item, with a limit', 'Knapsack'], ['Substrings and palindromes', 'dp on start and end, or grow from the middle']]
}, String.raw`
### 509 | Fibonacci Number | E | fibonacci-number
Q: Each number is the sum of the two before it, starting with 0 and 1. Return the n-th one.
IN: n = 6
OUT: 8
USE: 1D DP, keep two values
WHY: Plain recursion calculates the same numbers again and again: O(2ⁿ). Saving the last two results is enough.
HOW:
- Start with 0 and 1.
- In each step, the new number is the sum of the last two.
CODE:
class Solution {
    public int fib(int n) {
        int a = 0, b = 1;                              // fib(0), fib(1)
        for (int i = 0; i < n; i++) {
            int next = a + b;
            a = b;
            b = next;
            //~ i + 1 | a | b
        }
        return a;
    }
}
DRY: i | fib(i) | next one
COST: O(n) | O(1)

### 70 | hub
Q: You climb 1 or 2 steps at a time. In how many ways can you reach step n?
WHY: The last move came from step n − 1 or n − 2. So the ways add up, exactly like Fibonacci.

### 746 | Min Cost Climbing Stairs | E | min-cost-climbing-stairs
Q: cost[i] is the price for leaving step i, by 1 or 2 steps. Start at step 0 or 1. What is the cheapest way to the top, behind the last step?
IN: cost = [10,15,20]
OUT: 15
USE: 1D DP
WHY: The cheapest way to a step depends only on the two steps before it.
HOW:
- dp[i] is the cheapest price to stand on step i. dp[0] and dp[1] are 0.
- dp[i] = min(dp[i − 1] + cost[i − 1], dp[i − 2] + cost[i − 2]).
- The answer is dp[n]. Two variables are enough.
CODE:
class Solution {
    public int minCostClimbingStairs(int[] cost) {
        int two = 0, one = 0;                          // price to stand on step i-2 and i-1
        for (int i = 2; i <= cost.length; i++) {
            int fromOne = one + cost[i - 1], fromTwo = two + cost[i - 2];
            two = one;
            one = Math.min(fromOne, fromTwo);
            //~ i | fromOne | fromTwo | one
        }
        return one;
    }
}
DRY: step | from 1 below | from 2 below | cheapest
COST: O(n) | O(1)

### 198 | hub
Q: You cannot rob two houses next to each other. What is the most money you can take?
WHY: At each house there are two choices: rob it and add the best of two houses before, or skip it.

### 213 | House Robber II | M | house-robber-ii
Q: The same, but the houses stand in a circle. So the first and the last house are neighbours.
IN: nums = [2,3,2]
OUT: 3
USE: House Robber, two times
WHY: The first and the last house can never both be robbed. So solve it once without the last house and once without the first.
HOW:
- With only one house, take it.
- Run House Robber on 0 to n − 2 and on 1 to n − 1.
- Return the larger result.
CODE:
class Solution {
    public int rob(int[] nums) {
        int n = nums.length;
        if (n == 1) return nums[0];
        return Math.max(line(nums, 0, n - 2), line(nums, 1, n - 1));
    }
    private int line(int[] nums, int from, int to) {
        int before = 0, best = 0;                      // best up to house i-2 and i-1
        for (int i = from; i <= to; i++) {
            int now = Math.max(best, before + nums[i]);
            before = best;
            best = now;
            //~ from + " to " + to | nums[i] | best
        }
        return best;
    }
}
DRY: houses | money here | best so far
COST: O(n) | O(1)

### 91 | Decode Ways | M | decode-ways
Q: A = 1, B = 2, … Z = 26. In how many ways can you read a text of digits as letters?
IN: s = "226"
OUT: 3
USE: 1D DP
WHY: "In how many ways" and each step uses one or two digits. That is Climbing Stairs with rules.
HOW:
- dp[i] is the number of ways for the first i digits. dp[0] = 1.
- If the last digit is not 0, add dp[i − 1].
- If the last two digits are between 10 and 26, add dp[i − 2].
CODE:
class Solution {
    public int numDecodings(String s) {
        int n = s.length();
        int[] dp = new int[n + 1];
        dp[0] = 1;
        for (int i = 1; i <= n; i++) {
            if (s.charAt(i - 1) != '0') dp[i] += dp[i - 1];
            if (i > 1) {
                int two = Integer.parseInt(s.substring(i - 2, i));
                if (two >= 10 && two <= 26) dp[i] += dp[i - 2];
            }
            //~ s.substring(0, i) | s.charAt(i - 1) | i > 1 ? s.substring(i - 2, i) : "-" | dp
        }
        return dp[n];
    }
}
DRY: text so far | one digit | two digits | dp
COST: O(n) | O(n)

### 53 | hub
Q: Find the largest sum of numbers next to each other.
WHY: Kadane: the best sum that ends here is either this number alone, or this number plus the best sum that ends before it.

### 152 | Maximum Product Subarray | M | maximum-product-subarray
Q: Find the largest product of numbers next to each other.
IN: nums = [2,3,-2,4,-1]
OUT: 48
USE: Kadane with maximum and minimum
WHY: A negative number turns the smallest product into the largest one. So you must keep both.
HOW:
- Keep the largest and the smallest product that end at the current number.
- If the number is negative, swap them first.
- Each one is either the number alone or the number × the product before.
CODE:
class Solution {
    public int maxProduct(int[] nums) {
        int max = nums[0], min = nums[0], best = nums[0];
        //~ nums[0] | max | min | best
        for (int i = 1; i < nums.length; i++) {
            int x = nums[i];
            if (x < 0) { int t = max; max = min; min = t; }
            max = Math.max(x, max * x);
            min = Math.min(x, min * x);
            best = Math.max(best, max);
            //~ x | max | min | best
        }
        return best;
    }
}
DRY: number | largest ending here | smallest ending here | best
COST: O(n) | O(1)

### 300 | hub
Q: Find the length of the longest rising subsequence. You may skip numbers.
WHY: The best sequence that ends at a number continues a shorter one that ends with a smaller number.

### 322 | hub
Q: What is the smallest number of coins for an amount? Each coin can be used many times.
WHY: Greedy can be wrong here. The last coin can be any coin, so take the best of all: dp[a] = min(dp[a − coin] + 1).

### 377 | Combination Sum IV | M | combination-sum-iv
Q: In how many ways can you write the target as a sum of the numbers? A different order counts as a different way.
IN: nums = [1,2,3], target = 4
OUT: 7
USE: 1D DP, target in the outer loop
WHY: "How many ways" is DP. Since the order counts, ask for each sum: which number came last?
HOW:
- dp[t] is the number of ways to reach t. dp[0] = 1.
- For each t, add dp[t − x] for every number x that fits.
- If the order did not count, the numbers would be in the outer loop.
CODE:
class Solution {
    public int combinationSum4(int[] nums, int target) {
        int[] dp = new int[target + 1];
        dp[0] = 1;
        for (int t = 1; t <= target; t++) {
            for (int x : nums) if (x <= t) dp[t] += dp[t - x];
            //~ t | dp[t] | dp
        }
        return dp[target];
    }
}
DRY: sum | ways | dp
COST: O(target × n) | O(target)

### 139 | Word Break | M | word-break
Q: Can the text be split into words that are all in the dictionary? Words may be used more than once.
IN: s = "leetcode", wordDict = ["leet","code"]
OUT: true
USE: 1D DP over the prefixes
WHY: If the first j letters can be split and the letters from j to i form a word, then the first i letters can be split too. The same prefixes come back again and again, so save them.
HOW:
- dp[i] means: the first i letters can be split into words. dp[0] is true, because the empty text needs no word.
- For every i, try every split point j before it.
- dp[i] is true when dp[j] is true and the text from j to i is in the dictionary.
- The answer is dp[n].
CODE:
class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> words = new HashSet<>(wordDict);
        boolean[] dp = new boolean[s.length() + 1];
        dp[0] = true;                          // empty string

        for (int i = 1; i <= s.length(); i++) {
            for (int j = 0; j < i; j++) {
                if (dp[j] && words.contains(s.substring(j, i))) {
                    dp[i] = true;
                    //~ i | j | s.substring(j, i) | "dp[" + i + "] = true"
                    break;
                }
            }
        }
        return dp[s.length()];
    }
}
DRY: i | j | word from j to i | result
COST: O(n²) | O(n)

### 62 | Unique Paths | M | unique-paths
Q: A robot goes from the top left to the bottom right and can only move right or down. How many paths are there?
IN: m = 3, n = 4
OUT: 10
USE: 2D DP, one row is enough
WHY: The last step into a cell came from above or from the left. So the ways add up.
HOW:
- In the first row there is only one way to each cell.
- For the other rows: ways = from above (old value) + from the left.
CODE:
class Solution {
    public int uniquePaths(int m, int n) {
        int[] row = new int[n];
        Arrays.fill(row, 1);
        //~ 1 | row
        for (int r = 1; r < m; r++) {
            for (int c = 1; c < n; c++) row[c] += row[c - 1];
            //~ r + 1 | row
        }
        return row[n - 1];
    }
}
DRY: row | ways to each cell
COST: O(m × n) | O(n)

### 64 | Minimum Path Sum | M | minimum-path-sum
Q: Go from the top left to the bottom right, only right or down. Find the path with the smallest sum.
IN: grid = [[1,3,1],[1,5,1],[4,2,1]]
OUT: 7
USE: 2D DP in the grid
WHY: The same grid as Unique Paths, but you take the smaller neighbour instead of adding both.
HOW:
- Cells in the first row or column have only one way.
- Every other cell: own value + min(above, left).
CODE:
class Solution {
    public int minPathSum(int[][] grid) {
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (r == 0 && c == 0) continue;
                int above = r > 0 ? grid[r - 1][c] : Integer.MAX_VALUE;
                int left = c > 0 ? grid[r][c - 1] : Integer.MAX_VALUE;
                grid[r][c] += Math.min(above, left);
            }
            //~ r | grid[r]
        }
        return grid[grid.length - 1][grid[0].length - 1];
    }
}
DRY: row | smallest sum to each cell
COST: O(m × n) | O(1), the grid is changed

### 1143 | Longest Common Subsequence | M | longest-common-subsequence
Q: Find the length of the longest text that is a subsequence of both texts. A subsequence may skip letters.
IN: text1 = "abcde", text2 = "ace"
OUT: 3
USE: 2D DP on two texts
WHY: Two texts and a choice at each letter pair. Equal letters: use both. Different letters: skip one of them.
HOW:
- dp[i][j] is the answer for the first i and the first j letters.
- Equal letters: dp[i − 1][j − 1] + 1.
- Otherwise: max(dp[i − 1][j], dp[i][j − 1]).
CODE:
class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int[][] dp = new int[text1.length() + 1][text2.length() + 1];
        for (int i = 1; i <= text1.length(); i++) {
            for (int j = 1; j <= text2.length(); j++) {
                if (text1.charAt(i - 1) == text2.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1] + 1;
                else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
            //~ text1.charAt(i - 1) | dp[i]
        }
        return dp[text1.length()][text2.length()];
    }
}
DRY: letter of text1 | row for "", a, c, e
COST: O(m × n) | O(m × n)

### 516 | Longest Palindromic Subsequence | M | longest-palindromic-subsequence
Q: Find the length of the longest palindrome that you get by deleting letters.
IN: s = "bbbab"
OUT: 4
USE: DP on start and end
WHY: Look at the two ends. If they are equal, both belong to the palindrome. If not, one of them is not needed.
HOW:
- dp[i][j] is the answer for the part from i to j. One letter gives 1.
- Equal ends: dp[i + 1][j − 1] + 2. Otherwise the larger one without the left or without the right end.
- Go with i from the end to the start, because i needs i + 1.
CODE:
class Solution {
    public int longestPalindromeSubseq(String s) {
        int n = s.length();
        int[][] dp = new int[n][n];
        for (int i = n - 1; i >= 0; i--) {
            dp[i][i] = 1;
            for (int j = i + 1; j < n; j++) {
                if (s.charAt(i) == s.charAt(j)) dp[i][j] = dp[i + 1][j - 1] + 2;
                else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j - 1]);
            }
            //~ i | s.substring(i) | dp[i]
        }
        return dp[0][n - 1];
    }
}
DRY: start i | text from i | answers for each end j
COST: O(n²) | O(n²)

### 5 | hub
Q: Find the longest substring that is a palindrome.
WHY: Every palindrome has a middle. Try every middle and grow to both sides while the letters are equal.

### 647 | Palindromic Substrings | M | palindromic-substrings
Q: Count all substrings that are palindromes.
IN: s = "aaa"
OUT: 6
USE: Grow from the middle
WHY: The same idea as Longest Palindromic Substring, but you count every successful step.
HOW:
- There are 2n − 1 middles: each letter and each gap between two letters.
- Grow to both sides while the letters are equal. Each step is one palindrome.
CODE:
class Solution {
    public int countSubstrings(String s) {
        int count = 0;
        for (int mid = 0; mid < 2 * s.length() - 1; mid++) {
            int left = mid / 2, right = left + mid % 2, found = 0;
            while (left >= 0 && right < s.length() && s.charAt(left) == s.charAt(right)) { found++; left--; right++; }
            count += found;
            //~ mid % 2 == 0 ? "letter " + mid / 2 : "between " + mid / 2 + " and " + (mid / 2 + 1) | found | count
        }
        return count;
    }
}
DRY: middle | palindromes here | count
COST: O(n²) | O(1)

### 718 | Maximum Length of Repeated Subarray | M | maximum-length-of-repeated-subarray
Q: Find the length of the longest piece that appears in both arrays without gaps.
IN: nums1 = [1,2,3,2,1], nums2 = [3,2,1,4,7]
OUT: 3
USE: 2D DP on two arrays
WHY: Similar to Longest Common Subsequence, but no gaps are allowed. So a different number sets the length back to 0.
HOW:
- dp[i][j] is the length of the common piece that ends at i and j.
- Equal: dp[i − 1][j − 1] + 1. Different: 0.
- The answer is the largest value in the table.
CODE:
class Solution {
    public int findLength(int[] nums1, int[] nums2) {
        int[][] dp = new int[nums1.length + 1][nums2.length + 1];
        int best = 0;
        for (int i = 1; i <= nums1.length; i++) {
            for (int j = 1; j <= nums2.length; j++) {
                if (nums1[i - 1] == nums2[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
                best = Math.max(best, dp[i][j]);
            }
            //~ nums1[i - 1] | dp[i] | best
        }
        return best;
    }
}
DRY: number of nums1 | row | best
COST: O(m × n) | O(m × n)

### 72 | Edit Distance | M | edit-distance
Q: You can insert, delete or replace one letter. What is the smallest number of steps to change word1 into word2?
IN: word1 = "horse", word2 = "ros"
OUT: 3
USE: 2D DP on two texts
WHY: Two texts and a smallest number of steps. At each letter pair there are only three possible changes, and each leads to a smaller case.
HOW:
- dp[i][j] is the answer for the first i and the first j letters.
- Equal letters cost nothing: dp[i − 1][j − 1].
- Otherwise 1 + the smallest of replace, delete and insert.
CODE:
class Solution {
    public int minDistance(String word1, String word2) {
        int m = word1.length(), n = word2.length();
        int[][] dp = new int[m + 1][n + 1];
        //@ Start values :: To reach an empty word, delete all letters. From an empty word, insert all letters.
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        //~ "(empty)" | dp[0]
        //@ Fill the table :: Diagonal = replace, above = delete from word1, left = insert into word1.
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (word1.charAt(i - 1) == word2.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1];
                else dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
            }
            //~ word1.substring(0, i) | dp[i]
        }
        //@end
        return dp[m][n];
    }
}
DRY: part of word1 | steps to "", r, ro, ros
COST: O(m × n) | O(m × n)

### knapsack-01 | 0/1 Knapsack | M | https://www.geeksforgeeks.org/problems/0-1-knapsack-problem0945/1
Q: Each item has a weight and a value. Fill a bag with a weight limit so that the value is as large as possible. You take an item completely or not at all.
IN: weights = [1,3,4], values = [15,20,30], capacity = 4
OUT: 35
USE: 0/1 knapsack DP
WHY: Parts are not allowed, so sorting by ratio can be wrong. For each item there are two choices: take it or leave it.
HOW:
- dp[c] is the best value with a bag of size c.
- For each item: dp[c] = max(leave it, value + dp[c − weight]).
- Go from large c to small c. Then dp[c − weight] does not contain the same item yet.
CODE:
class Solution {
    public int knapsack(int[] weights, int[] values, int capacity) {
        int[] dp = new int[capacity + 1];
        for (int i = 0; i < weights.length; i++) {
            for (int c = capacity; c >= weights[i]; c--)
                dp[c] = Math.max(dp[c], values[i] + dp[c - weights[i]]);
            //~ weights[i] | values[i] | dp
        }
        return dp[capacity];
    }
}
DRY: weight | value | best value for size 0 to 4
COST: O(n × capacity) | O(capacity)

### 416 | Partition Equal Subset Sum | M | partition-equal-subset-sum
Q: Can you split the numbers into two groups with the same sum?
IN: nums = [1,5,11,5]
OUT: true
USE: 0/1 knapsack with true / false
WHY: Both groups have half of the total. So the question is: can some of the numbers reach exactly this half? Take it or leave it.
HOW:
- An odd total is impossible.
- can[s] says if the sum s is possible. can[0] is true.
- For each number, go from large s to small s: can[s] = can[s] or can[s − x].
CODE:
class Solution {
    public boolean canPartition(int[] nums) {
        int total = 0;
        for (int x : nums) total += x;
        if (total % 2 != 0) return false;
        int half = total / 2;
        boolean[] can = new boolean[half + 1];
        can[0] = true;
        for (int x : nums) {
            for (int s = half; s >= x; s--) can[s] |= can[s - x];
            //~ x | java.util.stream.IntStream.rangeClosed(0, half).filter(s -> can[s]).boxed().toList() | can[half]
        }
        return can[half];
    }
}
DRY: number | possible sums | half reached?
COST: O(n × half) | O(half)

### 494 | Target Sum | M | target-sum
Q: Put + or − in front of each number. In how many ways can you reach the target?
IN: nums = [1,1,1,1,1], target = 3
OUT: 5
USE: 0/1 knapsack, count the ways
WHY: Let P be the sum of the numbers with +. Then P − (total − P) = target, so P = (total + target) / 2. You only have to count the groups with sum P.
HOW:
- If total + target is odd, or the target is larger than the total, return 0.
- ways[s] is the number of groups with sum s. ways[0] = 1.
- For each number, from large to small: ways[s] += ways[s − x].
CODE:
class Solution {
    public int findTargetSumWays(int[] nums, int target) {
        int total = 0;
        for (int x : nums) total += x;
        if (Math.abs(target) > total || (total + target) % 2 != 0) return 0;
        int plus = (total + target) / 2;
        int[] ways = new int[plus + 1];
        ways[0] = 1;
        for (int x : nums) {
            for (int s = plus; s >= x; s--) ways[s] += ways[s - x];
            //~ x | ways
        }
        return ways[plus];
    }
}
DRY: number | ways for sum 0 to 4
COST: O(n × plus) | O(plus)

### 174 | Dungeon Game | H | dungeon-game
Q: A knight walks from the top left to the bottom right, only right or down. Each room adds or removes health. Health must always be at least 1. What is the smallest health at the start?
IN: dungeon = [[-2,-3,3],[-5,-10,1],[10,30,-5]]
OUT: 7
USE: 2D DP from the end to the start
WHY: From the start you would need two numbers: health now and the lowest point so far. From the end, one question is enough: how much health do I need when I enter this room?
HOW:
- need[r][c] is the smallest health before you enter the room.
- Choose the next room that needs less.
- need = that number − value of this room, but at least 1.
CODE:
class Solution {
    public int calculateMinimumHP(int[][] dungeon) {
        int m = dungeon.length, n = dungeon[0].length;
        //@ An extra border :: Outside the dungeon the need is infinite, so nobody goes there. Only the two cells after the last room get 1, because the knight must leave alive.
        int[][] need = new int[m + 1][n + 1];
        for (int[] row : need) Arrays.fill(row, Integer.MAX_VALUE);
        need[m][n - 1] = need[m - 1][n] = 1;
        //@ Go backward :: Take the easier next room. A room with −5 needs 5 more. A room with +30 needs less, but never below 1.
        for (int r = m - 1; r >= 0; r--) {
            for (int c = n - 1; c >= 0; c--) {
                int next = Math.min(need[r + 1][c], need[r][c + 1]);
                need[r][c] = Math.max(1, next - dungeon[r][c]);
            }
            //~ r | dungeon[r] | Arrays.copyOf(need[r], n)
        }
        //@end
        return need[0][0];
    }
}
DRY: row | rooms | health needed before each room
COST: O(m × n) | O(m × n)

### 1463 | Cherry Pickup II | H | cherry-pickup-ii
Q: Two robots start in the top corners. In each step both go down one row, straight or diagonal. They collect the cherries on their cells, and a shared cell counts once. How many can they collect?
IN: grid = [[3,1,1],[2,5,1],[1,5,5],[2,1,1]]
OUT: 24
USE: DP on both robots at the same time
WHY: One robot after the other can be wrong, because the first one changes the grid. Both are always in the same row, so the state is only the two columns.
HOW:
- dp[a][b] is the best result when the robots are in columns a and b of the current row.
- For the next row, try all 3 × 3 moves.
- Add the cherries of both cells, but only once if a = b.
CODE:
class Solution {
    public int cherryPickup(int[][] grid) {
        int n = grid[0].length;
        //@ The state :: Two columns in the same row. −1 means that this pair is not possible.
        int[][] dp = new int[n][n];
        for (int[] row : dp) Arrays.fill(row, -1);
        dp[0][n - 1] = grid[0][0] + grid[0][n - 1];
        //~ 0 | dp
        for (int r = 1; r < grid.length; r++) {
            int[][] next = new int[n][n];
            for (int[] row : next) Arrays.fill(row, -1);
            for (int a = 0; a < n; a++)
                for (int b = 0; b < n; b++) {
                    if (dp[a][b] < 0) continue;
                    //@ Nine moves :: Each robot goes left, straight or right. So one pair of columns leads to at most nine new pairs.
                    for (int x = Math.max(0, a - 1); x <= Math.min(n - 1, a + 1); x++)
                        for (int y = Math.max(0, b - 1); y <= Math.min(n - 1, b + 1); y++) {
                            int got = grid[r][x] + (x == y ? 0 : grid[r][y]);
                            next[x][y] = Math.max(next[x][y], dp[a][b] + got);
                        }
                    //@end
                }
            dp = next;
            //~ r | dp
        }
        //@ The answer :: The robots may end anywhere in the last row, so take the largest value.
        int best = 0;
        for (int[] row : dp) for (int v : row) best = Math.max(best, v);
        //@end
        return best;
    }
}
DRY: row | best for columns [a][b]
COST: O(rows × columns² × 9) | O(columns²)

### 132 | Palindrome Partitioning II | H | palindrome-partitioning-ii
Q: Cut the text so that every piece is a palindrome. What is the smallest number of cuts?
IN: s = "aabac"
OUT: 2
USE: 1D DP + palindrome table
WHY: "Smallest number of cuts" is DP on the end of the text. The last piece must be a palindrome, and before it there is a smaller case.
HOW:
- cuts[j] is the answer for the text up to index j.
- Try every start i of the last piece. If i to j is a palindrome, cuts[j] can be cuts[i − 1] + 1.
- If the whole beginning is a palindrome, no cut is needed.
CODE:
class Solution {
    public int minCut(String s) {
        int n = s.length();
        boolean[][] pal = new boolean[n][n];
        int[] cuts = new int[n];
        for (int j = 0; j < n; j++) {
            cuts[j] = j;                               // worst case: cut after every letter
            for (int i = 0; i <= j; i++) {
                //@ Is i to j a palindrome? :: Both ends are equal and the inside is a palindrome. The inside was already checked, because it ends before j.
                pal[i][j] = s.charAt(i) == s.charAt(j) && (j - i < 2 || pal[i + 1][j - 1]);
                //@ Use it as the last piece :: Take the best result before i and add one cut. At i = 0 there is nothing before it, so no cut.
                if (pal[i][j]) cuts[j] = Math.min(cuts[j], i == 0 ? 0 : cuts[i - 1] + 1);
                //@end
            }
            //~ s.substring(0, j + 1) | cuts[j] | Arrays.copyOf(cuts, j + 1)
        }
        return cuts[n - 1];
    }
}
DRY: text so far | fewest cuts | cuts
COST: O(n²) | O(n²)
`);
