// Top 80: Arrays & Hashing, Two Pointers, Sliding Window, Binary Search
// mine:true = the solution I wrote myself (kept as written, indentation only cleaned up)
addGroup({
  id: 'arr', title: 'Arrays & Hashing',
  tip: 'Need "have I seen this before?" in O(1)? Use a HashMap or HashSet. Counting letters? An int[26] array is enough.',
  items: [
    { lc: 1, t: 'Two Sum', slug: 'two-sum', d: 'E', mine: true,
      idea: 'For each number, the partner you need is target - num. Check the map for the partner first, then store num → index.',
      ex: 'nums = [2,7,11,15], target = 9 → [0,1]', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public int[] twoSum(int[] nums, int target) {

        Map<Integer,Integer> map = new HashMap<>();

        for(int i =0;i<nums.length;i++){

            int diff = target - nums[i];

            if(map.containsKey(diff)){
                return new int[]{map.get(diff),i};
            }else{
                map.put(nums[i],i);
            }
        }

        return null;
    }
}` },

    { lc: 217, t: 'Contains Duplicate', slug: 'contains-duplicate', d: 'E', mine: true,
      idea: 'Put numbers in a HashSet one by one. If a number is already in the set, it is a duplicate.',
      ex: '[1,2,3,1] → true', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public boolean containsDuplicate(int[] nums) {

        Set<Integer> set = new HashSet<>();

        for(int i=0;i<nums.length;i++){
            if(set.contains(nums[i])){
                return true;
            }
            set.add(nums[i]);
        }
        return false;
    }
}` },

    { lc: 242, t: 'Valid Anagram', slug: 'valid-anagram', d: 'E', mine: true,
      idea: 'Count letters: +1 for each letter of s, -1 for each letter of t. If every count ends at 0, they are anagrams.',
      ex: 's = "anagram", t = "nagaram" → true', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public boolean isAnagram(String s, String t) {

        if(s.length()!=t.length()){
            return false;
        }

        int[] freq=new int[26];

        for (int i = 0; i < s.length(); i++) {
            freq[s.charAt(i) - 'a']++;
            freq[t.charAt(i) - 'a']--;
        }

        for (int count : freq) {
            if (count != 0) {
                return false;
            }
        }
        return true;
    }
}` },

    { lc: 121, t: 'Best Time to Buy and Sell Stock', slug: 'best-time-to-buy-and-sell-stock', d: 'E', mine: true,
      idea: 'Keep the cheapest price seen so far. Each day, profit = today - cheapest. Keep the best profit.',
      ex: '[7,1,5,3,6,4] → 5 (buy at 1, sell at 6)', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int maxProfit(int[] prices) {

        int maxProfit=0;
        int buyPrice=prices[0];

        for(int i=1;i<prices.length;i++){

            int profit=prices[i]-buyPrice;

            if(profit>maxProfit){
                maxProfit=Math.max(profit,maxProfit);
            }

            if(prices[i]< buyPrice){
                buyPrice=prices[i];
            }
        }
        return maxProfit;
    }
}` },

    { lc: 169, t: 'Majority Element', slug: 'majority-element', d: 'E',
      idea: 'Voting: same as candidate → count+1, different → count-1. When count hits 0, pick a new candidate. The majority always survives.',
      ex: '[2,2,1,1,1,2,2] → 2', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int majorityElement(int[] nums) {
        int candidate = nums[0];
        int count = 0;

        for (int i = 0; i < nums.length; i++) {
            if (count == 0) {
                candidate = nums[i];
            }
            if (nums[i] == candidate) {
                count++;
            } else {
                count--;
            }
        }
        return candidate;
    }
}` },

    { lc: 136, t: 'Single Number', slug: 'single-number', d: 'E',
      idea: 'XOR everything. a ^ a = 0 and a ^ 0 = a, so pairs cancel out and only the single number is left.',
      ex: '[4,1,2,1,2] → 4', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int singleNumber(int[] nums) {
        int result = 0;

        for (int i = 0; i < nums.length; i++) {
            result = result ^ nums[i];
        }
        return result;
    }
}` },

    { lc: 14, t: 'Longest Common Prefix', slug: 'longest-common-prefix', d: 'E',
      idea: 'Start with the first word as the prefix. For every other word, chop the last letter off the prefix until the word starts with it.',
      ex: '["flower","flow","flight"] → "fl"', tc: 'O(total chars)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public String longestCommonPrefix(String[] strs) {
        String prefix = strs[0];

        for (int i = 1; i < strs.length; i++) {
            while (!strs[i].startsWith(prefix)) {
                prefix = prefix.substring(0, prefix.length() - 1);
            }
        }
        return prefix;
    }
}` },

    { lc: 49, t: 'Group Anagrams', slug: 'group-anagrams', d: 'M',
      idea: 'Anagrams look the same after sorting their letters ("eat", "tea" → "aet"). Use the sorted word as the map key and collect words in a list.',
      ex: '["eat","tea","tan","ate","nat","bat"] → [["eat","tea","ate"],["tan","nat"],["bat"]]', tc: 'O(n · k log k)', sc: 'O(n · k)',
      code: String.raw`
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> map = new HashMap<>();

        for (String word : strs) {
            char[] chars = word.toCharArray();
            Arrays.sort(chars);
            String key = new String(chars);

            if (!map.containsKey(key)) {
                map.put(key, new ArrayList<>());
            }
            map.get(key).add(word);
        }
        return new ArrayList<>(map.values());
    }
}` },

    { lc: 128, t: 'Longest Consecutive Sequence', slug: 'longest-consecutive-sequence', d: 'M',
      idea: 'Put all numbers in a set. Only start counting from a number whose num-1 is NOT in the set (the start of a run), then count up.',
      ex: '[100,4,200,1,3,2] → 4 (1,2,3,4)', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int num : nums) {
            set.add(num);
        }

        int longest = 0;
        for (int num : set) {
            if (!set.contains(num - 1)) {      // start of a run
                int length = 1;
                while (set.contains(num + length)) {
                    length++;
                }
                longest = Math.max(longest, length);
            }
        }
        return longest;
    }
}` },

    { lc: 560, t: 'Subarray Sum Equals K', slug: 'subarray-sum-equals-k', d: 'M',
      idea: 'Keep a running sum. If (sum - k) was seen before, those subarrays end here and sum to k. Map stores sum → how many times seen. Start with map.put(0, 1).',
      ex: 'nums = [1,1,1], k = 2 → 2', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> map = new HashMap<>();
        map.put(0, 1);                         // empty prefix

        int sum = 0;
        int count = 0;
        for (int i = 0; i < nums.length; i++) {
            sum += nums[i];
            if (map.containsKey(sum - k)) {
                count += map.get(sum - k);
            }
            map.put(sum, map.getOrDefault(sum, 0) + 1);
        }
        return count;
    }
}` },

    { lc: 238, t: 'Product of Array Except Self', slug: 'product-of-array-except-self', d: 'M',
      idea: 'Answer = (product of everything on the left) × (product of everything on the right). First pass fills left products, second pass multiplies in right products.',
      ex: '[1,2,3,4] → [24,12,8,6]', tc: 'O(n)', sc: 'O(1) extra',
      code: String.raw`
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] result = new int[n];

        result[0] = 1;
        for (int i = 1; i < n; i++) {
            result[i] = result[i - 1] * nums[i - 1];   // left product
        }

        int right = 1;
        for (int i = n - 1; i >= 0; i--) {
            result[i] = result[i] * right;             // times right product
            right = right * nums[i];
        }
        return result;
    }
}` },

    { lc: 53, t: 'Maximum Subarray', slug: 'maximum-subarray', d: 'M',
      idea: 'Kadane: keep adding to a running sum and track the best. If the running sum goes below 0, throw it away and start fresh.',
      ex: '[-2,1,-3,4,-1,2,1,-5,4] → 6 ([4,-1,2,1])', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int maxSubArray(int[] nums) {
        int currSum = 0;
        int maxSum = nums[0];

        for (int i = 0; i < nums.length; i++) {
            currSum += nums[i];
            maxSum = Math.max(maxSum, currSum);
            if (currSum < 0) {
                currSum = 0;
            }
        }
        return maxSum;
    }
}` },
  ]
});

