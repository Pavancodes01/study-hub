questions(String.raw`
### dijkstra
You get a graph in which every edge has a **cost**, for example a length in kilometres. Find the cheapest way from the source to **every** node.
- The edges work in both directions.
- No cost is negative. Dijkstra's algorithm needs that.
- A node that cannot be reached gets infinity (∞).
GET: ~n~, the number of nodes, ~edges~ as [a, b, cost], and ~source~.
RET: One number per node: the smallest total cost from the source.
WHY: To node 1 the direct way costs 4, but over node 2 it costs only 1 + 2 = 3. Nothing leads to node 4.
EX: n = 2, edges = [[0,1,7]], source = 1 => [7,0] :: The edge works in both directions, so you also get from 1 to 0.
MAX: Good for large graphs: about O(e · log n).

### bellman-ford
Find the cheapest way from the source to every node, but this time a cost can be **negative**. The edges are one-way streets.
- If there is a circle whose costs add up to less than 0, you could run around in it and get cheaper forever. Then return [-1].
GET: ~n~, the number of nodes, ~edges~ as [from, to, cost], and ~source~.
RET: One number per node, or [-1].
WHY: To node 1 the direct way costs 4. Over node 2 it costs 5 - 3 = 2. From there 2 more lead to node 3, together 4.
EX: n = 2, edges = [[0,1,1],[1,0,-2]], source = 0 => [-1] :: One round costs 1 - 2 = -1. Each round makes it cheaper.
MAX: It needs O(n · e) steps, so it is slower than Dijkstra. Use it only when costs can be negative.

### 743
A signal starts at node ~k~ and spreads through a network. Each connection is a one-way street and takes some time. When has the signal reached **all** nodes?
- The signal runs along all connections at the same time.
- Return -1 if some node is never reached.
GET: ~times~ as [from, to, time], ~n~, the number of nodes (numbered from 1), and the start ~k~.
RET: The time at which the last node gets the signal, or -1.
WHY: From 2 it reaches 1 and 3 after 1. From 3 it reaches 4 after 1 more. So the last one gets it at 2.
EX: times = [[1,2,1]], n = 2, k = 2 => -1 :: The connection leads from 1 to 2, not back.
MAX: Up to 100 nodes and 6,000 connections.

### 1631
You hike over a map of heights from the **top left** to the **bottom right**. You can go up, down, left and right. The effort of a way is the **largest single height difference** between two neighbouring cells on it, not the sum. Find the way with the smallest effort.
GET: ~heights~, a table of heights.
RET: The smallest possible effort.
WHY: 1 → 3 → 5 → 3 → 5 has only steps of 2. The way along the top, 1 → 2 → 2 → 2 → 5, has a step of 3.
EX: heights = [[1,2,3],[3,8,4],[5,3,5]] => 1 :: 1 → 2 → 3 → 4 → 5 never has a step larger than 1.
MAX: Up to 100 rows and 100 columns.

### 787
You want to fly from one city to another as cheaply as possible, but with **at most ~k~ stops** in between. Each flight goes in one direction and has a price.
- k stops mean at most k + 1 flights.
- Return -1 if there is no such connection.
GET: ~n~ cities, ~flights~ as [from, to, price], the start ~src~, the destination ~dst~ and ~k~.
RET: The cheapest price, or -1.
WHY: 0 → 1 → 3 costs 700 with one stop. 0 → 1 → 2 → 3 would cost only 400, but that has two stops.
EX: n = 3, flights = [[0,1,100],[1,2,100],[0,2,500]], src = 0, dst = 2, k = 0 => 500 :: Without a stop only the direct flight is left.
MAX: Up to 100 cities.

### 505
A ball lies in a maze with walls (1) and free cells (0). When you push it up, down, left or right, it rolls **until it hits a wall**. Only then can you push it in a new direction. How far does it roll at least until it **stops** at the destination?
- Count the cells it rolls over. The start does not count.
- Rolling over the destination is not enough. It has to stop there.
- The edge of the maze is a wall too. Return -1 if it is not possible.
GET: ~maze~, the ~start~ and the ~destination~ as [row, column].
RET: The shortest distance, or -1.
WHY: left, down, left, down, right, down, right: 1 + 1 + 3 + 1 + 2 + 2 + 2 = 12.
EX: maze = [[0,0,0]], start = [0,0], destination = [0,1] => -1 :: The ball rolls through to the right edge. It cannot stop in the middle.
MAX: Up to 100 rows and 100 columns.

### 1928
You drive from city 0 to the last city. Each road takes some **minutes**, and each city you pass costs a **fee**, the start and the end too. You have at most ~maxTime~ minutes. How little can you pay?
- The roads work in both directions. Two cities can have several roads with different times.
- Return -1 if you cannot make it in time.
GET: ~maxTime~, ~edges~ as [city, city, minutes], and ~passingFees~, one fee per city.
RET: The smallest sum of fees, or -1.
WHY: 0 → 1 → 2 → 5 takes exactly 30 minutes and costs 5 + 1 + 2 + 3 = 11.
EX: maxTime = 29, edges = [[0,1,10],[1,2,10],[2,5,10],[0,3,1],[3,4,10],[4,5,15]], passingFees = [5,1,2,20,20,3] => 48 :: One minute less, and the cheap way is too slow. 0 → 3 → 4 → 5 takes 26 minutes and costs 5 + 20 + 20 + 3.
MAX: Up to 1,000 minutes and 1,000 cities.

### 1334
You get cities and roads with distances. For each city, count how many other cities can be reached within the **distance threshold**. Return the city with the **smallest** count.
- The roads work in both directions, and a way can go over several cities.
- If several cities have the same count, return the one with the **largest number**.
GET: ~n~, ~edges~ as [city, city, distance], and ~distanceThreshold~.
RET: The number of the city.
WHY: City 0 reaches 1 and 2. City 3 reaches 2 and 1. Both have two cities, and the others have three. 3 is the larger number.
EX: n = 2, edges = [[0,1,5]], distanceThreshold = 2 => 1 :: The road is too long for both. Both count 0, so the larger number wins.
MAX: Up to 100 cities.

### 1986
You have several tasks and know how many hours each one takes. You work in sessions of at most ~sessionTime~ hours. Each task must be **finished within one session**. How many sessions do you need at least?
- You may do the tasks in any order, and several in one session.
GET: ~tasks~, the hours, and ~sessionTime~.
RET: The smallest number of sessions.
WHY: 1 + 2 = 3 hours fit into the first session. The task with 3 hours needs a second one.
EX: tasks = [3,1,3,1,1], sessionTime = 8 => 2 :: All tasks take 9 hours together, so one session is not enough. For example 3 + 3 + 1 + 1 and then 1.
MAX: Up to 14 tasks. That is small enough to look at every set of tasks.

### 786
You get a sorted array that contains 1 and some prime numbers. Build all fractions with a **smaller number on top and a larger one below**. Sort them by size. Which one is the ~k~-th smallest?
GET: ~arr~, the sorted array, and ~k~, counted from 1.
RET: [top, bottom] of the fraction.
WHY: In order: 1/5, 1/3, 2/5, 1/2, 3/5, 2/3. The third one is 2/5.
EX: arr = [1,7], k = 1 => [1,7] :: There is only one fraction.
MAX: Up to 1,000 numbers. That makes about 500,000 fractions.

### 2812
You get a square grid. **1** is a thief and 0 is a free cell. You walk from the top left to the bottom right (up, down, left, right). The **safety** of a way is the smallest distance that any of its cells has to any thief. How safe can a way be at best?
- Distance means steps: difference of the rows plus difference of the columns.
- You may walk over a cell with a thief, but then the safety is 0.
GET: ~grid~, a table of n × n cells with 0 and 1.
RET: The best possible safety.
WHY: Go down the left side and then along the bottom. The start and the end are both 2 steps away from the thief, and no cell on the way is closer.
EX: grid = [[1,0],[0,0]] => 0 :: The thief stands on the start itself.
MAX: Up to 400 rows and columns.

### 1976
You want to go from crossing 0 to crossing n - 1 in the **shortest possible time**. In **how many different ways** can you do that?
- The roads work in both directions.
- The count can get very large. Return the rest after dividing it by 1,000,000,007.
GET: ~n~ crossings and ~roads~ as [crossing, crossing, minutes].
RET: The number of fastest ways.
WHY: The shortest time is 7 minutes. Four ways reach it: 0→6, 0→4→6, 0→1→2→5→6 and 0→1→3→5→6.
EX: n = 2, roads = [[1,0,10]] => 1 :: There is only one road.
MAX: Up to 200 crossings.

### 2814
You stand at **S** and want to reach your house **D** on a grid. ~*~ is water, ~X~ is stone and ~.~ is free. Each second you go one step (up, down, left, right). In the same second the water spreads to all free neighbours. How many seconds do you need at least?
- You may not step on stone, and not on a cell that is **flooded in that same second**.
- The water floods neither stone nor your house.
- Return -1 if it is not possible.
GET: ~land~, a table of these signs.
RET: The smallest number of seconds, or -1.
WHY: Go up, left, up, or left, up, up. Both take 3 steps, and the water comes too late.
EX: land = [["D","X","*"],[".",".","."],[".",".","S"]] => -1 :: Every way is flooded before you get through.
MAX: Up to 100 rows and 100 columns.
`);
