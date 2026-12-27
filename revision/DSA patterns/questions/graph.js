questions(String.raw`
### 200
You get a map as a grid. **1** is land and **0** is water. Land cells that touch above, below, left or right belong to the same island. How many islands are there?
- Cells that touch only at a corner are **not** connected.
- Everything outside the map is water.
GET: ~grid~, a table of the characters "1" and "0".
RET: The number of islands.
WHY: The four 1s in the top left are one island. The 1 in the middle is the second, and the two 1s in the bottom right are the third.
EX: grid = [["1","0","1"]] => 2 :: Water stands between the two land cells.
MAX: Up to 300 rows and 300 columns.

### 547
There are n cities. Some are directly connected. If A is connected with B and B with C, then A and C belong together as well. Such a group is called a **province**. How many provinces are there?
- ~isConnected[i][j]~ is 1 if city i and city j are directly connected.
- A city without any connection is a province of its own.
GET: ~isConnected~, a table of n × n cells with 0 and 1.
RET: The number of provinces.
WHY: Cities 0 and 1 are connected. City 2 is alone. So there are 2 provinces.
EX: isConnected = [[1,0,0],[0,1,0],[0,0,1]] => 3 :: Each city is only connected with itself.
MAX: Up to 200 cities.

### 733
This is the paint bucket of a drawing program. You get a picture as a table of colours and click on one cell. That cell and all cells of the **same old colour** that are connected with it get the new colour.
- Connected means above, below, left or right, again and again from cell to cell.
GET: ~image~, the table, the row ~sr~ and the column ~sc~ of the click, and the new ~color~.
RET: The changed picture.
WHY: From the middle, all connected 1s become 2. The 1 in the bottom right touches them only at a corner, so it stays.
EX: image = [[0,0]], sr = 0, sc = 0, color = 0 => [[0,0]] :: The new colour is the old one. Nothing changes, and your code must not run forever.
MAX: Up to 50 rows and 50 columns.

### 695
You get a map as a grid of 1 (land) and 0 (water). An island is a group of land cells that touch above, below, left or right. How many cells does the **largest** island have?
- Return 0 if there is no land.
GET: ~grid~, a table of 0 and 1.
RET: The size of the largest island.
WHY: One island has 3 cells, the other one on the right has 2.
EX: grid = [[0,0]] => 0 :: Only water.
MAX: Up to 50 rows and 50 columns.

### 1971
You get a graph with n nodes. The edges can be used in **both directions**. Is there a way from the source to the destination?
GET: ~n~, the list ~edges~ with pairs of nodes, ~source~ and ~destination~.
RET: ~true~ or ~false~.
WHY: From 0 you reach only 1 and 2. The nodes 3, 4 and 5 form a separate group.
EX: n = 3, edges = [[0,1],[1,2],[2,0]], source = 0, destination = 2 => true :: There is even a direct edge.
MAX: Up to 200,000 nodes and 200,000 edges.

### 133
You get one node of a connected graph. Make a complete **copy** of the whole graph. Each node has a value and a list of its neighbours.
- The copy must consist only of **new** nodes with the same values and the same connections.
- The graph can contain circles. Your code must not run around in them forever.
GET: ~node~, one node of the graph, or ~null~ for an empty graph.
RET: The copy of that node.
WHY: The copy is again a square: 1 is connected with 2 and 4, 2 with 1 and 3, and so on.
EX: adjList = [[2],[1]] => [[2],[1]] :: Two nodes that point to each other. That is already a circle.
RUN: Node a = new Node(1), b = new Node(2); a.neighbors.add(b); b.neighbors.add(a); Node c = new Solution().cloneGraph(a), d = c.neighbors.get(0); return c != a && d != b && d.neighbors.get(0) == c ? "[[" + d.val + "],[" + c.val + "]]" : "wrong";
MAX: Up to 100 nodes, all with different values.

### 417
You get a map of heights on an island. The **Pacific** touches the top and the left edge, the **Atlantic** the bottom and the right edge. Rain flows to a neighbour (above, below, left, right) if that one is **equally high or lower**.
Find all cells from which water can reach **both** oceans.
GET: ~heights~, a table of heights.
RET: A list of [row, column].
WHY: From the 5 in the middle, at [2,2], water runs to both sides. The corners top right [0,4] and bottom left [4,0] touch both oceans directly.
EX: heights = [[1]] => [[0,0]] :: The only cell touches all four edges.
MAX: Up to 200 rows and 200 columns.

### 785
Can you colour the nodes of a graph with **two colours** so that every edge connects two **different** colours? Such a graph is called bipartite.
- The graph can consist of several separate parts.
GET: ~graph~, where ~graph[i]~ lists the neighbours of node i.
RET: ~true~ or ~false~.
WHY: Give 0 and 2 one colour, 1 and 3 the other one. Each edge connects two different colours.
EX: graph = [[1,2],[0,2],[0,1]] => false :: Three nodes that are all connected with each other. The third one always has a neighbour of its own colour.
MAX: Up to 100 nodes.

### 323
You get a graph with n nodes and edges that work in both directions. How many **separate parts** does it have? Nodes belong to the same part if there is a way between them.
- A node without edges is a part of its own.
GET: ~n~ and the list ~edges~.
RET: The number of parts.
WHY: 0, 1 and 2 hang together, and so do 3 and 4.
EX: n = 5, edges = [[0,1],[1,2],[2,3],[3,4]] => 1 :: All nodes form one chain.
MAX: Up to 2,000 nodes and 5,000 edges.

### 684
A tree is a graph in which everything is connected and there is **no circle**. Somebody took a tree with n nodes and added **one extra edge**, so now there is a circle. Which edge can you remove so that it is a tree again?
- If several edges are possible, return the one that comes **last** in the list.
GET: ~edges~, a list of n edges. The nodes are numbered from 1 to n.
RET: The edge to remove.
WHY: 1, 2 and 3 form a circle. Any of the three edges could go, and [2,3] is the last one in the list.
EX: edges = [[1,2],[2,3],[3,4],[1,4],[1,5]] => [1,4] :: The circle is 1, 2, 3, 4. The edge [1,5] comes later, but it is not part of the circle.
MAX: 3 to 1,000 nodes.

### cycle-undirected
You get a graph whose edges work in **both directions**. Does it contain a **circle**: a way that comes back to its start without using an edge twice?
- Going from A to B and straight back over the same edge does not count.
- The graph can consist of several parts.
GET: ~n~, the number of nodes, and the list ~edges~.
RET: ~true~ or ~false~.
WHY: 1 → 2 → 3 → 1 is a circle.
EX: n = 3, edges = [[0,1],[1,2]] => false :: A chain has no circle.
MAX: Each node and each edge should be looked at only once: O(n + e).

### scc
In this graph the edges are **one-way streets**. Two nodes belong to the same group if you can get from the first to the second **and back again**. How many such groups are there?
- Such a group is called a strongly connected component.
- A node that nobody can come back to is a group of its own.
GET: ~n~, the number of nodes, and ~edges~, where [a, b] means from a to b.
RET: The number of groups.
WHY: 0 → 2 → 1 → 0 is a circle, so these three are one group. From 3 and 4 there is no way back, so each of them is alone.
EX: n = 2, edges = [[0,1]] => 2 :: You can go from 0 to 1, but not back.
MAX: Checking every pair is too slow for large graphs. O(n + e) is possible.

### 797
You get a graph of one-way streets **without circles**. The nodes are 0 to n - 1. Find **all ways** from node 0 to the last node n - 1.
- The order of the ways does not matter.
GET: ~graph~, where ~graph[i]~ lists the nodes you can go to from i.
RET: A list of all ways. Each way is a list of nodes.
WHY: From 0 you can go over 1 or over 2, and both lead to 3.
EX: graph = [[1],[]] => [[0,1]] :: There is only one step.
MAX: 2 to 15 nodes. There can be thousands of ways.
`);