addGroup({
  id: 'tp', title: 'Two Pointers',
  tip: 'Sorted array or a palindrome? Put one pointer at each end and move them inward. In-place rearranging? Use a slow "write" pointer and a fast "read" pointer.',
  items: [
    { lc: 125, t: 'Valid Palindrome', slug: 'valid-palindrome', d: 'E', mine: true,
      idea: 'Lowercase, remove non letters/digits, then compare from both ends moving inward.',
      ex: '"A man, a plan, a canal: Panama" → true', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public boolean isPalindrome(String s) {

        s=s.toLowerCase();

        s = s.replaceAll("[^a-z0-9]", "");

        int left=0;
        int right=s.length()-1;

        while(left<right){

            if(s.charAt(left)!=s.charAt(right)){
                return false;
            }
            left++;
            right--;
        }
        return true;
    }
}` },

    { lc: 283, t: 'Move Zeroes', slug: 'move-zeroes', d: 'E', mine: true,
      idea: 'insertPos marks where the next non-zero goes. Swap every non-zero into that spot; zeros get pushed to the end.',
      ex: '[0,1,0,3,12] → [1,3,12,0,0]', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public void moveZeroes(int[] nums) {

        int insertpos=0;

        for(int i=0;i<nums.length;i++){
            if(nums[i]!=0){
                int temp=nums[insertpos];
                nums[insertpos]=nums[i];
                nums[i]=temp;
                insertpos++;
            }
        }
    }
}` },

    { lc: 11, t: 'Container With Most Water', slug: 'container-with-most-water', d: 'M', mine: true,
      idea: 'Start with the widest container. Area = min height × width. Move the shorter wall inward, because only a taller wall can give more water.',
      ex: '[1,8,6,2,5,4,8,3,7] → 49', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int maxArea(int[] height) {

        int left=0;
        int right=height.length-1;
        int maxArea=0;

        while(left<right){
            int length= Math.min(height[left],height[right]);
            int width=right-left;
            int area= length * width;

            maxArea= Math.max(maxArea,area);

            if(height[left]< height[right]){
                left++;
            }else{
                right--;
            }
        }

        return maxArea;
    }
}` },

    { lc: 26, t: 'Remove Duplicates from Sorted Array', slug: 'remove-duplicates-from-sorted-array', d: 'E',
      idea: 'k is the write spot. When nums[i] differs from the last kept number, write it at k and move k.',
      ex: '[1,1,2] → 2, nums = [1,2,_]', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int removeDuplicates(int[] nums) {
        int k = 1;                             // nums[0] is always kept

        for (int i = 1; i < nums.length; i++) {
            if (nums[i] != nums[k - 1]) {
                nums[k] = nums[i];
                k++;
            }
        }
        return k;
    }
}` },

    { lc: 88, t: 'Merge Sorted Array', slug: 'merge-sorted-array', d: 'E',
      idea: 'Fill nums1 from the back. Compare the last real numbers of both arrays and put the bigger one at the end.',
      ex: 'nums1 = [1,2,3,0,0,0], nums2 = [2,5,6] → [1,2,2,3,5,6]', tc: 'O(m + n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m - 1;          // last real number in nums1
        int j = n - 1;          // last number in nums2
        int k = m + n - 1;      // write position

        while (j >= 0) {
            if (i >= 0 && nums1[i] > nums2[j]) {
                nums1[k] = nums1[i];
                i--;
            } else {
                nums1[k] = nums2[j];
                j--;
            }
            k--;
        }
    }
}` },

    { lc: 167, t: 'Two Sum II - Input Array Is Sorted', slug: 'two-sum-ii-input-array-is-sorted', d: 'M',
      idea: 'Sorted, so use both ends. Sum too small → move left up. Sum too big → move right down. Answer is 1-indexed.',
      ex: 'numbers = [2,7,11,15], target = 9 → [1,2]', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int[] twoSum(int[] numbers, int target) {
        int left = 0;
        int right = numbers.length - 1;

        while (left < right) {
            int sum = numbers[left] + numbers[right];
            if (sum == target) {
                return new int[]{left + 1, right + 1};
            } else if (sum < target) {
                left++;
            } else {
                right--;
            }
        }
        return new int[0];
    }
}` },

    { lc: 15, t: '3Sum', slug: '3sum', d: 'M',
      idea: 'Sort. Fix one number, then run Two Sum II on the rest with two pointers. Skip equal neighbours so no triplet repeats.',
      ex: '[-1,0,1,2,-1,-4] → [[-1,-1,2],[-1,0,1]]', tc: 'O(n²)', sc: 'O(1) extra',
      code: String.raw`
class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> result = new ArrayList<>();

        for (int i = 0; i < nums.length - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;   // skip same first number

            int left = i + 1;
            int right = nums.length - 1;
            while (left < right) {
                int sum = nums[i] + nums[left] + nums[right];
                if (sum == 0) {
                    result.add(Arrays.asList(nums[i], nums[left], nums[right]));
                    left++;
                    right--;
                    while (left < right && nums[left] == nums[left - 1]) left++;
                } else if (sum < 0) {
                    left++;
                } else {
                    right--;
                }
            }
        }
        return result;
    }
}` },

    { lc: 75, t: 'Sort Colors', slug: 'sort-colors', d: 'M',
      idea: 'Three pointers: low (next 0 spot), mid (current), high (next 2 spot). 0 → swap to low, 2 → swap to high, 1 → just move on.',
      ex: '[2,0,2,1,1,0] → [0,0,1,1,2,2]', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public void sortColors(int[] nums) {
        int low = 0, mid = 0, high = nums.length - 1;

        while (mid <= high) {
            if (nums[mid] == 0) {
                swap(nums, low, mid);
                low++;
                mid++;
            } else if (nums[mid] == 1) {
                mid++;
            } else {
                swap(nums, mid, high);
                high--;                        // don't move mid: check the swapped number
            }
        }
    }

    private void swap(int[] nums, int i, int j) {
        int temp = nums[i];
        nums[i] = nums[j];
        nums[j] = temp;
    }
}` },

    { lc: 42, t: 'Trapping Rain Water', slug: 'trapping-rain-water', d: 'H',
      idea: 'Water on a bar = min(tallest on left, tallest on right) - its height. Move the side with the smaller wall; that side\'s max decides the water.',
      ex: '[0,1,0,2,1,0,1,3,2,1,2,1] → 6', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int trap(int[] height) {
        int left = 0, right = height.length - 1;
        int leftMax = 0, rightMax = 0;
        int water = 0;

        while (left < right) {
            if (height[left] < height[right]) {
                leftMax = Math.max(leftMax, height[left]);
                water += leftMax - height[left];
                left++;
            } else {
                rightMax = Math.max(rightMax, height[right]);
                water += rightMax - height[right];
                right--;
            }
        }
        return water;
    }
}` },
  ]
});

