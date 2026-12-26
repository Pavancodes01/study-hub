section('greedy', 'Greedy', {
  intro: 'Take the best choice now and never change it. This is only correct if you can say why a different first choice can never be better. Most greedy solutions begin with sorting.',
  clues: [['As many activities as possible', 'Sort by end time'], ['Value per weight, parts allowed', 'Sort by ratio'], ['Jumps or fuel along a line', 'Keep the farthest reach or the running sum'], ['Rules on both neighbours', 'One pass from the left, one from the right'], ['Always join the two smallest', 'Heap']]
}, String.raw`
### 121 | hub
Q: Buy a stock on one day and sell it on a later day. What is the largest profit?
WHY: For each selling day, the best buying day is the cheapest day before it. So keep the lowest price while you walk.

### 122 | Best Time to Buy and Sell Stock II | M | best-time-to-buy-and-sell-stock-ii
Q: You know the price of a stock for every day and may trade as often as you like, holding one share at most. What is the best total profit?
IN: prices = [7,1,5,3,6,4]
OUT: 7
USE: Greedy, collect every rise
WHY: There is no limit on trades. A long rise is the same as the sum of its daily rises, so you never need to plan ahead.
HOW:
- Compare each day with the day before.
- If the price went up, add the difference to the profit.
- If it went down, do nothing.
CODE:
class Solution {
    public int maxProfit(int[] prices) {
        int profit = 0;

        for (int i = 1; i < prices.length; i++) {
            if (prices[i] > prices[i - 1]) {
                profit += prices[i] - prices[i - 1];
            }
            //~ i | prices[i - 1] + " to " + prices[i] | prices[i] > prices[i - 1] ? "+" + (prices[i] - prices[i - 1]) : "skip" | profit
        }
        return profit;
    }
}
DRY: day | price | gain | profit
COST: O(n) | O(1)

### 455 | Assign Cookies | E | assign-cookies
Q: Child i is happy with a cookie of size at least g[i]. Each child gets at most one cookie. How many children can be happy?
IN: g = [1,2,3], s = [1,1]
OUT: 1
USE: Sort both, two pointers
WHY: Give the smallest cookie that is big enough. A bigger one would be wasted and could be needed later.
HOW:
- Sort children and cookies.
- If the cookie is big enough for the current child, go to the next child.
- Go to the next cookie in every case.
CODE:
class Solution {
    public int findContentChildren(int[] g, int[] s) {
        Arrays.sort(g);
        Arrays.sort(s);
        int child = 0;
        for (int size : s) {
            if (child == g.length) break;
            boolean ok = size >= g[child];
            //~ size | g[child] | ok ? "happy" : "too small" | ok ? child + 1 : child
            if (ok) child++;
        }
        return child;
    }
}
DRY: cookie | child needs | result | happy children
COST: O(n log n + m log m) | O(1) besides sorting

### 55 | hub
Q: Each number is your longest jump from there. Can you reach the last index?
WHY: You do not need the exact path. Only the farthest reachable index matters.

### 45 | hub
Q: What is the smallest number of jumps to the last index?
WHY: All places you can reach with one more jump form a range. When you leave the current range, count one jump.

### 134 | hub
Q: Find the gas station where you can start and drive the full circle.
WHY: If you run out of gas between A and B, no station between them can be the start either. So continue after B.

### 135 | Candy | H | candy
Q: Children stand in a line. Each gets at least one candy, and a child with a higher rating than a neighbour gets more than that neighbour. What is the smallest number of candies?
IN: ratings = [1,3,2,2,1]
OUT: 7
USE: Two passes
WHY: There are two rules: compare with the left neighbour and with the right one. Each rule alone is easy in one pass.
HOW:
- Everybody gets 1 candy.
- From left to right: higher than the left neighbour → one more than that neighbour.
- From right to left: the same with the right neighbour, but keep the larger number.
CODE:
class Solution {
    public int candy(int[] ratings) {
        int n = ratings.length;
        int[] candy = new int[n];
        Arrays.fill(candy, 1);
        //@ Only the left neighbour :: After this pass, every child with a higher rating than the left neighbour has more candies than that neighbour.
        for (int i = 1; i < n; i++)
            if (ratings[i] > ratings[i - 1]) candy[i] = candy[i - 1] + 1;
        //~ "left to right" | candy
        //@ Only the right neighbour :: Go back from the right. Use the maximum, so that the first rule stays true.
        for (int i = n - 2; i >= 0; i--)
            if (ratings[i] > ratings[i + 1]) candy[i] = Math.max(candy[i], candy[i + 1] + 1);
        //~ "right to left" | candy
        //@end
        int sum = 0;
        for (int c : candy) sum += c;
        //~ "sum" | sum
        return sum;
    }
}
DRY: pass | candies
COST: O(n) | O(n)

### 1899 | Merge Triplets to Form Target Triplet | M | merge-triplets-to-form-target-triplet
Q: Merging two triplets takes the maximum at each place. Can you get exactly the target from some of the triplets?
IN: triplets = [[2,5,3],[1,8,4],[1,7,5]], target = [2,7,5]
OUT: true
USE: Drop the bad ones, merge the rest
WHY: A maximum never gets smaller again. So a triplet with a number above the target can never be used. All others do no harm.
HOW:
- Skip every triplet with a number that is too big.
- Merge all others.
- Check if the result is the target.
CODE:
class Solution {
    public boolean mergeTriplets(int[][] triplets, int[] target) {
        int[] cur = new int[3];
        for (int[] t : triplets) {
            boolean ok = t[0] <= target[0] && t[1] <= target[1] && t[2] <= target[2];
            if (ok) for (int i = 0; i < 3; i++) cur[i] = Math.max(cur[i], t[i]);
            //~ t | ok ? "merge" : "too big, skip" | cur
        }
        return Arrays.equals(cur, target);
    }
}
DRY: triplet | action | merged so far
COST: O(n) | O(1)

### 406 | Queue Reconstruction by Height | M | queue-reconstruction-by-height
Q: Each person is [height, k]. k is the number of people in front who are at least as tall. Rebuild the line.
IN: people = [[7,0],[4,4],[7,1],[5,0],[6,1],[5,2]]
OUT: [[5,0],[7,0],[5,2],[6,1],[4,4],[7,1]]
USE: Sort by height, insert at index k
WHY: Small people do not count for tall people. So place the tall ones first; the ones who come later do not break anything.
HOW:
- Sort from tall to small. For equal height, smaller k first.
- Insert each person at index k. Everybody already in the list is at least as tall.
CODE:
class Solution {
    public int[][] reconstructQueue(int[][] people) {
        Arrays.sort(people, (a, b) -> a[0] != b[0] ? Integer.compare(b[0], a[0]) : Integer.compare(a[1], b[1]));
        List<int[]> line = new ArrayList<>();
        for (int[] p : people) {
            line.add(p[1], p);
            //~ p | p[1] | line
        }
        return line.toArray(new int[0][]);
    }
}
DRY: person | insert at | line
COST: O(n²) | O(n)

### activity-selection | Activity Selection | E | https://www.geeksforgeeks.org/problems/activity-selection-1587115620/1
Q: You can do only one activity at a time. How many can you do at most? The next one must start after the last one has ended.
IN: start = [1,3,0,5,8,5], end = [2,4,6,7,9,9]
OUT: 4
USE: Sort by end time
WHY: The activity that ends first leaves the most time for the rest. No other first choice can be better.
HOW:
- Sort by end time.
- Take an activity if it starts after the end of the last one you took.
CODE:
class Solution {
    public int maxActivities(int[] start, int[] end) {
        Integer[] order = new Integer[start.length];
        for (int i = 0; i < order.length; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> Integer.compare(end[a], end[b]));
        int count = 0, lastEnd = -1;
        for (int i : order) {
            boolean take = start[i] > lastEnd;
            if (take) { count++; lastEnd = end[i]; }
            //~ start[i] + " to " + end[i] | take ? "take" : "skip" | lastEnd | count
        }
        return count;
    }
}
DRY: activity | action | last end | count
COST: O(n log n) | O(n)

### fractional-knapsack | Fractional Knapsack | M | https://www.geeksforgeeks.org/problems/fractional-knapsack-1587115620/1
Q: Fill a bag with a weight limit so that the value is as large as possible. You may take a part of an item.
IN: values = [60,100,120], weights = [10,20,30], capacity = 50
OUT: 240.0
USE: Sort by value per weight
WHY: Parts are allowed, so the bag is always completely full. Then each kilo should have the highest possible value.
HOW:
- Sort by value ÷ weight, best first.
- Take full items while they fit.
- Take a part of the next item for the rest.
CODE:
class Solution {
    public double maxValue(int[] values, int[] weights, int capacity) {
        Integer[] order = new Integer[values.length];
        for (int i = 0; i < order.length; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> Double.compare((double) values[b] / weights[b], (double) values[a] / weights[a]));
        double total = 0;
        for (int i : order) {
            int take = Math.min(capacity, weights[i]);
            total += (double) values[i] * take / weights[i];
            capacity -= take;
            //~ (double) values[i] / weights[i] | take + " of " + weights[i] | total | capacity
        }
        return total;
    }
}
DRY: value per weight | taken | total value | space left
COST: O(n log n) | O(n)

### job-sequencing | Job Sequencing | M | https://www.geeksforgeeks.org/problems/job-sequencing-problem-1587115620/1
Q: Each job takes one day and has [deadline, profit]. You can do one job per day. Return the number of jobs and the largest profit.
IN: jobs = [[2,100],[1,19],[2,27],[1,25],[3,15]]
OUT: [3,142]
USE: Sort by profit, take the latest free day
WHY: The most expensive job should not be lost, so place it first. Put it as late as possible, so that early days stay free for urgent jobs.
HOW:
- Sort by profit, largest first.
- Look for a free day, from the deadline back to day 1.
- If there is one, do the job on that day.
CODE:
class Solution {
    public int[] jobScheduling(int[][] jobs) {
        Arrays.sort(jobs, (a, b) -> Integer.compare(b[1], a[1]));
        int last = 0;
        for (int[] j : jobs) last = Math.max(last, j[0]);
        int[] day = new int[last + 1];                 // profit earned on each day, 0 = free
        int count = 0, profit = 0;
        for (int[] j : jobs) {
            int d = j[0];
            while (d > 0 && day[d] != 0) d--;
            if (d > 0) { day[d] = j[1]; count++; profit += j[1]; }
            //~ j[1] | j[0] | d > 0 ? "day " + d : "no free day" | profit
        }
        return new int[]{count, profit};
    }
}
DRY: job profit | deadline | placed on | total
COST: O(n log n + n × last day) | O(last day)

### minimum-platforms | Minimum Number of Platforms | M | https://www.geeksforgeeks.org/problems/minimum-platforms-1587115620/1
Q: You know when each train arrives and leaves. How many platforms does the station need? A train that arrives at the minute another one leaves needs its own platform.
IN: arrive = [900,940,950,1100,1500,1800], leave = [910,1200,1120,1130,1900,2000]
OUT: 3
USE: Sort both lists, two pointers
WHY: You need the largest number of trains at the same time. For that count it does not matter which train leaves, only when one leaves.
HOW:
- Sort arrivals and departures separately.
- If the next event is an arrival, add one train. If it is a departure, remove one.
- Save the largest number.
CODE:
class Solution {
    public int findPlatform(int[] arrive, int[] leave) {
        Arrays.sort(arrive);
        Arrays.sort(leave);
        int i = 0, j = 0, now = 0, most = 0;
        while (i < arrive.length) {
            boolean arrival = arrive[i] <= leave[j];
            if (arrival) now++;
            else now--;
            most = Math.max(most, now);
            //~ arrival ? arrive[i] : leave[j] | arrival ? "arrives" : "leaves" | now | most
            if (arrival) i++;
            else j++;
        }
        return most;
    }
}
DRY: time | event | trains now | most
COST: O(n log n) | O(1) besides sorting

### huffman | Huffman Coding | H | https://www.geeksforgeeks.org/problems/huffman-encoding3345/1
Q: Give each letter a code of 0 and 1 so that the whole text gets as short as possible. No code may be the beginning of another one.
IN: letters = "abcdef", counts = [5,9,12,13,16,45]
OUT: {a:1100, b:1101, c:100, d:101, e:111, f:0}
USE: Greedy with a min-heap
WHY: Rare letters should get the long codes. So put the two rarest together again and again; they end up deepest in the tree.
HOW:
- Put every letter as a leaf in a min-heap, ordered by count.
- Take the two smallest, join them under a new node with the sum, and put it back.
- The last node is the root. Left means 0, right means 1. The path to a leaf is its code.
CODE:
class Solution {
    private static class Tree {
        char letter; int count; Tree left, right;
        Tree(char letter, int count, Tree left, Tree right) { this.letter = letter; this.count = count; this.left = left; this.right = right; }
    }

    public Map<Character, String> codes(String letters, int[] counts) {
        //@ Leaves in a heap :: Each letter starts as its own small tree. The heap gives the rarest one first.
        PriorityQueue<Tree> heap = new PriorityQueue<>((a, b) -> Integer.compare(a.count, b.count));
        for (int i = 0; i < counts.length; i++) heap.add(new Tree(letters.charAt(i), counts[i], null, null));
        //@ Join the two rarest :: Every join makes all codes below it one bit longer. So the smallest counts should be joined first.
        while (heap.size() > 1) {
            Tree a = heap.poll(), b = heap.poll();
            heap.add(new Tree('-', a.count + b.count, a, b));
            //~ a.count + " + " + b.count | a.count + b.count | heap.stream().map(t -> t.count).sorted().toList()
        }
        //@end
        Map<Character, String> codes = new TreeMap<>();
        read(heap.poll(), "", codes);
        return codes;
    }
    //@ Read the codes :: Walk down the tree, add 0 for left and 1 for right. Letters are only at the leaves, so no code is the beginning of another.
    private void read(Tree node, String code, Map<Character, String> codes) {
        if (node.left == null) { codes.put(node.letter, code.isEmpty() ? "0" : code); return; }
        read(node.left, code + "0", codes);
        read(node.right, code + "1", codes);
    }
    //@end
}
DRY: join | new count | counts left
COST: O(n log n) | O(n)
`);
