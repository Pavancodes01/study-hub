section('graph', 'Graphs, Grids and Union Find', {
  intro: 'A grid is a graph too: each cell has up to four neighbours. The basic move is always: visit a node, mark it, go to all neighbours that are not marked.',
  clues: [['Count groups or islands', 'DFS or BFS from every unvisited node'], ['Is there a way from a to b?', 'DFS, BFS or union find'], ['Two groups, no edge inside a group', 'Color with two colors'], ['Edges come one by one, which one closes a cycle?', 'Union find'], ['Directed graph, groups that reach each other', 'Strongly connected components']]
}, String.raw`
### 200 | hub
Q: Count the islands in a grid of land and water.
WHY: Each island is one connected group. Start a DFS at every land cell that is not visited and mark the whole island.

### 547 | hub
Q: Which cities are connected, directly or through others? Count the groups.
WHY: Counting connected groups: DFS from each unvisited city, or union find.

### 733 | Flood Fill | E | flood-fill
Q: Change the color of a pixel and of all connected pixels that have the same color.
IN: image = [[1,1,1],[1,1,0],[1,0,1]], sr = 1, sc = 1, color = 2
OUT: [[2,2,2],[2,2,0],[2,0,1]]
USE: DFS on a grid
WHY: "All connected pixels" is one connected group. The new color is also the mark for "visited".
HOW:
- Remember the old color. If it is already the new color, stop, or the search never ends.
- Paint the cell and visit the four neighbours with the old color.
CODE:
class Solution {
    public int[][] floodFill(int[][] image, int sr, int sc, int color) {
        if (image[sr][sc] != color) paint(image, sr, sc, image[sr][sc], color);
        return image;
    }
    private void paint(int[][] image, int r, int c, int old, int color) {
        if (r < 0 || c < 0 || r == image.length || c == image[0].length || image[r][c] != old) return;
        image[r][c] = color;
        //~ r + ", " + c | image
        paint(image, r + 1, c, old, color);
        paint(image, r - 1, c, old, color);
        paint(image, r, c + 1, old, color);
        paint(image, r, c - 1, old, color);
    }
}
DRY: painted cell | image
COST: O(m × n) | O(m × n) for the recursion

### 695 | Max Area of Island | M | max-area-of-island
Q: How many cells does the largest island have?
IN: grid = [[0,1,0,0],[1,1,0,1],[0,0,0,1]]
OUT: 3
USE: DFS that returns a size
WHY: It is Number of Islands, but the DFS returns how many cells it visited.
HOW:
- A water cell or a cell outside returns 0.
- Set a land cell to 0 so that it is counted once.
- Return 1 + the result of the four neighbours.
CODE:
class Solution {
    public int maxAreaOfIsland(int[][] grid) {
        int best = 0;
        for (int r = 0; r < grid.length; r++)
            for (int c = 0; c < grid[0].length; c++)
                if (grid[r][c] == 1) {
                    int size = area(grid, r, c);
                    best = Math.max(best, size);
                    //~ r + ", " + c | size | best
                }
        return best;
    }
    private int area(int[][] grid, int r, int c) {
        if (r < 0 || c < 0 || r == grid.length || c == grid[0].length || grid[r][c] == 0) return 0;
        grid[r][c] = 0;
        return 1 + area(grid, r + 1, c) + area(grid, r - 1, c) + area(grid, r, c + 1) + area(grid, r, c - 1);
    }
}
DRY: island found at | size | best
COST: O(m × n) | O(m × n) for the recursion

### 1971 | Find if Path Exists in Graph | E | find-if-path-exists-in-graph
Q: The edges go in both directions. Can you get from source to destination?
IN: n = 6, edges = [[0,1],[0,2],[3,5],[5,4],[4,3]], source = 0, destination = 5
OUT: false
USE: BFS on a graph
WHY: You do not need the shortest way, only if there is one. Any search that marks visited nodes works.
HOW:
- Build a neighbour list.
- Start at source and visit all neighbours that are new.
- If you reach destination, return true.
CODE:
class Solution {
    public boolean validPath(int n, int[][] edges, int source, int destination) {
        List<List<Integer>> graph = new ArrayList<>();
        for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
        for (int[] e : edges) { graph.get(e[0]).add(e[1]); graph.get(e[1]).add(e[0]); }
        boolean[] seen = new boolean[n];
        Queue<Integer> queue = new ArrayDeque<>(List.of(source));
        seen[source] = true;
        while (!queue.isEmpty()) {
            int node = queue.poll();
            if (node == destination) return true;
            for (int next : graph.get(node)) if (!seen[next]) { seen[next] = true; queue.add(next); }
            //~ node | graph.get(node) | queue
        }
        return false;
    }
}
DRY: node | neighbours | queue after
COST: O(n + edges) | O(n + edges)

### 133 | hub
Q: Copy a whole graph.
WHY: There can be cycles, so you must know which nodes are already copied. A map from old node to new node does both jobs.

### 417 | hub
Q: From which cells can water flow to both oceans?
WHY: Starting from every cell is slow. Start at each ocean and walk uphill. Cells reached from both sides are the answer.

### 785 | Is Graph Bipartite? | M | is-graph-bipartite
Q: Can you split the nodes into two groups so that every edge goes between the groups?
IN: graph = [[1,3],[0,2],[1,3],[0,2]]
OUT: true
USE: Color with two colors
WHY: Two neighbours must be in different groups. So each color decides the colors around it, and a conflict means "no".
HOW:
- Give a node color 1 and its neighbours color −1, and so on.
- If a neighbour already has the same color, return false.
- The graph can have separate parts, so start at every node without a color.
CODE:
class Solution {
    public boolean isBipartite(int[][] graph) {
        int[] color = new int[graph.length];
        for (int start = 0; start < graph.length; start++) {
            if (color[start] != 0) continue;
            color[start] = 1;
            Queue<Integer> queue = new ArrayDeque<>(List.of(start));
            while (!queue.isEmpty()) {
                int node = queue.poll();
                for (int next : graph[node]) {
                    if (color[next] == color[node]) return false;
                    if (color[next] == 0) { color[next] = -color[node]; queue.add(next); }
                }
                //~ node | graph[node] | color
            }
        }
        return true;
    }
}
DRY: node | neighbours | colors
COST: O(n + edges) | O(n)

### 323 | Number of Connected Components in an Undirected Graph | M | number-of-connected-components-in-an-undirected-graph
Q: Count the separate parts of the graph.
IN: n = 5, edges = [[0,1],[1,2],[3,4]]
OUT: 2
USE: Union find
WHY: Each edge joins two groups. Start with n groups and subtract 1 whenever an edge really joins two different ones.
HOW:
- Every node is its own parent.
- For an edge, find the root of both ends.
- Different roots: join them and lower the count.
CODE:
class Solution {
    private int[] parent;

    public int countComponents(int n, int[][] edges) {
        parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        int count = n;
        for (int[] e : edges) {
            int a = find(e[0]), b = find(e[1]);
            if (a != b) { parent[a] = b; count--; }
            //~ e | a | b | parent | count
        }
        return count;
    }
    private int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }   // shorten the path
        return x;
    }
}
DRY: edge | root a | root b | parent | groups
COST: O(n + edges), almost | O(n)

### 684 | hub
Q: A tree got one extra edge. Which edge can be removed so that it is a tree again?
WHY: Add the edges one by one. The first edge whose ends are already connected closes the cycle: union find.

### cycle-undirected | Detect Cycle in an Undirected Graph | M | https://www.geeksforgeeks.org/problems/detect-cycle-in-an-undirected-graph/1
Q: Does a graph with edges in both directions contain a cycle?
IN: n = 5, edges = [[0,1],[1,2],[2,3],[3,1],[3,4]]
OUT: true
USE: DFS, remember the parent
WHY: If you meet a visited node, you found a second way to it. The only exception is the node you came from.
HOW:
- Visit each node and pass on where you came from.
- A visited neighbour that is not the parent means a cycle.
- Start at every unvisited node, because the graph can have separate parts.
CODE:
class Solution {
    public boolean hasCycle(int n, int[][] edges) {
        List<List<Integer>> graph = new ArrayList<>();
        for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
        for (int[] e : edges) { graph.get(e[0]).add(e[1]); graph.get(e[1]).add(e[0]); }
        boolean[] seen = new boolean[n];
        for (int i = 0; i < n; i++) if (!seen[i] && visit(graph, i, -1, seen)) return true;
        return false;
    }
    private boolean visit(List<List<Integer>> graph, int node, int parent, boolean[] seen) {
        seen[node] = true;
        for (int next : graph.get(node)) {
            //~ node | next | next == parent ? "parent, ignore" : seen[next] ? "visited: cycle" : "new, go on"
            if (next == parent) continue;
            if (seen[next] || visit(graph, next, node, seen)) return true;
        }
        return false;
    }
}
DRY: node | neighbour | meaning
COST: O(n + edges) | O(n + edges)

### scc | Strongly Connected Components (Kosaraju) | H | https://www.geeksforgeeks.org/problems/strongly-connected-components-kosarajus-algo/1
Q: In a directed graph, count the groups in which every node can reach every other node.
IN: n = 5, edges = [[1,0],[0,2],[2,1],[0,3],[3,4]]
OUT: 3
USE: Two DFS passes (Kosaraju)
WHY: If you turn all edges around, the groups stay the same, but the edges between groups point the other way. So a second DFS in the right order cannot leave its group.
HOW:
- First DFS: write down each node when it is finished.
- Turn all edges around.
- Second DFS: start with the node that finished last. Each start finds exactly one group.
CODE:
class Solution {
    public int countGroups(int n, int[][] edges) {
        List<List<Integer>> graph = new ArrayList<>(), reversed = new ArrayList<>();
        for (int i = 0; i < n; i++) { graph.add(new ArrayList<>()); reversed.add(new ArrayList<>()); }
        for (int[] e : edges) { graph.get(e[0]).add(e[1]); reversed.get(e[1]).add(e[0]); }
        //@ Finish order :: A node goes on the stack when everything it can reach is done. So a node of the "first" group ends up on top.
        Deque<Integer> finished = new ArrayDeque<>();
        boolean[] seen = new boolean[n];
        for (int i = 0; i < n; i++) if (!seen[i]) visit(graph, i, seen, finished);
        //~ "finish order" | finished | "-"
        //@ Second pass on the reversed graph :: Take nodes from the top of the stack. All new nodes that you reach form one group.
        int groups = 0;
        seen = new boolean[n];
        for (int node : finished) {
            if (seen[node]) continue;
            Deque<Integer> group = new ArrayDeque<>();
            visit(reversed, node, seen, group);
            groups++;
            //~ "start at " + node | group | groups
        }
        //@end
        return groups;
    }
    //@ The shared DFS :: Mark the node, visit all new neighbours, then push the node. Both passes use it.
    private void visit(List<List<Integer>> graph, int node, boolean[] seen, Deque<Integer> done) {
        seen[node] = true;
        for (int next : graph.get(node)) if (!seen[next]) visit(graph, next, seen, done);
        done.push(node);
    }
    //@end
}
DRY: step | nodes | groups
COST: O(n + edges) | O(n + edges)

### 797 | All Paths From Source to Target | M | all-paths-from-source-to-target
Q: The graph has directed edges and no cycles. Return all paths from node 0 to the last node.
IN: graph = [[1,2],[3],[3],[]]
OUT: [[0,1,3],[0,2,3]]
USE: DFS + backtracking
WHY: "All paths" means you must try every way. There is no cycle, so you need no visited marks.
HOW:
- Keep the current path in a list.
- At the last node, save a copy.
- After each neighbour, remove it from the path.
CODE:
class Solution {
    private final List<List<Integer>> res = new ArrayList<>();

    public List<List<Integer>> allPathsSourceTarget(int[][] graph) {
        visit(graph, 0, new ArrayList<>(List.of(0)));
        return res;
    }
    private void visit(int[][] graph, int node, List<Integer> path) {
        boolean end = node == graph.length - 1;
        //~ node | path | end ? "save" : "go on"
        if (end) { res.add(new ArrayList<>(path)); return; }
        for (int next : graph[node]) {
            path.add(next);
            visit(graph, next, path);
            path.remove(path.size() - 1);
        }
    }
}
DRY: node | path | action
COST: O(2ⁿ × n) | O(n) besides the result
`);
