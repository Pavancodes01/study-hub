section('two-pointers', 'Two Pointers', {
  intro: 'Two indexes walk the array instead of two nested loops. Each step looks at both and moves only one of them, because the other choice can no longer give a better answer.',
  clues: [['Sorted array and a pair or triplet', 'One pointer at each end, move inward'], ['Change the array in place, O(1) space', 'A read pointer and a write pointer'], ['Palindrome or reverse', 'Compare or swap the two ends'], ['Three groups of values', 'low, mid and high pointers']]
}, String.raw`
### 26 | hub
Q: A sorted array has repeated numbers. Remove the repeats in place so each number appears once, and return how many are left.
WHY: The array is sorted, so equal numbers sit next to each other. "In place" means one pointer reads and another writes.

### 167 | hub
Q: Given a sorted array, find two numbers that add up to the target. Return their positions, counting from 1.
WHY: Sorted array plus a pair. If the sum is too small, only a bigger left number can help. If it is too big, only a smaller right number can.

### 283 | hub
Q: Move all zeroes to the end of the array. Keep the other numbers in the same order, and do it in place.
WHY: "In place" and "keep the order" point to a read pointer and a write pointer. The write pointer marks where the next non-zero goes.

### 344 | hub
Q: Reverse an array of characters in place.
WHY: The first and last characters swap places, then the next two, and so on. That is one pointer at each end.

### 11 | hub
Q: Each number is the height of a wall. Pick two walls that hold the most water between them.
WHY: Start with the widest pair. Width only shrinks from here, so the only hope for more water is a taller wall: move the shorter one.

### 125 | hub
Q: Is the text a palindrome if you ignore upper case, spaces and symbols?
WHY: A palindrome reads the same from both ends, so compare from both ends and skip what does not count.

### 977 | Squares of a Sorted Array | E | squares-of-a-sorted-array
Q: The array is sorted and may contain negative numbers. Return the squares of all numbers, also sorted.
IN: nums = [-4,-1,0,3,10]
OUT: [0,1,9,16,100]
USE: Two pointers from both ends, fill from the back
WHY: The biggest square is always at one of the two ends: a very negative number or a very positive one. So the ends tell you the next largest value.
HOW:
- Put left at the start and right at the end.
- Compare the two squares and write the bigger one at the last free place of the result.
- Move the pointer you used, and go one place back in the result.
CODE:
class Solution {
    public int[] sortedSquares(int[] nums) {
        int left = 0, right = nums.length - 1;
        int[] res = new int[nums.length];
        for (int k = nums.length - 1; k >= 0; k--) {
            int a = nums[left] * nums[left], b = nums[right] * nums[right];
            if (a > b) { res[k] = a; left++; }
            else { res[k] = b; right--; }
            //~ k | a | b | a > b ? "take left" : "take right" | res
        }
        return res;
    }
}
DRY: k | left² | right² | choice | res
COST: O(n) | O(n) for the result

### 27 | Remove Element | E | remove-element
Q: Remove every copy of val from the array in place. Return how many numbers are left. What stays in the array after that length is ignored.
IN: nums = [3,2,2,3], val = 3
OUT: 2
USE: Read and write pointers
WHY: You must change the array in place with O(1) space. One pointer reads every number, the other marks where the next kept number goes.
HOW:
- Read each number from left to right.
- If it is not val, copy it to the write position and move write forward.
- At the end, write is the new length.
CODE:
class Solution {
    public int removeElement(int[] nums, int val) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            boolean keep = nums[read] != val;
            if (keep) nums[write++] = nums[read];
            //~ read | keep ? "keep" : "skip" | write | nums
        }
        return write;
    }
}
DRY: read | action | write | nums
COST: O(n) | O(1)

### 15 | hub
Q: Find all different triplets that add up to 0.
WHY: Fix one number and the rest is "find a pair with a given sum". After sorting, that is the two-pointer pair search, and equal neighbours make repeats easy to skip.

### 75 | hub
AKA: Sort Colors, Dutch National Flag
Q: The array has only 0, 1 and 2. Sort it in one pass without a sort function.
WHY: There are only three groups. Keep the 0s on the left, the 2s on the right, and let a middle pointer decide where each number goes.

### 2161 | Partition Array According to Given Pivot | M | partition-array-according-to-given-pivot
AKA: Partition Array
Q: Put all numbers smaller than the pivot first, then the ones equal to it, then the bigger ones. Inside each group keep the original order.
IN: nums = [9,12,5,10,14,3,10], pivot = 10
OUT: [9,5,3,10,10,12,14]
USE: Two pointers, filling a result from both ends
WHY: Three groups again, but now the order must stay. Reading forward gives the small ones in order. Reading backward gives the big ones in order.
HOW:
- Fill the result with the pivot, so the middle group is already done.
- Read from the left and write the smaller numbers from the front.
- Read from the right and write the bigger numbers from the back.
CODE:
class Solution {
    public int[] pivotArray(int[] nums, int pivot) {
        int n = nums.length, left = 0, right = n - 1;
        int[] res = new int[n];
        Arrays.fill(res, pivot);
        for (int i = 0, j = n - 1; i < n; i++, j--) {
            if (nums[i] < pivot) res[left++] = nums[i];
            if (nums[j] > pivot) res[right--] = nums[j];
            //~ nums[i] | nums[j] | res
        }
        return res;
    }
}
DRY: from left | from right | res
COST: O(n) | O(n)

### 88 | hub
Q: Merge two sorted arrays. The first one has enough empty space at its end to hold both.
WHY: The free space is at the end, so write the largest number first, from the back. Then nothing is overwritten before it is read.

### 42 | hub
Q: Each number is the height of a bar. How much rain water stays between the bars?
WHY: Water above a bar depends on the lower of the two highest walls around it. Moving the lower side inward means that side's highest wall is already known to be the limit.
PART: What decides the water :: Water above one bar = min(highest wall on the left, highest wall on the right) − its own height. We keep both maximums, but only the smaller one matters. :: int l = 0 ~~ int leftMax
PART: The left wall is lower :: There is a wall on the right that is at least as high, so the left maximum is the limit. Add the water for this bar and move left inward. :: if (height[l] ~~ l++
PART: The right wall is lower :: The mirror case. Now the right maximum is the limit. :: } else { ~~ r--

### 845 | Longest Mountain in Array | M | longest-mountain-in-array
Q: A mountain goes strictly up and then strictly down, with at least 3 numbers. Return the length of the longest mountain, or 0.
IN: arr = [2,1,4,7,3,2,5]
OUT: 5
USE: Expand from the peak
WHY: Every mountain has exactly one peak. Once you find a peak, two pointers can walk down on both sides.
HOW:
- Look for a peak: a number bigger than both neighbours.
- Walk left while the numbers keep going down, and do the same to the right.
- Save the length, then continue from the right foot, because no new peak can be inside this mountain.
CODE:
class Solution {
    public int longestMountain(int[] arr) {
        int best = 0, i = 1;
        while (i < arr.length - 1) {
            boolean peak = arr[i - 1] < arr[i] && arr[i] > arr[i + 1];
            if (!peak) {
                //~ i | arr[i] | "no peak" | "" | best
                i++;
                continue;
            }
            int left = i, right = i;
            while (left > 0 && arr[left - 1] < arr[left]) left--;
            while (right < arr.length - 1 && arr[right] > arr[right + 1]) right++;
            best = Math.max(best, right - left + 1);
            //~ i | arr[i] | "peak" | "from " + left + " to " + right | best
            i = right + 1;
        }
        return best;
    }
}
DRY: i | arr[i] | peak? | mountain | best
COST: O(n) | O(1)

### 443 | String Compression | M | string-compression
Q: Replace each group of equal characters by the character and its count, in place. A group of one gets no number. Return the new length.
IN: chars = ["a","a","b","b","c","c","c"]
OUT: 6
USE: Read and write pointers
WHY: The result is never longer than the input, so you can write into the same array behind the read pointer.
HOW:
- Read one full group and count it.
- Write the character. If the count is more than 1, write each digit of the count.
- Go on with the next group.
CODE:
class Solution {
    public int compress(char[] chars) {
        int write = 0, read = 0;
        while (read < chars.length) {
            char c = chars[read];
            int start = read;
            while (read < chars.length && chars[read] == c) read++;
            int count = read - start;
            chars[write++] = c;
            if (count > 1) for (char d : String.valueOf(count).toCharArray()) chars[write++] = d;
            //~ c | count | write | chars
        }
        return write;
    }
}
DRY: group | count | write | chars
COST: O(n) | O(1)
`);
