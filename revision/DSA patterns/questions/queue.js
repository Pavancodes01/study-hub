questions(String.raw`
### 232
Build a **queue** (first in, first out), but use only **stacks** (last in, first out) inside.
- You may only use the normal stack methods: put on top, look at or take the top, size, and empty.
- Averaged over many calls, each method should be O(1).
GET: Calls of ~push(x)~, ~pop()~, ~peek()~ and ~empty()~.
RET: ~pop~ and ~peek~ return the value that has waited longest.
WHY: 1 was added first, so peek and pop return 1. Then the 3 is added, but the 2 has waited longer.
EX: push(7), pop(), empty() => [7,true] :: The only value is removed, and then the queue is empty.
RUN: MyQueue q = new MyQueue(); q.push(7); return List.of(q.pop(), q.empty());
MAX: Up to 100 calls. ~pop~ and ~peek~ are never called on an empty queue.

### 933
Count the requests of the **last 3000 milliseconds**. Each call ~ping(t)~ says: a new request comes in at time t. Return how many requests came between t - 3000 and t, both included.
- The new request counts too.
- The times always go up.
GET: Calls of ~ping(t)~.
RET: The count for each call.
WHY: At 3002 only requests from 2 on count. The one at 1 is too old, so 3 are left: 100, 3001 and 3002.
EX: ping(5), ping(4000) => [1,1] :: At 4000 the request at 5 is long gone.
RUN: RecentCounter r = new RecentCounter(); return List.of(r.ping(5), r.ping(4000));
MAX: Up to 10,000 calls.

### 346
Numbers come in one after another. After each one, return the average of the **last ~size~ numbers**.
- As long as fewer numbers came in, take the average of those that are there.
GET: ~size~ when the object is created, then calls of ~next(val)~.
RET: The average after each call, as a decimal number.
WHY: 1, then (1 + 10) / 2 = 5.5, then 14 / 3 = 4.67. With the 5 the oldest number, 1, drops out: (10 + 3 + 5) / 3 = 6.
EX: size = 1, next(4), next(8) => [4.0,8.0] :: Only the newest number counts.
RUN: MovingAverage m = new MovingAverage(1); return List.of(m.next(4), m.next(8));
MAX: ~size~ up to 1,000 and up to 10,000 calls.

### 622
Build a queue with a **fixed number of places**. When the end is reached, it goes on at the front again, if places are free there. So no place is wasted.
- ~enQueue~ adds a value, ~deQueue~ removes the oldest one. Both return ~false~ if it is not possible.
- ~Front~ and ~Rear~ return the oldest and the newest value, or -1 if the queue is empty.
- Do not use the queue of the library.
GET: The size ~k~, then calls of the methods.
RET: One answer per call.
WHY: Three values fit, so the fourth enQueue returns false. After one deQueue there is room for the 4. The oldest value is 2, the newest is 4.
EX: size = 1, enQueue(6), enQueue(7), Front(), deQueue(), Front() => [true,false,6,true,-1] :: There is only one place. At the end the queue is empty, so Front returns -1.
RUN: MyCircularQueue q = new MyCircularQueue(1); return List.of(q.enQueue(6), q.enQueue(7), q.Front(), q.deQueue(), q.Front());
MAX: Size up to 1,000 and up to 3,000 calls.

### 649
In a senate sit members of two parties: R (Radiant) and D (Dire). They act **in order**, round after round. When it is your turn, you **ban one senator** of the other party. A banned senator never acts again. If only one party is left, it wins.
Everybody plays as cleverly as possible. Which party wins?
- The clever move is to ban the opponent who would act next.
GET: ~senate~, a text of R and D in the order in which they act.
RET: "Radiant" or "Dire".
WHY: R bans the first D. Then the second D bans the R. Only a D is left.
EX: senate = "RD" => "Radiant" :: R acts first and bans the only D.
MAX: 1 to 10,000 senators.

### 950
You have a deck of cards with different numbers. You play it like this: **show** the top card and put it aside, then put the **next card under the deck**. Repeat this until all cards are shown.
In which order must the deck lie so that the cards are shown from small to large?
GET: ~deck~, the card numbers in any order.
RET: The deck in the right order, top card first.
WHY: Show 2, put 13 under. Show 3, put 11 under. Show 5, put 17 under. Show 7, put 13 under. Then 11, 13 and 17 appear.
EX: deck = [1,3,2] => [1,3,2] :: Show 1, put 3 under, show 2, and then the 3 is left.
MAX: 1 to 1,000 cards.

### 994
You get a grid. 0 is an empty cell, 1 a fresh orange, 2 a rotten one. Every minute, each fresh orange **next to a rotten one** (above, below, left or right) goes rotten too. How many minutes does it take until no orange is fresh?
- Return -1 if some orange can never be reached.
- Return 0 if there is no fresh orange at the start.
GET: ~grid~, a table of 0, 1 and 2.
RET: The number of minutes, or -1.
WHY: The rot starts in the top left corner. The orange in the bottom right is 4 steps away.
EX: grid = [[2,1,1],[0,1,1],[1,0,1]] => -1 :: The orange in the bottom left has only empty cells next to it.
MAX: Up to 10 rows and 10 columns.

### 1091
You get a square grid of 0 and 1. Walk from the **top left** to the **bottom right**, only over cells with 0. You may step in all **8 directions**, so also diagonally. How long is the shortest way?
- Count the cells, including the start and the end.
- Return -1 if there is no way.
GET: ~grid~, a table of n × n cells.
RET: The number of cells on the shortest way, or -1.
WHY: Right along the top row, then diagonally down to the last column, then down: 4 cells.
EX: grid = [[1,0],[0,0]] => -1 :: The start itself is blocked.
MAX: Up to 100 rows and columns.

### 752
A lock has 4 wheels with the digits 0 to 9. It shows "0000". One move turns **one wheel by one step**, forward or back. After 9 comes 0 again. If the lock ever shows one of the **dead ends**, it blocks. How many moves do you need at least to reach the target?
- Return -1 if it is not possible.
GET: ~deadends~, a list of blocked numbers, and ~target~.
RET: The smallest number of moves, or -1.
WHY: The direct way 0000 → 0001 → 0002 → 0102 is blocked at 0102. A longer way around the dead ends takes 6 moves.
EX: deadends = ["8888"], target = "0009" => 1 :: Turn the last wheel back by one: from 0 to 9.
MAX: Up to 500 dead ends. There are only 10,000 possible numbers.

### 127
You get two words of the same length and a list of words. Change the first word into the second. In each step change **exactly one letter**, and each new word must be in the list. How many words does the shortest chain have?
- Count the first and the last word too.
- The last word must be in the list. The first one does not have to be.
- Return 0 if there is no chain.
GET: ~beginWord~, ~endWord~ and ~wordList~.
RET: The number of words in the shortest chain, or 0.
WHY: hit → hot → dot → dog → cog. That is 5 words.
EX: beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog"] => 0 :: "cog" is not in the list, so it can never be reached.
MAX: Words of up to 10 letters and up to 5,000 words.

### 279
Write a number as a sum of **square numbers** (1, 4, 9, 16 and so on). How many do you need at least?
- You may use the same square several times.
GET: ~n~, a positive number.
RET: The smallest count of square numbers.
WHY: 12 = 4 + 4 + 4, so 3. With 9 it would be 9 + 1 + 1 + 1, which is 4.
EX: n = 13 => 2 :: 13 = 9 + 4.
MAX: 1 to 10,000.

### 286
You get a plan of rooms. **-1** is a wall, **0** is a gate, and **2147483647** (called INF) is an empty room. Write into each empty room the distance to its **nearest gate**.
- You walk up, down, left and right, but not through walls.
- A room that cannot reach any gate keeps INF.
GET: ~rooms~, the plan as a table.
RET: Nothing. The table itself is changed.
WHY: The gate is in the top right corner. The room directly below it gets a 1, and the one after that a 2. The room in the top left corner has to go around the wall and needs 4 steps.
EX: rooms = [[0,-1],[2147483647,2147483647]] => [[0,-1],[1,2]] :: One step down from the gate, and from there one step to the right.
MAX: Up to 250 rows and 250 columns.

### 1376
A company has ~n~ employees. The head has news for everybody. Each manager tells all **direct** employees **at the same time**, and that takes a certain number of minutes. After that, those tell their own employees. When does the last one know the news?
- ~manager[i]~ is the manager of employee i. The head has -1.
- ~informTime[i]~ is the time that employee i needs to tell the news.
GET: ~n~, ~headID~, ~manager~ and ~informTime~.
RET: The number of minutes until everybody knows.
WHY: Employee 0 needs 2 minutes to tell 1 and 2. Employee 1 needs 3 more to tell 3 and 4. Together 5.
EX: n = 1, headID = 0, manager = [-1], informTime = [0] => 0 :: There is nobody else to tell.
MAX: 1 to 100,000 employees.
`);
