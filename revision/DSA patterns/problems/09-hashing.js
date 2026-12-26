section('hashing', 'Hashing and Strings', {
  intro: 'A HashMap remembers what you have already seen, so a second loop becomes one O(1) lookup. For letters a to z, an int[26] is a faster map.',
  clues: [['Have I seen this before?', 'HashSet'], ['Find a partner for each item', 'HashMap from value to index'], ['Group things that belong together', 'Map from a common key to a list'], ['Count letters or numbers', 'int[26] or a count map'], ['Values are 1 to n and memory must be O(1)', 'Use the array itself as the map']]
}, String.raw`
### 1 | hub
Q: Find the indexes of the two numbers that add up to the target.
WHY: For each number you know exactly which partner you need. Asking "did I see it already?" is a map lookup.

### 217 | hub
Q: Does any number appear more than once?
WHY: "Seen before?" is the job of a HashSet.

### 242 | hub
Q: Are two words made of exactly the same letters?
WHY: The order does not matter, only how often each letter appears.

### 49 | hub
Q: Put words that are anagrams of each other into one group.
WHY: All anagrams give the same key when you sort their letters. Same key means same list in the map.

### 205 | hub
Q: Can you turn s into t by replacing each letter with exactly one other letter?
WHY: Each letter has one partner, in both directions. Two maps, one per direction, check that.

### 290 | Word Pattern | E | word-pattern
Q: Does the text follow the pattern? Each letter stands for exactly one word, and each word for exactly one letter.
IN: pattern = "abba", s = "dog cat cat dog"
OUT: true
USE: Two-way mapping
WHY: It is Isomorphic Strings with words on one side. One map is not enough: "abba" and "dog dog dog dog" would pass.
HOW:
- Split the text. If the number of words differs from the number of letters, return false.
- Map each letter to its word.
- If a letter is new, its word must not be used yet.
CODE:
class Solution {
    public boolean wordPattern(String pattern, String s) {
        String[] words = s.split(" ");
        if (words.length != pattern.length()) return false;
        Map<Character, String> map = new HashMap<>();
        for (int i = 0; i < words.length; i++) {
            char c = pattern.charAt(i);
            //~ c | words[i] | map.containsKey(c) ? "expects " + map.get(c) : "new" | map
            if (map.containsKey(c)) {
                if (!map.get(c).equals(words[i])) return false;
            } else {
                if (map.containsValue(words[i])) return false;
                map.put(c, words[i]);
            }
        }
        return true;
    }
}
DRY: letter | word | letter in map? | map before
COST: O(n) (at most 26 letters) | O(n)

### 128 | hub
Q: Find the length of the longest run of numbers like 4, 5, 6, 7. The array is not sorted, and you must do it in O(n).
WHY: O(n) rules out sorting. A set answers "is x + 1 there?" at once. Start counting only at numbers that have no x − 1.

### 169 | Majority Element | E | majority-element
Q: One number fills more than half of the array. Find it.
IN: nums = [2,2,1,1,1,2,2]
OUT: 2
USE: Voting with one candidate and one count
WHY: A HashMap of counts works, but "more than half" allows O(1) space. If every other number cancels one copy of the majority, some copies of it are still left.
HOW:
- Keep one candidate and a count.
- When the count is 0, take the current number as the new candidate.
- Same number as the candidate: count up. Different number: count down.
- The candidate at the end is the majority.
CODE:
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
            //~ i | nums[i] | candidate | count
        }
        return candidate;
    }
}
DRY: i | nums[i] | candidate | count
COST: O(n) | O(1)

### 1207 | Unique Number of Occurrences | E | unique-number-of-occurrences
Q: Does every value appear a different number of times?
IN: arr = [1,2,2,1,1,3]
OUT: true
USE: Count map + set
WHY: Two questions in a row: how often does each value appear (map), and are these counts all different (set)?
HOW:
- Count each value.
- Put the counts in a set. If a count is already there, return false.
CODE:
class Solution {
    public boolean uniqueOccurrences(int[] arr) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int x : arr) count.merge(x, 1, Integer::sum);
        Set<Integer> seen = new HashSet<>();
        for (Map.Entry<Integer, Integer> e : count.entrySet()) {
            boolean isNew = seen.add(e.getValue());
            //~ e.getKey() | e.getValue() | isNew ? "yes" : "no"
            if (!isNew) return false;
        }
        return true;
    }
}
DRY: value | count | count is new?
COST: O(n) | O(n)

### 387 | First Unique Character in a String | E | first-unique-character-in-a-string
AKA: First Non-Repeating Character
Q: Return the index of the first letter that appears only once, or −1.
IN: s = "loveleetcode"
OUT: 2
USE: Count, then look again
WHY: You cannot know that a letter is unique before you have seen the whole word. So count first and check in a second pass.
HOW:
- Count every letter.
- Go through the word again and return the first index with count 1.
CODE:
class Solution {
    public int firstUniqChar(String s) {
        int[] count = new int[26];
        for (char c : s.toCharArray()) count[c - 'a']++;
        for (int i = 0; i < s.length(); i++) {
            int n = count[s.charAt(i) - 'a'];
            //~ i | s.charAt(i) | n | n == 1 ? "return " + i : "go on"
            if (n == 1) return i;
        }
        return -1;
    }
}
DRY: i | letter | count | action
COST: O(n) | O(1)

### 2131 | Longest Palindrome by Concatenating Two Letter Words | M | longest-palindrome-by-concatenating-two-letter-words
Q: Every word has two letters. Join some of them, in any order, to build the longest palindrome. Return its length.
IN: words = ["lc","cl","gg"]
OUT: 6
USE: Count map, pair with the reversed word
WHY: In a palindrome, "lc" on the left needs "cl" on the right. So each word looks for its partner, as in Two Sum. One word such as "gg" can stand alone in the middle.
HOW:
- For each word, look for an unused reversed word. If there is one, use both: + 4.
- Otherwise keep the word as unused.
- At the end, if a word with two equal letters is unused, put one in the middle: + 2.
CODE:
class Solution {
    public int longestPalindrome(String[] words) {
        Map<String, Integer> unused = new HashMap<>();
        int length = 0;
        for (String w : words) {
            String partner = "" + w.charAt(1) + w.charAt(0);
            if (unused.getOrDefault(partner, 0) > 0) {
                unused.merge(partner, -1, Integer::sum);
                length += 4;
            } else {
                unused.merge(w, 1, Integer::sum);
            }
            //~ w | partner | unused | length
        }
        for (String w : unused.keySet())
            if (w.charAt(0) == w.charAt(1) && unused.get(w) > 0) {
                //~ w + " in the middle" | "-" | unused | length + 2
                return length + 2;
            }
        return length;
    }
}
DRY: word | partner | unused words | length
COST: O(n) | O(n)

### 442 | Find All Duplicates in an Array | M | find-all-duplicates-in-an-array
Q: The array has n numbers from 1 to n. Each appears once or twice. Find all that appear twice, with O(1) extra memory.
IN: nums = [4,3,2,7,8,2,3,1]
OUT: [2,3]
USE: The array as its own map (cyclic sort idea)
WHY: Values from 1 to n fit exactly on the indexes 0 to n − 1. So number x can leave a mark at index x − 1 instead of in a set.
HOW:
- For number x, look at index x − 1.
- If the value there is already negative, x was seen before.
- Otherwise make it negative as a mark.
CODE:
class Solution {
    public List<Integer> findDuplicates(int[] nums) {
        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < nums.length; i++) {
            int x = Math.abs(nums[i]);
            boolean seen = nums[x - 1] < 0;
            if (seen) res.add(x);
            else nums[x - 1] = -nums[x - 1];
            //~ x | x - 1 | seen ? "yes" : "no, mark it" | nums
        }
        return res;
    }
}
DRY: x | index | marked already? | array
COST: O(n) | O(1) besides the result

### 652 | Find Duplicate Subtrees | M | find-duplicate-subtrees
Q: Find all subtrees that appear more than once with the same shape and values. Return one root for each kind.
IN: root = [1,2,3,4,null,2,4,null,null,4]
OUT: [4,2]
USE: Turn subtrees into text + count map
WHY: Comparing every pair of subtrees is slow. If each subtree is written as a text, equal subtrees have equal keys in a map.
HOW:
- Work from the bottom up. The key of a node is: value, left key, right key.
- Count each key.
- When a count becomes 2, add the node. Later copies are ignored.
CODE:
class Solution {
    private final Map<String, Integer> count = new HashMap<>();
    private final List<TreeNode> res = new ArrayList<>();

    public List<TreeNode> findDuplicateSubtrees(TreeNode root) {
        key(root);
        return res;
    }
    private String key(TreeNode node) {
        if (node == null) return "#";
        String k = node.val + "," + key(node.left) + "," + key(node.right);
        if (count.merge(k, 1, Integer::sum) == 2) res.add(node);
        //~ node | k | count.get(k) | res
        return k;
    }
}
DRY: node | key | count | result
COST: O(n²) in the worst case, because keys can be long | O(n²)

### 314 | Binary Tree Vertical Order Traversal | M | binary-tree-vertical-order-traversal
Q: Return the values column by column, from left to right. Inside a column go from top to bottom.
IN: root = [3,9,20,null,null,15,7]
OUT: [[9],[3,15],[20],[7]]
USE: BFS + map from column to list
WHY: The column number is the key: left child = column − 1, right child = column + 1. BFS visits higher levels first, so each column is already in the right order.
HOW:
- Start with the root in column 0.
- Do a BFS and add each value to the list of its column.
- A TreeMap keeps the columns sorted.
CODE:
class Solution {
    public List<List<Integer>> verticalOrder(TreeNode root) {
        TreeMap<Integer, List<Integer>> cols = new TreeMap<>();
        Queue<TreeNode> nodes = new ArrayDeque<>();
        Queue<Integer> at = new ArrayDeque<>();
        if (root != null) { nodes.add(root); at.add(0); }
        while (!nodes.isEmpty()) {
            TreeNode node = nodes.poll();
            int c = at.poll();
            cols.computeIfAbsent(c, x -> new ArrayList<>()).add(node.val);
            if (node.left != null) { nodes.add(node.left); at.add(c - 1); }
            if (node.right != null) { nodes.add(node.right); at.add(c + 1); }
            //~ node | c | cols
        }
        return new ArrayList<>(cols.values());
    }
}
DRY: node | column | columns
COST: O(n log n) | O(n)

### 146 | hub
Q: Build a cache with a fixed size. When it is full, throw out the item that was not used for the longest time. get and put must be O(1).
WHY: Two needs at once: find by key in O(1) (map) and know the order of use (doubly linked list). So combine both.

### 12 | Integer to Roman | M | integer-to-roman
Q: Write a number from 1 to 3999 as a Roman numeral.
IN: num = 1994
OUT: "MCMXCIV"
USE: Greedy with a value table
WHY: Roman numerals always use the largest symbol that still fits. If you also put 900, 400, 90, 40, 9 and 4 in the table, there are no special cases.
HOW:
- Go through the table from large to small.
- While the value fits, write its symbol and subtract it.
CODE:
class Solution {
    public String intToRoman(int num) {
        int[] values = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
        String[] symbols = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < values.length; i++) {
            while (num >= values[i]) {
                num -= values[i];
                sb.append(symbols[i]);
                //~ symbols[i] + " = " + values[i] | num | sb
            }
        }
        return sb.toString();
    }
}
DRY: symbol | left over | result
COST: O(1) | O(1)

### 13 | hub
Q: Turn a Roman numeral into a number.
WHY: Each symbol has a value. A smaller symbol before a bigger one is subtracted, so you only compare neighbours.

### 14 | Longest Common Prefix | E | longest-common-prefix
Q: Find the longest text that every word in the list starts with.
IN: strs = ["flower","flow","flight"]
OUT: "fl"
USE: Shrink the prefix until it fits
WHY: The answer is a prefix of every word, so it is also a prefix of the first word. Start with that word and only ever make it shorter.
HOW:
- Take the first word as the prefix.
- For every other word, remove the last letter of the prefix until the word starts with it.
- What is left fits all words.
CODE:
class Solution {
    public String longestCommonPrefix(String[] strs) {
        String prefix = strs[0];

        for (int i = 1; i < strs.length; i++) {
            while (!strs[i].startsWith(prefix)) {
                prefix = prefix.substring(0, prefix.length() - 1);
                //~ strs[i] | "too long" | prefix
            }
            //~ strs[i] | "fits" | prefix
        }
        return prefix;
    }
}
DRY: word | check | prefix after it
COST: O(total letters) | O(1)

### 28 | hub
Q: Find the first place where one text appears inside another, or −1.
WHY: Direct string matching: try each start position and compare.
`);
