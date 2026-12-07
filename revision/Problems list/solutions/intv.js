addSolutions('intv', {
  intro: 'Almost every interval problem starts with a sort. Sort by **start** to merge or insert. Sort by **end** to pick the most non-overlapping intervals (greedy: the one that ends first leaves the most room). Two intervals overlap when `a.start <= b.end && b.start <= a.end`.',
  problems: {
    56: {
      slug: 'merge-intervals',
      title: 'Merge Intervals',
      idea: [
        'Sort by start. Walk through: if the current interval starts after the last merged one ends, start a new block.',
        'Otherwise they overlap: stretch the last block\'s end to `max(lastEnd, curEnd)`.'
      ],
      code: String.raw`
class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));   // by start
        List<int[]> res = new ArrayList<>();
        for (int[] cur : intervals) {
            if (res.isEmpty() || res.get(res.size() - 1)[1] < cur[0]) {
                res.add(cur);                                   // gap → new block
            } else {
                int[] last = res.get(res.size() - 1);
                last[1] = Math.max(last[1], cur[1]);            // overlap → extend
            }
        }
        return res.toArray(new int[0][]);
    }
}`,
      dry: {
        input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]',
        cols: ['cur', 'last block', 'overlap?', 'result'],
        rows: [
          ['[1,3]', '–', '–', '[[1,3]]'],
          ['[2,6]', '[1,3]', '2 ≤ 3 yes → end = 6', '[[1,6]]'],
          ['[8,10]', '[1,6]', '8 > 6 no', '[[1,6],[8,10]]'],
          ['[15,18]', '[8,10]', '15 > 10 no', '[[1,6],[8,10],[15,18]]']
        ],
        out: '[[1, 6], [8, 10], [15, 18]]'
      },
      remember: [
        '**Sort by start**, compare with the last merged block only.',
        'Extend with `max` (a short interval can sit inside a long one).',
        '`list.toArray(new int[0][])` converts back to `int[][]`.'
      ],
      pattern: 'Intervals · sort by start + merge',
      java: [
        ['Arrays.sort(arr, (a, b) -> Integer.compare(a[0], b[0]))', 'sort 2D array by first column; compare avoids overflow'],
        ['res.get(res.size() - 1)', 'last element of a List'],
        ['list.toArray(new int[0][])', 'List<int[]> → int[][]']
      ],
      time: 'O(n log n)', space: 'O(n)',
      test: { call: 'merge(new int[][]{{1,3},{2,6},{8,10},{15,18}})', expect: '[[1, 6], [8, 10], [15, 18]]' }
    },

    57: {
      slug: 'insert-interval',
      title: 'Insert Interval',
      idea: [
        'Input is already sorted and non-overlapping. Three phases:',
        '1) copy intervals that end before the new one starts; 2) merge every interval that overlaps the new one; 3) copy the rest.'
      ],
      code: String.raw`
class Solution {
    public int[][] insert(int[][] intervals, int[] newInterval) {
        List<int[]> res = new ArrayList<>();
        int i = 0, n = intervals.length;
        while (i < n && intervals[i][1] < newInterval[0]) res.add(intervals[i++]);    // fully left
        while (i < n && intervals[i][0] <= newInterval[1]) {                           // overlapping
            newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
            newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
            i++;
        }
        res.add(newInterval);
        while (i < n) res.add(intervals[i++]);                                         // fully right
        return res.toArray(new int[0][]);
    }
}`,
      dry: {
        input: 'intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]',
        cols: ['phase', 'interval', 'action', 'new interval'],
        rows: [
          ['left', '[1,2]', '2 < 4 → copy', '[4,8]'],
          ['merge', '[3,5]', '3 ≤ 8 → merge', '[3,8]'],
          ['merge', '[6,7]', '6 ≤ 8 → merge', '[3,8]'],
          ['merge', '[8,10]', '8 ≤ 8 → merge', '[3,10]'],
          ['add', '', 'add [3,10]', ''],
          ['right', '[12,16]', 'copy', '']
        ],
        out: '[[1, 2], [3, 10], [12, 16]]'
      },
      remember: [
        '**Left / overlap / right** in three while loops.',
        'Left test: `end < new.start`. Overlap test: `start <= new.end`.',
        'No sort needed: O(n).'
      ],
      pattern: 'Intervals · insert into sorted list',
      java: [
        ['res.add(intervals[i++])', 'add then advance'],
        ['Math.min / Math.max', 'grow the new interval']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'insert(new int[][]{{1,2},{3,5},{6,7},{8,10},{12,16}}, new int[]{4,8})', expect: '[[1, 2], [3, 10], [12, 16]]' }
    },

    253: {
      slug: 'meeting-rooms-ii',
      title: 'Meeting Rooms II',
      idea: [
        'Sort meetings by start. A min-heap holds the end times of rooms in use; its root is the room that frees up first.',
        'If that room is free when the next meeting starts, reuse it (poll). Always push the new end. Heap size = rooms needed.'
      ],
      code: String.raw`
class Solution {
    public int minMeetingRooms(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        PriorityQueue<Integer> ends = new PriorityQueue<>();      // end times of busy rooms
        for (int[] m : intervals) {
            if (!ends.isEmpty() && ends.peek() <= m[0]) ends.poll();   // earliest room is free
            ends.offer(m[1]);
        }
        return ends.size();
    }
}`,
      dry: {
        input: 'intervals = [[0,30],[5,10],[15,20]]',
        cols: ['meeting', 'earliest end', 'free?', 'ends heap after'],
        rows: [
          ['[0,30]', '–', '–', '[30]'],
          ['[5,10]', 30, '30 > 5 no → new room', '[10, 30]'],
          ['[15,20]', 10, '10 ≤ 15 yes → reuse', '[20, 30]']
        ],
        out: '2'
      },
      remember: [
        '**Sort by start, min-heap of ends.** Heap size at the end = rooms.',
        'Reuse when `earliestEnd <= start` (a meeting ending at 10 frees the room for 10).',
        'Alternative: sort starts and ends separately and sweep.'
      ],
      pattern: 'Intervals · sort + min-heap of end times',
      java: [
        ['PriorityQueue<Integer>', 'min-heap of end times'],
        ['ends.peek() <= m[0]', 'is the soonest-free room free now?']
      ],
      time: 'O(n log n)', space: 'O(n)',
      test: { call: 'minMeetingRooms(new int[][]{{0,30},{5,10},{15,20}})', expect: '2' }
    },

    435: {
      slug: 'non-overlapping-intervals',
      title: 'Non-overlapping Intervals',
      idea: [
        'Flip it: keep as many intervals as possible; removals = the rest.',
        'Sort by **end**. Keep an interval if it starts at or after the last kept end; otherwise remove it. The earliest end leaves the most room.'
      ],
      code: String.raw`
class Solution {
    public int eraseOverlapIntervals(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));   // by end
        int end = Integer.MIN_VALUE, removed = 0;
        for (int[] x : intervals) {
            if (x[0] >= end) end = x[1];   // fits after the last kept → keep it
            else removed++;                // overlaps → remove it
        }
        return removed;
    }
}`,
      dry: {
        input: 'intervals = [[1,2],[2,3],[3,4],[1,3]] → by end [[1,2],[2,3],[1,3],[3,4]]',
        cols: ['interval', 'last kept end', 'action', 'removed'],
        rows: [
          ['[1,2]', '−∞', 'keep → end = 2', 0],
          ['[2,3]', 2, '2 ≥ 2 keep → end = 3', 0],
          ['[1,3]', 3, '1 < 3 overlap → remove', 1],
          ['[3,4]', 3, '3 ≥ 3 keep → end = 4', 1]
        ],
        out: '1'
      },
      remember: [
        '**Sort by end**, greedily keep the earliest-ending interval.',
        'Touching ends (`[1,2]`, `[2,3]`) do not overlap: use `>=`.',
        'Same greedy as "max meetings in one room" and 452.'
      ],
      pattern: 'Intervals · greedy by end',
      java: [
        ['Integer.compare(a[1], b[1])', 'sort by end without subtraction overflow'],
        ['Integer.MIN_VALUE', 'so the first interval is always kept']
      ],
      time: 'O(n log n)', space: 'O(1) extra',
      test: { call: 'eraseOverlapIntervals(new int[][]{{1,2},{2,3},{3,4},{1,3}})', expect: '1' }
    },

    452: {
      slug: 'minimum-number-of-arrows-to-burst-balloons',
      title: 'Minimum Number of Arrows to Burst Balloons',
      idea: [
        'Sort balloons by end. Shoot the first arrow at the first end: it bursts every balloon that starts at or before it.',
        'The first balloon that starts after the arrow needs a new arrow at its end.'
      ],
      code: String.raw`
class Solution {
    public int findMinArrowShots(int[][] points) {
        Arrays.sort(points, (a, b) -> Integer.compare(a[1], b[1]));   // by end (values reach ±2^31)
        int arrows = 1, pos = points[0][1];
        for (int i = 1; i < points.length; i++) {
            if (points[i][0] > pos) {          // arrow at pos misses this balloon
                arrows++;
                pos = points[i][1];
            }
        }
        return arrows;
    }
}`,
      dry: {
        input: 'points = [[10,16],[2,8],[1,6],[7,12]] → by end [[1,6],[2,8],[7,12],[10,16]]',
        cols: ['balloon', 'arrow at', 'hit?', 'arrows'],
        rows: [
          ['[1,6]', 6, 'first arrow', 1],
          ['[2,8]', 6, '2 ≤ 6 yes', 1],
          ['[7,12]', 6, '7 > 6 no → new arrow at 12', 2],
          ['[10,16]', 12, '10 ≤ 12 yes', 2]
        ],
        out: '2'
      },
      remember: [
        '**Sort by end, shoot at the end.**',
        'New arrow only when `start > pos` (touching counts as hit).',
        'Use `Integer.compare`; `a[1] - b[1]` overflows on this problem\'s inputs.'
      ],
      pattern: 'Intervals · greedy by end',
      java: [
        ['Integer.compare(x, y)', 'safe comparator for any ints']
      ],
      time: 'O(n log n)', space: 'O(1) extra',
      test: { call: 'findMinArrowShots(new int[][]{{10,16},{2,8},{1,6},{7,12}})', expect: '2' }
    },

    986: {
      slug: 'interval-list-intersections',
      title: 'Interval List Intersections',
      idea: [
        'One pointer per list. The overlap of two intervals is `[max(starts), min(ends)]`, valid if start ≤ end.',
        'Then advance the pointer whose interval ends first: it cannot overlap anything further.'
      ],
      code: String.raw`
class Solution {
    public int[][] intervalIntersection(int[][] A, int[][] B) {
        List<int[]> res = new ArrayList<>();
        int i = 0, j = 0;
        while (i < A.length && j < B.length) {
            int lo = Math.max(A[i][0], B[j][0]);
            int hi = Math.min(A[i][1], B[j][1]);
            if (lo <= hi) res.add(new int[]{lo, hi});
            if (A[i][1] < B[j][1]) i++;       // A's interval ends first
            else j++;
        }
        return res.toArray(new int[0][]);
    }
}`,
      dry: {
        input: 'A = [[0,2],[5,10],[13,23],[24,25]], B = [[1,5],[8,12],[15,24],[25,26]]',
        cols: ['A[i]', 'B[j]', 'overlap', 'move'],
        rows: [
          ['[0,2]', '[1,5]', '[1,2]', 'i++'],
          ['[5,10]', '[1,5]', '[5,5]', 'j++'],
          ['[5,10]', '[8,12]', '[8,10]', 'i++'],
          ['[13,23]', '[8,12]', 'none (13 > 12)', 'j++'],
          ['[13,23]', '[15,24]', '[15,23]', 'i++'],
          ['[24,25]', '[15,24]', '[24,24]', 'j++'],
          ['[24,25]', '[25,26]', '[25,25]', 'i++ → done']
        ],
        out: '[[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]]'
      },
      remember: [
        'Overlap = **[max start, min end]** if `lo <= hi`.',
        'Advance whichever **ends first**.',
        'Same two-pointer walk as merging two sorted lists.'
      ],
      pattern: 'Intervals · two pointers over two lists',
      java: [
        ['new int[]{lo, hi}', 'new pair for the result'],
        ['toArray(new int[0][])', 'List<int[]> → int[][]']
      ],
      time: 'O(m + n)', space: 'O(m + n) output',
      test: { call: 'intervalIntersection(new int[][]{{0,2},{5,10},{13,23},{24,25}}, new int[][]{{1,5},{8,12},{15,24},{25,26}})', expect: '[[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]]' }
    }
  }
});