addGroup({
  id: 'sw', title: 'Sliding Window',
  tip: 'Longest / shortest substring or subarray? Grow the window with right, and shrink from left while the window is invalid.',
  items: [
    { lc: 3, t: 'Longest Substring Without Repeating Characters', slug: 'longest-substring-without-repeating-characters', d: 'M',
      idea: 'Window from left to right with a set of its letters. If the new letter is already inside, remove from the left until it is gone.',
      ex: '"abcabcbb" → 3 ("abc")', tc: 'O(n)', sc: 'O(k)',
      code: String.raw`
class Solution {
    public int lengthOfLongestSubstring(String s) {
        Set<Character> set = new HashSet<>();
        int left = 0;
        int maxLen = 0;

        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            while (set.contains(c)) {
                set.remove(s.charAt(left));
                left++;
            }
            set.add(c);
            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }
}` },

    { lc: 567, t: 'Permutation in String', slug: 'permutation-in-string', d: 'M',
      idea: 'A permutation has the same letter counts. Slide a window of size s1 over s2 and compare the two count arrays.',
      ex: 's1 = "ab", s2 = "eidbaooo" → true ("ba")', tc: 'O(n · 26)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public boolean checkInclusion(String s1, String s2) {
        if (s1.length() > s2.length()) return false;

        int[] need = new int[26];
        int[] window = new int[26];
        for (int i = 0; i < s1.length(); i++) {
            need[s1.charAt(i) - 'a']++;
            window[s2.charAt(i) - 'a']++;
        }
        if (Arrays.equals(need, window)) return true;

        for (int right = s1.length(); right < s2.length(); right++) {
            window[s2.charAt(right) - 'a']++;                  // add new letter
            window[s2.charAt(right - s1.length()) - 'a']--;    // drop old letter
            if (Arrays.equals(need, window)) return true;
        }
        return false;
    }
}` },

    { lc: 1004, t: 'Max Consecutive Ones III', slug: 'max-consecutive-ones-iii', d: 'M',
      idea: 'Longest window with at most k zeros. Count zeros inside; when it goes over k, shrink from the left.',
      ex: 'nums = [1,1,1,0,0,0,1,1,1,1,0], k = 2 → 6', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int longestOnes(int[] nums, int k) {
        int left = 0, zeros = 0, maxLen = 0;

        for (int right = 0; right < nums.length; right++) {
            if (nums[right] == 0) zeros++;

            while (zeros > k) {
                if (nums[left] == 0) zeros--;
                left++;
            }
            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }
}` },

    { lc: 76, t: 'Minimum Window Substring', slug: 'minimum-window-substring', d: 'H',
      idea: 'Grow right until the window has every letter of t (missing == 0). Then shrink from left as long as it still has them, saving the smallest window.',
      ex: 's = "ADOBECODEBANC", t = "ABC" → "BANC"', tc: 'O(m + n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public String minWindow(String s, String t) {
        int[] need = new int[128];
        for (char c : t.toCharArray()) need[c]++;

        int left = 0, missing = t.length();
        int start = 0, minLen = Integer.MAX_VALUE;

        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (need[c] > 0) missing--;        // this letter was needed
            need[c]--;

            while (missing == 0) {             // window has all of t
                if (right - left + 1 < minLen) {
                    minLen = right - left + 1;
                    start = left;
                }
                char out = s.charAt(left);
                need[out]++;
                if (need[out] > 0) missing++;  // we just lost a needed letter
                left++;
            }
        }
        return minLen == Integer.MAX_VALUE ? "" : s.substring(start, start + minLen);
    }
}` },
  ]
});

addGroup({
  id: 'bs', title: 'Binary Search',
  tip: 'Sorted input, or "find the smallest X that works"? Halve the search space each step. Use mid = left + (right - left) / 2.',
  items: [
    { lc: 704, t: 'Binary Search', slug: 'binary-search', d: 'E',
      idea: 'Look at the middle. Equal → found. Middle too small → search right half. Too big → search left half.',
      ex: 'nums = [-1,0,3,5,9,12], target = 9 → 4', tc: 'O(log n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int search(int[] nums, int target) {
        int left = 0, right = nums.length - 1;

        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) {
                return mid;
            } else if (nums[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return -1;
    }
}` },

    { lc: 33, t: 'Search in Rotated Sorted Array', slug: 'search-in-rotated-sorted-array', d: 'M',
      idea: 'One half around mid is always sorted. Check if the target lies inside that sorted half; if yes go there, else go to the other half.',
      ex: 'nums = [4,5,6,7,0,1,2], target = 0 → 4', tc: 'O(log n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int search(int[] nums, int target) {
        int left = 0, right = nums.length - 1;

        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) return mid;

            if (nums[left] <= nums[mid]) {                 // left half is sorted
                if (target >= nums[left] && target < nums[mid]) {
                    right = mid - 1;
                } else {
                    left = mid + 1;
                }
            } else {                                       // right half is sorted
                if (target > nums[mid] && target <= nums[right]) {
                    left = mid + 1;
                } else {
                    right = mid - 1;
                }
            }
        }
        return -1;
    }
}` },

    { lc: 153, t: 'Find Minimum in Rotated Sorted Array', slug: 'find-minimum-in-rotated-sorted-array', d: 'M',
      idea: 'If nums[mid] > nums[right], the drop (minimum) is to the right of mid. Otherwise the minimum is at mid or to its left.',
      ex: '[3,4,5,1,2] → 1', tc: 'O(log n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int findMin(int[] nums) {
        int left = 0, right = nums.length - 1;

        while (left < right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] > nums[right]) {
                left = mid + 1;
            } else {
                right = mid;
            }
        }
        return nums[left];
    }
}` },

    { lc: 34, t: 'Find First and Last Position of Element', slug: 'find-first-and-last-position-of-element-in-sorted-array', d: 'M',
      idea: 'Run binary search twice. When you find the target, save it and keep going: left to find the first one, right to find the last one.',
      ex: 'nums = [5,7,7,8,8,10], target = 8 → [3,4]', tc: 'O(log n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int[] searchRange(int[] nums, int target) {
        int first = find(nums, target, true);
        int last = find(nums, target, false);
        return new int[]{first, last};
    }

    private int find(int[] nums, int target, boolean findFirst) {
        int left = 0, right = nums.length - 1;
        int ans = -1;

        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) {
                ans = mid;
                if (findFirst) right = mid - 1;    // keep looking left
                else left = mid + 1;               // keep looking right
            } else if (nums[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return ans;
    }
}` },

    { lc: 875, t: 'Koko Eating Bananas', slug: 'koko-eating-bananas', d: 'M',
      idea: 'Binary search on the answer (speed 1 to max pile). For a speed, count hours needed. Fits in h → try slower, else go faster.',
      ex: 'piles = [3,6,7,11], h = 8 → 4', tc: 'O(n log max)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int left = 1, right = 0;
        for (int p : piles) right = Math.max(right, p);

        while (left < right) {
            int speed = left + (right - left) / 2;
            long hours = 0;
            for (int p : piles) {
                hours += p / speed;
                if (p % speed != 0) hours++;   // round up
            }
            if (hours <= h) {
                right = speed;                 // works, try slower
            } else {
                left = speed + 1;              // too slow
            }
        }
        return left;
    }
}` },
  ]
});
