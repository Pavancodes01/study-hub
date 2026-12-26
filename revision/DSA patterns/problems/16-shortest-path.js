section('shortest-path', 'Shortest Path and Dijkstra', {
  intro: 'Dijkstra always continues with the node that is cheapest to reach so far. When a node comes out of the heap, its cost is final, because every other way is already more expensive. This needs edge costs that are not negative.',
  clues: [['Every step costs the same', 'Plain BFS is enough'], ['Different costs, none negative', 'Dijkstra with a min-heap'], ['Negative costs, or a limit on the number of edges', 'Bellman-Ford'], ['Distances between all pairs, small n', 'Floyd-Warshall'], ['Make the worst step as good as possible', 'Dijkstra with max or min instead of a sum']]
}, String.raw`
### dijkstra | Dijkstra's Algorithm | M | https://www.geeksforgeeks.org/problems/implementing-dijkstra-set-1-adjacency-matrix/1
Q: Find the shortest distance from the source to every node. The edges go in both directions and no cost is negative.
IN: n = 5, edges = [[0,1,4],[0,2,1],[2,1,2],[1,3,1],[2,3,5]], source = 0
OUT: [0,3,1,4,∞]
USE: Dijkstra
WHY: Different costs, none negative, one source. This is the basic form of all problems in this section.
HOW:
- All distances start at ∞, the source at 0.
- Take the node with the smallest distance from the heap.
- For each neighbour: is the way through this node shorter? Then save it and add it to the heap.
- Skip old heap entries that are worse than the saved distance.
CODE:
class Solution {
    public int[] shortest(int n, int[][] edges, int source) {
        //@ Build the graph :: For each node, a list of {neighbour, cost}.
        List<List<int[]>> graph = new ArrayList<>();
        for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
        for (int[] e : edges) {
            graph.get(e[0]).add(new int[]{e[1], e[2]});
            graph.get(e[1]).add(new int[]{e[0], e[2]});
        }
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[source] = 0;
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));   // {node, distance}
        heap.add(new int[]{source, 0});
        while (!heap.isEmpty()) {
            //@ Take the nearest node :: A node can be in the heap several times. Only the entry that equals dist is still valid.
            int[] cur = heap.poll();
            if (cur[1] > dist[cur[0]]) continue;
            //@ Improve the neighbours :: If the way through this node is shorter, save it and put the neighbour in the heap.
            for (int[] e : graph.get(cur[0])) {
                int d = cur[1] + e[1];
                if (d < dist[e[0]]) {
                    dist[e[0]] = d;
                    heap.add(new int[]{e[0], d});
                }
            }
            //@end
            //~ cur[0] | cur[1] | dist | heap
        }
        return dist;
    }
}
DRY: node | final distance | distances | heap {node, distance}
COST: O(E log V) | O(V + E)

### bellman-ford | Bellman-Ford Algorithm | M | https://www.geeksforgeeks.org/problems/distance-from-the-source-bellman-ford-algorithm/1
Q: Find the shortest distance from the source to every node. Costs can be negative. Return [-1] if there is a cycle with a negative sum.
IN: n = 4, edges = [[0,1,4],[0,2,5],[2,1,-3],[1,3,2]], source = 0
OUT: [0,2,5,4]
USE: Bellman-Ford
WHY: Negative costs break Dijkstra: a node that looks final can still get cheaper. So check all edges again and again.
HOW:
- A shortest path has at most n − 1 edges. So go through all edges n − 1 times.
- For each edge: is the way over it shorter? Then save it.
- If one more round still improves something, there is a negative cycle.
CODE:
class Solution {
    public int[] bellmanFord(int n, int[][] edges, int source) {
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[source] = 0;
        for (int round = 1; round <= n; round++) {
            boolean changed = false;
            for (int[] e : edges) {
                if (dist[e[0]] != Integer.MAX_VALUE && dist[e[0]] + e[2] < dist[e[1]]) {
                    dist[e[1]] = dist[e[0]] + e[2];
                    changed = true;
                }
            }
            //~ round | dist | changed ? "yes" : "no, stop"
            if (!changed) return dist;
        }
        return new int[]{-1};                          // still changing in round n
    }
}
DRY: round | distances | changed?
COST: O(V × E) | O(V)

### 743 | hub
Q: A signal starts at one node. After how much time have all nodes received it?
WHY: One source, different positive times: Dijkstra. The answer is the largest of the shortest distances.

### 1631 | Path With Minimum Effort | M | path-with-minimum-effort
Q: Walk from the top left to the bottom right. The effort of a path is its largest height difference between two steps. Find the smallest effort.
IN: heights = [[1,2,2],[3,8,2],[5,3,5]]
OUT: 2
USE: Dijkstra with max instead of a sum
WHY: "Make the worst step as small as possible." The cost of a path only grows when you go on, and that is all Dijkstra needs.
HOW:
- The cost of a cell is the largest step on the best way to it.
- New cost = max(cost so far, height difference of this step).
- When the target comes out of the heap, return its cost.
CODE:
class Solution {
    public int minimumEffortPath(int[][] heights) {
        int m = heights.length, n = heights[0].length;
        int[][] best = new int[m][n];
        for (int[] row : best) Arrays.fill(row, Integer.MAX_VALUE);
        best[0][0] = 0;
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[2], b[2]));   // {row, col, effort}
        heap.add(new int[]{0, 0, 0});
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (true) {
            int[] cur = heap.poll();
            if (cur[2] > best[cur[0]][cur[1]]) continue;
            //~ cur[0] + ", " + cur[1] | cur[2] | best
            if (cur[0] == m - 1 && cur[1] == n - 1) return cur[2];
            for (int[] d : dirs) {
                int r = cur[0] + d[0], c = cur[1] + d[1];
                if (r < 0 || c < 0 || r == m || c == n) continue;
                int effort = Math.max(cur[2], Math.abs(heights[r][c] - heights[cur[0]][cur[1]]));
                if (effort < best[r][c]) { best[r][c] = effort; heap.add(new int[]{r, c, effort}); }
            }
        }
    }
}
DRY: cell | effort | best so far
COST: O(m × n × log(m × n)) | O(m × n)

### 787 | hub
Q: Find the cheapest flight with at most k stops.
WHY: The limit on the number of edges is the special part. Bellman-Ford in rounds fits exactly: after round i you know the best prices with at most i flights.

### 505 | The Maze II | M | the-maze-ii
Q: A ball rolls in one direction until it hits a wall. What is the shortest distance from the start to a stop at the destination? Return −1 if it cannot stop there.
IN: maze = [[0,0,1,0,0],[0,0,0,0,0],[0,0,0,1,0],[1,1,0,1,1],[0,0,0,0,0]], start = [0,4], destination = [4,4]
OUT: 12
USE: Dijkstra, a step is one full roll
WHY: The ball can only stop at walls. So a node is a stopping place, and an edge is a roll with its length as the cost.
HOW:
- From a stopping place, roll in each direction until the next cell is a wall. Count the cells.
- If the new place is reached by a shorter way, save it.
- When the destination comes out of the heap, return its distance.
CODE:
class Solution {
    public int shortestDistance(int[][] maze, int[] start, int[] destination) {
        int m = maze.length, n = maze[0].length;
        int[][] dist = new int[m][n];
        for (int[] row : dist) Arrays.fill(row, Integer.MAX_VALUE);
        dist[start[0]][start[1]] = 0;
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[2], b[2]));
        heap.add(new int[]{start[0], start[1], 0});
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!heap.isEmpty()) {
            int[] cur = heap.poll();
            if (cur[2] > dist[cur[0]][cur[1]]) continue;
            //~ cur[0] + ", " + cur[1] | cur[2] | heap
            if (cur[0] == destination[0] && cur[1] == destination[1]) return cur[2];
            for (int[] d : dirs) {
                //@ Roll until a wall :: Look one cell ahead. Stop before a wall or the edge of the maze, and count the cells.
                int r = cur[0], c = cur[1], len = cur[2];
                while (r + d[0] >= 0 && c + d[1] >= 0 && r + d[0] < m && c + d[1] < n && maze[r + d[0]][c + d[1]] == 0) {
                    r += d[0];
                    c += d[1];
                    len++;
                }
                //@ Normal Dijkstra step :: Only the stopping place counts as a node. The cells in between do not.
                if (len < dist[r][c]) { dist[r][c] = len; heap.add(new int[]{r, c, len}); }
                //@end
            }
        }
        return -1;
    }
}
DRY: stop at | distance | heap {row, col, distance}
COST: O(m × n × (max(m, n) + log(m × n))) | O(m × n)

### 1928 | Minimum Cost to Reach Destination in Time | H | minimum-cost-to-reach-destination-in-time
Q: Each road takes some minutes and each city charges a fee. Go from city 0 to the last city within maxTime and pay as little as possible. Return −1 if it is not possible.
IN: maxTime = 30, edges = [[0,1,10],[1,2,10],[2,5,10],[0,3,1],[3,4,10],[4,5,15]], passingFees = [5,1,2,20,20,3]
OUT: 11
USE: Dijkstra on the fee, with a time limit
WHY: Two numbers matter: fee and time. The fee is what you minimize, so the heap sorts by fee. Time is only a limit.
HOW:
- Take the state with the smallest fee from the heap.
- A city can be worth visiting again, but only if you arrive earlier than all times before. An earlier visit was cheaper, so a later one must be faster.
- When the last city comes out, its fee is the answer.
CODE:
class Solution {
    public int minCost(int maxTime, int[][] edges, int[] passingFees) {
        int n = passingFees.length;
        List<List<int[]>> graph = new ArrayList<>();
        for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
        for (int[] e : edges) {
            graph.get(e[0]).add(new int[]{e[1], e[2]});
            graph.get(e[1]).add(new int[]{e[0], e[2]});
        }
        //@ Sort by fee, remember the fastest time :: The heap gives states from cheap to expensive. fastest[city] is the shortest time of all states that came out for this city.
        int[] fastest = new int[n];
        Arrays.fill(fastest, Integer.MAX_VALUE);
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));   // {city, fee, time}
        heap.add(new int[]{0, passingFees[0], 0});
        while (!heap.isEmpty()) {
            int[] cur = heap.poll();
            //@ Drop useless states :: This state costs at least as much as earlier ones for the same city. If it is not faster either, it cannot help.
            if (cur[2] >= fastest[cur[0]]) continue;
            fastest[cur[0]] = cur[2];
            //~ cur[0] | cur[1] | cur[2] | heap
            if (cur[0] == n - 1) return cur[1];
            //@ Drive on :: Add the fee of the next city. Do not go on if the time limit is broken.
            for (int[] e : graph.get(cur[0])) {
                int time = cur[2] + e[1];
                if (time <= maxTime) heap.add(new int[]{e[0], cur[1] + passingFees[e[0]], time});
            }
            //@end
        }
        return -1;
    }
}
DRY: city | fee | time | heap {city, fee, time}
COST: O(maxTime × E × log(maxTime × E)) | O(maxTime × E)

### 1334 | Find the City With the Smallest Number of Neighbors at a Threshold Distance | M | find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance
Q: For each city, count the other cities within the given distance. Return the city with the smallest count. If several have it, return the largest number.
IN: n = 4, edges = [[0,1,3],[1,2,1],[1,3,4],[2,3,1]], distanceThreshold = 4
OUT: 3
USE: Floyd-Warshall (all pairs)
WHY: You need distances between all pairs and n is at most 100. Three short loops are the easiest way.
HOW:
- Start with the direct roads.
- Allow one more city k as a stop in between, and check if any pair gets shorter.
- Count the near cities of each city. With <=, a later city wins a tie.
CODE:
class Solution {
    public int findTheCity(int n, int[][] edges, int distanceThreshold) {
        int[][] dist = new int[n][n];
        for (int[] row : dist) Arrays.fill(row, 1_000_000);
        for (int i = 0; i < n; i++) dist[i][i] = 0;
        for (int[] e : edges) dist[e[0]][e[1]] = dist[e[1]][e[0]] = e[2];
        for (int k = 0; k < n; k++)
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++) dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j]);
        int best = -1, fewest = n;
        for (int i = 0; i < n; i++) {
            int near = 0;
            for (int j = 0; j < n; j++) if (i != j && dist[i][j] <= distanceThreshold) near++;
            if (near <= fewest) { fewest = near; best = i; }
            //~ i | dist[i] | near | best
        }
        return best;
    }
}
DRY: city | distances | near cities | best city
COST: O(n³) | O(n²)

### 1986 | Minimum Number of Work Sessions to Finish the Tasks | M | minimum-number-of-work-sessions-to-finish-the-tasks
Q: A session has sessionTime hours. A task must be finished inside one session. What is the smallest number of sessions for all tasks?
IN: tasks = [1,2,3], sessionTime = 3
OUT: 2
USE: Bitmask DP
WHY: There are at most 14 tasks, and that small number is the sign for bitmasks. A bitmask says which tasks are done. The list files it under Dijkstra, but DP over the sets is the direct way.
HOW:
- For each set of done tasks, keep the best state: fewest sessions, then the least time used in the last one.
- Add one more task: it goes into the last session if it fits, otherwise into a new one.
- The state for the full set is the answer.
CODE:
class Solution {
    public int minSessions(int[] tasks, int sessionTime) {
        //@ The state :: For the set "mask": how many sessions are open, and how much time the last one has used. Fewer sessions is better, then less time.
        int n = tasks.length, full = (1 << n) - 1;
        int[] sessions = new int[full + 1], used = new int[full + 1];
        Arrays.fill(sessions, Integer.MAX_VALUE);
        sessions[0] = 1;
        //@ Add one task :: If it fits, the last session gets longer. Otherwise open a new one. Keep the result if it is better.
        for (int mask = 0; mask < full; mask++) {
            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) != 0) continue;
                boolean fits = used[mask] + tasks[i] <= sessionTime;
                int s = fits ? sessions[mask] : sessions[mask] + 1;
                int u = fits ? used[mask] + tasks[i] : tasks[i];
                int next = mask | (1 << i);
                if (s < sessions[next] || (s == sessions[next] && u < used[next])) {
                    sessions[next] = s;
                    used[next] = u;
                    //~ Integer.toBinaryString(mask + 8).substring(1) | tasks[i] | Integer.toBinaryString(next + 8).substring(1) | s | u
                }
            }
        }
        //@end
        return sessions[full];
    }
}
DRY: tasks done (bits) | add task | new set | sessions | time in last
COST: O(2ⁿ × n) | O(2ⁿ)

### 786 | K-th Smallest Prime Fraction | M | k-th-smallest-prime-fraction
Q: The sorted array has 1 and prime numbers. Look at all fractions arr[i] / arr[j] with i < j. Return the k-th smallest one.
IN: arr = [1,2,3,5], k = 3
OUT: [2,5]
USE: Merge k sorted lists with a heap
WHY: For a fixed bottom number, the fractions grow with the top number. So each bottom number gives a sorted list, and you merge these lists.
HOW:
- For each bottom number, start with the smallest top number, 1.
- Take the smallest fraction from the heap and add the next top number for the same bottom.
- The k-th one you take is the answer.
CODE:
class Solution {
    public int[] kthSmallestPrimeFraction(int[] arr, int k) {
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) ->
            Integer.compare(arr[a[0]] * arr[b[1]], arr[b[0]] * arr[a[1]]));   // compare a/b without decimals
        for (int j = 1; j < arr.length; j++) heap.add(new int[]{0, j});
        while (true) {
            int[] f = heap.poll();
            k--;
            //~ arr[f[0]] + "/" + arr[f[1]] | k
            if (k == 0) return new int[]{arr[f[0]], arr[f[1]]};
            if (f[0] + 1 < f[1]) heap.add(new int[]{f[0] + 1, f[1]});
        }
    }
}
DRY: smallest fraction | k left
COST: O((n + k) log n) | O(n)

### 2812 | Find the Safest Path in a Grid | M | find-the-safest-path-in-a-grid
Q: Some cells have thieves (1). The safety of a path is its smallest distance to any thief. Find the best safety from the top left to the bottom right.
IN: grid = [[0,0,1],[0,0,0],[0,0,0]]
OUT: 2
USE: Multi-source BFS + Dijkstra with min
WHY: These are two known problems in a row. First: distance to the nearest thief for every cell (Walls and Gates). Second: the path whose worst cell is as good as possible (Minimum Effort).
HOW:
- Start a BFS from all thieves. It gives each cell its distance to the nearest thief.
- Walk with a max-heap: always continue at the safest cell.
- The safety of a path is the minimum of its cells.
CODE:
class Solution {
    private static final int[][] DIRS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    public int maximumSafenessFactor(List<List<Integer>> grid) {
        int n = grid.size();
        //@ Distance to the nearest thief :: Put all thieves in the queue first. The first wave that reaches a cell comes from the nearest thief.
        int[][] safe = new int[n][n];
        Queue<int[]> queue = new ArrayDeque<>();
        for (int r = 0; r < n; r++)
            for (int c = 0; c < n; c++) {
                safe[r][c] = grid.get(r).get(c) == 1 ? 0 : -1;
                if (safe[r][c] == 0) queue.add(new int[]{r, c});
            }
        while (!queue.isEmpty()) {
            int[] cur = queue.poll();
            for (int[] d : DIRS) {
                int r = cur[0] + d[0], c = cur[1] + d[1];
                if (r < 0 || c < 0 || r == n || c == n || safe[r][c] != -1) continue;
                safe[r][c] = safe[cur[0]][cur[1]] + 1;
                queue.add(new int[]{r, c});
            }
        }
        //~ "distances ready" | safe | "-"
        //@ Safest path :: The heap gives the cell with the best safety. Going on can only keep the value or make it smaller.
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(b[2], a[2]));   // {row, col, safety}
        boolean[][] seen = new boolean[n][n];
        heap.add(new int[]{0, 0, safe[0][0]});
        seen[0][0] = true;
        while (true) {
            int[] cur = heap.poll();
            //~ "at " + cur[0] + ", " + cur[1] | heap | cur[2]
            if (cur[0] == n - 1 && cur[1] == n - 1) return cur[2];
            for (int[] d : DIRS) {
                int r = cur[0] + d[0], c = cur[1] + d[1];
                if (r < 0 || c < 0 || r == n || c == n || seen[r][c]) continue;
                seen[r][c] = true;
                heap.add(new int[]{r, c, Math.min(cur[2], safe[r][c])});
            }
        }
        //@end
    }
}
DRY: step | distances, then heap {row, col, safety} | path safety
COST: O(n² log n) | O(n²)

### 1976 | Number of Ways to Arrive at Destination | M | number-of-ways-to-arrive-at-destination
Q: In how many ways can you travel from node 0 to node n − 1 in the shortest possible time? Return it modulo 1,000,000,007.
IN: n = 7, roads = [[0,6,7],[0,1,2],[1,2,3],[1,3,3],[6,3,3],[3,5,1],[6,5,1],[2,5,1],[0,4,5],[4,6,2]]
OUT: 4
USE: Dijkstra + counting
WHY: Shortest time is Dijkstra. While you improve distances, you can also count how many ways give the same shortest distance.
HOW:
- Shorter way found: save the distance and copy the number of ways.
- Equal way found: add the number of ways.
- The answer is the number of ways at the last node.
CODE:
class Solution {
    public int countPaths(int n, int[][] roads) {
        List<List<int[]>> graph = new ArrayList<>();
        for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
        for (int[] e : roads) {
            graph.get(e[0]).add(new int[]{e[1], e[2]});
            graph.get(e[1]).add(new int[]{e[0], e[2]});
        }
        long[] dist = new long[n], ways = new long[n];
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[0] = 0;
        ways[0] = 1;
        PriorityQueue<long[]> heap = new PriorityQueue<>((a, b) -> Long.compare(a[1], b[1]));   // {node, time}
        heap.add(new long[]{0, 0});
        while (!heap.isEmpty()) {
            long[] cur = heap.poll();
            int node = (int) cur[0];
            if (cur[1] > dist[node]) continue;
            for (int[] e : graph.get(node)) {
                long t = cur[1] + e[1];
                if (t < dist[e[0]]) {
                    dist[e[0]] = t;
                    ways[e[0]] = ways[node];
                    heap.add(new long[]{e[0], t});
                } else if (t == dist[e[0]]) {
                    ways[e[0]] = (ways[e[0]] + ways[node]) % 1_000_000_007;
                }
            }
            //~ node | cur[1] | dist | ways
        }
        return (int) ways[n - 1];
    }
}
DRY: node | time | shortest times | ways
COST: O(E log V) | O(V + E)

### 2814 | Minimum Time Takes to Reach Destination Without Drowning | H | minimum-time-takes-to-reach-destination-without-drowning
AKA: Minimum Time to Reach Destination Without Drowning
Q: You start at S and want to reach D. Water (*) spreads by one cell each second, and stones (X) stop you and the water. You may not enter a cell that is flooded at that moment. D never gets flooded. What is the shortest time, or −1?
IN: land = [["D",".","*"],[".",".","."],[".","S","."]]
OUT: 3
USE: Two BFS runs: water first, then you
WHY: Every step takes one second, so BFS is enough. The water does not depend on you, so you can calculate its times first.
HOW:
- BFS from all water cells: at which second does each cell get flooded?
- BFS from S: you may enter a cell only if you arrive before the water.
- The first time you reach D is the answer.
CODE:
class Solution {
    private static final int[][] DIRS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    public int minimumSeconds(List<List<String>> land) {
        int m = land.size(), n = land.get(0).size();
        //@ When does the water arrive? :: Multi-source BFS from every water cell. Water does not go through stones or into D.
        int[][] flood = times(land, m, n, "*", null);
        //~ "water times" | flood
        //@ Walk before the water :: The same BFS from S. A cell is allowed only if your time is smaller than its flood time.
        int[][] walk = times(land, m, n, "S", flood);
        //~ "your times" | walk
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (land.get(r).get(c).equals("D")) return walk[r][c] == Integer.MAX_VALUE ? -1 : walk[r][c];
        //@end
        return -1;
    }
    //@ One BFS for both :: flood is null for the water run. Then D is closed and there is no time limit.
    private int[][] times(List<List<String>> land, int m, int n, String from, int[][] flood) {
        int[][] time = new int[m][n];
        Queue<int[]> queue = new ArrayDeque<>();
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                boolean start = land.get(r).get(c).equals(from);
                time[r][c] = start ? 0 : Integer.MAX_VALUE;
                if (start) queue.add(new int[]{r, c});
            }
        while (!queue.isEmpty()) {
            int[] cur = queue.poll();
            int t = time[cur[0]][cur[1]] + 1;
            for (int[] d : DIRS) {
                int r = cur[0] + d[0], c = cur[1] + d[1];
                if (r < 0 || c < 0 || r == m || c == n || time[r][c] != Integer.MAX_VALUE) continue;
                String cell = land.get(r).get(c);
                if (cell.equals("X") || (flood == null && cell.equals("D"))) continue;
                if (flood != null && t >= flood[r][c]) continue;
                time[r][c] = t;
                queue.add(new int[]{r, c});
            }
        }
        return time;
    }
    //@end
}
DRY: step | time for each cell
COST: O(m × n) | O(m × n)
`);
