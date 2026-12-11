// Top 80: Intervals, Graphs, Backtracking, Greedy, Dynamic Programming
addGroup({
  id: 'intv', title: 'Intervals',
  tip: 'Almost always: sort first (by start to merge, by end to pick the most non-overlapping). Two intervals overlap when next.start <= prev.end.',
  items: [
    { lc: 56, t: 'Merge Intervals', slug: 'merge-intervals', d: 'M',
      idea: 'Sort by start. If the next interval starts before the last merged one ends, stretch the end. Otherwise start a new interval.',
      ex: '[[1,3],[2,6],[8,10],[15,18]] → [[1,6],[8,10],[15,18]]', tc: 'O(n log n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
        List<int[]> result = new ArrayList<>();

        for (int[] curr : intervals) {
            if (result.isEmpty() || result.get(result.size() - 1)[1] < curr[0]) {
                result.add(curr);                          // no overlap
            } else {
                int[] last = result.get(result.size() - 1);
                last[1] = Math.max(last[1], curr[1]);      // overlap: stretch end
            }
        }
        return result.toArray(new int[result.size()][]);
    }
}` },

    { lc: 57, t: 'Insert Interval', slug: 'insert-interval', d: 'M',
      idea: 'Three steps: add all intervals that end before the new one, merge all that overlap with it, then add the rest.',
      ex: 'intervals = [[1,3],[6,9]], new = [2,5] → [[1,5],[6,9]]', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public int[][] insert(int[][] intervals, int[] newInterval) {
        List<int[]> result = new ArrayList<>();
        int i = 0, n = intervals.length;

        while (i < n && intervals[i][1] < newInterval[0]) {     // before
            result.add(intervals[i]);
            i++;
        }
        while (i < n && intervals[i][0] <= newInterval[1]) {    // overlapping
            newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
            newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
            i++;
        }
        result.add(newInterval);
        while (i < n) {                                         // after
            result.add(intervals[i]);
            i++;
        }
        return result.toArray(new int[result.size()][]);
    }
}` },

    { lc: 435, t: 'Non-overlapping Intervals', slug: 'non-overlapping-intervals', d: 'M',
      idea: 'Sort by end. Keep the interval that ends earliest (leaves the most room). Anything that starts before the last kept end must be removed.',
      ex: '[[1,2],[2,3],[3,4],[1,3]] → 1', tc: 'O(n log n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int eraseOverlapIntervals(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> a[1] - b[1]);
        int removed = 0;
        int prevEnd = intervals[0][1];

        for (int i = 1; i < intervals.length; i++) {
            if (intervals[i][0] < prevEnd) {
                removed++;                     // overlaps: drop it
            } else {
                prevEnd = intervals[i][1];     // keep it
            }
        }
        return removed;
    }
}` },
  ]
});

addGroup({
  id: 'graph', title: 'Graphs',
  tip: 'Grid of cells = graph. Count groups → DFS/BFS from every unvisited cell. Shortest steps → BFS. Prerequisites/order → topological sort (indegree + queue).',
  items: [
    { lc: 200, t: 'Number of Islands', slug: 'number-of-islands', d: 'M',
      idea: 'Scan the grid. On every "1", count an island and sink the whole island with DFS (turn its 1s into 0s) so it is not counted again.',
      ex: '[["1","1","0"],["1","0","0"],["0","0","1"]] → 2', tc: 'O(rows · cols)', sc: 'O(rows · cols)',
      code: String.raw`
class Solution {
    public int numIslands(char[][] grid) {
        int count = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == '1') {
                    count++;
                    sink(grid, r, c);
                }
            }
        }
        return count;
    }

    private void sink(char[][] grid, int r, int c) {
        if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] != '1') return;

        grid[r][c] = '0';
        sink(grid, r + 1, c);
        sink(grid, r - 1, c);
        sink(grid, r, c + 1);
        sink(grid, r, c - 1);
    }
}` },

    { lc: 994, t: 'Rotting Oranges', slug: 'rotting-oranges', d: 'M',
      idea: 'Multi-source BFS: put every rotten orange in the queue first. Each BFS round = 1 minute, rotting the fresh neighbours. Fresh left at the end → -1.',
      ex: '[[2,1,1],[1,1,0],[0,1,1]] → 4', tc: 'O(rows · cols)', sc: 'O(rows · cols)',
      code: String.raw`
