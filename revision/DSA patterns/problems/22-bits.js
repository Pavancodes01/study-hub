section('bits', 'Bit Manipulation', {
  intro: 'XOR is the most useful tool: x ^ x = 0 and x ^ 0 = x, so pairs disappear. n & (n − 1) removes the lowest 1 bit. 1 << i is a number with only bit i set.',
  clues: [['Everything appears twice except one', 'XOR of all numbers'], ['Power of two, count the 1 bits', 'n & (n − 1)'], ['Small n, all subsets', 'Bitmask from 0 to 2ⁿ − 1'], ['Appears three times', 'Count each bit modulo 3']]
}, String.raw`
### get-set-bit | Get and Set the i-th Bit | E |
Q: Read bit i of a number, and return the number with bit i set to 1. Bit 0 is on the right.
IN: n = 5, i = 1
OUT: [0,7]
USE: Mask with 1 << i
WHY: 1 << i has a 1 only at place i. AND reads this place, OR sets it. In the same way, n ^ mask flips it and n & ~mask clears it.
HOW:
- Make the mask 1 << i.
- Get: n & mask is not 0 if the bit is set.
- Set: n | mask.
CODE:
class Solution {
    public int[] getAndSet(int n, int i) {
        int mask = 1 << i;
        int bit = (n & mask) != 0 ? 1 : 0;
        int withBit = n | mask;
        //~ "n" | n | Integer.toBinaryString(n)
        //~ "mask = 1 << " + i | mask | Integer.toBinaryString(mask)
        //~ "get: n & mask" | n & mask | "bit is " + bit
        //~ "set: n OR mask" | withBit | Integer.toBinaryString(withBit)
        return new int[]{bit, withBit};
    }
}
DRY: step | value | bits
COST: O(1) | O(1)

### 231 | Power of Two | E | power-of-two
Q: Is n a power of two (1, 2, 4, 8, …)?
IN: n = 16
OUT: true
USE: n & (n − 1)
WHY: A power of two has exactly one 1 bit. n − 1 turns this bit off and sets all lower ones, so both have no bit in common.
HOW:
- n must be larger than 0.
- n & (n − 1) removes the lowest 1 bit. If nothing is left, there was only one.
CODE:
class Solution {
    public boolean isPowerOfTwo(int n) {
        //~ Integer.toBinaryString(n) | Integer.toBinaryString(n - 1) | n & (n - 1)
        return n > 0 && (n & (n - 1)) == 0;
    }
}
DRY: n | n − 1 | n & (n − 1)
COST: O(1) | O(1)

### 191 | Number of 1 Bits | E | number-of-1-bits
Q: Count the 1 bits of a number.
IN: n = 11
OUT: 3
USE: n & (n − 1), again and again
WHY: Each time you do it, exactly one 1 bit disappears. So the number of rounds is the answer.
HOW:
- While n is not 0, set n = n & (n − 1) and count.
CODE:
class Solution {
    public int hammingWeight(int n) {
        int count = 0;
        while (n != 0) {
            n &= n - 1;
            count++;
            //~ count | Integer.toBinaryString(n)
        }
        return count;
    }
}
DRY: removed bits | n afterwards
COST: O(number of 1 bits) | O(1)

### 338 | Counting Bits | E | counting-bits
Q: For every number from 0 to n, return the count of its 1 bits.
IN: n = 5
OUT: [0,1,1,2,1,2]
USE: DP on bits
WHY: i / 2 is i without its last bit, and you already know that answer.
HOW:
- bits[i] = bits[i >> 1] + (i & 1).
CODE:
class Solution {
    public int[] countBits(int n) {
        int[] bits = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            bits[i] = bits[i >> 1] + (i & 1);
            //~ i | Integer.toBinaryString(i) | bits[i >> 1] + " + " + (i & 1) | bits[i]
        }
        return bits;
    }
}
DRY: i | bits | bits[i / 2] + last bit | count
COST: O(n) | O(1) besides the result

### 190 | Reverse Bits | E | reverse-bits
Q: Turn the order of the 32 bits of a number around.
IN: n = 43261596
OUT: 964176192
USE: Move the bits one by one
WHY: Take the last bit of n and push it into the result from the right. After 32 rounds the order is reversed.
HOW:
- Move the result one place to the left.
- Add the last bit of n.
- Move n one place to the right. Do this 32 times.
CODE:
class Solution {
    public int reverseBits(int n) {
        int res = 0;
        for (int i = 0; i < 32; i++) {
            int bit = n & 1;
            res = (res << 1) | bit;
            n >>>= 1;                                  // >>> fills with 0, also for negative numbers
            //~ i + 1 | bit | Integer.toBinaryString(res)
        }
        return res;
    }
}
DRY: round | last bit | result
COST: O(32) | O(1)

### 136 | hub
Q: Every number appears twice, only one appears once. Find it with O(1) memory.
WHY: XOR of two equal numbers is 0. So XOR of all numbers leaves the single one.

### 137 | Single Number II | M | single-number-ii
Q: Every number appears three times, only one appears once. Find it with O(1) memory.
IN: nums = [2,2,3,2]
OUT: 3
USE: Count each bit modulo 3
WHY: XOR only removes pairs. But at each bit place, the numbers that appear three times add 0 or 3. The rest by 3 belongs to the single number.
HOW:
- For each of the 32 places, count how many numbers have a 1 there.
- If the count is not divisible by 3, the single number has this bit.
CODE:
class Solution {
    public int singleNumber(int[] nums) {
        int res = 0;
        for (int i = 0; i < 32; i++) {
            int count = 0;
            for (int x : nums) count += (x >> i) & 1;
            if (count % 3 != 0) res |= 1 << i;
            //~? count > 0 ? i | count | count % 3 | res
        }
        return res;
    }
}
DRY: bit | numbers with a 1 | rest by 3 | result
COST: O(32 × n) | O(1)

### 260 | Single Number III | M | single-number-iii
Q: Two numbers appear once, all others twice. Find both with O(1) memory.
IN: nums = [1,2,1,3,2,5]
OUT: [3,5]
USE: XOR, then split into two groups
WHY: XOR of all gives a ^ b. Every 1 bit in it is a place where a and b differ. Split all numbers by such a bit, and each group has only one single number.
HOW:
- XOR all numbers.
- Take the lowest 1 bit with x & −x.
- XOR the numbers with this bit and the numbers without it separately.
CODE:
class Solution {
    public int[] singleNumber(int[] nums) {
        int both = 0;
        for (int x : nums) both ^= x;
        int bit = both & -both;                        // lowest place where a and b differ
        int a = 0, b = 0;
        for (int x : nums) {
            if ((x & bit) != 0) a ^= x;
            else b ^= x;
            //~ x | (x & bit) != 0 ? "group a" : "group b" | a | b
        }
        return new int[]{a, b};
    }
}
DRY: number | group (split bit is 2) | a | b
COST: O(n) | O(1)

### 268 | Missing Number | E | missing-number
Q: The array has n different numbers from 0 to n. One is missing. Which one?
IN: nums = [3,0,1]
OUT: 2
USE: XOR of indexes and values
WHY: If you XOR all numbers from 0 to n with all values, every number that is there appears twice and disappears.
HOW:
- Start with n, because no index has this value.
- XOR every index and every value.
- n × (n + 1) / 2 − sum works too.
CODE:
class Solution {
    public int missingNumber(int[] nums) {
        int res = nums.length;
        for (int i = 0; i < nums.length; i++) {
            int old = res;
            res ^= i ^ nums[i];
            //~ i | nums[i] | old + " ^ " + i + " ^ " + nums[i] | res
        }
        return res;
    }
}
DRY: i | value | calculation | result
COST: O(n) | O(1)

### xor-range | XOR of a Range | M | https://www.geeksforgeeks.org/problems/find-xor-of-numbers-from-l-to-r/1
Q: Calculate left ^ (left + 1) ^ … ^ right without a loop.
IN: left = 3, right = 7
OUT: 3
USE: Prefix XOR with a pattern of 4
WHY: XOR from 0 to n repeats in steps of 4: n, 1, n + 1, 0. And as with prefix sums, the part before left cancels out.
HOW:
- upTo(n) is the XOR from 0 to n. Use n % 4 to find it.
- The answer is upTo(right) ^ upTo(left − 1).
CODE:
class Solution {
    public int rangeXor(int left, int right) {
        int res = upTo(right) ^ upTo(left - 1);
        //~ "both together" | "-" | res
        return res;
    }
    private int upTo(int n) {
        int res = switch (n % 4) { case 0 -> n; case 1 -> 1; case 2 -> n + 1; default -> 0; };
        //~ "0 to " + n | n % 4 | res
        return res;
    }
}
DRY: range | n % 4 | XOR
COST: O(1) | O(1)

### subsets-bitmask | Subsets using a Bitmask | M | https://leetcode.com/problems/subsets/
Q: Return all subsets of different numbers without recursion.
IN: nums = [1,2,3]
OUT: [[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]
USE: Count from 0 to 2ⁿ − 1
WHY: Each number is in or out, which is one bit. So every number from 0 to 2ⁿ − 1 describes exactly one subset.
HOW:
- Go through all masks from 0 to 2ⁿ − 1.
- If bit i is set, nums[i] is in the subset.
CODE:
class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        for (int mask = 0; mask < 1 << nums.length; mask++) {
            List<Integer> cur = new ArrayList<>();
            for (int i = 0; i < nums.length; i++) if ((mask & (1 << i)) != 0) cur.add(nums[i]);
            res.add(cur);
            //~ mask | Integer.toBinaryString(mask + 8).substring(1) | cur
        }
        return res;
    }
}
DRY: mask | bits | subset
COST: O(2ⁿ × n) | O(1) besides the result

### 421 | Maximum XOR of Two Numbers in an Array | M | maximum-xor-of-two-numbers-in-an-array
Q: Find the largest XOR of any two numbers in the array.
IN: nums = [3,10,5,25,2,8]
OUT: 28
USE: Trie of bits
WHY: For a large XOR, the highest bits should be different. A trie of bits lets you choose the opposite bit at each step, if there is one.
HOW:
- Insert each number from the highest bit to the lowest.
- For each number, walk down again and take the opposite bit when possible. Then this bit of the XOR is 1.
- Save the largest result.
CODE:
class Solution {
    private static class Bit { Bit[] next = new Bit[2]; }

    public int findMaximumXOR(int[] nums) {
        //@ Store all numbers as bits :: Go from bit 30 down to 0, so that the most important bits are at the top.
        Bit root = new Bit();
        for (int x : nums) {
            Bit cur = root;
            for (int i = 30; i >= 0; i--) {
                int b = (x >> i) & 1;
                if (cur.next[b] == null) cur.next[b] = new Bit();
                cur = cur.next[b];
            }
        }
        //@ Look for the best partner :: The opposite bit adds 1 << i to the result. A higher bit is worth more than all lower ones together, so greedy is correct.
        int best = 0;
        for (int x : nums) {
            Bit cur = root;
            int xor = 0;
            for (int i = 30; i >= 0; i--) {
                int b = (x >> i) & 1;
                if (cur.next[1 - b] != null) { xor |= 1 << i; cur = cur.next[1 - b]; }
                else cur = cur.next[b];
            }
            best = Math.max(best, xor);
            //~ x | x ^ xor | xor | best
        }
        //@end
        return best;
    }
}
DRY: number | best partner | XOR | best
COST: O(31 × n) | O(31 × n)
`);
