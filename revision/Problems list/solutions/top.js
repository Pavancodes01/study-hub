addSolutions('top', {
  intro: 'Order tasks so every dependency comes first. **Kahn\'s algorithm**: count in-degrees, queue every node with in-degree 0, pop a node, and decrement its neighbours (queue any that reach 0). If fewer than n nodes come out, there is a cycle. Edge direction: `prerequisite → course`.',
  problems: {
    207: {
      slug: 'course-schedule',
      title: 'Course Schedule',
      idea: [
        'Build `pre → course` edges and in-degrees. Run Kahn\'s algorithm and count how many courses get taken.',
        'All courses taken ⇔ no cycle.'
      ],
      code: String.raw`
class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        int[] indeg = new int[numCourses];
        for (int[] p : prerequisites) {           // p = [course, pre]
            adj.get(p[1]).add(p[0]);
            indeg[p[0]]++;
        }
        Deque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.offer(i);
        int taken = 0;
        while (!q.isEmpty()) {
            int c = q.poll();
            taken++;
            for (int next : adj.get(c)) if (--indeg[next] == 0) q.offer(next);
        }
        return taken == numCourses;               // leftover nodes sit on a cycle
    }
}`,
      dry: {
        input: 'numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]',
        cols: ['poll', 'decrement', 'queue after', 'taken'],
        rows: [
          ['start', 'indeg = [0,1,1,2]', '[0]', 0],
          [0, '1 → 0, 2 → 0', '[1, 2]', 1],
          [1, '3 → 1', '[2]', 2],
          [2, '3 → 0', '[3]', 3],
          [3, '–', '[]', 4]
        ],
        out: 'true'
      },
      remember: [
        '**Edge pre → course**, in-degree on the course.',
        'Taken count == n ⇔ no cycle.',
        'DFS alternative: 3 colours (white / grey / black); a grey hit is a cycle.'
      ],
      pattern: 'Topological Sort · Kahn (cycle check)',
      java: [
        ['List<List<Integer>> adj', 'adjacency list; build empty lists first'],
        ['--indeg[next] == 0', 'pre-decrement then test'],
        ['Deque<Integer> as queue', 'offer / poll']
      ],
      time: 'O(V + E)', space: 'O(V + E)',
      test: { call: 'canFinish(4, new int[][]{{1,0},{2,0},{3,1},{3,2}})', expect: 'true' }
    },

    210: {
      slug: 'course-schedule-ii',
      title: 'Course Schedule II',
      idea: [
        'Same as 207, but record the order courses come out of the queue. Return an empty array if a cycle blocks some courses.'
      ],
      code: String.raw`
class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());
        int[] indeg = new int[numCourses];
        for (int[] p : prerequisites) { adj.get(p[1]).add(p[0]); indeg[p[0]]++; }
        Deque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.offer(i);
        int[] order = new int[numCourses];
        int k = 0;
        while (!q.isEmpty()) {
            int c = q.poll();
            order[k++] = c;
            for (int next : adj.get(c)) if (--indeg[next] == 0) q.offer(next);
        }
        return k == numCourses ? order : new int[0];
    }
}`,
      dry: {
        input: 'numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]',
        cols: ['poll', 'queue after', 'order'],
        rows: [
          [0, '[1, 2]', '[0]'],
          [1, '[2]', '[0, 1]'],
          [2, '[3]', '[0, 1, 2]'],
          [3, '[]', '[0, 1, 2, 3]']
        ],
        out: '[0, 1, 2, 3]'
      },
      remember: [
        '**Pop order = a valid schedule.**',
        'Cycle → `k < n` → return `new int[0]`.',
        'Many valid orders may exist; any one is accepted.'
      ],
      pattern: 'Topological Sort · Kahn (order)',
      java: [
        ['order[k++] = c', 'write then advance'],
        ['new int[0]', 'empty array (not null)']
      ],
      time: 'O(V + E)', space: 'O(V + E)',
      test: { call: 'findOrder(4, new int[][]{{1,0},{2,0},{3,1},{3,2}})', expect: '[0, 1, 2, 3]' }
    },

    269: {
      slug: 'alien-dictionary',
      title: 'Alien Dictionary',
      idea: [
        'Compare each pair of adjacent words. The first position where they differ gives one rule: `a[j] → b[j]`. If the longer word comes first and the shorter is its prefix, the input is invalid.',
        'Topologically sort the letters that appear. A cycle means no valid order.'
      ],
      code: String.raw`
class Solution {
    public String alienOrder(String[] words) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < 26; i++) adj.add(new ArrayList<>());
        int[] indeg = new int[26];
        boolean[] present = new boolean[26];
        for (String w : words) for (char c : w.toCharArray()) present[c - 'a'] = true;
        for (int i = 0; i + 1 < words.length; i++) {
            String a = words[i], b = words[i + 1];
            if (a.length() > b.length() && a.startsWith(b)) return "";     // "abc" before "ab"
            for (int j = 0; j < Math.min(a.length(), b.length()); j++) {
                if (a.charAt(j) != b.charAt(j)) {
                    adj.get(a.charAt(j) - 'a').add(b.charAt(j) - 'a');       // a[j] comes before b[j]
                    indeg[b.charAt(j) - 'a']++;
                    break;                                                  // only the first difference counts
                }
            }
        }
        Deque<Integer> q = new ArrayDeque<>();
        int letters = 0;
        for (int c = 0; c < 26; c++) if (present[c]) { letters++; if (indeg[c] == 0) q.offer(c); }
        StringBuilder sb = new StringBuilder();
        while (!q.isEmpty()) {
            int c = q.poll();
            sb.append((char) ('a' + c));
            for (int next : adj.get(c)) if (--indeg[next] == 0) q.offer(next);
        }
        return sb.length() == letters ? sb.toString() : "";                // cycle → ""
    }
}`,
      dry: {
        input: 'words = ["wrt","wrf","er","ett","rftt"]',
        cols: ['step', 'detail', 'result'],
        rows: [
          ['wrt vs wrf', 'first diff t / f', 't → f'],
          ['wrf vs er', 'w / e', 'w → e'],
          ['er vs ett', 'r / t', 'r → t'],
          ['ett vs rftt', 'e / r', 'e → r'],
          ['Kahn', 'only w has in-degree 0', 'w → e → r → t → f']
        ],
        out: '"wertf"'
      },
      remember: [
        'Rules come from the **first differing char** of adjacent words only.',
        'Prefix trap: longer word before its own prefix → "".',
        'Topo sort only letters that appear; output length must match.'
      ],
      pattern: 'Topological Sort · build graph from ordering',
      java: [
        ['a.startsWith(b)', 'prefix test'],
        ['boolean[26] present', 'which letters exist'],
        ["(char) ('a' + c)", 'index back to letter']
      ],
      time: 'O(total chars)', space: 'O(1) (26 letters)',
      test: { call: 'alienOrder(new String[]{"wrt","wrf","er","ett","rftt"})', expect: 'wertf' }
    },

    310: {
      slug: 'minimum-height-trees',
      title: 'Minimum Height Trees',
      idea: [
        'The best roots are the **centre** of the tree. Peel off all leaves (degree 1) layer by layer, like Kahn\'s algorithm from the outside in.',
        'When 1 or 2 nodes remain, those are the answers.'
      ],
      code: String.raw`
class Solution {
    public List<Integer> findMinHeightTrees(int n, int[][] edges) {
        if (n == 1) return List.of(0);
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        int[] deg = new int[n];
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]);
            deg[e[0]]++; deg[e[1]]++;
        }
        List<Integer> leaves = new ArrayList<>();
        for (int i = 0; i < n; i++) if (deg[i] == 1) leaves.add(i);
        int remaining = n;
        while (remaining > 2) {
            remaining -= leaves.size();
            List<Integer> next = new ArrayList<>();
            for (int leaf : leaves)
                for (int nb : adj.get(leaf))
                    if (--deg[nb] == 1) next.add(nb);       // neighbour became a leaf
            leaves = next;
        }
        return leaves;
    }
}`,
      dry: {
        input: 'n = 6, edges = [[3,0],[3,1],[3,2],[3,4],[5,4]]',
        cols: ['round', 'leaves removed', 'remaining', 'new leaves'],
        rows: [
          ['start', '', 6, '[0, 1, 2, 5]'],
          [1, '0, 1, 2, 5', 2, '[3, 4]'],
          ['stop', 'remaining ≤ 2', '', 'answer [3, 4]']
        ],
        out: '[3, 4]'
      },
      remember: [
        '**Trim leaves until ≤ 2 nodes remain**: they are the centres.',
        'Undirected: add both directions, degree on both ends.',
        'Edge case n = 1 → [0].'
      ],
      pattern: 'Topological Sort · leaf trimming (undirected)',
      java: [
        ['List.of(0)', 'immutable one-element list (Java 9+)'],
        ['leaves = next', 'swap in the next layer']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'findMinHeightTrees(6, new int[][]{{3,0},{3,1},{3,2},{3,4},{5,4}})', expect: '[3, 4]' }
    },

    802: {
      slug: 'find-eventual-safe-states',
      title: 'Find Eventual Safe States',
      idea: [
        'A node is safe if every path from it ends at a terminal node, i.e. it cannot reach a cycle.',
        'DFS with 3 states: 0 = unvisited, 1 = on the current path (or found unsafe), 2 = safe. Meeting a state-1 node means a cycle.'
      ],
      code: String.raw`
class Solution {
    public List<Integer> eventualSafeNodes(int[][] graph) {
        int n = graph.length;
        int[] state = new int[n];                 // 0 new, 1 visiting/unsafe, 2 safe
        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < n; i++) if (safe(graph, state, i)) res.add(i);
        return res;
    }
    private boolean safe(int[][] g, int[] state, int u) {
        if (state[u] != 0) return state[u] == 2;
        state[u] = 1;                             // on the path
        for (int v : g[u]) if (!safe(g, state, v)) return false;   // stays 1 = unsafe
        state[u] = 2;
        return true;
    }
}`,
      dry: {
        input: 'graph = [[1,2],[2,3],[5],[0],[5],[],[]]',
        cols: ['call', 'path', 'result'],
        rows: [
          ['safe(0)', '0 → 1 → 2 → 5', '5 terminal → safe; 2 safe'],
          ['', '1 → 3 → 0', '0 is on the path → cycle → 3, 1, 0 unsafe'],
          ['safe(2)', '', 'already safe'],
          ['safe(3)', '', 'state 1 → unsafe'],
          ['safe(4)', '4 → 5', 'safe'],
          ['safe(5), safe(6)', '', 'terminal → safe']
        ],
        out: '[2, 4, 5, 6]'
      },
      remember: [
        '**3-colour DFS**: grey (1) hit = cycle; black (2) = safe.',
        'Leaving a node at state 1 after a failure marks it unsafe for good.',
        'Kahn alternative: reverse edges, peel terminal nodes.'
      ],
      pattern: 'Topological Sort · DFS colouring',
      java: [
        ['int[] state', 'memo shared across all DFS calls'],
        ['for (int v : g[u])', 'graph given as adjacency arrays']
      ],
      time: 'O(V + E)', space: 'O(V)',
      test: { call: 'eventualSafeNodes(new int[][]{{1,2},{2,3},{5},{0},{5},{},{}})', expect: '[2, 4, 5, 6]' }
    },

    1203: {
      slug: 'sort-items-by-groups-respecting-dependencies',
      title: 'Sort Items by Groups Respecting Dependencies',
      idea: [
        'Give every ungrouped item (-1) its own new group. Then do **two topological sorts**: one over items, one over groups (an edge between items of different groups becomes a group edge).',
        'Bucket items by group in item-topo order, then output the buckets in group-topo order. Any cycle → empty array.'
      ],
      code: String.raw`
class Solution {
    public int[] sortItems(int n, int m, int[] group, List<List<Integer>> beforeItems) {
        for (int i = 0; i < n; i++) if (group[i] == -1) group[i] = m++;   // own group
        List<List<Integer>> itemAdj = new ArrayList<>(), groupAdj = new ArrayList<>();
        for (int i = 0; i < n; i++) itemAdj.add(new ArrayList<>());
        for (int g = 0; g < m; g++) groupAdj.add(new ArrayList<>());
        int[] itemIn = new int[n], groupIn = new int[m];
        for (int i = 0; i < n; i++)
            for (int pre : beforeItems.get(i)) {
                itemAdj.get(pre).add(i); itemIn[i]++;
                if (group[pre] != group[i]) { groupAdj.get(group[pre]).add(group[i]); groupIn[group[i]]++; }
            }
        List<Integer> itemOrder = topo(itemAdj, itemIn), groupOrder = topo(groupAdj, groupIn);
        if (itemOrder.size() < n || groupOrder.size() < m) return new int[0];   // cycle
        List<List<Integer>> byGroup = new ArrayList<>();
        for (int g = 0; g < m; g++) byGroup.add(new ArrayList<>());
        for (int it : itemOrder) byGroup.get(group[it]).add(it);
        int[] res = new int[n];
        int k = 0;
        for (int g : groupOrder) for (int it : byGroup.get(g)) res[k++] = it;
        return res;
    }
    private List<Integer> topo(List<List<Integer>> adj, int[] indeg) {
        List<Integer> order = new ArrayList<>();
        Deque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < indeg.length; i++) if (indeg[i] == 0) q.offer(i);
        while (!q.isEmpty()) {
            int u = q.poll();
            order.add(u);
            for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
        }
        return order;
    }
}`,
      dry: {
        input: 'n = 8, m = 2, group = [-1,-1,1,0,0,1,0,-1], beforeItems = [[],[6],[5],[6],[3,6],[],[],[]]',
        cols: ['step', 'result'],
        rows: [
          ['new groups', 'items 0, 1, 7 → groups 2, 3, 4 → group = [2,3,1,0,0,1,0,4]'],
          ['edges', '6→1 (group 0→3), 5→2, 6→3, 3→4, 6→4 (same group)'],
          ['item topo', '[0, 5, 6, 7, 2, 1, 3, 4]'],
          ['group topo', '[0, 1, 2, 4, 3]'],
          ['buckets', 'g0 [6,3,4], g1 [5,2], g2 [0], g4 [7], g3 [1]'],
          ['concatenate', '[6, 3, 4, 5, 2, 0, 7, 1]']
        ],
        out: '[6, 3, 4, 5, 2, 0, 7, 1]'
      },
      remember: [
        '**Two-level topo sort**: items and groups separately.',
        'Ungrouped item → its own fresh group id (`m++`).',
        'Cross-group dependency adds a group edge too.'
      ],
      pattern: 'Topological Sort · nested (items within groups)',
      java: [
        ['reusable topo(adj, indeg)', 'same Kahn helper for both graphs'],
        ['beforeItems.get(i)', 'List<List<Integer>> input access']
      ],
      time: 'O(n + m + E)', space: 'O(n + m + E)',
      test: {
        run: String.raw`
    int n = 8;
    List<List<Integer>> before = Arrays.asList(List.of(), List.of(6), List.of(5), List.of(6), List.of(3, 6), List.of(), List.of(), List.of());
    int[] grp = {-1, -1, 1, 0, 0, 1, 0, -1};
    int[] res = new Solution().sortItems(n, 2, grp.clone(), before);
    int[] pos = new int[n]; for (int i = 0; i < n; i++) pos[res[i]] = i;
    for (int i = 0; i < n; i++) for (int p : before.get(i)) if (pos[p] > pos[i]) return "INVALID order";
    for (int g = 0; g < 2; g++) { int first = -1, last = -1, cnt = 0; for (int i = 0; i < n; i++) if (grp[res[i]] == g) { if (first < 0) first = i; last = i; cnt++; } if (cnt > 0 && last - first + 1 != cnt) return "INVALID groups"; }
    return res;`,
        expect: '[6, 3, 4, 5, 2, 0, 7, 1]'
      }
    }
  }
});
