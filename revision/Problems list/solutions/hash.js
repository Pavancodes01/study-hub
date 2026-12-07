addSolutions('hash', {
  intro: 'Trade memory for speed: a HashMap or HashSet answers "have I seen this?" in O(1). For subarray sums, store **running (prefix) sums**: `sum(i..j) = prefix[j] - prefix[i-1]`, so "a subarray summing to k" becomes "have I seen `prefix - k`?".',
  problems: {
    1: {
      slug: 'two-sum',
      title: 'Two Sum',
      idea: [
        'Walk the array once. For each number, the partner you need is `target - x`.',
        'Check the map for the partner first, then store `x → index`. Checking first stops a number pairing with itself.'
      ],
      code: String.raw`
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();   // value → index
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) return new int[]{seen.get(need), i};
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}`,
      dry: {
        input: 'nums = [3,2,4], target = 6',
        cols: ['i', 'nums[i]', 'need', 'map before', 'action'],
        rows: [
          [0, 3, 3, '{}', 'not found → put 3:0'],
          [1, 2, 4, '{3:0}', 'not found → put 2:1'],
          [2, 4, 2, '{3:0, 2:1}', 'found 2 at 1 → [1, 2]']
        ],
        out: '[1, 2]'
      },
      remember: [
        '**Complement lookup**: need = target - x.',
        'Look up **before** inserting (so [3,3] works and 3 does not pair with itself).',
        'Map stores value → index because the answer wants indexes.'
      ],
      pattern: 'Hashing · complement lookup',
      java: [
        ['Map<Integer,Integer> m = new HashMap<>()', 'keys and values are boxed Integers'],
        ['m.containsKey(k)', 'O(1) average lookup'],
        ['m.get(k)', 'value or null'],
        ['m.put(k, v)', 'insert or overwrite']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'twoSum(new int[]{3,2,4}, 6)', expect: '[1, 2]' }
    },

    49: {
      slug: 'group-anagrams',
      title: 'Group Anagrams',
      idea: [
        'Anagrams become the same string once their letters are sorted: "eat", "tea", "ate" → "aet".',
        'Use the sorted string as a map key and collect the original words in a list per key.'
      ],
      code: String.raw`
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String s : strs) {
            char[] c = s.toCharArray();
            Arrays.sort(c);
            String key = new String(c);                         // "tea" → "aet"
            groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
        }
        return new ArrayList<>(groups.values());
    }
}`,
      dry: {
        input: 'strs = ["eat","tea","tan","ate","nat","bat"]',
        cols: ['word', 'sorted key', 'groups after'],
        rows: [
          ['eat', 'aet', '{aet: [eat]}'],
          ['tea', 'aet', '{aet: [eat, tea]}'],
          ['tan', 'ant', '{aet: [eat, tea], ant: [tan]}'],
          ['ate', 'aet', '{aet: [eat, tea, ate], ant: [tan]}'],
          ['nat', 'ant', '{…, ant: [tan, nat]}'],
          ['bat', 'abt', '{…, abt: [bat]}']
        ],
        out: '[[eat, tea, ate], [bat], [tan, nat]]'
      },
      remember: [
        '**Same key for all anagrams**: sorted letters (or a 26-count string like "1#0#…").',
        '`computeIfAbsent(key, k -> new ArrayList<>()).add(s)` = create the list once, then add.',
        'Group order does not matter on LeetCode.'
      ],
      pattern: 'Hashing · canonical key grouping',
      java: [
        ['s.toCharArray()', 'mutable copy of the letters'],
        ['Arrays.sort(char[])', 'sort letters in place'],
        ['new String(char[])', 'turn sorted chars back into a key'],
        ['map.computeIfAbsent(k, f)', 'returns existing value, or creates it with f'],
        ['new ArrayList<>(map.values())', 'copy the groups into a List']
      ],
      time: 'O(n · k log k), k = word length', space: 'O(n · k)',
      test: { call: 'groupAnagrams(new String[]{"eat","tea","tan","ate","nat","bat"})', expect: '[[eat, tea, ate], [bat], [tan, nat]]' }
    },

    128: {
      slug: 'longest-consecutive-sequence',
      title: 'Longest Consecutive Sequence',
      idea: [
        'Put everything in a HashSet. A number starts a run only if `x - 1` is **not** in the set.',
        'From each start, count up while `x + 1`, `x + 2`, … exist. Each number is counted once, so it is O(n).'
      ],
      code: String.raw`
class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int x : nums) set.add(x);
        int best = 0;
        for (int x : set) {
            if (set.contains(x - 1)) continue;        // not the start of a run
            int len = 1;
            while (set.contains(x + len)) len++;
            best = Math.max(best, len);
        }
        return best;
    }
}`,
      dry: {
        input: 'nums = [100,4,200,1,3,2]',
        cols: ['x', 'x - 1 in set?', 'run', 'len', 'best'],
        rows: [
          [1, 'no → start', '1, 2, 3, 4', 4, 4],
          [2, 'yes → skip', '', '', 4],
          [3, 'yes → skip', '', '', 4],
          [100, 'no → start', '100', 1, 4],
          [4, 'yes → skip', '', '', 4],
          [200, 'no → start', '200', 1, 4]
        ],
        out: '4'
      },
      remember: [
        '**Only start counting at run starts** (`x - 1` missing). That keeps it O(n).',
        'Loop over the **set**, not the array, so duplicates are not re-checked.',
        'Sorting gives O(n log n); the set gives O(n).'
      ],
      pattern: 'Hashing · set + run starts',
      java: [
        ['Set<Integer> s = new HashSet<>()', 'O(1) average add / contains'],
        ['s.contains(x)', 'membership test'],
        ['for (int x : set)', 'auto-unboxes Integer to int']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'longestConsecutive(new int[]{100,4,200,1,3,2})', expect: '4' }
    },

    560: {
      slug: 'subarray-sum-equals-k',
      title: 'Subarray Sum Equals K',
      idea: [
        'Keep a running sum. A subarray ending here sums to k if some earlier prefix equals `sum - k`.',
        'Store how many times each prefix sum appeared. Seed `{0: 1}` for subarrays that start at index 0.'
      ],
      code: String.raw`
class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        count.put(0, 1);                                    // empty prefix
        int sum = 0, res = 0;
        for (int x : nums) {
            sum += x;
            res += count.getOrDefault(sum - k, 0);          // earlier prefixes that leave exactly k
            count.merge(sum, 1, Integer::sum);
        }
        return res;
    }
}`,
      dry: {
        input: 'nums = [1,2,3], k = 3',
        cols: ['x', 'sum', 'sum - k', 'found', 'res', 'map after'],
        rows: [
          [1, 1, -2, 0, 0, '{0:1, 1:1}'],
          [2, 3, 0, '1 → [1,2]', 1, '{0:1, 1:1, 3:1}'],
          [3, 6, 3, '1 → [3]', 2, '{0:1, 1:1, 3:1, 6:1}']
        ],
        out: '2'
      },
      remember: [
        '**prefix[j] - prefix[i] = k** → look up `sum - k`.',
        'Seed `map.put(0, 1)`.',
        'Works with negatives (sliding window does not).'
      ],
      pattern: 'Prefix Sum + HashMap',
      java: [
        ['map.getOrDefault(k, 0)', 'value or 0 when missing'],
        ['map.merge(k, 1, Integer::sum)', 'increment a count']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'subarraySum(new int[]{1,2,3}, 3)', expect: '2' }
    },

    238: {
      slug: 'product-of-array-except-self',
      title: 'Product of Array Except Self',
      idea: [
        'Answer at i = (product of everything left of i) × (product of everything right of i). No division.',
        'Pass 1 fills `res[i]` with the left product. Pass 2 walks from the right with a running `right` product and multiplies it in.'
      ],
      code: String.raw`
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] res = new int[n];
        res[0] = 1;
        for (int i = 1; i < n; i++) res[i] = res[i - 1] * nums[i - 1];   // left products
        int right = 1;
        for (int i = n - 1; i >= 0; i--) {
            res[i] *= right;                                            // times right product
            right *= nums[i];
        }
        return res;
    }
}`,
      dry: {
        input: 'nums = [1,2,3,4]',
        cols: ['pass', 'i', 'right before', 'res'],
        rows: [
          ['left', '0..3', '–', '[1, 1, 2, 6]'],
          ['right', 3, 1, '[1, 1, 2, 6]'],
          ['right', 2, 4, '[1, 1, 8, 6]'],
          ['right', 1, 12, '[1, 12, 8, 6]'],
          ['right', 0, 24, '[24, 12, 8, 6]']
        ],
        out: '[24, 12, 8, 6]'
      },
      remember: [
        '**Left product × right product**, no division.',
        'Reuse the output array for left products, a single int for right: O(1) extra.',
        'Zeros need no special case.'
      ],
      pattern: 'Prefix / suffix products',
      java: [
        ['new int[n]', 'output array doubles as the prefix store'],
        ['res[i] *= right', 'compound multiply-assign']
      ],
      time: 'O(n)', space: 'O(1) extra',
      test: { call: 'productExceptSelf(new int[]{1,2,3,4})', expect: '[24, 12, 8, 6]' }
    },

    525: {
      slug: 'contiguous-array',
      title: 'Contiguous Array',
      idea: [
        'Count 0 as -1 and 1 as +1. Equal 0s and 1s means the running count is the same at both ends of the subarray.',
        'Store the **first** index of each count. When a count repeats, the stretch between is balanced.'
      ],
      code: String.raw`
class Solution {
    public int findMaxLength(int[] nums) {
        Map<Integer, Integer> first = new HashMap<>();     // count → first index seen
        first.put(0, -1);
        int count = 0, best = 0;
        for (int i = 0; i < nums.length; i++) {
            count += nums[i] == 1 ? 1 : -1;
            if (first.containsKey(count)) best = Math.max(best, i - first.get(count));
            else first.put(count, i);                      // keep the earliest only
        }
        return best;
    }
}`,
      dry: {
        input: 'nums = [0,0,1,0,0,0,1,1]',
        cols: ['i', 'nums[i]', 'count', 'seen before at', 'length', 'best'],
        rows: [
          [0, 0, -1, '– (store 0)', '', 0],
          [1, 0, -2, '– (store 1)', '', 0],
          [2, 1, -1, 0, 2, 2],
          [3, 0, -2, 1, 2, 2],
          [4, 0, -3, '– (store 4)', '', 2],
          [5, 0, -4, '– (store 5)', '', 2],
          [6, 1, -3, 4, 2, 2],
          [7, 1, -2, 1, 6, 6]
        ],
        out: '6'
      },
      remember: [
        '**0 → -1** turns "equal count" into "sum = 0".',
        'Seed `{0: -1}` and store only the **first** index (longest stretch).',
        'Length = `i - firstIndex`.'
      ],
      pattern: 'Prefix Sum + HashMap (first index)',
      java: [
        ['first.put(0, -1)', 'balanced from index 0'],
        ['cond ? 1 : -1', 'map 0/1 to -1/+1']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'findMaxLength(new int[]{0,0,1,0,0,0,1,1})', expect: '6' }
    },

    242: {
      slug: 'valid-anagram',
      title: 'Valid Anagram',
      idea: [
        'Same letters, same counts. Add 1 for each char of `s`, subtract 1 for each char of `t`.',
        'Every count must end at 0. Different lengths → false straight away.'
      ],
      code: String.raw`
class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] count = new int[26];
        for (int i = 0; i < s.length(); i++) {
            count[s.charAt(i) - 'a']++;
            count[t.charAt(i) - 'a']--;
        }
        for (int c : count) if (c != 0) return false;
        return true;
    }
}`,
      dry: {
        input: 's = "anagram", t = "nagaram"',
        cols: ['step', 'counts (non-zero)'],
        rows: [
          ['i = 0: +a, -n', '{a:1, n:-1}'],
          ['i = 1: +n, -a', '{}'],
          ['i = 2: +a, -g', '{a:1, g:-1}'],
          ['i = 3: +g, -a', '{}'],
          ['i = 4: +r, -r', '{}'],
          ['i = 5: +a, -a', '{}'],
          ['i = 6: +m, -m', '{} → all zero']
        ],
        out: 'true'
      },
      remember: [
        '**int[26] counter**: `++` for s, `--` for t, all zeros at the end.',
        'Length check first.',
        'Unicode follow-up: use a `HashMap<Character, Integer>` instead.'
      ],
      pattern: 'Hashing · frequency count',
      java: [
        ["s.charAt(i) - 'a'", 'letter → 0..25'],
        ['for (int c : count)', 'scan the counts'],
        ['Arrays.sort + Arrays.equals', 'alternative: sort both char arrays, O(n log n)']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'isAnagram("anagram", "nagaram")', expect: 'true' }
    },

    217: {
      slug: 'contains-duplicate',
      title: 'Contains Duplicate',
      idea: [
        'Add each number to a HashSet. `add` returns false when the number is already there: that is a duplicate.'
      ],
      code: String.raw`
class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int x : nums) {
            if (!seen.add(x)) return true;     // add returns false if x was already in the set
        }
        return false;
    }
}`,
      dry: {
        input: 'nums = [1,2,3,1]',
        cols: ['x', 'set before', 'add(x)', 'result'],
        rows: [
          [1, '{}', 'true', 'continue'],
          [2, '{1}', 'true', 'continue'],
          [3, '{1, 2}', 'true', 'continue'],
          [1, '{1, 2, 3}', 'false', 'duplicate → true']
        ],
        out: 'true'
      },
      remember: [
        '`set.add(x)` returns **false** if x is already present: one call does check + insert.',
        'Alternative: sort and compare neighbours, O(n log n) time, O(1) space.'
      ],
      pattern: 'Hashing · seen set',
      java: [
        ['set.add(x)', 'returns boolean: true if newly added'],
        ['new HashSet<>(n)', 'optional initial capacity to avoid resizing']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { call: 'containsDuplicate(new int[]{1,2,3,1})', expect: 'true' }
    },

    205: {
      slug: 'isomorphic-strings',
      title: 'Isomorphic Strings',
      idea: [
        'The mapping must work both ways: one char of `s` always maps to the same char of `t`, and no two chars of `s` map to the same `t` char.',
        'Record the last position (+1) where each char appeared in each string. At every index the two records must match.'
      ],
      code: String.raw`
class Solution {
    public boolean isIsomorphic(String s, String t) {
        int[] lastS = new int[256], lastT = new int[256];   // last index + 1, 0 = never seen
        for (int i = 0; i < s.length(); i++) {
            char a = s.charAt(i), b = t.charAt(i);
            if (lastS[a] != lastT[b]) return false;           // histories differ
            lastS[a] = i + 1;
            lastT[b] = i + 1;
        }
        return true;
    }
}`,
      dry: {
        input: 's = "paper", t = "title"',
        cols: ['i', 's[i]', 't[i]', 'lastS[s[i]]', 'lastT[t[i]]', 'ok?'],
        rows: [
          [0, 'p', 't', 0, 0, 'yes → both = 1'],
          [1, 'a', 'i', 0, 0, 'yes → both = 2'],
          [2, 'p', 't', 1, 1, 'yes → both = 3'],
          [3, 'e', 'l', 0, 0, 'yes → both = 4'],
          [4, 'r', 'e', 0, 0, 'yes → both = 5']
        ],
        out: 'true'
      },
      remember: [
        '**Two-way mapping**: both chars must share the same history.',
        'Store `i + 1` so 0 can mean "never seen".',
        'Two HashMaps (s→t and t→s) also work and read more clearly in an interview.'
      ],
      pattern: 'Hashing · bijection check',
      java: [
        ['int[256]', 'array as a map indexed by char (extended ASCII)'],
        ['char a = s.charAt(i)', 'char used directly as an array index']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'isIsomorphic("paper", "title")', expect: 'true' }
    }
  }
});
