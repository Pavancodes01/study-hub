section('binary-search', 'Binary Search', {
  intro: 'Each step throws away half of what is left. It works on a sorted array, and also on a range of possible answers, as long as "works" and "does not work" are cleanly split.',
  clues: [['Sorted array, find a value or its place', 'Classic binary search'], ['Sorted, then rotated', 'One half is always sorted; check that half'], ['Smallest / largest value that still works', 'Binary search on the answer + a check method'], ['First or last position', 'Do not stop at the first match, keep going to one side']]
}, String.raw`
### 704 | Binary Search | E | binary-search
Q: Find the index of the target in a sorted array, or return −1.
IN: nums = [-1,0,3,5,9,12], target = 9
OUT: 4
USE: Classic binary search
WHY: Sorted array and one value to find. Looking at the middle tells you which half can be ignored.
HOW:
- Look at the middle number.
- If it is the target, return the index.
- If it is too small, go on in the right half. If it is too big, in the left half.
- The recursive form is the same: call the method again with the new low and high.
CODE:
class Solution {
    public int search(int[] nums, int target) {
        int low = 0, high = nums.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;          // no overflow
            //~ low | high | mid | nums[mid] | nums[mid] == target ? "found" : nums[mid] < target ? "go right" : "go left"
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }
}
DRY: low | high | mid | nums[mid] | action
COST: O(log n) | O(1), O(log n) if recursive

### 278 | First Bad Version | E | first-bad-version
Q: Versions 1 to n. After the first bad one, all are bad. Find the first bad version with as few checks as possible.
IN: n = 5, first bad version = 4
OUT: 4
USE: Binary search for the first true
WHY: The checks look like good, good, good, bad, bad. One clean switch point is all that binary search needs.
HOW:
- If mid is bad, the answer is mid or earlier: high = mid.
- If mid is good, the answer is later: low = mid + 1.
- When low and high meet, that is the answer.
CODE:
class Solution extends VersionControl {
    public int firstBadVersion(int n) {
        int low = 1, high = n;
        while (low < high) {
            int mid = low + (high - low) / 2;
            //~ low | high | mid | isBadVersion(mid) ? "bad" : "good"
            if (isBadVersion(mid)) high = mid;
            else low = mid + 1;
        }
        return low;
    }
}
DRY: low | high | mid | check
COST: O(log n) | O(1)

### 35 | Search Insert Position | E | search-insert-position
Q: Return the index of the target in a sorted array, or the index where it should be inserted.
IN: nums = [1,3,5,6], target = 2
OUT: 1
USE: Binary search for the first number ≥ target
WHY: Both cases ask the same: where is the first number that is not smaller than the target?
HOW:
- If nums[mid] is at least the target, mid can be the answer: high = mid.
- Otherwise low = mid + 1.
- Start high at n, because the place can be after the last number.
CODE:
class Solution {
    public int searchInsert(int[] nums, int target) {
        int low = 0, high = nums.length;
        while (low < high) {
            int mid = (low + high) / 2;
            //~ low | high | mid | nums[mid] | nums[mid] >= target ? "high = mid" : "low = mid + 1"
            if (nums[mid] >= target) high = mid;
            else low = mid + 1;
        }
        return low;
    }
}
DRY: low | high | mid | nums[mid] | action
COST: O(log n) | O(1)

### 374 | Guess Number Higher or Lower | E | guess-number-higher-or-lower
Q: Someone picked a number from 1 to n. guess(x) returns −1 if x is too high, 1 if it is too low, 0 if it is right. Find the number.
IN: n = 10, picked number = 6
OUT: 6
USE: Classic binary search
WHY: Each answer says "higher" or "lower", and that removes half of the numbers if you guess the middle.
HOW:
- Guess the middle.
- Go left or right as the answer says.
CODE:
class Solution extends GuessGame {
    public int guessNumber(int n) {
        int low = 1, high = n;
        while (low <= high) {
            int mid = low + (high - low) / 2, answer = guess(mid);
            //~ low | high | mid | answer == 0 ? "correct" : answer < 0 ? "too high" : "too low"
            if (answer == 0) return mid;
            if (answer < 0) high = mid - 1;
            else low = mid + 1;
        }
        return -1;
    }
}
DRY: low | high | guess | answer
COST: O(log n) | O(1)

### 34 | hub
Q: Find the first and the last index of the target in a sorted array with repeats.
WHY: Sorted array, but you may not stop at the first match. Search twice: once to the left side and once to the right side.

### 33 | hub
Q: A sorted array was rotated at some point. Find the target in O(log n).
WHY: Cut it in the middle and at least one half is still sorted. In a sorted half you can see at once if the target is inside.

### 81 | Search in Rotated Sorted Array II | M | search-in-rotated-sorted-array-ii
Q: The same as before, but numbers can repeat. Return true if the target is in the array.
IN: nums = [2,5,6,0,0,1,2], target = 0
OUT: true
USE: Binary search in a rotated array, with repeats
WHY: One half is still sorted. The only new problem: if both ends and the middle are equal, you cannot tell which half it is.
HOW:
- If nums[low], nums[mid] and nums[high] are equal, drop one from each end.
- Otherwise find the sorted half and check if the target is inside it.
CODE:
class Solution {
    public boolean search(int[] nums, int target) {
        int low = 0, high = nums.length - 1;
        while (low <= high) {
            int mid = (low + high) / 2;
            //~ low | high | nums[mid] | nums[mid] == target ? "found" : nums[low] == nums[mid] && nums[mid] == nums[high] ? "cannot tell" : nums[low] <= nums[mid] ? "left" : "right"
            if (nums[mid] == target) return true;
            if (nums[low] == nums[mid] && nums[mid] == nums[high]) { low++; high--; }
            else if (nums[low] <= nums[mid]) {                                     // left half is sorted
                if (nums[low] <= target && target < nums[mid]) high = mid - 1;
                else low = mid + 1;
            } else {                                                                // right half is sorted
                if (nums[mid] < target && target <= nums[high]) low = mid + 1;
                else high = mid - 1;
            }
        }
        return false;
    }
}
DRY: low | high | nums[mid] | sorted half
COST: O(log n) on average, O(n) with many repeats | O(1)

### 153 | Find Minimum in Rotated Sorted Array | M | find-minimum-in-rotated-sorted-array
Q: A sorted array without repeats was rotated. Find the smallest number.
IN: nums = [4,5,6,7,0,1,2]
OUT: 0
USE: Binary search, compare with the last number
WHY: Every number of the first part is bigger than the last number, and every number of the second part is not. That is one clean switch point.
HOW:
- If nums[mid] is bigger than nums[high], the minimum is on the right of mid.
- Otherwise it is mid or on the left.
CODE:
class Solution {
    public int findMin(int[] nums) {
        int low = 0, high = nums.length - 1;
        while (low < high) {
            int mid = (low + high) / 2;
            //~ low | high | nums[mid] | nums[high] | nums[mid] > nums[high] ? "low = mid + 1" : "high = mid"
            if (nums[mid] > nums[high]) low = mid + 1;
            else high = mid;
        }
        return nums[low];
    }
}
DRY: low | high | nums[mid] | nums[high] | action
COST: O(log n) | O(1)

### 162 | Find Peak Element | M | find-peak-element
Q: Find any index whose number is bigger than both neighbours. Outside the array counts as −∞.
IN: nums = [1,2,1,3,5,6,4]
OUT: 5
USE: Binary search uphill
WHY: The array is not sorted, but if the next number is bigger, going uphill must reach a peak on that side. So half can still be dropped.
HOW:
- Compare nums[mid] with nums[mid + 1].
- Going up: a peak is on the right. Going down: a peak is at mid or on the left.
CODE:
class Solution {
    public int findPeakElement(int[] nums) {
        int low = 0, high = nums.length - 1;
        while (low < high) {
            int mid = (low + high) / 2;
            //~ low | high | nums[mid] | nums[mid + 1] | nums[mid] < nums[mid + 1] ? "uphill, go right" : "downhill, go left"
            if (nums[mid] < nums[mid + 1]) low = mid + 1;
            else high = mid;
        }
        return low;
    }
}
DRY: low | high | nums[mid] | next | action
COST: O(log n) | O(1)

### 74 | Search a 2D Matrix | M | search-a-2d-matrix
Q: Each row is sorted, and each row starts with a bigger number than the row before ends with. Is the target in the matrix?
IN: matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3
OUT: true
USE: Binary search on a flat index
WHY: Put the rows one after another and you have one sorted array. So use one binary search over all cells.
HOW:
- Count cells from 0 to rows × columns − 1.
- Cell number mid is in row mid / columns and column mid % columns.
- Do a classic binary search.
CODE:
class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int cols = matrix[0].length, low = 0, high = matrix.length * cols - 1;
        while (low <= high) {
            int mid = (low + high) / 2, value = matrix[mid / cols][mid % cols];
            //~ low | high | mid | "row " + mid / cols + ", col " + mid % cols | value
            if (value == target) return true;
            if (value < target) low = mid + 1;
            else high = mid - 1;
        }
        return false;
    }
}
DRY: low | high | mid | cell | value
COST: O(log(m × n)) | O(1)

### 240 | Search a 2D Matrix II | M | search-a-2d-matrix-ii
Q: Rows are sorted from left to right and columns from top to bottom. Is the target in the matrix?
IN: matrix = [[1,4,7,11],[2,5,8,12],[3,6,9,16],[10,13,14,17]], target = 5
OUT: true
USE: Walk from the top right corner
WHY: In the top right corner, going left makes numbers smaller and going down makes them bigger. So each look removes a full row or column.
HOW:
- Start in the top right corner.
- If the number is too big, go left. If it is too small, go down.
CODE:
class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int r = 0, c = matrix[0].length - 1;
        while (r < matrix.length && c >= 0) {
            //~ r | c | matrix[r][c] | matrix[r][c] == target ? "found" : matrix[r][c] > target ? "too big, left" : "too small, down"
            if (matrix[r][c] == target) return true;
            if (matrix[r][c] > target) c--;
            else r++;
        }
        return false;
    }
}
DRY: row | col | value | action
COST: O(m + n) | O(1)

### 1901 | Find a Peak Element II | M | find-a-peak-element-ii
AKA: Peak Element in 2D Matrix
Q: Find a cell that is bigger than its up to four neighbours. No two neighbours are equal.
IN: mat = [[10,20,15],[21,30,14],[7,16,32]]
OUT: [1,1]
USE: Binary search on rows
WHY: Take the largest number of the middle row. It already beats its left and right neighbours. If the row below has something bigger there, a peak must exist in that direction.
HOW:
- Find the largest number of the middle row.
- If the cell below it is bigger, search the lower half. Otherwise search this row and above.
- When one row is left, its largest number is a peak.
CODE:
class Solution {
    public int[] findPeakGrid(int[][] mat) {
        int low = 0, high = mat.length - 1;
        while (low < high) {
            int mid = (low + high) / 2, c = maxCol(mat[mid]);
            //~ low + " to " + high | mid | mat[mid][c] | mat[mid + 1][c] | mat[mid][c] < mat[mid + 1][c] ? "go down" : "stay or go up"
            if (mat[mid][c] < mat[mid + 1][c]) low = mid + 1;
            else high = mid;
        }
        //~ low + " to " + high | low | mat[low][maxCol(mat[low])] | "-" | "one row left: peak"
        return new int[]{low, maxCol(mat[low])};
    }
    private int maxCol(int[] row) {
        int best = 0;
        for (int c = 1; c < row.length; c++) if (row[c] > row[best]) best = c;
        return best;
    }
}
DRY: rows | mid row | largest in row | cell below | action
COST: O(n log m) for m rows and n columns | O(1)

### 875 | hub
Q: Koko eats k bananas per hour from one pile at a time. What is the smallest k that finishes all piles within h hours?
WHY: "Smallest value that still works." If speed k is enough, every faster speed is enough too. So search the speed.

### 1011 | hub
Q: Packages go on a ship in the given order. What is the smallest capacity that ships all of them within the given days?
WHY: A bigger ship never needs more days. So the capacities split into "too small" and "enough", and you search for the first that is enough.

### 1482 | Minimum Number of Days to Make m Bouquets | M | minimum-number-of-days-to-make-m-bouquets
Q: Flower i blooms on day bloomDay[i]. One bouquet needs k flowers next to each other. What is the first day on which you can make m bouquets?
IN: bloomDay = [1,10,3,10,2], m = 3, k = 1
OUT: 3
USE: Binary search on the answer
WHY: "First day on which it works." If day d works, every later day works too.
HOW:
- If m × k is more than the number of flowers, return −1.
- Search between day 1 and the last bloom day.
- Check a day: walk through the garden and count groups of k open flowers next to each other.
CODE:
class Solution {
    public int minDays(int[] bloomDay, int m, int k) {
        if ((long) m * k > bloomDay.length) return -1;
        int low = 1, high = 0;
        for (int d : bloomDay) high = Math.max(high, d);
        while (low < high) {
            int mid = (low + high) / 2, made = bouquets(bloomDay, mid, k);
            //~ low | high | mid | made | made >= m ? "enough, go left" : "too few, go right"
            if (made >= m) high = mid;
            else low = mid + 1;
        }
        return low;
    }
    private int bouquets(int[] bloomDay, int day, int k) {
        int made = 0, row = 0;
        for (int d : bloomDay) {
            row = d <= day ? row + 1 : 0;
            if (row == k) { made++; row = 0; }
        }
        return made;
    }
}
DRY: low | high | day | bouquets | action
COST: O(n log(max day)) | O(1)

### 410 | hub
Q: Cut the array into k parts. Make the largest part sum as small as possible.
WHY: "Smallest possible largest value" is the sign for binary search on the answer. If a limit works, every bigger limit works too.
PART: Set the search range :: The limit cannot be smaller than the largest number, and never needs to be more than the total sum. :: int lo = 0 ~~ for (int x
PART: Check one limit :: Fill a part until the next number does not fit, then open a new part. This gives the smallest number of parts for that limit. :: private int pieces ~~ return count
PART: Search the smallest limit that works :: If at most k parts are needed, try a smaller limit. Otherwise the limit must be bigger. :: while (lo < hi) ~~ else lo

### 1818 | Minimum Absolute Sum Difference | M | minimum-absolute-sum-difference
Q: The cost is the sum of |nums1[i] − nums2[i]|. You may replace one number of nums1 with another number of nums1. What is the smallest cost? Return it modulo 1,000,000,007.
IN: nums1 = [1,7,5], nums2 = [2,3,5]
OUT: 3
USE: Sorted copy + closest value search
WHY: For each position you want the number in nums1 that is closest to nums2[i]. "Closest value" in sorted data is a binary search.
HOW:
- Add up the cost without any change.
- For each position, find the closest number to nums2[i] and see how much that saves.
- Only one change is allowed, so subtract the biggest saving.
CODE:
class Solution {
    public int minAbsoluteSumDiff(int[] nums1, int[] nums2) {
        TreeSet<Integer> sorted = new TreeSet<>();
        for (int x : nums1) sorted.add(x);
        long total = 0;
        int save = 0;
        for (int i = 0; i < nums1.length; i++) {
            int diff = Math.abs(nums1[i] - nums2[i]), best = diff;
            Integer below = sorted.floor(nums2[i]), above = sorted.ceiling(nums2[i]);
            if (below != null) best = Math.min(best, nums2[i] - below);
            if (above != null) best = Math.min(best, above - nums2[i]);
            total += diff;
            save = Math.max(save, diff - best);
            //~ i | diff | best | total | save
        }
        return (int) ((total - save) % 1_000_000_007);
    }
}
DRY: i | difference now | best possible | total | biggest saving
COST: O(n log n) | O(n)

### 4 | hub
Q: Find the median of two sorted arrays in O(log(m + n)).
WHY: Sorted input and log time mean binary search. You search how many numbers the left half takes from the first array; the rest comes from the second one.
PART: Search the shorter array :: Choosing i numbers from a fixes j = half − i numbers from b. The shorter array keeps j inside the allowed range. :: if (a.length ~~ int lo = 0
PART: Look at the four numbers at the cut :: Last on the left and first on the right, for both arrays. Use −∞ or +∞ if a side is empty. :: int i = (lo ~~ int bR
PART: Correct cut :: Every number on the left is at most every number on the right. Then the median is at the cut. :: if (aL <= bR ~~ return (Math.max
PART: Move the cut :: If a's left number is too big, take fewer from a. Otherwise take more. :: else if (aL > bR) ~~ else lo

### aggressive-cows | Aggressive Cows | M | https://www.spoj.com/problems/AGGRCOW/
Q: Put c cows into stalls at the given positions. Make the smallest distance between two cows as large as possible.
IN: stalls = [1,2,4,8,9], cows = 3
OUT: 3
USE: Binary search on the answer
WHY: "Make the smallest as large as possible." If the cows fit with distance d, they also fit with every smaller distance.
HOW:
- Sort the stalls.
- Check a distance: put a cow in the first stall, then in every stall that is far enough from the last cow.
- Search for the largest distance that still fits all cows.
CODE:
class Solution {
    public int largestMinDistance(int[] stalls, int cows) {
        Arrays.sort(stalls);
        int low = 1, high = stalls[stalls.length - 1] - stalls[0], best = 0;
        while (low <= high) {
            int mid = (low + high) / 2, placed = place(stalls, mid);
            //~ low | high | mid | placed | placed >= cows ? "fits, try bigger" : "does not fit"
            if (placed >= cows) { best = mid; low = mid + 1; }
            else high = mid - 1;
        }
        return best;
    }
    private int place(int[] stalls, int distance) {
        int count = 1, last = stalls[0];
        for (int s : stalls) if (s - last >= distance) { count++; last = s; }
        return count;
    }
}
DRY: low | high | distance | cows placed | action
COST: O(n log n + n log(range)) | O(1)

### allocate-books | Allocate Books | M | https://www.geeksforgeeks.org/problems/allocate-minimum-number-of-pages0937/1
Q: Give books to students in the given order. Each student gets books next to each other, at least one. Make the largest number of pages for one student as small as possible.
IN: pages = [12,34,67,90], students = 2
OUT: 113
USE: Binary search on the answer
WHY: This is Split Array Largest Sum with other words: books are the numbers, students are the parts.
HOW:
- The limit is between the thickest book and all pages together.
- Check a limit: give books to a student until the next one does not fit, then go to the next student.
- Search for the smallest limit that needs no more students than you have.
CODE:
class Solution {
    public int minPages(int[] pages, int students) {
        if (students > pages.length) return -1;
        int low = 0, high = 0;
        for (int p : pages) { low = Math.max(low, p); high += p; }
        while (low < high) {
            int mid = (low + high) / 2, need = needed(pages, mid);
            //~ low | high | mid | need | need <= students ? "works, try smaller" : "too small"
            if (need <= students) high = mid;
            else low = mid + 1;
        }
        return low;
    }
    private int needed(int[] pages, int limit) {
        int count = 1, sum = 0;
        for (int p : pages) {
            if (sum + p > limit) { count++; sum = 0; }
            sum += p;
        }
        return count;
    }
}
DRY: low | high | limit | students needed | action
COST: O(n log(sum)) | O(1)
`);