class Solution {
    public int orangesRotting(int[][] grid) {
        int rows = grid.length, cols = grid[0].length;
        Queue<int[]> queue = new LinkedList<>();
        int fresh = 0;

        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] == 2) queue.add(new int[]{r, c});
                else if (grid[r][c] == 1) fresh++;
            }
        }

        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        int minutes = 0;
        while (!queue.isEmpty() && fresh > 0) {
            int size = queue.size();
            for (int i = 0; i < size; i++) {
                int[] cell = queue.poll();
                for (int[] d : dirs) {
                    int nr = cell[0] + d[0], nc = cell[1] + d[1];
                    if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] == 1) {
                        grid[nr][nc] = 2;
                        fresh--;
                        queue.add(new int[]{nr, nc});
                    }
                }
            }
            minutes++;
        }
        return fresh == 0 ? minutes : -1;
    }
}` },

    { lc: 133, t: 'Clone Graph', slug: 'clone-graph', d: 'M',
      idea: 'DFS with a map old → copy. If a node is already copied, return the copy (this stops infinite loops). Otherwise copy it, then clone its neighbours.',
      ex: '[[2,4],[1,3],[2,4],[1,3]] → deep copy', tc: 'O(V + E)', sc: 'O(V)',
      code: String.raw`
class Solution {
    Map<Node, Node> copies = new HashMap<>();

    public Node cloneGraph(Node node) {
        if (node == null) return null;
        if (copies.containsKey(node)) return copies.get(node);

        Node copy = new Node(node.val);
        copies.put(node, copy);                // save before visiting neighbours
        for (Node neighbor : node.neighbors) {
            copy.neighbors.add(cloneGraph(neighbor));
        }
        return copy;
    }
}` },

    { lc: 207, t: 'Course Schedule', slug: 'course-schedule', d: 'M',
      idea: 'Topological sort (Kahn). Count prerequisites (indegree) per course. Start with courses that have 0; taking one lowers its dependents. All taken → no cycle.',
      ex: 'numCourses = 2, prerequisites = [[1,0]] → true', tc: 'O(V + E)', sc: 'O(V + E)',
      code: String.raw`
class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> graph = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) graph.add(new ArrayList<>());

        int[] indegree = new int[numCourses];
        for (int[] p : prerequisites) {
            graph.get(p[1]).add(p[0]);         // p[1] must come before p[0]
            indegree[p[0]]++;
        }

        Queue<Integer> queue = new LinkedList<>();
        for (int i = 0; i < numCourses; i++) {
            if (indegree[i] == 0) queue.add(i);
        }

        int taken = 0;
        while (!queue.isEmpty()) {
            int course = queue.poll();
            taken++;
            for (int next : graph.get(course)) {
                indegree[next]--;
                if (indegree[next] == 0) queue.add(next);
            }
        }
        return taken == numCourses;
    }
}` },

    { lc: 210, t: 'Course Schedule II', slug: 'course-schedule-ii', d: 'M',
      idea: 'Same as Course Schedule, but write each course into the answer as it leaves the queue. If not all courses got in, there is a cycle → empty array.',
      ex: 'numCourses = 4, [[1,0],[2,0],[3,1],[3,2]] → [0,1,2,3]', tc: 'O(V + E)', sc: 'O(V + E)',
      code: String.raw`
