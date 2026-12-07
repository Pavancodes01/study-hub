addSolutions('bfs', {
  intro: 'Breadth-first search visits nodes in rings of equal distance, so the first time you reach something is by the shortest path (unweighted). Template: queue + visited, and process the queue **one level at a time** with `for (int s = q.size(); s > 0; s--)` when you need the level number.',
  problems: {
    102: {
      slug: 'binary-tree-level-order-traversal',
      title: 'Binary Tree Level Order Traversal',
      idea: [
        'Queue starts with the root. Each round, the queue holds exactly one level: read its size, poll that many nodes, and push their children.'
      ],
      code: String.raw`
/**
 * Definition for a binary tree node.
 * public class TreeNode { int val; TreeNode left, right; ... }
 */
class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Deque<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            List<Integer> level = new ArrayList<>();
            for (int s = q.size(); s > 0; s--) {          // exactly one level
                TreeNode node = q.poll();
                level.add(node.val);
                if (node.left != null) q.offer(node.left);
                if (node.right != null) q.offer(node.right);
            }
            res.add(level);
        }
        return res;
    }
}`,
      dry: {
        input: 'root = [3,9,20,null,null,15,7]',
        cols: ['round', 'queue at start', 'level', 'children pushed'],
        rows: [
          [1, '[3]', '[3]', '9, 20'],
          [2, '[9, 20]', '[9, 20]', '15, 7'],
          [3, '[15, 7]', '[15, 7]', '–']
        ],
        out: '[[3], [9, 20], [15, 7]]'
      },
      remember: [
        '**Snapshot `q.size()`** before the inner loop: that is one level.',
        'Push left then right to keep left-to-right order.',
        'Null root → empty list.'
      ],
      pattern: 'BFS · level by level',
      java: [
        ['Deque<TreeNode> q = new ArrayDeque<>()', 'queue: offer at tail, poll at head'],
        ['q.offer(x) / q.poll()', 'enqueue / dequeue'],
        ['for (int s = q.size(); s > 0; s--)', 'size read once, so new children wait for the next round']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'levelOrder(T(3,9,20,null,null,15,7))', expect: '[[3], [9, 20], [15, 7]]' }
    },

    127: {
      slug: 'word-ladder',
      title: 'Word Ladder',
      idea: [
        'Each word is a node; words one letter apart are neighbours. BFS from `beginWord` gives the shortest chain.',
        'Generate neighbours by trying all 26 letters at each position, and remove words from the set once visited.'
      ],
      code: String.raw`
class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        Set<String> words = new HashSet<>(wordList);
        if (!words.contains(endWord)) return 0;
        Deque<String> q = new ArrayDeque<>();
        q.offer(beginWord);
        int steps = 1;                                    // words in the chain so far
        while (!q.isEmpty()) {
            for (int s = q.size(); s > 0; s--) {
                char[] w = q.poll().toCharArray();
                for (int i = 0; i < w.length; i++) {
                    char orig = w[i];
                    for (char c = 'a'; c <= 'z'; c++) {
                        w[i] = c;
                        String next = new String(w);
                        if (next.equals(endWord)) return steps + 1;
                        if (words.remove(next)) q.offer(next);   // remove = mark visited
                    }
                    w[i] = orig;
                }
            }
            steps++;
        }
        return 0;
    }
}`,
      dry: {
        input: 'beginWord = "hit", endWord = "cog", wordList = [hot,dot,dog,lot,log,cog]',
        cols: ['steps', 'queue (this level)', 'new words found'],
        rows: [
          [1, '[hit]', 'hot'],
          [2, '[hot]', 'dot, lot'],
          [3, '[dot, lot]', 'dog, log'],
          [4, '[dog, log]', 'cog = endWord → return 4 + 1']
        ],
        out: '5'
      },
      remember: [
        'Shortest transformation = **BFS on words**.',
        'Neighbours: change one position to a..z (26·L tries) instead of comparing all pairs.',
        '`words.remove(next)` doubles as the visited check.'
      ],
      pattern: 'BFS · implicit graph, shortest path',
      java: [
        ['new HashSet<>(list)', 'O(1) lookups for the dictionary'],
        ['set.remove(x)', 'returns true if x was present'],
        ['char[] w = s.toCharArray(); new String(w)', 'edit one letter, build the new word'],
        ['for (char c = \'a\'; c <= \'z\'; c++)', 'loop over letters']
      ],
      time: 'O(N · L · 26)', space: 'O(N · L)',
      test: { call: 'ladderLength("hit", "cog", Arrays.asList("hot","dot","dog","lot","log","cog"))', expect: '5' }
    },

    199: {
      slug: 'binary-tree-right-side-view',
      title: 'Binary Tree Right Side View',
      idea: [
        'Level order traversal; the **last** node of each level is the one you see from the right.'
      ],
      code: String.raw`
class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        if (root == null) return res;
        Deque<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int size = q.size();
            for (int s = 0; s < size; s++) {
                TreeNode node = q.poll();
                if (s == size - 1) res.add(node.val);   // rightmost of this level
                if (node.left != null) q.offer(node.left);
                if (node.right != null) q.offer(node.right);
            }
        }
        return res;
    }
}`,
      dry: {
        input: 'root = [1,2,3,null,5,null,4]',
        cols: ['level', 'nodes left → right', 'rightmost'],
        rows: [
          [0, '1', 1],
          [1, '2, 3', 3],
          [2, '5, 4', 4]
        ],
        out: '[1, 3, 4]'
      },
      remember: [
        'BFS by level, take the **last** one (`s == size - 1`).',
        'DFS version: visit right first, add when `depth == res.size()`.'
      ],
      pattern: 'BFS · level by level',
      java: [
        ['int size = q.size()', 'fix the level size before polling'],
        ['res.add(node.val)', 'auto-boxing int → Integer']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'rightSideView(T(1,2,3,null,5,null,4))', expect: '[1, 3, 4]' }
    },

    994: {
      slug: 'rotting-oranges',
      title: 'Rotting Oranges',
      idea: [
        '**Multi-source BFS**: put every rotten orange in the queue at minute 0 and count fresh ones.',
        'Each level of BFS is one minute. Stop when no fresh oranges remain; if some never rot, return -1.'
      ],
      code: String.raw`
class Solution {
    public int orangesRotting(int[][] grid) {
        int m = grid.length, n = grid[0].length, fresh = 0;
        Deque<int[]> q = new ArrayDeque<>();
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 2) q.offer(new int[]{r, c});
                else if (grid[r][c] == 1) fresh++;
            }
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        int minutes = 0;
        while (!q.isEmpty() && fresh > 0) {
            minutes++;
            for (int s = q.size(); s > 0; s--) {
                int[] cur = q.poll();
                for (int[] d : dirs) {
                    int r = cur[0] + d[0], c = cur[1] + d[1];
                    if (r < 0 || c < 0 || r >= m || c >= n || grid[r][c] != 1) continue;
                    grid[r][c] = 2;                  // rot it now so it is not queued twice
                    fresh--;
                    q.offer(new int[]{r, c});
                }
            }
        }
        return fresh == 0 ? minutes : -1;
    }
}`,
      dry: {
        input: 'grid = [[2,1,1],[1,1,0],[0,1,1]]',
        cols: ['minute', 'newly rotten', 'fresh left'],
        rows: [
          [0, '(0,0) start', 6],
          [1, '(1,0), (0,1)', 4],
          [2, '(1,1), (0,2)', 2],
          [3, '(2,1)', 1],
          [4, '(2,2)', 0]
        ],
        out: '4'
      },
      remember: [
        '**All sources in the queue first**, then BFS by level = minutes.',
        'Mark rotten when you **enqueue**, not when you poll.',
        'Loop condition `fresh > 0` avoids counting an extra empty minute.'
      ],
      pattern: 'BFS · multi-source on a grid',
      java: [
        ['int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}}', '4-direction moves'],
        ['Deque<int[]>', 'queue of {row, col} cells'],
        ['continue', 'skip out-of-bounds or non-fresh cells']
      ],
      time: 'O(m · n)', space: 'O(m · n)',
      test: { call: 'orangesRotting(new int[][]{{2,1,1},{1,1,0},{0,1,1}})', expect: '4' }
    },

    1091: {
      slug: 'shortest-path-in-binary-matrix',
      title: 'Shortest Path in Binary Matrix',
      idea: [
        'BFS from the top-left over 0-cells, moving in **8 directions**. The level when you pop the bottom-right is the path length (counted in cells).',
        'Blocked start or end → -1. Mark cells as visited by setting them to 1.'
      ],
      code: String.raw`
class Solution {
    public int shortestPathBinaryMatrix(int[][] grid) {
        int n = grid.length;
        if (grid[0][0] == 1 || grid[n - 1][n - 1] == 1) return -1;
        Deque<int[]> q = new ArrayDeque<>();
        q.offer(new int[]{0, 0});
        grid[0][0] = 1;                                   // visited
        int dist = 1;
        while (!q.isEmpty()) {
            for (int s = q.size(); s > 0; s--) {
                int[] cur = q.poll();
                if (cur[0] == n - 1 && cur[1] == n - 1) return dist;
                for (int dr = -1; dr <= 1; dr++)
                    for (int dc = -1; dc <= 1; dc++) {
                        int r = cur[0] + dr, c = cur[1] + dc;
                        if (r < 0 || c < 0 || r >= n || c >= n || grid[r][c] != 0) continue;
                        grid[r][c] = 1;
                        q.offer(new int[]{r, c});
                    }
            }
            dist++;
        }
        return -1;
    }
}`,
      dry: {
        input: 'grid = [[0,0,0],[1,1,0],[1,1,0]]',
        cols: ['dist', 'cells this level', 'added'],
        rows: [
          [1, '(0,0)', '(0,1)'],
          [2, '(0,1)', '(0,2), (1,2)'],
          [3, '(0,2), (1,2)', '(2,2)'],
          [4, '(2,2)', 'target → return 4']
        ],
        out: '4'
      },
      remember: [
        '**8 directions**: two nested loops `dr, dc` in -1..1 (0,0 is already visited, so it is skipped).',
        'Path length counts cells, so start `dist = 1`.',
        'Check blocked start/end first.'
      ],
      pattern: 'BFS · shortest path on a grid',
      java: [
        ['nested for dr/dc', '8 neighbours without a dirs table'],
        ['grid[r][c] = 1', 'reuse the input as the visited array']
      ],
      time: 'O(n²)', space: 'O(n²)',
      test: { call: 'shortestPathBinaryMatrix(new int[][]{{0,0,0},{1,1,0},{1,1,0}})', expect: '4' }
    },

    752: {
      slug: 'open-the-lock',
      title: 'Open the Lock',
      idea: [
        'Each 4-digit state is a node with 8 neighbours (each wheel ±1, wrapping 9↔0). BFS from "0000" finds the fewest turns.',
        'Dead ends are never entered. Use a visited set.'
      ],
      code: String.raw`
class Solution {
    public int openLock(String[] deadends, String target) {
        Set<String> dead = new HashSet<>(Arrays.asList(deadends));
        if (dead.contains("0000")) return -1;
        Set<String> seen = new HashSet<>();
        Deque<String> q = new ArrayDeque<>();
        q.offer("0000");
        seen.add("0000");
        int steps = 0;
        while (!q.isEmpty()) {
            for (int s = q.size(); s > 0; s--) {
                String cur = q.poll();
                if (cur.equals(target)) return steps;
                char[] c = cur.toCharArray();
                for (int i = 0; i < 4; i++) {
                    char orig = c[i];
                    for (int d : new int[]{1, -1}) {
                        c[i] = (char) ((orig - '0' + d + 10) % 10 + '0');   // turn wheel, wrap 0↔9
                        String next = new String(c);
                        if (!dead.contains(next) && seen.add(next)) q.offer(next);
                    }
                    c[i] = orig;
                }
            }
            steps++;
        }
        return -1;
    }
}`,
      dry: {
        input: 'deadends = [0201,0101,0102,1212,2002], target = "0202"',
        cols: ['step', 'state on one shortest path', 'note'],
        rows: [
          [0, '0000', 'start'],
          [1, '1000', 'every 4-move path must pass 0201 or 0102 (both dead), so BFS needs a detour'],
          [2, '1100', ''],
          [3, '1200', ''],
          [4, '1201', ''],
          [5, '1202', ''],
          [6, '0202', 'target reached at BFS level 6']
        ],
        out: '6'
      },
      remember: [
        'States + "fewest moves" → **BFS**.',
        'Wrap a digit: `(x + d + 10) % 10`.',
        '`seen.add(next)` returns false if already seen: check and mark in one call.'
      ],
      pattern: 'BFS · state space',
      java: [
        ['Arrays.asList(array)', 'wrap an array as a List for the HashSet constructor'],
        ["(char) (digit + '0')", 'int 0..9 back to a char'],
        ['for (int d : new int[]{1, -1})', 'try both directions']
      ],
      time: 'O(10⁴ · 8)', space: 'O(10⁴)',
      test: { call: 'openLock(new String[]{"0201","0101","0102","1212","2002"}, "0202")', expect: '6' }
    }
  }
});
