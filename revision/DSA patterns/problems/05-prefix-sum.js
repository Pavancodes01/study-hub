section('prefix-sum', 'Prefix Sum', {
  intro: 'Store the running total. The sum of any range is then one subtraction: total up to the end − total before the start. With a map of earlier totals you can also find or count ranges with a given sum.',
  clues: [['Many range sum questions on the same array', 'Build the prefix array once'], ['Count or find subarrays with sum exactly k, negative numbers allowed', 'Prefix sum + HashMap'], ['Sum divisible by k', 'Store the remainder of the prefix sum'], ['Left part compared with right part', 'Running left sum, right = total − left']]
}, String.raw`
### 303 | Range Sum Query - Immutable | E | range-sum-query-immutable
Q: The array never changes. Answer many questions of the form "what is the sum from index left to right?".
IN: nums = [-2,0,3,-5,2,-1], sumRange(0,2), sumRange(2,5)
OUT: [1,-1]
USE: Prefix sum
WHY: Many sum questions on the same array. Adding the numbers again for every question is slow, so prepare the totals once.
HOW:
- prefix[i] is the sum of the first i numbers. prefix[0] is 0.
- The sum from left to right is prefix[right + 1] − prefix[left].
CODE:
class NumArray {
    private final int[] prefix;

    public NumArray(int[] nums) {
        prefix = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++) prefix[i + 1] = prefix[i] + nums[i];
        //~ "build" | prefix | "-"
    }
    public int sumRange(int left, int right) {
        //~ "sumRange(" + left + ", " + right + ")" | prefix[right + 1] + " − " + prefix[left] | prefix[right + 1] - prefix[left]
        return prefix[right + 1] - prefix[left];
    }
}
TEST: NumArray a = new NumArray(new int[]{-2, 0, 3, -5, 2, -1}); return List.of(a.sumRange(0, 2), a.sumRange(2, 5));
DRY: call | prefix values | answer
COST: O(n) to build, O(1) per question | O(n)

### 560 | hub
Q: Count the subarrays whose sum is exactly k. Numbers can be negative.
WHY: Negative numbers break the sliding window. But a subarray sum is the difference of two running totals, so count how often "current total − k" was seen before.

### 325 | Maximum Size Subarray Sum Equals k | M | maximum-size-subarray-sum-equals-k
Q: Find the length of the longest subarray whose sum is exactly k. Numbers can be negative.
IN: nums = [1,-1,5,-2,3], k = 3
OUT: 4
USE: Prefix sum + HashMap (first index)
WHY: Exact sum with negative numbers, like the problem before. "Longest" means you want the earliest place where each total appeared.
HOW:
- Keep the running total.
- If total − k was seen at index j, the subarray after j has sum k.
- Store a total only the first time, because the earliest index gives the longest subarray.
CODE:
class Solution {
    public int maxSubArrayLen(int[] nums, int k) {
        Map<Integer, Integer> first = new HashMap<>();
        first.put(0, -1);                              // empty prefix
        int sum = 0, best = 0;
        for (int i = 0; i < nums.length; i++) {
            sum += nums[i];
            if (first.containsKey(sum - k)) best = Math.max(best, i - first.get(sum - k));
            //~ i | sum | sum - k | first.containsKey(sum - k) ? "at index " + first.get(sum - k) : "no" | best
            first.putIfAbsent(sum, i);
        }
        return best;
    }
}
DRY: i | total | total − k | seen before? | best
COST: O(n) | O(n)

### 724 | Find Pivot Index | E | find-pivot-index
Q: Find the first index where the sum on its left equals the sum on its right. Return −1 if there is none.
IN: nums = [1,7,3,6,5,6]
OUT: 3
USE: Running left sum
WHY: Left sum compared with right sum. If you know the total and the left sum, the right sum is only a subtraction.
HOW:
- Add up the total.
- Walk from the left. Right sum = total − left − nums[i].
- If both sides are equal, return i. Otherwise add nums[i] to the left sum.
CODE:
class Solution {
    public int pivotIndex(int[] nums) {
        int total = 0, left = 0;
        for (int x : nums) total += x;
        for (int i = 0; i < nums.length; i++) {
            int right = total - left - nums[i];
            //~ i | left | right | left == right ? "yes" : "no"
            if (left == right) return i;
            left += nums[i];
        }
        return -1;
    }
}
DRY: i | left sum | right sum | equal?
COST: O(n) | O(1)

### 930 | Binary Subarrays With Sum | M | binary-subarrays-with-sum
Q: The array has only 0 and 1. Count the subarrays with sum equal to goal.
IN: nums = [1,0,1,0,1], goal = 2
OUT: 4
USE: Prefix sum + count of each total
WHY: "Count subarrays with an exact sum" is the same question as Subarray Sum Equals K. The zeroes make a plain sliding window awkward.
HOW:
- Keep the running total and how often each total appeared.
- Each earlier total equal to total − goal gives one subarray.
- Totals are between 0 and n, so an array can replace the map.
CODE:
class Solution {
    public int numSubarraysWithSum(int[] nums, int goal) {
        int[] seen = new int[nums.length + 1];
        seen[0] = 1;
        int sum = 0, count = 0;
        for (int x : nums) {
            sum += x;
            int add = sum >= goal ? seen[sum - goal] : 0;
            count += add;
            seen[sum]++;
            //~ x | sum | add | count | seen
        }
        return count;
    }
}
DRY: x | total | new subarrays | count | seen
COST: O(n) | O(n)

### 795 | Number of Subarrays with Bounded Maximum | M | number-of-subarrays-with-bounded-maximum
Q: Count the subarrays whose largest number is between left and right.
IN: nums = [2,1,4,3], left = 2, right = 3
OUT: 3
USE: Count at each end position
WHY: For a subarray that ends at i, only two things matter: where the last too-big number is, and where the last number in the range is.
HOW:
- bad = last index with a number bigger than right. The subarray must start after it.
- good = last index with a number that is at least left. The subarray must include it.
- Starts from bad + 1 to good are valid, so add good − bad.
CODE:
class Solution {
    public int numSubarrayBoundedMax(int[] nums, int left, int right) {
        int bad = -1, good = -1, count = 0;
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] > right) bad = i;
            if (nums[i] >= left) good = i;
            count += good - bad;
            //~ i | nums[i] | bad | good | good - bad | count
        }
        return count;
    }
}
DRY: i | nums[i] | bad | good | added | count
COST: O(n) | O(1)

### 523 | Continuous Subarray Sum | M | continuous-subarray-sum
Q: Is there a subarray of at least two numbers whose sum is a multiple of k?
IN: nums = [23,2,4,6,7], k = 6
OUT: true
USE: Prefix sum remainder + HashMap
WHY: If two running totals have the same remainder by k, the part between them is a multiple of k.
HOW:
- Keep the running total modulo k.
- If this remainder was seen before at least 2 places earlier, return true.
- Store the first index of each remainder.
CODE:
class Solution {
    public boolean checkSubarraySum(int[] nums, int k) {
        Map<Integer, Integer> first = new HashMap<>();
        first.put(0, -1);
        int rem = 0;
        for (int i = 0; i < nums.length; i++) {
            rem = (rem + nums[i]) % k;
            //~ i | nums[i] | rem | first.containsKey(rem) ? "at index " + first.get(rem) : "no"
            if (first.containsKey(rem)) {
                if (i - first.get(rem) >= 2) return true;
            } else {
                first.put(rem, i);
            }
        }
        return false;
    }
}
DRY: i | nums[i] | remainder | seen before?
COST: O(n) | O(min(n, k))

### 1493 | Longest Subarray of 1's After Deleting One Element | M | longest-subarray-of-1s-after-deleting-one-element
Q: You must delete exactly one number. What is the longest subarray of only ones you can then have?
IN: nums = [0,1,1,1,0,1,1,0,1]
OUT: 5
USE: Sliding window with at most one zero
WHY: After the deletion, two groups of ones join. So look for the longest window with at most one zero, and do not count one element.
HOW:
- Grow the window on the right and count zeroes.
- If there are two zeroes, shrink from the left.
- The answer is window length − 1.
CODE:
class Solution {
    public int longestSubarray(int[] nums) {
        int left = 0, zeros = 0, best = 0;
        for (int right = 0; right < nums.length; right++) {
            if (nums[right] == 0) zeros++;
            while (zeros > 1) if (nums[left++] == 0) zeros--;
            best = Math.max(best, right - left);       // one element is deleted
            //~ left + " to " + right | zeros | right - left | best
        }
        return best;
    }
}
DRY: window | zeroes | length − 1 | best
COST: O(n) | O(1)

### 1524 | Number of Sub-arrays With Odd Sum | M | number-of-sub-arrays-with-odd-sum
Q: Count the subarrays with an odd sum. Return the count modulo 1,000,000,007.
IN: arr = [1,3,5]
OUT: 4
USE: Prefix sum, only odd or even
WHY: A sum is odd exactly when one of the two running totals is odd and the other is even. So the totals themselves do not matter.
HOW:
- Keep whether the running total is odd or even.
- If it is odd, add the number of even totals before it. If it is even, add the number of odd ones.
- The empty prefix counts as one even total.
CODE:
class Solution {
    public int numOfSubarrays(int[] arr) {
        int odd = 0, even = 1, sum = 0;
        long count = 0;
        for (int x : arr) {
            sum += x;
            if (sum % 2 != 0) { count += even; odd++; }
            else { count += odd; even++; }
            //~ x | sum | odd | even | count
        }
        return (int) (count % 1_000_000_007);
    }
}
DRY: x | total | odd totals | even totals | count
COST: O(n) | O(1)

### longest-sum-at-most-k | Longest Subarray With Sum at Most K | M |
Q: All numbers are positive. Find the length of the longest subarray whose sum is at most k.
IN: nums = [3,1,2,1,4], k = 5
OUT: 3
USE: Sliding window over a running sum
WHY: With positive numbers the sum only grows when the window grows. So when it is too big, dropping numbers on the left is the only fix.
HOW:
- Add the new number to the sum.
- While the sum is more than k, drop the left number.
- Save the longest window.
CODE:
class Solution {
    public int longest(int[] nums, int k) {
        int left = 0, sum = 0, best = 0;
        for (int right = 0; right < nums.length; right++) {
            sum += nums[right];
            while (sum > k) sum -= nums[left++];
            best = Math.max(best, right - left + 1);
            //~ nums[right] | left + " to " + right | sum | best
        }
        return best;
    }
}
DRY: added | window | sum | best
COST: O(n) | O(1)

### 238 | hub
Q: For each position, return the product of all other numbers. Do not use division.
WHY: The product of all others = product of everything on the left × product of everything on the right. That is a prefix from both sides.
`);