class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        List<List<Integer>> graph = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) graph.add(new ArrayList<>());

        int[] indegree = new int[numCourses];
        for (int[] p : prerequisites) {
            graph.get(p[1]).add(p[0]);
            indegree[p[0]]++;
        }

        Queue<Integer> queue = new LinkedList<>();
        for (int i = 0; i < numCourses; i++) {
            if (indegree[i] == 0) queue.add(i);
        }

        int[] order = new int[numCourses];
        int index = 0;
        while (!queue.isEmpty()) {
            int course = queue.poll();
            order[index++] = course;
            for (int next : graph.get(course)) {
                indegree[next]--;
                if (indegree[next] == 0) queue.add(next);
            }
        }
        return index == numCourses ? order : new int[0];
    }
}` },

    { lc: 127, t: 'Word Ladder', slug: 'word-ladder', d: 'H',
      idea: 'BFS where each word is a node. Neighbours = words in the list that differ by one letter (try a–z at every position). BFS gives the fewest steps.',
      ex: 'hit → cog with [hot,dot,dog,lot,log,cog] → 5', tc: 'O(n · L · 26)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        Set<String> words = new HashSet<>(wordList);
        if (!words.contains(endWord)) return 0;

        Queue<String> queue = new LinkedList<>();
        queue.add(beginWord);
        int steps = 1;

        while (!queue.isEmpty()) {
            int size = queue.size();
            for (int i = 0; i < size; i++) {
                String word = queue.poll();
                if (word.equals(endWord)) return steps;

                char[] chars = word.toCharArray();
                for (int j = 0; j < chars.length; j++) {
                    char original = chars[j];
                    for (char c = 'a'; c <= 'z'; c++) {
                        chars[j] = c;
                        String next = new String(chars);
                        if (words.contains(next)) {
                            words.remove(next);            // mark visited
                            queue.add(next);
                        }
                    }
                    chars[j] = original;
                }
            }
            steps++;
        }
        return 0;
    }
}` },
  ]
});

addGroup({
  id: 'bt', title: 'Backtracking',
  tip: 'Choose → explore (recurse) → un-choose. Add a copy of the current list to the result, never the list itself.',
  items: [
    { lc: 78, t: 'Subsets', slug: 'subsets', d: 'M',
      idea: 'Every path in the recursion is a subset, so add it right away. Then try adding each later number, recurse, and remove it again.',
      ex: '[1,2,3] → [[],[1],[1,2],[1,2,3],[1,3],[2],[2,3],[3]]', tc: 'O(n · 2ⁿ)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(nums, 0, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] nums, int start, List<Integer> curr, List<List<Integer>> result) {
        result.add(new ArrayList<>(curr));     // copy!

        for (int i = start; i < nums.length; i++) {
            curr.add(nums[i]);                 // choose
            backtrack(nums, i + 1, curr, result);
            curr.remove(curr.size() - 1);      // un-choose
        }
    }
}` },

    { lc: 46, t: 'Permutations', slug: 'permutations', d: 'M',
      idea: 'Build the answer one spot at a time. Try every number not used yet, mark it used, recurse, then unmark it. Full length → save a copy.',
      ex: '[1,2,3] → [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]', tc: 'O(n · n!)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(nums, new boolean[nums.length], new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] nums, boolean[] used, List<Integer> curr, List<List<Integer>> result) {
        if (curr.size() == nums.length) {
            result.add(new ArrayList<>(curr));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            curr.add(nums[i]);
            backtrack(nums, used, curr, result);
            curr.remove(curr.size() - 1);
            used[i] = false;
        }
    }
}` },

    { lc: 39, t: 'Combination Sum', slug: 'combination-sum', d: 'M',
      idea: 'Like Subsets, but a number can be reused: recurse with i (not i+1). Stop when the remaining target hits 0 (save) or goes below 0.',
      ex: 'candidates = [2,3,6,7], target = 7 → [[2,2,3],[7]]', tc: 'exponential', sc: 'O(target)',
      code: String.raw`
class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(candidates, 0, target, new ArrayList<>(), result);
        return result;
    }

    private void backtrack(int[] nums, int start, int remain, List<Integer> curr, List<List<Integer>> result) {
        if (remain == 0) {
            result.add(new ArrayList<>(curr));
            return;
        }
        if (remain < 0) return;

        for (int i = start; i < nums.length; i++) {
            curr.add(nums[i]);
            backtrack(nums, i, remain - nums[i], curr, result);   // i: reuse allowed
            curr.remove(curr.size() - 1);
        }
    }
}` },

    { lc: 22, t: 'Generate Parentheses', slug: 'generate-parentheses', d: 'M',
      idea: 'Add "(" while open < n. Add ")" only while close < open, so the string always stays valid. Length 2n → save it.',
      ex: 'n = 3 → ["((()))","(()())","(())()","()(())","()()()"]', tc: 'O(4ⁿ / √n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> result = new ArrayList<>();
        build(n, 0, 0, "", result);
        return result;
    }

    private void build(int n, int open, int close, String curr, List<String> result) {
        if (curr.length() == 2 * n) {
            result.add(curr);
            return;
        }
        if (open < n) build(n, open + 1, close, curr + "(", result);
        if (close < open) build(n, open, close + 1, curr + ")", result);
    }
}` },

    { lc: 79, t: 'Word Search', slug: 'word-search', d: 'M',
      idea: 'Start DFS from every cell. Match one letter at a time, mark the cell as used (#) while exploring, and restore it when coming back.',
      ex: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED" → true', tc: 'O(m · n · 4^L)', sc: 'O(L)',
      code: String.raw`
