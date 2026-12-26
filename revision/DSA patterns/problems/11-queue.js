section('queue', 'Queue and BFS on States', {
  intro: 'A queue gives back the oldest thing first. In BFS this means you visit everything 1 step away before anything 2 steps away. So the first time you reach the goal is the shortest way.',
  clues: [['Fewest steps or moves', 'BFS, level by level'], ['Something spreads from many places at the same time', 'Multi-source BFS: put all starts in the queue first'], ['Last few items of a stream', 'Queue, remove old ones at the front'], ['Take turns, go around', 'Remove at the front, add at the back']]
}, String.raw`
### 232 | Implement Queue using Stacks | E | implement-queue-using-stacks
Q: Build a queue (first in, first out) using only stacks.
IN: push(1), push(2), peek(), pop(), push(3), pop()
OUT: [1,1,2]
USE: Two stacks: in and out
WHY: Moving a stack into another one turns the order around. Then the oldest item is on top.
HOW:
- Push always goes to the "in" stack.
- To read, take from "out". If it is empty, first move everything from "in" to "out".
- Each item moves only once, so the average cost is O(1).
CODE:
class MyQueue {
    private final Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();

    public void push(int x) {
        in.push(x);
        //~ "push " + x | in | out
    }
    public int pop() {
        peek();
        int x = out.pop();
        //~ "pop returns " + x | in | out
        return x;
    }
    public int peek() {
        if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop());
        return out.peek();
    }
    public boolean empty() { return in.isEmpty() && out.isEmpty(); }
}
TEST: MyQueue q = new MyQueue(); q.push(1); q.push(2); int a = q.peek(), b = q.pop(); q.push(3); return List.of(a, b, q.pop());
DRY: call | in (top first) | out (top first)
COST: O(1) on average per call | O(n)

### 933 | Number of Recent Calls | E | number-of-recent-calls
Q: ping(t) records a call at time t in milliseconds. Return how many calls came in the last 3000 ms, including this one.
IN: ping(1), ping(100), ping(3001), ping(3002)
OUT: [1,2,3,3]
USE: Queue as a time window
WHY: Calls come in time order. The oldest call is the first to become too old, and it is at the front of the queue.
HOW:
- Add the new time.
- Remove times at the front that are older than t − 3000.
- The size of the queue is the answer.
CODE:
class RecentCounter {
    private final Queue<Integer> calls = new ArrayDeque<>();

    public int ping(int t) {
        calls.add(t);
        while (calls.peek() < t - 3000) calls.poll();
        //~ t | t - 3000 | calls | calls.size()
        return calls.size();
    }
}
TEST: RecentCounter r = new RecentCounter(); return List.of(r.ping(1), r.ping(100), r.ping(3001), r.ping(3002));
DRY: t | oldest allowed | queue | answer
COST: O(1) on average | O(3000)

### 346 | Moving Average from Data Stream | E | moving-average-from-data-stream
Q: Numbers arrive one by one. After each one, return the average of the last "size" numbers.
IN: size = 3, next(1), next(10), next(3), next(5)
OUT: [1.0,5.5,4.66667,6.0]
USE: Queue + running sum
WHY: It is a fixed-size sliding window, but the numbers come as a stream. The queue remembers which number leaves next.
HOW:
- Add the number to the queue and to the sum.
- If there are more than size numbers, take out the oldest.
- Return sum ÷ number of items.
CODE:
class MovingAverage {
    private final Queue<Integer> window = new ArrayDeque<>();
    private final int size;
    private int sum = 0;

    public MovingAverage(int size) { this.size = size; }

    public double next(int val) {
        window.add(val);
        sum += val;
        if (window.size() > size) sum -= window.poll();
        //~ val | window | sum | (double) sum / window.size()
        return (double) sum / window.size();
    }
}
TEST: MovingAverage m = new MovingAverage(3); return List.of(m.next(1), m.next(10), m.next(3), m.next(5));
DRY: value | window | sum | average
COST: O(1) | O(size)

### 622 | Design Circular Queue | M | design-circular-queue
Q: Build a queue with a fixed size that uses its free places again.
IN: size = 3, enQueue(1), enQueue(2), enQueue(3), enQueue(4), deQueue(), enQueue(4), Front(), Rear()
OUT: [true,true,true,false,true,true,2,4]
USE: Array as a ring
WHY: Removing at the front of an array leaves a hole. If the index goes back to 0 after the end (% size), these holes are used again.
HOW:
- Store the index of the front and the number of items.
- The next free place is (front + count) % size.
- Removing moves front forward by one, also with % size.
CODE:
class MyCircularQueue {
    private final int[] data;
    private int front = 0, count = 0;

    public MyCircularQueue(int k) { data = new int[k]; }

    public boolean enQueue(int value) {
        if (!isFull()) {
            data[(front + count) % data.length] = value;
            count++;
            //~ "enQueue " + value | data | front | count
            return true;
        }
        //~ "enQueue " + value + ": full" | data | front | count
        return false;
    }
    public boolean deQueue() {
        if (isEmpty()) return false;
        front = (front + 1) % data.length;
        count--;
        //~ "deQueue" | data | front | count
        return true;
    }
    public int Front() { return isEmpty() ? -1 : data[front]; }
    public int Rear() { return isEmpty() ? -1 : data[(front + count - 1) % data.length]; }
    public boolean isEmpty() { return count == 0; }
    public boolean isFull() { return count == data.length; }
}
TEST: MyCircularQueue q = new MyCircularQueue(3); return List.of(q.enQueue(1), q.enQueue(2), q.enQueue(3), q.enQueue(4), q.deQueue(), q.enQueue(4), q.Front(), q.Rear());
DRY: call | array | front | count
COST: O(1) | O(k)

### 649 | Dota2 Senate | M | dota2-senate
Q: Senators of two parties, R and D, vote in order, round after round. Each one can ban one senator of the other party. Which party is left at the end?
IN: senate = "RDD"
OUT: "Dire"
USE: Two queues
WHY: The best move is to ban the next opponent who would vote. So you only need to know who comes first in each party: two queues of positions.
HOW:
- Put the positions of each party in its own queue.
- Compare the two front positions. The smaller one votes first and bans the other.
- The winner goes to the back with position + n, for the next round.
CODE:
class Solution {
    public String predictPartyVictory(String senate) {
        Queue<Integer> r = new ArrayDeque<>(), d = new ArrayDeque<>();
        int n = senate.length();
        for (int i = 0; i < n; i++) (senate.charAt(i) == 'R' ? r : d).add(i);
        while (!r.isEmpty() && !d.isEmpty()) {
            //~ r | d | r.peek() < d.peek() ? "R bans D" : "D bans R"
            int a = r.poll(), b = d.poll();
            if (a < b) r.add(a + n);
            else d.add(b + n);
        }
        //~ r | d | "finished"
        return d.isEmpty() ? "Radiant" : "Dire";
    }
}
DRY: R queue | D queue | action
COST: O(n) | O(n)

### 950 | Reveal Cards In Increasing Order | M | reveal-cards-in-increasing-order
Q: You show the top card, then put the next one under the deck, and repeat. Order the deck so that the cards appear from small to large.
IN: deck = [17,13,11,2,3,5,7]
OUT: [2,13,3,11,5,17,7]
USE: Simulate with a queue of positions
WHY: You know the order in which cards must appear, but not where they lie. So play the game with positions. The first position shown gets the smallest card, and so on.
HOW:
- Sort the cards. Put the positions 0 to n − 1 in a queue.
- Take the front position and give it the next smallest card.
- Move the next position to the back.
CODE:
class Solution {
    public int[] deckRevealedIncreasing(int[] deck) {
        Arrays.sort(deck);
        Queue<Integer> positions = new ArrayDeque<>();
        for (int i = 0; i < deck.length; i++) positions.add(i);
        int[] res = new int[deck.length];
        for (int card : deck) {
            int p = positions.poll();
            res[p] = card;
            if (!positions.isEmpty()) positions.add(positions.poll());
            //~ card | p | positions | res
        }
        return res;
    }
}
DRY: card | position | queue after | deck
COST: O(n log n) | O(n)

### 994 | hub
Q: Every minute, rotten oranges infect the fresh ones next to them. After how many minutes are all rotten?
WHY: Something spreads from many places at the same speed: multi-source BFS. One BFS level is one minute.

### 1091 | hub
Q: Find the shortest path through a grid of zeroes from the top left to the bottom right. Diagonal steps are allowed.
WHY: Shortest path and every step costs 1, so BFS.

### 752 | hub
Q: A lock has 4 wheels and some forbidden numbers. What is the smallest number of turns to reach the target?
WHY: Fewest moves between states. Each number is a node with 8 neighbours (4 wheels, up or down).

### 127 | hub
Q: Change one letter at a time to get from the first word to the last. Every word in between must be in the list. How long is the shortest chain?
WHY: Shortest chain with equal steps is BFS. Two words are neighbours if they differ in one letter.
PART: Prepare :: Put the words in a set for fast lookup. If the last word is not in it, there is no way. :: Set<String> words ~~ int steps
PART: Try all neighbours of a word :: Replace each letter by a to z and see if the result is in the set. Removing it from the set also marks it as visited. :: for (int i = 0; i < w.length ~~ w[i] = orig
PART: Count the levels :: All words of one level are the same number of steps away. After the level, add 1. :: while (!q.isEmpty()) ~~ steps++

### 279 | Perfect Squares | M | perfect-squares
Q: What is the smallest number of square numbers (1, 4, 9, 16, …) that add up to n?
IN: n = 12
OUT: 3
USE: BFS on the remaining number
WHY: "Fewest steps": each step subtracts one square number, and you want to reach 0. DP works too, with the same idea as Coin Change.
HOW:
- Start with n.
- In each level, subtract every square that fits from every number.
- The level in which 0 appears is the answer.
CODE:
class Solution {
    public int numSquares(int n) {
        Set<Integer> level = new LinkedHashSet<>(List.of(n));
        int steps = 0;
        while (!level.contains(0)) {
            //~ steps | level
            Set<Integer> next = new LinkedHashSet<>();
            for (int x : level)
                for (int k = 1; k * k <= x; k++) next.add(x - k * k);
            level = next;
            steps++;
        }
        //~ steps | level
        return steps;
    }
}
DRY: squares used | numbers left over
COST: O(n√n) | O(n)

### 286 | Walls and Gates | M | walls-and-gates
Q: The grid has walls (−1), gates (0) and empty rooms (2147483647). Write in each room the distance to its nearest gate.
IN: rooms = [[2147483647,-1,0],[2147483647,2147483647,2147483647],[2147483647,-1,2147483647]]
OUT: [[4,-1,0],[3,2,1],[4,-1,2]]
USE: Multi-source BFS
WHY: Starting a search from every room is slow. Start from all gates at the same time: the first wave that reaches a room comes from the nearest gate.
HOW:
- Put all gates in the queue.
- Take a cell and write distance + 1 into its empty neighbours.
- A room that already has a distance is finished.
CODE:
class Solution {
    public void wallsAndGates(int[][] rooms) {
        Queue<int[]> queue = new ArrayDeque<>();
        for (int r = 0; r < rooms.length; r++)
            for (int c = 0; c < rooms[0].length; c++) if (rooms[r][c] == 0) queue.add(new int[]{r, c});
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!queue.isEmpty()) {
            int[] cur = queue.poll();
            for (int[] d : dirs) {
                int r = cur[0] + d[0], c = cur[1] + d[1];
                if (r < 0 || c < 0 || r == rooms.length || c == rooms[0].length || rooms[r][c] != Integer.MAX_VALUE) continue;
                rooms[r][c] = rooms[cur[0]][cur[1]] + 1;
                queue.add(new int[]{r, c});
                //~ cur | r + ", " + c | rooms[r][c] | rooms
            }
        }
    }
}
DRY: from | to | distance | grid
COST: O(m × n) | O(m × n)

### 1376 | Time Needed to Inform All Employees | M | time-needed-to-inform-all-employees
Q: The boss tells the news to the direct team, they tell theirs, and so on. Person i needs informTime[i] minutes to tell the team. When does the last one know?
IN: n = 5, headID = 0, manager = [-1,0,0,1,1], informTime = [2,3,0,0,0]
OUT: 5
USE: BFS over the company tree
WHY: Managers and teams form a tree. The answer is the longest total time from the boss to any person.
HOW:
- Build a list of team members for each manager.
- Start with the boss at time 0.
- Each member gets the news at the manager's time + informTime of the manager. Keep the largest time.
CODE:
class Solution {
    public int numOfMinutes(int n, int headID, int[] manager, int[] informTime) {
        List<List<Integer>> team = new ArrayList<>();
        for (int i = 0; i < n; i++) team.add(new ArrayList<>());
        for (int i = 0; i < n; i++) if (manager[i] >= 0) team.get(manager[i]).add(i);
        int[] knows = new int[n];
        int last = 0;
        Queue<Integer> queue = new ArrayDeque<>(List.of(headID));
        while (!queue.isEmpty()) {
            int boss = queue.poll();
            last = Math.max(last, knows[boss]);
            for (int p : team.get(boss)) {
                knows[p] = knows[boss] + informTime[boss];
                queue.add(p);
            }
            //~ boss | knows[boss] | team.get(boss) | last
        }
        return last;
    }
}
DRY: person | knows at | tells | latest so far
COST: O(n) | O(n)
`);
