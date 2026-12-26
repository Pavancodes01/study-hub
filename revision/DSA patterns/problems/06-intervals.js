section('intervals', 'Merge Intervals', {
  intro: 'Sort by start. After that, an interval can only overlap with the one right before it, so one pass is enough. Two intervals overlap when each one starts before the other ends.',
  clues: [['Merge or insert ranges', 'Sort by start, compare with the last one'], ['How many at the same time?', 'Heap of end times, or +1 / −1 events'], ['Keep as many as possible without overlap', 'Sort by end'], ['Two sorted lists of ranges', 'Two pointers']]
}, String.raw`
### 56 | hub
Q: Merge all intervals that overlap.
WHY: After sorting by start, an interval either touches the last merged one or starts a new one.

### 57 | hub
Q: The intervals are sorted and do not overlap. Insert a new one and merge where needed.
WHY: The list is already sorted. So there are three groups: before the new interval, touching it, and after it.

### 253 | hub
AKA: Meeting Rooms II, CPU Scheduling (minimum number of CPUs)
Q: How many rooms do you need so that all meetings can take place?
WHY: You need the largest number of meetings at the same time. A min-heap of end times tells you if a room is free when the next meeting starts.

### 252 | Meeting Rooms | E | meeting-rooms
Q: Can one person attend all meetings, meaning no two of them overlap?
IN: intervals = [[0,30],[5,10],[15,20]]
OUT: false
USE: Sort by start, check neighbours
WHY: After sorting, if any two meetings overlap, then two neighbours overlap too. So checking neighbours is enough.
HOW:
- Sort by start time.
- If a meeting starts before the one before it ends, return false.
CODE:
class Solution {
    public boolean canAttendMeetings(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        for (int i = 1; i < intervals.length; i++) {
            boolean clash = intervals[i][0] < intervals[i - 1][1];
            //~ intervals[i - 1] | intervals[i] | clash ? "yes" : "no"
            if (clash) return false;
        }
        return true;
    }
}
DRY: previous | current | starts before previous ends?
COST: O(n log n) | O(log n) for sorting

### 986 | hub
Q: Two people each have a sorted list of free times. Return the times when both are free.
WHY: Both lists are sorted, so use one pointer per list. The one that ends first cannot overlap with anything later, so move that one.

### merge-interval-lists | Merge Two Sorted Interval Lists | M |
AKA: Merge Sorted Interval Lists
Q: Each list is sorted and has no overlaps inside. Merge both into one sorted list without overlaps.
IN: a = [[1,5],[10,14],[16,18]], b = [[2,6],[8,10],[11,20]]
OUT: [[1,6],[8,20]]
USE: Two pointers + merge intervals
WHY: Both lists are already sorted, so you do not need to sort again. Take the one with the smaller start, as in merge sort.
HOW:
- Take the interval with the smaller start from the two lists.
- If it overlaps the last one in the result, make that one longer. Otherwise add it.
CODE:
class Solution {
    public int[][] merge(int[][] a, int[][] b) {
        List<int[]> res = new ArrayList<>();
        int i = 0, j = 0;
        while (i < a.length || j < b.length) {
            boolean takeA = j == b.length || (i < a.length && a[i][0] <= b[j][0]);
            int[] cur = takeA ? a[i++] : b[j++];
            int[] last = res.isEmpty() ? null : res.get(res.size() - 1);
            if (last != null && cur[0] <= last[1]) last[1] = Math.max(last[1], cur[1]);
            else res.add(cur.clone());
            //~ takeA ? "a" : "b" | cur | res
        }
        return res.toArray(new int[0][]);
    }
}
DRY: from | interval | result
COST: O(n + m) | O(n + m)

### 759 | Employee Free Time | H | employee-free-time
Q: You have the sorted working times of every employee. Return the time ranges in which nobody works. The endless time before the first and after the last job does not count.
IN: schedule = [[[1,2],[5,6]],[[1,3]],[[4,10]]]
OUT: [[3,4]]
USE: Merge intervals, then read the gaps
WHY: "Nobody works" is a gap between merged working times. It does not matter whose working time it is.
HOW:
- Put all working times in one list and sort by start.
- Walk through and remember the latest end so far.
- If the next one starts after that end, the space between is free for all.
CODE:
class Solution {
    public List<int[]> employeeFreeTime(List<List<int[]>> schedule) {
        //@ Forget the employees :: We only ask when anybody works. So one flat, sorted list has all we need.
        List<int[]> all = new ArrayList<>();
        for (List<int[]> person : schedule) all.addAll(person);
        all.sort((a, b) -> Integer.compare(a[0], b[0]));
        //@ Find the gaps :: end is the latest time at which anybody still works. A start after it means a gap.
        List<int[]> free = new ArrayList<>();
        int end = all.get(0)[1];
        for (int[] cur : all) {
            if (cur[0] > end) free.add(new int[]{end, cur[0]});
            end = Math.max(end, cur[1]);
            //~ cur | end | free
        }
        //@end
        return free;
    }
}
DRY: interval | latest end | free times
COST: O(n log n) | O(n)

### 452 | hub
Q: Balloons are ranges on a line. What is the smallest number of arrows that hits all of them?
WHY: Sort by end and shoot at the end of the first balloon. That is the last place that still hits it, so it hits as many others as possible.

### 435 | hub
Q: Remove as few intervals as possible so that the rest do not overlap.
WHY: Keep the interval that ends first, because it leaves the most room for the others.

### 1288 | Remove Covered Intervals | M | remove-covered-intervals
Q: Remove every interval that is fully inside another one. Return how many are left.
IN: intervals = [[1,4],[3,6],[2,8]]
OUT: 2
USE: Sort by start, longer one first
WHY: After sorting by start, an earlier interval already starts far enough on the left. So only the end decides if the next one is covered.
HOW:
- Sort by start. For the same start, put the longer one first.
- Remember the largest end.
- An interval counts only if its end is larger than that.
CODE:
class Solution {
    public int removeCoveredIntervals(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(b[1], a[1]));
        int count = 0, end = 0;
        for (int[] cur : intervals) {
            boolean covered = cur[1] <= end;
            if (!covered) { count++; end = cur[1]; }
            //~ cur | covered ? "yes" : "no" | end | count
        }
        return count;
    }
}
DRY: interval | covered? | largest end | count
COST: O(n log n) | O(log n) for sorting

### 436 | Find Right Interval | M | find-right-interval
Q: For each interval, find the index of the interval with the smallest start that is not before its end. Use −1 if there is none.
IN: intervals = [[3,4],[2,3],[1,2]]
OUT: [-1,0,1]
USE: Sorted starts + ceiling search
WHY: "Smallest value that is at least x" is a binary search. A TreeMap does that search for you.
HOW:
- Put every start in a TreeMap with its index.
- For each interval, ask for the first key that is at least its end.
CODE:
class Solution {
    public int[] findRightInterval(int[][] intervals) {
        TreeMap<Integer, Integer> starts = new TreeMap<>();
        for (int i = 0; i < intervals.length; i++) starts.put(intervals[i][0], i);
        int[] res = new int[intervals.length];
        for (int i = 0; i < intervals.length; i++) {
            Map.Entry<Integer, Integer> e = starts.ceilingEntry(intervals[i][1]);
            res[i] = e == null ? -1 : e.getValue();
            //~ intervals[i] | "start ≥ " + intervals[i][1] | e == null ? "none" : "start " + e.getKey() | res[i]
        }
        return res;
    }
}
DRY: interval | looking for | found | index
COST: O(n log n) | O(n)

### 715 | Range Module | H | range-module
Q: Build a class that tracks numbers as ranges [left, right). It can add a range, remove a range, and tell if a whole range is tracked.
IN: add(10,20), remove(14,16), query(10,14), query(13,15), query(16,17)
OUT: [true,false,true]
USE: TreeMap of separate ranges
WHY: You need the range just before a point, again and again, while ranges change. A TreeMap from start to end gives it with floorEntry in O(log n).
HOW:
- Keep only ranges that do not touch each other: start → end.
- Add: join with every range that touches the new one.
- Remove: cut the ranges at both ends, then delete everything between.
- Query: the range that starts at or before left must reach right.
CODE:
class RangeModule {
    //@ What we store :: Key = start, value = end. The ranges never overlap, so one range can answer a query alone.
    private final TreeMap<Integer, Integer> map = new TreeMap<>();
    //@ Add a range :: If the range before reaches left, start from there. Then swallow all ranges that begin inside the new one, and keep the largest end.
    public void addRange(int left, int right) {
        Map.Entry<Integer, Integer> before = map.floorEntry(left);
        if (before != null && before.getValue() >= left) left = before.getKey();
        for (Map.Entry<Integer, Integer> e = map.ceilingEntry(left); e != null && e.getKey() <= right; e = map.ceilingEntry(left)) {
            right = Math.max(right, e.getValue());
            map.remove(e.getKey());
        }
        map.put(left, right);
        //~ "add" | map | "-"
    }
    //@ Remove a range :: Cut first, so that ranges begin exactly at left and at right. Then everything between them can be deleted.
    public void removeRange(int left, int right) {
        cut(left);
        cut(right);
        map.subMap(left, right).clear();
        //~ "remove" | map | "-"
    }
    private void cut(int x) {
        Map.Entry<Integer, Integer> e = map.lowerEntry(x);
        if (e != null && e.getValue() > x) {
            map.put(x, e.getValue());
            map.put(e.getKey(), x);
        }
    }
    //@ Query :: Find the one range that could hold left, and check that it goes at least to right.
    public boolean queryRange(int left, int right) {
        Map.Entry<Integer, Integer> e = map.floorEntry(left);
        //~ "query " + left + " to " + right | map | e != null && e.getValue() >= right
        return e != null && e.getValue() >= right;
    }
    //@end
}
TEST: RangeModule r = new RangeModule(); r.addRange(10, 20); r.removeRange(14, 16); return List.of(r.queryRange(10, 14), r.queryRange(13, 15), r.queryRange(16, 17));
DRY: call | ranges (start:end) | answer
COST: O(log n) for a query, O(log n) on average for add and remove | O(n)

### 228 | Summary Ranges | E | summary-ranges
Q: The array is sorted without repeats. Write groups of following numbers as ranges, such as "0->2".
IN: nums = [0,1,2,4,5,7]
OUT: ["0->2","4->5","7"]
USE: One pass, group by group
WHY: The numbers are sorted, so a group ends exactly where the next number is not one bigger.
HOW:
- Remember the first number of the group.
- Move on while the next number is one bigger.
- Write the group, then start a new one.
CODE:
class Solution {
    public List<String> summaryRanges(int[] nums) {
        List<String> res = new ArrayList<>();
        for (int i = 0; i < nums.length; i++) {
            int start = nums[i];
            while (i + 1 < nums.length && nums[i + 1] == nums[i] + 1) i++;
            res.add(start == nums[i] ? "" + start : start + "->" + nums[i]);
            //~ start | nums[i] | res
        }
        return res;
    }
}
DRY: group starts | group ends | result
COST: O(n) | O(1) besides the result

### 1094 | Car Pooling | M | car-pooling
Q: Each trip is [passengers, from, to]. The car drives in one direction only. Is there always enough room?
IN: trips = [[2,1,5],[3,3,7]], capacity = 4
OUT: false
USE: Difference array
WHY: You need the number of passengers at each place. Every trip changes that number at only two places: + at the start, − at the end.
HOW:
- Add the passengers at from and subtract them at to.
- Walk along the road and keep the running sum.
- If it goes over the capacity, return false.
CODE:
class Solution {
    public boolean carPooling(int[][] trips, int capacity) {
        int[] change = new int[1001];                  // places go from 0 to 1000
        for (int[] t : trips) { change[t[1]] += t[0]; change[t[2]] -= t[0]; }
        int inCar = 0;
        for (int place = 0; place <= 1000; place++) {
            inCar += change[place];
            //~? change[place] != 0 ? place | change[place] | inCar | inCar > capacity ? "no" : "yes"
            if (inCar > capacity) return false;
        }
        return true;
    }
}
DRY: place | change | in the car | fits?
COST: O(n + 1000) | O(1000)
`);