class Solution {
    public boolean exist(char[][] board, String word) {
        for (int r = 0; r < board.length; r++) {
            for (int c = 0; c < board[0].length; c++) {
                if (dfs(board, word, r, c, 0)) return true;
            }
        }
        return false;
    }

    private boolean dfs(char[][] board, String word, int r, int c, int i) {
        if (i == word.length()) return true;
        if (r < 0 || c < 0 || r >= board.length || c >= board[0].length) return false;
        if (board[r][c] != word.charAt(i)) return false;

        char saved = board[r][c];
        board[r][c] = '#';                     // mark used
        boolean found = dfs(board, word, r + 1, c, i + 1)
                     || dfs(board, word, r - 1, c, i + 1)
                     || dfs(board, word, r, c + 1, i + 1)
                     || dfs(board, word, r, c - 1, i + 1);
        board[r][c] = saved;                   // restore
        return found;
    }
}` },
  ]
});

addGroup({
  id: 'grd', title: 'Greedy',
  tip: 'Make the best local choice at each step and never look back. Works when one good choice can\'t ruin later ones.',
  items: [
    { lc: 55, t: 'Jump Game', slug: 'jump-game', d: 'M',
      idea: 'Track the farthest index you can reach. If you ever stand on an index beyond it, you are stuck.',
      ex: '[2,3,1,1,4] → true, [3,2,1,0,4] → false', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public boolean canJump(int[] nums) {
        int maxReach = 0;

        for (int i = 0; i < nums.length; i++) {
            if (i > maxReach) return false;    // can't even get here
            maxReach = Math.max(maxReach, i + nums[i]);
        }
        return true;
    }
}` },

    { lc: 122, t: 'Best Time to Buy and Sell Stock II', slug: 'best-time-to-buy-and-sell-stock-ii', d: 'M',
      idea: 'You can trade every day, so collect every price rise: whenever today > yesterday, add the difference.',
      ex: '[7,1,5,3,6,4] → 7 (4 + 3)', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int maxProfit(int[] prices) {
        int profit = 0;

        for (int i = 1; i < prices.length; i++) {
            if (prices[i] > prices[i - 1]) {
                profit += prices[i] - prices[i - 1];
            }
        }
        return profit;
    }
}` },
  ]
});

addGroup({
  id: 'dp', title: 'Dynamic Programming',
  tip: 'Ask: "what is the answer for a smaller input, and how do I build the next one from it?" Write that rule, then fill a dp array from small to big.',
  items: [
    { lc: 70, t: 'Climbing Stairs', slug: 'climbing-stairs', d: 'E',
      idea: 'To reach step n you came from n-1 or n-2, so ways(n) = ways(n-1) + ways(n-2). It is Fibonacci; two variables are enough.',
      ex: 'n = 3 → 3 (1+1+1, 1+2, 2+1)', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n;

        int prev2 = 1;     // ways to reach step 1
        int prev1 = 2;     // ways to reach step 2
        for (int i = 3; i <= n; i++) {
            int curr = prev1 + prev2;
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}` },

    { lc: 198, t: 'House Robber', slug: 'house-robber', d: 'M',
      idea: 'At each house: rob it (its money + best from two houses back) or skip it (best from the previous house). Take the bigger.',
      ex: '[2,7,9,3,1] → 12 (2 + 9 + 1)', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int rob(int[] nums) {
        int prev2 = 0;     // best up to house i-2
        int prev1 = 0;     // best up to house i-1

        for (int money : nums) {
            int curr = Math.max(prev1, prev2 + money);   // skip vs rob
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}` },

    { lc: 322, t: 'Coin Change', slug: 'coin-change', d: 'M',
      idea: 'dp[a] = fewest coins to make amount a. For each coin, dp[a] = min(dp[a], dp[a - coin] + 1). Start with "infinity" (amount + 1).',
      ex: 'coins = [1,2,5], amount = 11 → 3 (5 + 5 + 1)', tc: 'O(amount · coins)', sc: 'O(amount)',
      code: String.raw`
class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);           // "infinity"
        dp[0] = 0;

        for (int a = 1; a <= amount; a++) {
            for (int coin : coins) {
                if (coin <= a) {
                    dp[a] = Math.min(dp[a], dp[a - coin] + 1);
                }
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}` },

    { lc: 300, t: 'Longest Increasing Subsequence', slug: 'longest-increasing-subsequence', d: 'M',
      idea: 'dp[i] = longest increasing run ending at i. Look at every earlier j with a smaller value and extend it: dp[i] = max(dp[j] + 1).',
      ex: '[10,9,2,5,3,7,101,18] → 4 (2,3,7,101)', tc: 'O(n²)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public int lengthOfLIS(int[] nums) {
        int n = nums.length;
        int[] dp = new int[n];
        Arrays.fill(dp, 1);                    // each number alone
        int best = 1;

        for (int i = 1; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[j] < nums[i]) {
                    dp[i] = Math.max(dp[i], dp[j] + 1);
                }
            }
            best = Math.max(best, dp[i]);
        }
        return best;
    }
}` },

    { lc: 5, t: 'Longest Palindromic Substring', slug: 'longest-palindromic-substring', d: 'M',
      idea: 'Every palindrome grows out from a centre. Try each centre (one letter for odd length, two letters for even) and expand while both ends match.',
      ex: '"babad" → "bab"', tc: 'O(n²)', sc: 'O(1)',
      code: String.raw`
class Solution {
    int start = 0, maxLen = 0;

    public String longestPalindrome(String s) {
        for (int i = 0; i < s.length(); i++) {
            expand(s, i, i);           // odd length, like "aba"
            expand(s, i, i + 1);       // even length, like "abba"
        }
        return s.substring(start, start + maxLen);
    }

    private void expand(String s, int left, int right) {
        while (left >= 0 && right < s.length() && s.charAt(left) == s.charAt(right)) {
            left--;
            right++;
        }
        int len = right - left - 1;
        if (len > maxLen) {
            maxLen = len;
            start = left + 1;
        }
    }
}` },

    { lc: 139, t: 'Word Break', slug: 'word-break', d: 'M',
      idea: 'dp[i] = can the first i letters be split into words? dp[i] is true if some dp[j] is true and s[j..i) is a dictionary word.',
      ex: 's = "leetcode", wordDict = ["leet","code"] → true', tc: 'O(n²)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> words = new HashSet<>(wordDict);
        boolean[] dp = new boolean[s.length() + 1];
        dp[0] = true;                          // empty string

        for (int i = 1; i <= s.length(); i++) {
            for (int j = 0; j < i; j++) {
                if (dp[j] && words.contains(s.substring(j, i))) {
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[s.length()];
    }
}` },

    { lc: 1143, t: 'Longest Common Subsequence', slug: 'longest-common-subsequence', d: 'M',
      idea: '2D table: dp[i][j] = LCS of first i letters of a and first j of b. Letters match → 1 + diagonal. Else → max(top, left).',
      ex: 'text1 = "abcde", text2 = "ace" → 3', tc: 'O(m · n)', sc: 'O(m · n)',
      code: String.raw`
class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int m = text1.length(), n = text2.length();
        int[][] dp = new int[m + 1][n + 1];

        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (text1.charAt(i - 1) == text2.charAt(j - 1)) {
                    dp[i][j] = 1 + dp[i - 1][j - 1];
                } else {
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }
        return dp[m][n];
    }
}` },
  ]
});
