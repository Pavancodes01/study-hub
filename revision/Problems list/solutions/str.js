addSolutions('str', {
  intro: 'Warm-up problems that interviewers use to check clean code: one pass over chars or numbers, a couple of variables, and the right String API. Know `charAt`, `toCharArray`, `substring`, `StringBuilder`, and when a small trick (voting, XOR, "subtract if smaller than next") replaces a HashMap.',
  problems: {
    14: {
      slug: 'longest-common-prefix',
      title: 'Longest Common Prefix',
      idea: [
        'Vertical scan: check column `i` of every word. Stop at the first word that is too short or has a different char there.',
        'The prefix is `strs[0].substring(0, i)` at that moment.'
      ],
      code: String.raw`
class Solution {
    public String longestCommonPrefix(String[] strs) {
        for (int i = 0; i < strs[0].length(); i++) {
            char c = strs[0].charAt(i);
            for (int j = 1; j < strs.length; j++)
                if (i == strs[j].length() || strs[j].charAt(i) != c)   // word ended or mismatch
                    return strs[0].substring(0, i);
        }
        return strs[0];                                              // whole first word matched
    }
}`,
      dry: {
        input: 'strs = ["flower","flow","flight"]',
        cols: ['i', 'char in strs[0]', 'flow', 'flight', 'result'],
        rows: [
          [0, 'f', 'f', 'f', 'all match'],
          [1, 'l', 'l', 'l', 'all match'],
          [2, 'o', 'o', 'i', 'mismatch → "fl"']
        ],
        out: '"fl"'
      },
      remember: [
        '**Column by column**, compare with the first word.',
        'Check `i == strs[j].length()` **before** `charAt(i)`.',
        'Alternative: sort the array, compare only the first and last words.'
      ],
      pattern: 'Strings · vertical scan',
      java: [
        ['s.charAt(i)', 'char at index i'],
        ['s.substring(0, i)', 'first i chars'],
        ['s.length()', 'method on String (array uses .length field)']
      ],
      time: 'O(total chars)', space: 'O(1)',
      test: { call: 'longestCommonPrefix(new String[]{"flower","flow","flight"})', expect: 'fl' }
    },

    169: {
      slug: 'majority-element',
      title: 'Majority Element',
      idea: [
        'Boyer-Moore voting: keep a candidate and a counter. Same as candidate → +1, different → −1. When the counter hits 0, the next number becomes the candidate.',
        'The majority (more than n/2) cannot be cancelled out, so it is the final candidate.'
      ],
      code: String.raw`
class Solution {
    public int majorityElement(int[] nums) {
        int candidate = 0, count = 0;
        for (int x : nums) {
            if (count == 0) candidate = x;          // pick a new candidate
            count += (x == candidate) ? 1 : -1;     // vote for or against
        }
        return candidate;                           // guaranteed to exist
    }
}`,
      dry: {
        input: 'nums = [2,2,1,1,1,2,2]',
        cols: ['x', 'count before', 'candidate', 'count after'],
        rows: [
          [2, 0, '2 (new)', 1],
          [2, 1, 2, 2],
          [1, 2, 2, 1],
          [1, 1, 2, 0],
          [1, 0, '1 (new)', 1],
          [2, 1, 1, 0],
          [2, 0, '2 (new)', 1]
        ],
        out: '2'
      },
      remember: [
        '**Voting**: count 0 → new candidate; match +1, else −1.',
        'O(n) time, O(1) space (HashMap count is O(n) space).',
        'If a majority is not guaranteed, do a second pass to verify the count.'
      ],
      pattern: 'Arrays · Boyer-Moore voting',
      java: [
        ['cond ? 1 : -1', 'vote'],
        ['Arrays.sort(nums); nums[n / 2]', 'one-line alternative, O(n log n)']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'majorityElement(new int[]{2,2,1,1,1,2,2})', expect: '2' }
    },

    136: {
      slug: 'single-number',
      title: 'Single Number',
      idea: [
        'XOR all numbers. `x ^ x = 0` and `x ^ 0 = x`, and order does not matter, so every pair cancels and only the single number remains.'
      ],
      code: String.raw`
class Solution {
    public int singleNumber(int[] nums) {
        int res = 0;
        for (int x : nums) res ^= x;    // pairs cancel to 0
        return res;
    }
}`,
      dry: {
        input: 'nums = [4,1,2,1,2]',
        cols: ['x', 'res before (binary)', 'res after', 'decimal'],
        rows: [
          [4, '000', '100', 4],
          [1, '100', '101', 5],
          [2, '101', '111', 7],
          [1, '111', '110', 6],
          [2, '110', '100', 4]
        ],
        out: '4'
      },
      remember: [
        '**XOR everything**: duplicates cancel, `a ^ a = 0`.',
        'O(1) space, beats a HashSet.',
        'Variant (LC 137, triples): count each bit mod 3.'
      ],
      pattern: 'Arrays · bit manipulation (XOR)',
      java: [
        ['res ^= x', 'bitwise XOR assignment'],
        ['Integer.toBinaryString(x)', 'see the bits while debugging']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'singleNumber(new int[]{4,1,2,1,2})', expect: '4' }
    },

    13: {
      slug: 'roman-to-integer',
      title: 'Roman to Integer',
      idea: [
        'Add each symbol\'s value, except when it is **smaller than the next symbol**: then subtract it (IV = 5 − 1, CM = 1000 − 100).'
      ],
      code: String.raw`
class Solution {
    public int romanToInt(String s) {
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int v = value(s.charAt(i));
            if (i + 1 < s.length() && v < value(s.charAt(i + 1))) total -= v;   // IV, IX, XL, XC, CD, CM
            else total += v;
        }
        return total;
    }
    private int value(char c) {
        switch (c) {
            case 'I': return 1;
            case 'V': return 5;
            case 'X': return 10;
            case 'L': return 50;
            case 'C': return 100;
            case 'D': return 500;
            default:  return 1000;   // 'M'
        }
    }
}`,
      dry: {
        input: 's = "MCMXCIV"',
        cols: ['char', 'value', 'next value', 'action', 'total'],
        rows: [
          ['M', 1000, 100, 'add', 1000],
          ['C', 100, 1000, 'smaller → subtract', 900],
          ['M', 1000, 10, 'add', 1900],
          ['X', 10, 100, 'subtract', 1890],
          ['C', 100, 1, 'add', 1990],
          ['I', 1, 5, 'subtract', 1989],
          ['V', 5, '–', 'add', 1994]
        ],
        out: '1994'
      },
      remember: [
        '**Smaller than next → subtract, else add.**',
        'Check `i + 1 < length` before looking ahead.',
        'Reverse problem (LC 12): greedy over values 1000, 900, 500, 400 …'
      ],
      pattern: 'Strings · look-ahead scan',
      java: [
        ["switch (c) { case 'I': … }", 'map a char to a value without a HashMap'],
        ['Map.of(\'I\', 1, …)', 'alternative immutable lookup table (Java 9+)']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'romanToInt("MCMXCIV")', expect: '1994' }
    },

    28: {
      slug: 'find-the-index-of-the-first-occurrence-in-a-string',
      title: 'Find the Index of the First Occurrence in a String',
      idea: [
        'Try each start `i` where the needle still fits. Compare char by char; a full match returns `i`.',
        'Good enough for interviews (O(n·m)); mention KMP for O(n + m).'
      ],
      code: String.raw`
class Solution {
    public int strStr(String haystack, String needle) {
        int n = haystack.length(), m = needle.length();
        for (int i = 0; i + m <= n; i++) {              // needle must fit
            int j = 0;
            while (j < m && haystack.charAt(i + j) == needle.charAt(j)) j++;
            if (j == m) return i;                        // every char matched
        }
        return -1;
    }
}`,
      dry: {
        input: 'haystack = "hello", needle = "ll"',
        cols: ['i', 'compare', 'matched j', 'result'],
        rows: [
          [0, 'h vs l', 0, 'no'],
          [1, 'e vs l', 0, 'no'],
          [2, 'l = l, l = l', 2, 'j == m → return 2']
        ],
        out: '2'
      },
      remember: [
        'Loop `i + m <= n` so the needle fits.',
        'Built-in: `haystack.indexOf(needle)` does exactly this.',
        'KMP: build the longest-prefix-suffix table to skip re-checking.'
      ],
      pattern: 'Strings · brute-force matching (KMP follow-up)',
      java: [
        ['s.indexOf(t)', 'first index of t in s, or -1'],
        ['s.charAt(i + j)', 'offset compare']
      ],
      time: 'O(n · m)', space: 'O(1)',
      test: { call: 'strStr("hello", "ll")', expect: '2' }
    },

    344: {
      slug: 'reverse-string',
      title: 'Reverse String',
      idea: [
        'Swap the two ends and move inward until the pointers meet. In place, O(1) extra space.'
      ],
      code: String.raw`
class Solution {
    public void reverseString(char[] s) {
        int l = 0, r = s.length - 1;
        while (l < r) {
            char tmp = s[l];
            s[l++] = s[r];
            s[r--] = tmp;
        }
    }
}`,
      dry: {
        input: "s = ['h','e','l','l','o']",
        cols: ['l', 'r', 'swap', 'array after'],
        rows: [
          [0, 4, 'h ↔ o', '[o, e, l, l, h]'],
          [1, 3, 'e ↔ l', '[o, l, l, e, h]'],
          [2, 2, 'l == r → stop', '']
        ],
        out: '[o, l, l, e, h]'
      },
      remember: [
        '**Two pointers from both ends, swap, move inward.**',
        '`while (l < r)`: the middle char of an odd length stays put.',
        'For a String: `new StringBuilder(s).reverse().toString()`.'
      ],
      pattern: 'Two Pointers · reverse in place',
      java: [
        ['s[l++] = s[r]', 'assign then move l right'],
        ['char[] input', 'arrays are mutable; Strings are not']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { run: "char[] s = {'h','e','l','l','o'}; new Solution().reverseString(s); return s;", expect: '[o, l, l, e, h]' }
    },

    557: {
      slug: 'reverse-words-in-a-string-iii',
      title: 'Reverse Words in a String III',
      idea: [
        'Work on a `char[]`. Find each word\'s boundaries (a space or the end of the string) and reverse that slice with two pointers.',
        'Spaces stay where they are.'
      ],
      code: String.raw`
class Solution {
    public String reverseWords(String s) {
        char[] c = s.toCharArray();
        int start = 0;
        for (int i = 0; i <= c.length; i++) {
            if (i == c.length || c[i] == ' ') {    // word is c[start..i-1]
                reverse(c, start, i - 1);
                start = i + 1;
            }
        }
        return new String(c);
    }
    private void reverse(char[] c, int l, int r) {
        while (l < r) { char t = c[l]; c[l++] = c[r]; c[r--] = t; }
    }
}`,
      dry: {
        input: 's = "Let\'s take LeetCode contest"',
        cols: ['word', 'start..end', 'reversed'],
        rows: [
          ["Let's", '0..4', "s'teL"],
          ['take', '6..9', 'ekat'],
          ['LeetCode', '11..18', 'edoCteeL'],
          ['contest', '20..26', 'tsetnoc']
        ],
        out: '"s\'teL ekat edoCteeL tsetnoc"'
      },
      remember: [
        '**Find word bounds, reverse each slice in place.**',
        'Loop to `i <= length` so the last word is handled at `i == length`.',
        'Short version: split on " ", reverse each with StringBuilder, `String.join(" ", …)`.'
      ],
      pattern: 'Two Pointers · reverse each word',
      java: [
        ['s.toCharArray()', 'editable copy of the string'],
        ['new String(char[])', 'back to a String'],
        ['new StringBuilder(w).reverse()', 'reverse a single word quickly']
      ],
      time: 'O(n)', space: 'O(n) for the char array',
      test: { call: 'reverseWords("Let\'s take LeetCode contest")', expect: "s'teL ekat edoCteeL tsetnoc" }
    },

    2239: {
      slug: 'find-closest-number-to-zero',
      title: 'Find Closest Number to Zero',
      idea: [
        'One pass, keep the best so far. A number is better if its absolute value is smaller, or the absolute values tie and it is **larger** (positive beats negative).'
      ],
      code: String.raw`
class Solution {
    public int findClosestNumber(int[] nums) {
        int best = nums[0];
        for (int x : nums) {
            int ax = Math.abs(x), ab = Math.abs(best);
            if (ax < ab || (ax == ab && x > best)) best = x;   // closer, or tie → larger
        }
        return best;
    }
}`,
      dry: {
        input: 'nums = [2,-1,1]',
        cols: ['x', '|x|', 'best before', 'rule', 'best after'],
        rows: [
          [2, 2, 2, 'same element', 2],
          [-1, 1, 2, '1 < 2 → closer', -1],
          [1, 1, -1, 'tie, 1 > -1 → larger wins', 1]
        ],
        out: '1'
      },
      remember: [
        '**Smaller |x| wins; on a tie, the larger value wins.**',
        'Start with `nums[0]`, not 0 (0 might not be in the array).',
        'Math.abs(Integer.MIN_VALUE) overflows; constraints here keep values small.'
      ],
      pattern: 'Arrays · single pass with tie-break',
      java: [
        ['Math.abs(x)', 'absolute value'],
        ['||, &&', 'combine the closer / tie conditions']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'findClosestNumber(new int[]{2,-1,1})', expect: '1' }
    }
  }
});
