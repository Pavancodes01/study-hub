addSolutions('uf', {
  intro: 'Disjoint Set Union keeps groups. `find(x)` returns the group leader; `union(a, b)` joins two groups and returns false if they were already joined (that means a cycle or a repeat). Every solution below uses the same 6-line DSU with **path halving**; add union by rank/size for the full O(α(n)) guarantee.',
  problems: {
    547: {
      slug: 'number-of-provinces',
      title: 'Number of Provinces',
      idea: [
        'Start with n groups. For each connected pair `(i, j)`, union them; every successful union merges two groups, so `count--`.'
      ],
      code: String.raw`
class Solution {
    private int[] parent;

    public int findCircleNum(int[][] isConnected) {
        int n = isConnected.length, count = n;
        parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)                 // upper triangle is enough
                if (isConnected[i][j] == 1 && union(i, j)) count--;
        return count;
    }
    private int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }   // path halving
        return x;
    }
    private boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        parent[ra] = rb;
        return true;
    }
}`,
      dry: {
        input: 'isConnected = [[1,1,0],[1,1,0],[0,0,1]]',
        cols: ['pair', 'connected?', 'union result', 'count'],
        rows: [
          ['start', '', '', 3],
          ['(0,1)', 'yes', 'merged', 2],
          ['(0,2)', 'no', '', 2],
          ['(1,2)', 'no', '', 2]
        ],
        out: '2'
      },
      remember: [
        '**count = n, minus 1 per successful union.**',
        'Only scan `j > i` (matrix is symmetric).',
        'DFS on the matrix works too.'
      ],
      pattern: 'Union Find · count components',
      java: [
        ['int[] parent', 'parent[i] == i means i is a leader'],
        ['while (parent[x] != x)', 'climb to the leader, halving the path on the way']
      ],
      time: 'O(n² · α(n))', space: 'O(n)',
      test: { call: 'findCircleNum(new int[][]{{1,1,0},{1,1,0},{0,0,1}})', expect: '2' }
    },

    684: {
      slug: 'redundant-connection',
      title: 'Redundant Connection',
      idea: [
        'Add edges one by one. The first edge whose two ends are already in the same group closes a cycle: return it.'
      ],
      code: String.raw`
class Solution {
    private int[] parent;

    public int[] findRedundantConnection(int[][] edges) {
        parent = new int[edges.length + 1];                  // nodes are 1..n
        for (int i = 0; i < parent.length; i++) parent[i] = i;
        for (int[] e : edges)
            if (!union(e[0], e[1])) return e;                // already connected → cycle
        return new int[0];
    }
    private int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
    private boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        parent[ra] = rb;
        return true;
    }
}`,
      dry: {
        input: 'edges = [[1,2],[1,3],[2,3]]',
        cols: ['edge', 'find(a)', 'find(b)', 'result'],
        rows: [
          ['[1,2]', 1, 2, 'merge'],
          ['[1,3]', 2, 3, 'merge'],
          ['[2,3]', 3, 3, 'same leader → return [2,3]']
        ],
        out: '[2, 3]'
      },
      remember: [
        '**union returns false → that edge makes a cycle.**',
        'Array size n + 1 for 1-indexed nodes.',
        'Returns the last such edge automatically, because edges are added in order.'
      ],
      pattern: 'Union Find · cycle detection',
      java: [
        ['for (int[] e : edges)', 'iterate a 2D array row by row'],
        ['return e', 'return the edge array itself']
      ],
      time: 'O(n · α(n))', space: 'O(n)',
      test: { call: 'findRedundantConnection(new int[][]{{1,2},{1,3},{2,3}})', expect: '[2, 3]' }
    },

    721: {
      slug: 'accounts-merge',
      title: 'Accounts Merge',
      idea: [
        'Union **accounts** that share an email: remember the first account that owned each email and union later owners with it.',
        'Then collect emails under each account leader, sort them, and put the name in front.'
      ],
      code: String.raw`
class Solution {
    private int[] parent;

    public List<List<String>> accountsMerge(List<List<String>> accounts) {
        int n = accounts.size();
        parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        Map<String, Integer> owner = new HashMap<>();             // email → first account index
        for (int i = 0; i < n; i++)
            for (int k = 1; k < accounts.get(i).size(); k++) {
                String email = accounts.get(i).get(k);
                if (owner.containsKey(email)) union(i, owner.get(email));
                else owner.put(email, i);
            }
        Map<Integer, TreeSet<String>> groups = new TreeMap<>();   // leader → sorted emails
        for (Map.Entry<String, Integer> e : owner.entrySet())
            groups.computeIfAbsent(find(e.getValue()), x -> new TreeSet<>()).add(e.getKey());
        List<List<String>> res = new ArrayList<>();
        for (Map.Entry<Integer, TreeSet<String>> g : groups.entrySet()) {
            List<String> row = new ArrayList<>();
            row.add(accounts.get(g.getKey()).get(0));                // name
            row.addAll(g.getValue());
            res.add(row);
        }
        return res;
    }
    private int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
    private void union(int a, int b) { parent[find(a)] = find(b); }
}`,
      dry: {
        input: 'accounts = [[John, johnsmith@, john_newyork@], [John, johnsmith@, john00@], [Mary, mary@], [John, johnnybravo@]]',
        cols: ['account', 'email', 'owner before', 'action'],
        rows: [
          [0, 'johnsmith@', '–', 'owner = 0'],
          [0, 'john_newyork@', '–', 'owner = 0'],
          [1, 'johnsmith@', 0, 'union(1, 0)'],
          [1, 'john00@', '–', 'owner = 1'],
          [2, 'mary@', '–', 'owner = 2'],
          [3, 'johnnybravo@', '–', 'owner = 3'],
          ['group', 'leader 0: 3 emails sorted; 2: mary; 3: johnnybravo', '', '']
        ],
        out: '[[John, john00@mail.com, john_newyork@mail.com, johnsmith@mail.com], [Mary, mary@mail.com], [John, johnnybravo@mail.com]]'
      },
      remember: [
        '**Union accounts through shared emails** (email → first owner map).',
        'Group by `find(owner)`; `TreeSet` sorts the emails for free.',
        'Same name does **not** mean same person; only shared emails do.'
      ],
      pattern: 'Union Find · group by shared key',
      java: [
        ['TreeSet<String>', 'sorted set, no duplicates'],
        ['TreeMap<Integer, …>', 'keys iterated in sorted order (stable output)'],
        ['map.entrySet()', 'iterate key + value pairs'],
        ['list.addAll(collection)', 'append everything at once']
      ],
      time: 'O(E log E), E = emails', space: 'O(E)',
      test: { call: 'accountsMerge(Arrays.asList(Arrays.asList("John","johnsmith@mail.com","john_newyork@mail.com"), Arrays.asList("John","johnsmith@mail.com","john00@mail.com"), Arrays.asList("Mary","mary@mail.com"), Arrays.asList("John","johnnybravo@mail.com")))', expect: '[[John, john00@mail.com, john_newyork@mail.com, johnsmith@mail.com], [Mary, mary@mail.com], [John, johnnybravo@mail.com]]' }
    },

    947: {
      slug: 'most-stones-removed-with-same-row-or-column',
      title: 'Most Stones Removed with Same Row or Column',
      idea: [
        'Stones sharing a row or column form a group. Inside a group you can remove every stone but one.',
        'Answer = `stones - number of groups`. Union each stone with the first stone seen in its row and in its column.'
      ],
      code: String.raw`
class Solution {
    private int[] parent;

    public int removeStones(int[][] stones) {
        int n = stones.length, groups = n;
        parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        Map<Integer, Integer> rowOwner = new HashMap<>(), colOwner = new HashMap<>();
        for (int i = 0; i < n; i++) {
            Integer r = rowOwner.putIfAbsent(stones[i][0], i);   // null if first in this row
            if (r != null && union(i, r)) groups--;
            Integer c = colOwner.putIfAbsent(stones[i][1], i);
            if (c != null && union(i, c)) groups--;
        }
        return n - groups;
    }
    private int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
    private boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        parent[ra] = rb;
        return true;
    }
}`,
      dry: {
        input: 'stones = [[0,0],[0,1],[1,0],[1,2],[2,1],[2,2]]',
        cols: ['stone i', '(r, c)', 'row owner', 'col owner', 'groups'],
        rows: [
          [0, '(0,0)', '– (own row 0)', '– (own col 0)', 6],
          [1, '(0,1)', '0 → union', '– (own col 1)', 5],
          [2, '(1,0)', '– (own row 1)', '0 → union', 4],
          [3, '(1,2)', '2 → union', '– (own col 2)', 3],
          [4, '(2,1)', '– (own row 2)', '1 → union', 2],
          [5, '(2,2)', '4 → union', '3 → union', 1]
        ],
        out: '5'
      },
      remember: [
        '**Removable = stones − groups.**',
        'Connect through "first stone in this row / column" maps.',
        '`putIfAbsent` returns the old value (or null): check and insert in one call.'
      ],
      pattern: 'Union Find · count components',
      java: [
        ['map.putIfAbsent(k, v)', 'inserts only if absent; returns the previous value or null'],
        ['Integer r (boxed)', 'can be null, unlike int']
      ],
      time: 'O(n · α(n))', space: 'O(n)',
      test: { call: 'removeStones(new int[][]{{0,0},{0,1},{1,0},{1,2},{2,1},{2,2}})', expect: '5' }
    },

    990: {
      slug: 'satisfiability-of-equality-equations',
      title: 'Satisfiability of Equality Equations',
      idea: [
        'Pass 1: union the two letters of every `==` equation.',
        'Pass 2: every `!=` equation must have its letters in different groups. Doing `==` first matters: equality is transitive.'
      ],
      code: String.raw`
class Solution {
    private final int[] parent = new int[26];

    public boolean equationsPossible(String[] equations) {
        for (int i = 0; i < 26; i++) parent[i] = i;
        for (String e : equations)
            if (e.charAt(1) == '=') union(e.charAt(0) - 'a', e.charAt(3) - 'a');
        for (String e : equations)
            if (e.charAt(1) == '!' && find(e.charAt(0) - 'a') == find(e.charAt(3) - 'a')) return false;
        return true;
    }
    private int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
    private void union(int a, int b) { parent[find(a)] = find(b); }
}`,
      dry: {
        input: 'equations = ["a==b","b==c","a!=c"]',
        cols: ['pass', 'equation', 'action', 'groups'],
        rows: [
          [1, 'a==b', 'union a, b', '{a,b} {c}'],
          [1, 'b==c', 'union b, c', '{a,b,c}'],
          [2, 'a!=c', 'find(a) == find(c) → contradiction', '']
        ],
        out: 'false'
      },
      remember: [
        '**All `==` first, then check `!=`.**',
        "Equation format is fixed: letters at index 0 and 3, operator at index 1.",
        '26 letters → a fixed `int[26]`.'
      ],
      pattern: 'Union Find · equivalence + contradiction check',
      java: [
        ['e.charAt(1)', "'=' for ==, '!' for !="],
        ["c - 'a'", 'letter → 0..25']
      ],
      time: 'O(n · α(26))', space: 'O(1)',
      test: { call: 'equationsPossible(new String[]{"a==b","b==c","a!=c"})', expect: 'false' }
    },

    1319: {
      slug: 'number-of-operations-to-make-network-connected',
      title: 'Number of Operations to Make Network Connected',
      idea: [
        'Connecting n computers needs at least n - 1 cables; fewer → -1.',
        'Otherwise spare cables always exist. Count components with DSU: you need `components - 1` moves.'
      ],
      code: String.raw`
class Solution {
    private int[] parent;

    public int makeConnected(int n, int[][] connections) {
        if (connections.length < n - 1) return -1;          // not enough cables
        parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        int components = n;
        for (int[] c : connections) if (union(c[0], c[1])) components--;
        return components - 1;
    }
    private int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
    private boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        parent[ra] = rb;
        return true;
    }
}`,
      dry: {
        input: 'n = 4, connections = [[0,1],[0,2],[1,2]]',
        cols: ['step', 'result', 'components'],
        rows: [
          ['3 cables ≥ n - 1 = 3', 'enough', 4],
          ['[0,1]', 'merge', 3],
          ['[0,2]', 'merge', 2],
          ['[1,2]', 'already joined (spare cable)', 2],
          ['answer', '2 - 1', '']
        ],
        out: '1'
      },
      remember: [
        '**cables < n − 1 → −1**, else **components − 1**.',
        'Redundant cables are exactly the failed unions.',
        'Same DSU template as 547.'
      ],
      pattern: 'Union Find · components',
      java: [
        ['connections.length', 'number of rows (cables)']
      ],
      time: 'O(E · α(n))', space: 'O(n)',
      test: { call: 'makeConnected(4, new int[][]{{0,1},{0,2},{1,2}})', expect: '1' }
    }
  }
});
