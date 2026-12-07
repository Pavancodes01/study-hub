addSolutions('graph', {
  intro: 'A grid is a graph: each cell links to its 4 neighbours. **DFS / flood fill** counts or marks regions. **Reverse thinking** (start from the border or the target) often turns a hard check into one sweep. With edge weights, use **Dijkstra** (non-negative weights) or **Bellman-Ford** (limited number of edges).',
  problems: {
    200: {
      slug: 'number-of-islands',
      title: 'Number of Islands',
      idea: [
        'Scan every cell. Each time you hit unvisited land, that is a new island: count it, then flood-fill (DFS) to sink the whole island so it is not counted again.'
      ],
      code: String.raw`
class Solution {
    public int numIslands(char[][] grid) {
        int count = 0;
        for (int r = 0; r < grid.length; r++)
            for (int c = 0; c < grid[0].length; c++)
                if (grid[r][c] == '1') {
                    count++;              // new island
                    sink(grid, r, c);     // erase it
                }
        return count;
    }
    private void sink(char[][] g, int r, int c) {
        if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
        g[r][c] = '0';                    // visited
        sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
    }
}`,
      dry: {
        input: 'grid = [[1,1,0,0,0],[1,1,0,0,0],[0,0,1,0,0],[0,0,0,1,1]]',
        cols: ['scan hits land at', 'cells sunk', 'count'],
        rows: [
          ['(0,0)', '(0,0) (1,0) (0,1) (1,1)', 1],
          ['(2,2)', '(2,2)', 2],
          ['(3,3)', '(3,3) (3,4)', 3]
        ],
        out: '3'
      },
      remember: [
        '**Count on first touch, then flood-fill.**',
        'Mark visited by overwriting with \'0\' (or keep a `visited` array if you must not modify input).',
        'Grid cells are chars: compare with `\'1\'`, not `1`.'
      ],
      pattern: 'Graphs · DFS flood fill on a grid',
      java: [
        ['char[][] grid', "cells are '0' / '1' characters"],
        ['recursive sink()', 'depth can reach m·n; BFS avoids stack overflow on huge grids']
      ],
      time: 'O(m · n)', space: 'O(m · n) recursion worst case',
      test: { call: "numIslands(new char[][]{{'1','1','0','0','0'},{'1','1','0','0','0'},{'0','0','1','0','0'},{'0','0','0','1','1'}})", expect: '3' }
    },

    133: {
      slug: 'clone-graph',
      title: 'Clone Graph',
      idea: [
        'DFS through the original graph with a map `original → clone`. Create the clone **before** visiting neighbours, so cycles find it in the map and stop.'
      ],
      code: String.raw`
/*
// Definition for a Node.
class Node { public int val; public List<Node> neighbors; ... }
*/
class Solution {
    private final Map<Node, Node> clones = new HashMap<>();

    public Node cloneGraph(Node node) {
        if (node == null) return null;
        if (clones.containsKey(node)) return clones.get(node);   // already cloned (cycle)
        Node copy = new Node(node.val);
        clones.put(node, copy);                                  // register before recursing
        for (Node nb : node.neighbors) copy.neighbors.add(cloneGraph(nb));
        return copy;
    }
}`,
      dry: {
        input: 'adjList = [[2,4],[1,3],[2,4],[1,3]]  (square 1-2-3-4)',
        cols: ['call', 'action', 'map size'],
        rows: [
          ['clone(1)', "create 1′, visit 2", 1],
          ['clone(2)', "create 2′, visit 1 (in map) then 3", 2],
          ['clone(3)', "create 3′, visit 2 (in map) then 4", 3],
          ['clone(4)', "create 4′, neighbours 1, 3 in map", 4],
          ['back to 1', "next neighbour 4 already cloned", 4]
        ],
        out: '[[2, 4], [1, 3], [2, 4], [1, 3]]'
      },
      remember: [
        '**Put the clone in the map before visiting neighbours.**',
        'Map lookup doubles as the visited set.',
        'BFS version: same map, queue of originals.'
      ],
      pattern: 'Graphs · DFS + HashMap clone',
      java: [
        ['Map<Node, Node>', 'identity-based keys (Node has no equals override)'],
        ['copy.neighbors.add(...)', 'neighbors list is created in the Node constructor']
      ],
      time: 'O(V + E)', space: 'O(V)',
      test: {
        prelude: 'class Node { public int val; public List<Node> neighbors; Node(int v) { val = v; neighbors = new ArrayList<>(); } }',
        run: String.raw`
    int[][] adj = {{2, 4}, {1, 3}, {2, 4}, {1, 3}};
    Node[] g = new Node[adj.length + 1];
    for (int i = 1; i <= adj.length; i++) g[i] = new Node(i);
    for (int i = 1; i <= adj.length; i++) for (int j : adj[i - 1]) g[i].neighbors.add(g[j]);
    Node c = new Solution().cloneGraph(g[1]);
    Map<Integer, Node> seen = new TreeMap<>(); Deque<Node> q = new ArrayDeque<>(); q.add(c); seen.put(c.val, c);
    while (!q.isEmpty()) { Node x = q.poll(); for (Node o : g) if (o == x) return "not a deep copy"; for (Node nb : x.neighbors) if (!seen.containsKey(nb.val)) { seen.put(nb.val, nb); q.add(nb); } }
    List<List<Integer>> out = new ArrayList<>();
    for (Node x : seen.values()) { List<Integer> row = new ArrayList<>(); for (Node nb : x.neighbors) row.add(nb.val); out.add(row); }
    return out;`,
        expect: '[[2, 4], [1, 3], [2, 4], [1, 3]]'
      }
    },

    130: {
      slug: 'surrounded-regions',
      title: 'Surrounded Regions',
      idea: [
        'Reverse the question: an `O` survives only if it connects to the border. Flood-fill from every border `O` and mark those cells `#`.',
        'Then flip every remaining `O` to `X`, and every `#` back to `O`.'
      ],
      code: String.raw`
class Solution {
    public void solve(char[][] board) {
        int m = board.length, n = board[0].length;
        for (int r = 0; r < m; r++) { mark(board, r, 0); mark(board, r, n - 1); }
        for (int c = 0; c < n; c++) { mark(board, 0, c); mark(board, m - 1, c); }
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                board[r][c] = board[r][c] == '#' ? 'O' : 'X';   // safe ones back, captured to X
    }
    private void mark(char[][] b, int r, int c) {
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != 'O') return;
        b[r][c] = '#';                                          // connected to the border
        mark(b, r + 1, c); mark(b, r - 1, c); mark(b, r, c + 1); mark(b, r, c - 1);
    }
}`,
      dry: {
        input: 'board = [[X,X,X,X],[X,O,O,X],[X,X,O,X],[X,O,X,X]]',
        cols: ['step', 'cells', 'effect'],
        rows: [
          ['border scan', '(3,1) is a border O', 'mark # (its neighbours are X)'],
          ['flip', '(1,1) (1,2) (2,2)', 'not marked → X'],
          ['restore', '(3,1)', '# → O']
        ],
        out: '[[X, X, X, X], [X, X, X, X], [X, X, X, X], [X, O, X, X]]'
      },
      remember: [
        '**Start from the border**, not from each region.',
        'Three states: O (unknown), # (safe), X.',
        'Final pass: `# → O`, everything else → X.'
      ],
      pattern: 'Graphs · reverse flood fill from the border',
      java: [
        ["cond ? 'O' : 'X'", 'one-line final relabel'],
        ['void method', 'board is changed in place']
      ],
      time: 'O(m · n)', space: 'O(m · n) recursion worst case',
      test: { run: "char[][] b = {{'X','X','X','X'},{'X','O','O','X'},{'X','X','O','X'},{'X','O','X','X'}}; new Solution().solve(b); return b;", expect: '[[X, X, X, X], [X, X, X, X], [X, X, X, X], [X, O, X, X]]' }
    },

    417: {
      slug: 'pacific-atlantic-water-flow',
      title: 'Pacific Atlantic Water Flow',
      idea: [
        'Reverse the flow: from each ocean\'s border cells, walk **uphill** (to neighbours with height ≥ current). Every cell reached can drain into that ocean.',
        'Answer = cells reached from both oceans.'
      ],
      code: String.raw`
class Solution {
    private int m, n;

    public List<List<Integer>> pacificAtlantic(int[][] h) {
        m = h.length; n = h[0].length;
        boolean[][] pac = new boolean[m][n], atl = new boolean[m][n];
        for (int r = 0; r < m; r++) { climb(h, pac, r, 0); climb(h, atl, r, n - 1); }
        for (int c = 0; c < n; c++) { climb(h, pac, 0, c); climb(h, atl, m - 1, c); }
        List<List<Integer>> res = new ArrayList<>();
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (pac[r][c] && atl[r][c]) res.add(List.of(r, c));
        return res;
    }
    private void climb(int[][] h, boolean[][] seen, int r, int c) {
        if (seen[r][c]) return;
        seen[r][c] = true;
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        for (int[] d : dirs) {
            int nr = r + d[0], nc = c + d[1];
            if (nr < 0 || nc < 0 || nr >= m || nc >= n || h[nr][nc] < h[r][c]) continue;  // only uphill
            climb(h, seen, nr, nc);
        }
    }
}`,
      dry: {
        input: 'heights = [[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]',
        cols: ['step', 'what happens'],
        rows: [
          ['Pacific', 'start from top row + left column, climb to equal or higher cells'],
          ['Atlantic', 'start from bottom row + right column, climb the same way'],
          ['both', '(0,4) (1,3) (1,4) (2,2) (3,0) (3,1) (4,0)'],
          ['e.g. (2,2) = 5', 'flows left 4 → 2 (left edge) → Pacific, and right 3 → 1 (right edge) → Atlantic']
        ],
        out: '[[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]]'
      },
      remember: [
        '**Search backwards from the oceans, uphill (`>=`).**',
        'Two boolean grids; answer = intersection.',
        'Forward DFS from every cell would be O((mn)²).'
      ],
      pattern: 'Graphs · multi-source reverse DFS',
      java: [
        ['boolean[][] pac', 'visited grid per ocean'],
        ['List.of(r, c)', 'immutable pair as a List<Integer>']
      ],
      time: 'O(m · n)', space: 'O(m · n)',
      test: { call: 'pacificAtlantic(new int[][]{{1,2,2,3,5},{3,2,3,4,4},{2,4,5,3,1},{6,7,1,4,5},{5,1,1,2,4}})', expect: '[[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]]' }
    },

    743: {
      slug: 'network-delay-time',
      title: 'Network Delay Time',
      idea: [
        'Shortest time from `k` to every node with non-negative weights → **Dijkstra**. The answer is the largest of those times (the last node to hear the signal).',
        'Any unreachable node → -1.'
      ],
      code: String.raw`
class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        for (int[] t : times) adj.get(t[0]).add(new int[]{t[1], t[2]});   // u → {v, w}
        int[] dist = new int[n + 1];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[k] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));  // {dist, node}
        pq.offer(new int[]{0, k});
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int d = cur[0], u = cur[1];
            if (d > dist[u]) continue;                       // stale entry
            for (int[] e : adj.get(u)) {
                if (d + e[1] < dist[e[0]]) {
                    dist[e[0]] = d + e[1];
                    pq.offer(new int[]{dist[e[0]], e[0]});
                }
            }
        }
        int max = 0;
        for (int i = 1; i <= n; i++) {
            if (dist[i] == Integer.MAX_VALUE) return -1;
            max = Math.max(max, dist[i]);
        }
        return max;
    }
}`,
      dry: {
        input: 'times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2',
        cols: ['poll (dist, node)', 'relax', 'dist[1..4]'],
        rows: [
          ['start', '', '[∞, 0, ∞, ∞]'],
          ['(0, 2)', '1 → 1, 3 → 1', '[1, 0, 1, ∞]'],
          ['(1, 1)', 'no edges', '[1, 0, 1, ∞]'],
          ['(1, 3)', '4 → 2', '[1, 0, 1, 2]'],
          ['(2, 4)', 'no edges', 'max = 2']
        ],
        out: '2'
      },
      remember: [
        '**Dijkstra = min-heap of (dist, node)**; skip stale entries with `d > dist[u]`.',
        'Answer = max distance; any ∞ → -1.',
        'Only for non-negative weights.'
      ],
      pattern: 'Graphs · Dijkstra',
      java: [
        ['List<List<int[]>> adj', 'weighted adjacency list: {neighbour, weight}'],
        ['PriorityQueue<int[]> with comparator', 'min-heap by distance'],
        ['Arrays.fill(dist, Integer.MAX_VALUE)', 'unreached marker']
      ],
      time: 'O(E log V)', space: 'O(V + E)',
      test: { call: 'networkDelayTime(new int[][]{{2,1,1},{2,3,1},{3,4,1}}, 4, 2)', expect: '2' }
    },

    787: {
      slug: 'cheapest-flights-within-k-stops',
      title: 'Cheapest Flights Within K Stops',
      idea: [
        'At most k stops = at most `k + 1` flights. Run **Bellman-Ford** for exactly `k + 1` rounds; round i finds the cheapest price using ≤ i flights.',
        'Relax from a **copy** of last round\'s prices, so one round cannot chain two flights.'
      ],
      code: String.raw`
class Solution {
    public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        int[] price = new int[n];
        Arrays.fill(price, Integer.MAX_VALUE);
        price[src] = 0;
        for (int round = 0; round <= k; round++) {           // k stops → k + 1 flights
            int[] next = price.clone();
            for (int[] f : flights) {
                int u = f[0], v = f[1], w = f[2];
                if (price[u] != Integer.MAX_VALUE && price[u] + w < next[v]) next[v] = price[u] + w;
            }
            price = next;
        }
        return price[dst] == Integer.MAX_VALUE ? -1 : price[dst];
    }
}`,
      dry: {
        input: 'n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src = 0, dst = 3, k = 1',
        cols: ['round', 'flights allowed', 'price[0..3] after', 'note'],
        rows: [
          ['start', 0, '[0, ∞, ∞, ∞]', ''],
          [1, 1, '[0, 100, ∞, ∞]', 'only 0 → 1 is reachable'],
          [2, 2, '[0, 100, 200, 700]', '1 → 3 costs 700; 0→1→2→3 (400) needs 3 flights']
        ],
        out: '700'
      },
      remember: [
        '**Limit on edges → Bellman-Ford with k + 1 rounds.**',
        'Read from last round, write to a copy (`price.clone()`).',
        'Plain Dijkstra fails here: the cheapest path may use too many stops.'
      ],
      pattern: 'Graphs · Bellman-Ford (bounded edges)',
      java: [
        ['price.clone()', 'shallow copy of an int[] (fine for primitives)'],
        ['Integer.MAX_VALUE guard', 'avoid overflow when adding to "unreached"']
      ],
      time: 'O(k · E)', space: 'O(n)',
      test: { call: 'findCheapestPrice(4, new int[][]{{0,1,100},{1,2,100},{2,0,100},{1,3,600},{2,3,200}}, 0, 3, 1)', expect: '700' }
    }
  }
});
