addSolutions('dfs', {
  intro: 'Backtracking builds answers one choice at a time: **choose → explore → un-choose**. Draw the decision tree first: what is a choice at each level, when is a path complete, and what prunes a branch early. Always add a **copy** of the path to the result.',
  problems: {
    39: {
      slug: 'combination-sum',
      title: 'Combination Sum',
      idea: [
        'At each step pick a candidate from index `start` onward. Passing `i` (not `i + 1`) lets the same number be reused.',
        'Starting from `start` stops reorderings like [3,2,2]. Sort first so you can `break` once a candidate is too big.'
      ],
      code: String.raw`
class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> res = new ArrayList<>();
        backtrack(candidates, target, 0, new ArrayList<>(), res);
        return res;
    }
    private void backtrack(int[] c, int remain, int start, List<Integer> path, List<List<Integer>> res) {
        if (remain == 0) { res.add(new ArrayList<>(path)); return; }   // copy!
        for (int i = start; i < c.length; i++) {
            if (c[i] > remain) break;                  // sorted: the rest are bigger too
            path.add(c[i]);                            // choose
            backtrack(c, remain - c[i], i, path, res); // explore (i again: reuse allowed)
            path.remove(path.size() - 1);              // un-choose
        }
    }
}`,
      dry: {
        input: 'candidates = [2,3,6,7], target = 7',
        cols: ['path', 'remain', 'what happens'],
        rows: [
          ['[2]', 5, 'go deeper'],
          ['[2,2]', 3, 'go deeper'],
          ['[2,2,2]', 1, '2 > 1 → break, back up'],
          ['[2,2,3]', 0, 'found → add [2,2,3]'],
          ['[2,3]', 2, '3 > 2 → break'],
          ['[3]', 4, '[3,3] remain 1 → break; 6 > 4'],
          ['[6]', 1, 'break'],
          ['[7]', 0, 'found → add [7]']
        ],
        out: '[[2, 2, 3], [7]]'
      },
      remember: [
        '**Reuse allowed → recurse with `i`**; no reuse → `i + 1`.',
        'Loop from `start` to avoid duplicate orderings.',
        '`res.add(new ArrayList<>(path))`: copy, because `path` keeps changing.'
      ],
      pattern: 'Backtracking · combinations with reuse',
      java: [
        ['new ArrayList<>(path)', 'snapshot copy of the current path'],
        ['path.remove(path.size() - 1)', 'remove by index (an int); undo the last choice'],
        ['Arrays.sort(int[])', 'enables the early break']
      ],
      time: 'O(2^t) roughly (t = target / min)', space: 'O(target / min) recursion',
      test: { call: 'combinationSum(new int[]{2,3,6,7}, 7)', expect: '[[2, 2, 3], [7]]' }
    },

    46: {
      slug: 'permutations',
      title: 'Permutations',
      idea: [
        'Each level picks one unused number for the next position. A `used[]` array tracks what is already in the path.',
        'When the path has all n numbers, record a copy.'
      ],
      code: String.raw`
class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        backtrack(nums, new boolean[nums.length], new ArrayList<>(), res);
        return res;
    }
    private void backtrack(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> res) {
        if (path.size() == nums.length) { res.add(new ArrayList<>(path)); return; }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;  path.add(nums[i]);           // choose
            backtrack(nums, used, path, res);             // explore
            used[i] = false; path.remove(path.size() - 1); // un-choose
        }
    }
}`,
      dry: {
        input: 'nums = [1,2,3]',
        cols: ['first pick', 'second pick', 'third pick', 'permutation'],
        rows: [
          [1, 2, 3, '[1,2,3]'],
          [1, 3, 2, '[1,3,2]'],
          [2, 1, 3, '[2,1,3]'],
          [2, 3, 1, '[2,3,1]'],
          [3, 1, 2, '[3,1,2]'],
          [3, 2, 1, '[3,2,1]']
        ],
        out: '[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]'
      },
      remember: [
        'Permutations loop from **0** every level and skip `used[i]`.',
        'Combinations/subsets loop from `start` instead.',
        'n! results, each of length n.'
      ],
      pattern: 'Backtracking · permutations with used[]',
      java: [
        ['new boolean[n]', 'all false by default'],
        ['path.size() == nums.length', 'complete permutation']
      ],
      time: 'O(n · n!)', space: 'O(n) recursion',
      test: { call: 'permute(new int[]{1,2,3})', expect: '[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]' }
    },

    78: {
      slug: 'subsets',
      title: 'Subsets',
      idea: [
        'Every node of the decision tree is a valid subset, so record the path **on entry**.',
        'Then try adding each later element (`start` onward) and recurse.'
      ],
      code: String.raw`
class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        backtrack(nums, 0, new ArrayList<>(), res);
        return res;
    }
    private void backtrack(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
        res.add(new ArrayList<>(path));                  // every path is a subset
        for (int i = start; i < nums.length; i++) {
            path.add(nums[i]);
            backtrack(nums, i + 1, path, res);
            path.remove(path.size() - 1);
        }
    }
}`,
      dry: {
        input: 'nums = [1,2,3]',
        cols: ['call (start)', 'path recorded', 'next choices'],
        rows: [
          [0, '[]', '1, 2, 3'],
          [1, '[1]', '2, 3'],
          [2, '[1,2]', '3'],
          [3, '[1,2,3]', '–'],
          [3, '[1,3]', '–'],
          [2, '[2]', '3'],
          [3, '[2,3]', '–'],
          [3, '[3]', '–']
        ],
        out: '[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]'
      },
      remember: [
        '**Add on entry**, then loop `i = start..n-1`, recurse with `i + 1`.',
        '2ⁿ subsets.',
        'Bitmask alternative: for mask 0..2ⁿ-1, bit j set → include nums[j].'
      ],
      pattern: 'Backtracking · subsets',
      java: [
        ['res.add(new ArrayList<>(path))', 'copy on every call'],
        ['recursion with i + 1', 'each element used at most once']
      ],
      time: 'O(n · 2ⁿ)', space: 'O(n) recursion',
      test: { call: 'subsets(new int[]{1,2,3})', expect: '[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]' }
    },

    79: {
      slug: 'word-search',
      title: 'Word Search',
      idea: [
        'Try every cell as a start. DFS to the 4 neighbours, matching `word[k]` at depth k.',
        'Mark the cell as used (`#`) while it is on the path and restore it on the way back.'
      ],
      code: String.raw`
class Solution {
    public boolean exist(char[][] board, String word) {
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                if (dfs(board, word, r, c, 0)) return true;
        return false;
    }
    private boolean dfs(char[][] b, String w, int r, int c, int k) {
        if (k == w.length()) return true;                         // matched every letter
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != w.charAt(k)) return false;
        char tmp = b[r][c];
        b[r][c] = '#';                                            // in use on this path
        boolean found = dfs(b, w, r + 1, c, k + 1) || dfs(b, w, r - 1, c, k + 1)
                     || dfs(b, w, r, c + 1, k + 1) || dfs(b, w, r, c - 1, k + 1);
        b[r][c] = tmp;                                            // restore
        return found;
    }
}`,
      dry: {
        input: 'board = [[A,B,C,E],[S,F,C,S],[A,D,E,E]], word = "ABCCED"',
        cols: ['k', 'cell', 'letter', 'match?'],
        rows: [
          [0, '(0,0)', 'A', 'yes, go right'],
          [1, '(0,1)', 'B', 'yes'],
          [2, '(0,2)', 'C', 'yes, down'],
          [3, '(1,2)', 'C', 'yes, down'],
          [4, '(2,2)', 'E', 'yes, left'],
          [5, '(2,1)', 'D', 'yes'],
          [6, '–', '', 'k == length → true']
        ],
        out: 'true'
      },
      remember: [
        '**Mark → explore 4 ways → restore.**',
        'Base case `k == word.length()` comes before the bounds check.',
        '`||` short-circuits: stops as soon as one direction succeeds.'
      ],
      pattern: 'DFS / Backtracking on a grid',
      java: [
        ['char[][] board', "chars compare with == ('A' == 'A')"],
        ['a || b || c', 'short-circuit: later calls skipped once one is true'],
        ['b[r][c] = \'#\'', 'in-place visited marker']
      ],
      time: 'O(m · n · 3^L)', space: 'O(L) recursion',
      test: { call: "exist(new char[][]{{'A','B','C','E'},{'S','F','C','S'},{'A','D','E','E'}}, \"ABCCED\")", expect: 'true' }
    },

    22: {
      slug: 'generate-parentheses',
      title: 'Generate Parentheses',
      idea: [
        'Build the string one char at a time. You may add `(` while `open < n`, and `)` while `close < open`.',
        'Those two rules keep every prefix valid, so every full-length string is valid.'
      ],
      code: String.raw`
class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> res = new ArrayList<>();
        build(n, 0, 0, new StringBuilder(), res);
        return res;
    }
    private void build(int n, int open, int close, StringBuilder sb, List<String> res) {
        if (sb.length() == 2 * n) { res.add(sb.toString()); return; }
        if (open < n) {
            sb.append('(');
            build(n, open + 1, close, sb, res);
            sb.deleteCharAt(sb.length() - 1);
        }
        if (close < open) {
            sb.append(')');
            build(n, open, close + 1, sb, res);
            sb.deleteCharAt(sb.length() - 1);
        }
    }
}`,
      dry: {
        input: 'n = 3',
        cols: ['string built', 'open', 'close', 'how'],
        rows: [
          ['((()))', 3, 3, 'all ( first'],
          ['(()())', 3, 3, 'back up two, ) earlier'],
          ['(())()', 3, 3, ''],
          ['()(())', 3, 3, ''],
          ['()()()', 3, 3, 'alternate']
        ],
        out: '[((())), (()()), (())(), ()(()), ()()()]'
      },
      remember: [
        '`(` if **open < n**; `)` if **close < open**.',
        'Try `(` before `)` → output comes in this order.',
        'Count = Catalan number (5 for n = 3).'
      ],
      pattern: 'Backtracking · constrained choices',
      java: [
        ['StringBuilder sb', 'mutable string; cheap append'],
        ['sb.deleteCharAt(sb.length() - 1)', 'undo the last char'],
        ['sb.toString()', 'snapshot into an immutable String']
      ],
      time: 'O(4ⁿ / √n)', space: 'O(n) recursion',
      test: { call: 'generateParenthesis(3)', expect: '[((())), (()()), (())(), ()(()), ()()()]' }
    },

    17: {
      slug: 'letter-combinations-of-a-phone-number',
      title: 'Letter Combinations of a Phone Number',
      idea: [
        'Depth i chooses a letter for digit i. Each digit maps to 3 or 4 letters.',
        'When the depth equals the number of digits, record the string.'
      ],
      code: String.raw`
class Solution {
    private static final String[] KEYS = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};

    public List<String> letterCombinations(String digits) {
        List<String> res = new ArrayList<>();
        if (digits.isEmpty()) return res;
        build(digits, 0, new StringBuilder(), res);
        return res;
    }
    private void build(String digits, int i, StringBuilder sb, List<String> res) {
        if (i == digits.length()) { res.add(sb.toString()); return; }
        for (char c : KEYS[digits.charAt(i) - '0'].toCharArray()) {
            sb.append(c);
            build(digits, i + 1, sb, res);
            sb.deleteCharAt(sb.length() - 1);
        }
    }
}`,
      dry: {
        input: 'digits = "23"',
        cols: ['digit 2 letter', 'digit 3 letters', 'strings added'],
        rows: [
          ['a', 'd e f', 'ad, ae, af'],
          ['b', 'd e f', 'bd, be, bf'],
          ['c', 'd e f', 'cd, ce, cf']
        ],
        out: '[ad, ae, af, bd, be, bf, cd, ce, cf]'
      },
      remember: [
        'Keypad table as a `String[]` indexed by digit.',
        'Depth = digit position; branch over that digit\'s letters.',
        'Empty input → empty list (not [""]).'
      ],
      pattern: 'Backtracking · cartesian product',
      java: [
        ['static final String[]', 'constant lookup table'],
        ["digits.charAt(i) - '0'", "char digit → int"],
        ['s.isEmpty()', 'length() == 0']
      ],
      time: 'O(4ⁿ · n)', space: 'O(n) recursion',
      test: { call: 'letterCombinations("23")', expect: '[ad, ae, af, bd, be, bf, cd, ce, cf]' }
    }
  }
});
