section('sliding-window', 'Sliding Window', {
  intro: 'Keep a window [left, right] over the array and update its state when it moves, instead of counting everything again. The right side adds, the left side removes.',
  clues: [['Subarray or substring of fixed size k', 'Fixed window: add one, drop one'], ['Longest … that is still valid', 'Grow right; shrink left while it is not valid'], ['Shortest … that is valid', 'Grow right; while it is valid, save and shrink'], ['Count subarrays with exactly k', 'atMost(k) − atMost(k − 1)']]
}, String.raw`
### max-sum-k | Maximum Sum Subarray of Size K | E |
Q: Find the largest sum of any k numbers next to each other.
IN: nums = [2,1,5,1,3,2], k = 3
OUT: 9
USE: Sliding window, fixed size
WHY: "Next to each other" and a fixed size k. Two neighbouring windows differ by only one number on each side.
HOW:
- Add the new number on the right.
- If the window is bigger than k, take away the number that left.
- Save the best sum when the window is full.
CODE:
class Solution {
    public int maxSum(int[] nums, int k) {
        int sum = 0, best = Integer.MIN_VALUE;
        for (int i = 0; i < nums.length; i++) {
            sum += nums[i];
            if (i >= k) sum -= nums[i - k];
            if (i >= k - 1) best = Math.max(best, sum);
            //~ i | nums[i] | i >= k ? "" + nums[i - k] : "-" | sum | best
        }
        return best;
    }
}
DRY: i | added | dropped | sum | best
COST: O(n) | O(1)

### 643 | Maximum Average Subarray I | E | maximum-average-subarray-i
Q: Find k numbers next to each other with the largest average. Return the average.
IN: nums = [1,12,-5,-6,50,3], k = 4
OUT: 12.75
USE: Sliding window, fixed size
WHY: The size is fixed, so the largest average is simply the largest sum divided by k.
HOW:
- Keep the sum of the last k numbers.
- Save the largest sum.
- Divide once at the end.
CODE:
class Solution {
    public double findMaxAverage(int[] nums, int k) {
        int sum = 0;
        for (int i = 0; i < k; i++) sum += nums[i];
        int best = sum;
        //~ "0 to " + (k - 1) | sum | best
        for (int i = k; i < nums.length; i++) {
            sum += nums[i] - nums[i - k];
            best = Math.max(best, sum);
            //~ (i - k + 1) + " to " + i | sum | best
        }
        return (double) best / k;
    }
}
DRY: window | sum | best
COST: O(n) | O(1)

### 209 | Minimum Size Subarray Sum | M | minimum-size-subarray-sum
Q: All numbers are positive. Find the length of the shortest subarray whose sum is at least the target, or 0.
IN: target = 7, nums = [2,3,1,2,4,3]
OUT: 2
USE: Sliding window, shortest valid
WHY: All numbers are positive, so adding makes the sum bigger and removing makes it smaller. That is what lets a window work.
HOW:
- Add numbers on the right until the sum is big enough.
- While it is big enough, save the length and drop a number on the left.
CODE:
class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        int left = 0, sum = 0, best = Integer.MAX_VALUE;
        for (int right = 0; right < nums.length; right++) {
            sum += nums[right];
            while (sum >= target) {
                best = Math.min(best, right - left + 1);
                //~ "valid" | left + " to " + right | sum | best
                sum -= nums[left++];
            }
            //~ "too small" | left + " to " + right | sum | best
        }
        return best == Integer.MAX_VALUE ? 0 : best;
    }
}
DRY: state | window | sum | best
COST: O(n) | O(1)

### 713 | Subarray Product Less Than K | M | subarray-product-less-than-k
Q: All numbers are positive. Count the subarrays whose product is less than k.
IN: nums = [10,5,2,6], k = 100
OUT: 8
USE: Sliding window, count at each step
WHY: Positive numbers again: a longer window means a bigger product. For each right end, every start between left and right gives a valid subarray.
HOW:
- Multiply the new number in.
- While the product is too big, divide out the left number.
- Add the window length: that many subarrays end at right.
CODE:
class Solution {
    public int numSubarrayProductLessThanK(int[] nums, int k) {
        if (k <= 1) return 0;
        int left = 0, product = 1, count = 0;
        for (int right = 0; right < nums.length; right++) {
            product *= nums[right];
            while (product >= k) product /= nums[left++];
            count += right - left + 1;
            //~ nums[right] | left + " to " + right | product | right - left + 1 | count
        }
        return count;
    }
}
DRY: added | window | product | new subarrays | count
COST: O(n) | O(1)

### 3 | hub
Q: Find the length of the longest substring without a repeated character.
WHY: "Longest substring" with a rule. When a repeat enters, move the left side past the old copy.

### 567 | hub
Q: Does s2 contain a permutation of s1, meaning the same letters in any order, next to each other?
WHY: A permutation has the same length and the same letter counts. So slide a window of that fixed length and compare counts.

### 438 | Find All Anagrams in a String | M | find-all-anagrams-in-a-string
Q: Return every start index in s where an anagram of p begins.
IN: s = "cbaebabacd", p = "abc"
OUT: [0,6]
USE: Sliding window, fixed size, letter counts
WHY: An anagram of p always has the length of p. So the window size is fixed, and only the letter counts matter.
HOW:
- Store how many of each letter p needs.
- Adding a letter lowers its need, removing it raises the need again.
- Count how many letters are still missing. When it is 0, the window is an anagram.
CODE:
class Solution {
    public List<Integer> findAnagrams(String s, String p) {
        int[] need = new int[128];
        for (char c : p.toCharArray()) need[c]++;
        int missing = p.length(), k = p.length();
        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < s.length(); i++) {
            if (need[s.charAt(i)]-- > 0) missing--;
            if (i >= k && ++need[s.charAt(i - k)] > 0) missing++;
            if (missing == 0) res.add(i - k + 1);
            //~ i | s.substring(Math.max(0, i - k + 1), i + 1) | missing | res
        }
        return res;
    }
}
DRY: i | window | missing | result
COST: O(n) | O(1)

### 239 | hub
Q: A window of size k moves over the array. Return the largest number in each window.
WHY: A number that is smaller and older than another one can never be the maximum again. Drop such numbers and keep the rest in a deque; the front is always the maximum.
PART: Remove what left the window :: The deque holds indexes, so you can see that the front one is too old. :: dq.peekFirst() <= i - k ~~ pollFirst
PART: Remove what can never win :: The new number is bigger and stays longer, so smaller numbers at the back are useless. :: while (!dq ~~ dq.offerLast
PART: Read the answer :: What stays in the deque goes down from front to back. The front is the maximum. :: if (i >= k - 1) ~~ if (i >= k - 1)

### 424 | Longest Repeating Character Replacement | M | longest-repeating-character-replacement
Q: You may change up to k characters. What is the longest substring you can make with only one letter?
IN: s = "AABABBA", k = 1
OUT: 4
USE: Sliding window, longest valid
WHY: A window is fine if (its length − count of its most common letter) is at most k. Those are the letters you have to change.
HOW:
- Count the new letter and remember the highest count seen.
- If more than k letters need a change, move the left side by one.
- The window never gets smaller than the best one, so its last size is the answer.
CODE:
class Solution {
    public int characterReplacement(String s, int k) {
        int[] count = new int[26];
        int left = 0, most = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            most = Math.max(most, ++count[s.charAt(right) - 'A']);
            if (right - left + 1 - most > k) count[s.charAt(left++) - 'A']--;
            best = Math.max(best, right - left + 1);
            //~ s.charAt(right) | s.substring(left, right + 1) | most | best
        }
        return best;
    }
}
DRY: added | window | highest count | best
COST: O(n) | O(1)

### 1248 | Count Number of Nice Subarrays | M | count-number-of-nice-subarrays
Q: Count the subarrays that contain exactly k odd numbers.
IN: nums = [1,1,2,1,1], k = 3
OUT: 2
USE: Sliding window: atMost(k) − atMost(k − 1)
WHY: "Exactly k" is hard for a window, because growing and shrinking can both stay valid. "At most k" is easy. Exactly k = at most k minus at most k − 1.
HOW:
- atMost(k): keep a window with no more than k odd numbers and add its length at each step.
- Return atMost(k) − atMost(k − 1).
CODE:
class Solution {
    public int numberOfSubarrays(int[] nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }
    private int atMost(int[] nums, int k) {
        int left = 0, odd = 0, total = 0;
        for (int right = 0; right < nums.length; right++) {
            odd += nums[right] % 2;
            while (odd > k) odd -= nums[left++] % 2;
            total += right - left + 1;
            //~ "atMost(" + k + ")" | left + " to " + right | odd | total
        }
        return total;
    }
}
DRY: call | window | odd numbers | total
COST: O(n) | O(1)

### 340 | Longest Substring with At Most K Distinct Characters | M | longest-substring-with-at-most-k-distinct-characters
Q: Find the length of the longest substring with at most k different characters.
IN: s = "eceba", k = 2
OUT: 3
USE: Sliding window, longest valid
WHY: "Longest substring" and "at most k" are the classic words for a window that grows and shrinks.
HOW:
- Count the new character in a map.
- While the map has more than k keys, remove characters on the left.
- Save the longest window.
CODE:
class Solution {
    public int lengthOfLongestSubstringKDistinct(String s, int k) {
        Map<Character, Integer> count = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            count.merge(s.charAt(right), 1, Integer::sum);
            while (count.size() > k) {
                char c = s.charAt(left++);
                if (count.merge(c, -1, Integer::sum) == 0) count.remove(c);
            }
            best = Math.max(best, right - left + 1);
            //~ s.charAt(right) | s.substring(left, right + 1) | count | best
        }
        return best;
    }
}
DRY: added | window | counts | best
COST: O(n) | O(k)

### 30 | Substring with Concatenation of All Words | H | substring-with-concatenation-of-all-words
Q: All words have the same length. Find every start index in s where all words appear one after another, in any order, each used once.
IN: s = "barfoothefoobarman", words = ["foo","bar"]
OUT: [0,9]
USE: Sliding window that moves word by word
WHY: It is "find all anagrams", but with words instead of letters. Because all words have the same length, you can cut s into blocks of that length.
HOW:
- Count how many times each word is needed.
- Try each start offset from 0 to word length − 1, so every way of cutting s is covered.
- In each offset, slide a window one word at a time.
CODE:
class Solution {
    public List<Integer> findSubstring(String s, String[] words) {
        //@ What we need :: Count the words, the same way you count letters for an anagram.
        Map<String, Integer> need = new HashMap<>();
        for (String w : words) need.merge(w, 1, Integer::sum);
        int len = words[0].length();
        List<Integer> res = new ArrayList<>();
        //@ Every way to cut the text :: With words of length 3 you can cut s starting at 0, 1 or 2. Offset 3 is the same cut as 0.
        for (int offset = 0; offset < len; offset++) {
            Map<String, Integer> have = new HashMap<>();
            int left = offset, used = 0;
            //@ Slide by one word :: Add the next word. If there are too many of it, remove words on the left until it fits. A word that is not needed at all empties the window.
            for (int right = offset; right + len <= s.length(); right += len) {
                String w = s.substring(right, right + len);
                have.merge(w, 1, Integer::sum);
                used++;
                while (have.get(w) > need.getOrDefault(w, 0)) {
                    have.merge(s.substring(left, left + len), -1, Integer::sum);
                    left += len;
                    used--;
                }
                if (used == words.length) res.add(left);
                //~ offset | w | s.substring(left, right + len) | used | res
            }
            //@end
        }
        return res;
    }
}
DRY: offset | word | window | words in window | result
COST: O(n × word length) | O(number of words)

### 1456 | Maximum Number of Vowels in a Substring of Given Length | M | maximum-number-of-vowels-in-a-substring-of-given-length
Q: What is the largest number of vowels in any substring of length k?
IN: s = "abciiidef", k = 3
OUT: 3
USE: Sliding window, fixed size
WHY: The length is given, so the window size is fixed. Only the vowel count changes when it moves.
HOW:
- Add 1 if the new letter is a vowel.
- Subtract 1 if the letter that left was a vowel.
- Save the highest count.
CODE:
class Solution {
    public int maxVowels(String s, int k) {
        int count = 0, best = 0;
        for (int i = 0; i < s.length(); i++) {
            if (isVowel(s.charAt(i))) count++;
            if (i >= k && isVowel(s.charAt(i - k))) count--;
            best = Math.max(best, count);
            //~ i | s.substring(Math.max(0, i - k + 1), i + 1) | count | best
        }
        return best;
    }
    private boolean isVowel(char c) { return "aeiou".indexOf(c) >= 0; }
}
DRY: i | window | vowels | best
COST: O(n) | O(1)

### 1876 | Substrings of Size Three with Distinct Characters | E | substrings-of-size-three-with-distinct-characters
AKA: Count Good Substrings
Q: Count the substrings of length 3 in which all three characters are different.
IN: s = "xyzzaz"
OUT: 1
USE: Sliding window, fixed size 3
WHY: The window has only 3 letters, so you can compare them directly.
HOW:
- Look at every three letters in a row.
- Count the window if no two of them are equal.
CODE:
class Solution {
    public int countGoodSubstrings(String s) {
        int count = 0;
        for (int i = 2; i < s.length(); i++) {
            char a = s.charAt(i - 2), b = s.charAt(i - 1), c = s.charAt(i);
            boolean good = a != b && b != c && a != c;
            if (good) count++;
            //~ s.substring(i - 2, i + 1) | good ? "yes" : "no" | count
        }
        return count;
    }
}
DRY: window | all different? | count
COST: O(n) | O(1)

### no-three-same | Longest Substring Without 3 Identical Consecutive Characters | M |
Q: Find the length of the longest substring in which no character appears 3 times in a row.
IN: s = "aabbbaa"
OUT: 4
USE: Sliding window, longest valid
WHY: "Longest substring" with a rule. Only the last three letters can break the rule, so checking a new letter costs O(1).
HOW:
- Move right one letter at a time.
- If the last three letters are equal, the window must start at the second of them.
- Save the longest window.
CODE:
class Solution {
    public int longest(String s) {
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (right >= 2 && c == s.charAt(right - 1) && c == s.charAt(right - 2)) left = right - 1;
            best = Math.max(best, right - left + 1);
            //~ c | s.substring(left, right + 1) | best
        }
        return best;
    }
}
DRY: added | window | best
COST: O(n) | O(1)

### 1695 | Maximum Erasure Value | M | maximum-erasure-value
Q: Find the largest sum of a subarray in which all numbers are different.
IN: nums = [4,2,4,5,6]
OUT: 17
USE: Sliding window, longest valid
WHY: It is "longest substring without repeats", but you add up the values instead of counting them.
HOW:
- Before adding a number, remove from the left until that number is not in the window.
- Add it to the set and to the sum.
- Save the largest sum.
CODE:
class Solution {
    public int maximumUniqueSubarray(int[] nums) {
        Set<Integer> window = new HashSet<>();
        int left = 0, sum = 0, best = 0;
        for (int x : nums) {
            while (!window.add(x)) {
                window.remove(nums[left]);
                sum -= nums[left++];
            }
            sum += x;
            best = Math.max(best, sum);
            //~ x | window | sum | best
        }
        return best;
    }
}
DRY: added | window | sum | best
COST: O(n) | O(n)

### 1004 | hub
Q: You may change up to k zeroes to ones. What is the longest row of ones you can get?
WHY: Turn the words around: find the longest window with at most k zeroes.

### 76 | hub
Q: Find the shortest substring of s that contains every character of t, with repeats.
WHY: "Shortest substring that contains" is a window: grow until it is valid, then shrink while it stays valid.
PART: Count what is needed :: need[c] says how many more of c we want. missing is the total number still wanted. :: int[] need ~~ int missing
PART: Grow on the right :: Take the next letter. Only a letter that was still needed lowers missing. :: for (int right ~~ missing--
PART: Shrink on the left :: While nothing is missing, save the window and give back the left letter. If that letter was needed, the window is not valid any more. :: while (missing == 0) ~~ left++
`);
