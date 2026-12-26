section('heap', 'Heap / Priority Queue', {
  intro: 'A heap always has the smallest (or largest) item on top. Adding and removing cost O(log n). Use it when you need the best item again and again while the data changes.',
  clues: [['K largest', 'Min-heap of size k'], ['K smallest or closest', 'Max-heap of size k'], ['Median of a stream', 'Two heaps'], ['Merge many sorted lists', 'Heap with one item per list'], ['Always take the two largest / smallest', 'Heap, put the result back']]
}, String.raw`
### 215 | hub
Q: Find the k-th largest number in an unsorted array.
WHY: You only need the k best numbers, not a full sort. A min-heap of size k keeps exactly those.

### 703 | hub
Q: Numbers keep arriving. After each one, return the k-th largest so far.
WHY: The same min-heap of size k, kept alive between the calls.

### 347 | hub
Q: Find the k numbers that appear most often.
WHY: First count, then it is a "top k" problem on the counts.

### 973 | K Closest Points to Origin | M | k-closest-points-to-origin
Q: Return the k points that are closest to (0, 0).
IN: points = [[3,3],[5,-1],[-2,4]], k = 2
OUT: [[3,3],[-2,4]]
USE: Max-heap of size k
WHY: "K closest" is "top k smallest". In a max-heap the worst of your k points is on top, ready to be thrown out.
HOW:
- Compare by x² + y². You do not need the square root.
- Add each point. If there are more than k, remove the farthest one.
CODE:
class Solution {
    public int[][] kClosest(int[][] points, int k) {
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(dist(b), dist(a)));
        for (int[] p : points) {
            heap.add(p);
            if (heap.size() > k) heap.poll();
            //~ p | dist(p) | heap
        }
        int[][] res = new int[k][];
        for (int i = k - 1; i >= 0; i--) res[i] = heap.poll();
        return res;
    }
    private int dist(int[] p) { return p[0] * p[0] + p[1] * p[1]; }
}
DRY: point | x² + y² | heap (farthest first)
COST: O(n log k) | O(k)

### 451 | Sort Characters By Frequency | M | sort-characters-by-frequency
Q: Sort the letters so that the most common ones come first. Equal letters stay together.
IN: s = "tree"
OUT: "eert"
USE: Count map + max-heap
WHY: Count first. Then "most common first" is taking the largest count again and again.
HOW:
- Count each letter.
- Put the letters in a max-heap ordered by count.
- Take them out and write each one as often as it appears.
CODE:
class Solution {
    public String frequencySort(String s) {
        Map<Character, Integer> count = new HashMap<>();
        for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);
        PriorityQueue<Character> heap = new PriorityQueue<>((a, b) ->
            count.get(a).equals(count.get(b)) ? a - b : count.get(b) - count.get(a));
        heap.addAll(count.keySet());
        StringBuilder sb = new StringBuilder();
        while (!heap.isEmpty()) {
            char c = heap.poll();
            sb.append(String.valueOf(c).repeat(count.get(c)));
            //~ c | count.get(c) | sb
        }
        return sb.toString();
    }
}
DRY: letter | count | result
COST: O(n + k log k) for k different letters | O(n)

### 1046 | Last Stone Weight | E | last-stone-weight
Q: Smash the two heaviest stones together. If they differ, the difference stays as a new stone. What is left at the end?
IN: stones = [2,7,4,1,8,1]
OUT: 1
USE: Max-heap
WHY: You need the two largest again and again, and new stones come in between. Sorting each time would be too slow.
HOW:
- Put all stones in a max-heap.
- Take two. If they are not equal, put the difference back.
- Return the last stone, or 0.
CODE:
class Solution {
    public int lastStoneWeight(int[] stones) {
        PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
        for (int s : stones) heap.add(s);
        while (heap.size() > 1) {
            int a = heap.poll(), b = heap.poll();
            if (a > b) heap.add(a - b);
            //~ a + " and " + b | a - b | heap
        }
        return heap.isEmpty() ? 0 : heap.poll();
    }
}
DRY: smash | difference | heap after
COST: O(n log n) | O(n)

### 1167 | Minimum Cost to Connect Sticks | M | minimum-cost-to-connect-sticks
AKA: Connect N Ropes
Q: Joining two sticks costs the sum of their lengths. Join all into one as cheaply as possible.
IN: sticks = [2,4,3]
OUT: 14
USE: Min-heap (greedy)
WHY: A stick that is joined early is paid for again in every later join. So always join the two shortest.
HOW:
- Put all sticks in a min-heap.
- Take the two shortest, pay the sum, put the new stick back.
- Stop when one stick is left.
CODE:
class Solution {
    public int connectSticks(int[] sticks) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int s : sticks) heap.add(s);
        int cost = 0;
        while (heap.size() > 1) {
            int a = heap.poll(), b = heap.poll();
            cost += a + b;
            heap.add(a + b);
            //~ a + " + " + b | cost | heap
        }
        return cost;
    }
}
DRY: join | total cost | heap after
COST: O(n log n) | O(n)

### 767 | hub
Q: Reorder the letters so that no two equal letters are next to each other.
WHY: The most common letter is the hardest to place. So always use the most common one that is allowed now: max-heap.

### 621 | hub
Q: The same task needs a pause of n steps before it can run again. What is the shortest total time?
WHY: The most common task decides how many gaps there are. Place that one first; the others fill the gaps.

### 378 | Kth Smallest Element in a Sorted Matrix | M | kth-smallest-element-in-a-sorted-matrix
Q: Rows and columns are sorted. Find the k-th smallest number.
IN: matrix = [[1,5,9],[10,11,13],[12,13,15]], k = 8
OUT: 13
USE: Merge k sorted lists with a heap
WHY: Each row is a sorted list. So this is merging sorted lists, and you stop at the k-th number. Binary search on the value works too, in O(n log(range)).
HOW:
- Put the first number of each row in a min-heap.
- Take the smallest and add the next number of the same row.
- The k-th number you take is the answer.
CODE:
class Solution {
    public int kthSmallest(int[][] matrix, int k) {
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) ->
            Integer.compare(matrix[a[0]][a[1]], matrix[b[0]][b[1]]));      // {row, column}
        for (int r = 0; r < matrix.length; r++) heap.add(new int[]{r, 0});
        for (int i = 1; i < k; i++) {
            int[] cell = heap.poll();
            //~ i | matrix[cell[0]][cell[1]] | "row " + cell[0]
            if (cell[1] + 1 < matrix.length) heap.add(new int[]{cell[0], cell[1] + 1});
        }
        int[] cell = heap.peek();
        //~ k | matrix[cell[0]][cell[1]] | "row " + cell[0]
        return matrix[cell[0]][cell[1]];
    }
}
DRY: number k | smallest | from
COST: O(n + k log n) | O(n)

### 632 | Smallest Range Covering Elements from K Lists | H | smallest-range-covering-elements-from-k-lists
Q: You have k sorted lists. Find the smallest range that contains at least one number from every list.
IN: nums = [[4,10,15,24,26],[0,9,12,20],[5,18,22,30]]
OUT: [20,24]
USE: Heap with one number per list
WHY: Take one number from each list: the range goes from the smallest to the largest of them. Only by moving the smallest one forward can the range get better.
HOW:
- Start with the first number of each list. Remember the largest.
- The heap gives the smallest. Check the range from smallest to largest.
- Replace the smallest by the next number of its list. Stop when that list has ended.
CODE:
class Solution {
    public int[] smallestRange(List<List<Integer>> nums) {
        //@ One number from each list :: The heap knows the smallest of the k numbers. The largest one is a simple variable, because it only grows.
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));   // {value, list, index}
        int max = Integer.MIN_VALUE;
        for (int i = 0; i < nums.size(); i++) {
            int v = nums.get(i).get(0);
            heap.add(new int[]{v, i, 0});
            max = Math.max(max, v);
        }
        int[] best = {heap.peek()[0], max};
        while (true) {
            //@ Check the range :: These k numbers cover all lists. Keep the range if it is smaller than the best one.
            int[] low = heap.poll();
            if (max - low[0] < best[1] - best[0]) best = new int[]{low[0], max};
            //~ low[0] | max | max - low[0] | best
            //@ Move the smallest forward :: Any other move keeps the same left side and cannot help. If this list has ended, no later range covers it.
            List<Integer> list = nums.get(low[1]);
            if (low[2] + 1 == list.size()) return best;
            int next = list.get(low[2] + 1);
            heap.add(new int[]{next, low[1], low[2] + 1});
            max = Math.max(max, next);
            //@end
        }
    }
}
DRY: smallest | largest | size | best range
COST: O(n log k) for n numbers in total | O(k)

### 295 | hub
Q: Numbers keep arriving. Return the median of all numbers so far at any time.
WHY: The median is in the middle, so split the numbers into a small half and a large half. You only need the largest of the small half and the smallest of the large half: two heaps.
PART: Two halves :: low is a max-heap with the smaller half, high is a min-heap with the larger half. Both tops are next to the middle. :: low = new PriorityQueue ~~ high = new PriorityQueue
PART: Add a number :: Push it through low into high, so that every number in low stays at most as large as those in high. Then move one back if high has more. :: public void addNum ~~ if (high.size()
PART: Read the median :: With an odd count, low has one more, and its top is the median. Otherwise take the average of both tops. :: public double findMedian ~~ return (low.peek()

### 480 | Sliding Window Median | H | sliding-window-median
Q: A window of size k moves over the array. Return the median of each window.
IN: nums = [1,3,-1,-3,5,3,6,7], k = 3
OUT: [1.0,-1.0,-1.0,3.0,5.0,6.0]
USE: Two halves that also allow removing
WHY: It is Median from Data Stream, but old numbers leave the window. A heap is slow at removing from the middle. A TreeSet does it in O(log n).
HOW:
- Keep a lower half and an upper half, as with two heaps.
- Store indexes and compare by value, so that equal numbers are still different items.
- For each step: add the new index, balance, read the median, remove the old index.
CODE:
class Solution {
    public double[] medianSlidingWindow(int[] nums, int k) {
        //@ Two sorted halves of indexes :: Sort by value. For equal values, sort by index, because a set would drop equal items.
        Comparator<Integer> byValue = (a, b) -> nums[a] != nums[b] ? Integer.compare(nums[a], nums[b]) : Integer.compare(a, b);
        TreeSet<Integer> low = new TreeSet<>(byValue), high = new TreeSet<>(byValue);
        double[] res = new double[nums.length - k + 1];
        for (int i = 0; i < nums.length; i++) {
            //@ Remove the old number :: It is in one of the two halves. Removing something that is not there does nothing.
            if (i >= k) { low.remove(i - k); high.remove(i - k); }
            //@ Add the new number and balance :: Send it through low into high, so the halves stay in order. Then move items until low has the same number or one more.
            low.add(i);
            high.add(low.pollLast());
            while (high.size() > low.size()) low.add(high.pollFirst());
            //@ Read the median :: Use long for the sum, because two large int values can overflow.
            if (i >= k - 1) {
                res[i - k + 1] = k % 2 == 1 ? nums[low.last()] : ((long) nums[low.last()] + nums[high.first()]) / 2.0;
                //~ (i - k + 1) + " to " + i | low.stream().map(x -> nums[x]).toList() | high.stream().map(x -> nums[x]).toList() | res[i - k + 1]
            }
            //@end
        }
        return res;
    }
}
DRY: window | lower half | upper half | median
COST: O(n log k) | O(k)

### 407 | Trapping Rain Water II | H | trapping-rain-water-ii
Q: Each cell of a grid has a height. How much rain water stays in the grid?
IN: heightMap = [[1,4,3,1,3,2],[3,2,1,3,2,4],[2,3,3,2,3,1]]
OUT: 4
USE: Min-heap from the border inward
WHY: Water leaves over the lowest point of the wall around it. So start with the whole border as the wall and always continue at its lowest cell.
HOW:
- Put all border cells in a min-heap. Water cannot stay there.
- Take the lowest wall cell. If a neighbour is lower, it holds water up to that wall.
- The neighbour becomes part of the wall, with the higher of both heights.
CODE:
class Solution {
    public int trapRainWater(int[][] h) {
        int m = h.length, n = h[0].length, water = 0;
        //@ The first wall is the border :: Mark these cells as done, and let the heap give the lowest one first.
        PriorityQueue<int[]> wall = new PriorityQueue<>((a, b) -> Integer.compare(a[2], b[2]));   // {row, col, level}
        boolean[][] done = new boolean[m][n];
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (r == 0 || c == 0 || r == m - 1 || c == n - 1) { wall.add(new int[]{r, c, h[r][c]}); done[r][c] = true; }
        //@ Move the wall inward at its lowest cell :: No other way out is lower, so the water level next to this cell is known for sure.
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!wall.isEmpty()) {
            int[] cur = wall.poll();
            for (int[] d : dirs) {
                int r = cur[0] + d[0], c = cur[1] + d[1];
                if (r < 0 || c < 0 || r == m || c == n || done[r][c]) continue;
                done[r][c] = true;
                water += Math.max(0, cur[2] - h[r][c]);
                wall.add(new int[]{r, c, Math.max(cur[2], h[r][c])});
                //~ cur[2] | r + ", " + c | h[r][c] | Math.max(0, cur[2] - h[r][c]) | water
            }
        }
        //@end
        return water;
    }
}
DRY: wall level | cell | height | water here | total
COST: O(m × n × log(m × n)) | O(m × n)
`);
