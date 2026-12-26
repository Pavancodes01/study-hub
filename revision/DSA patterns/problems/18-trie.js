section('trie', 'Trie (Prefix Tree)', {
  intro: 'A trie stores words letter by letter. Words with the same beginning share the same path. So a prefix search costs only the length of the prefix, no matter how many words there are.',
  clues: [['Starts with, autocomplete', 'Trie'], ['Many words searched in one grid or text', 'Put the words in a trie'], ['Ends with, or a stream of letters', 'Trie of reversed words'], ['Largest XOR', 'Trie of bits']]
}, String.raw`
### 208 | hub
Q: Build a trie with insert, search and startsWith.
WHY: This is the basic structure: up to 26 children per node and a mark for the end of a word.

### 211 | hub
Q: Add words and search for them. A dot in the search stands for any letter.
WHY: Without dots it is a normal trie. At a dot, try all children: a small DFS.

### 648 | hub
Q: Replace each word of a sentence by its shortest root from a list.
WHY: Walk through the trie letter by letter. The first end mark is the shortest root.

### 1268 | hub
Q: After each typed letter, suggest up to three products that start with the typed text.
WHY: "Starts with" after each letter is a walk down a trie. Sorting the products and searching works too.

### 720 | Longest Word in Dictionary | M | longest-word-in-dictionary
Q: Find the longest word that can be built one letter at a time, where every step is also a word in the list. For equal length, return the first one in the alphabet.
IN: words = ["a","banana","app","appl","ap","apply","apple"]
OUT: "apple"
USE: Trie, walk only over finished words
WHY: "Every beginning must be a word" means: on the path in the trie, every node has an end mark.
HOW:
- Put all words in a trie.
- Start a DFS at the root and only go to children that are the end of a word.
- Go from a to z and keep only strictly longer words. Then the first one in the alphabet wins a tie.
CODE:
class Solution {
    private static class Node { Node[] next = new Node[26]; String word; }
    private String best = "";

    public String longestWord(String[] words) {
        Node root = new Node();
        for (String w : words) {
            Node cur = root;
            for (char c : w.toCharArray()) {
                if (cur.next[c - 'a'] == null) cur.next[c - 'a'] = new Node();
                cur = cur.next[c - 'a'];
            }
            cur.word = w;
        }
        visit(root);
        return best;
    }
    private void visit(Node node) {
        for (Node child : node.next) {
            if (child == null || child.word == null) continue;     // a step is missing
            if (child.word.length() > best.length()) best = child.word;
            //~ child.word | best
            visit(child);
        }
    }
}
DRY: word reached | best
COST: O(total letters) | O(total letters)

### 745 | Prefix and Suffix Search | H | prefix-and-suffix-search
Q: Prepare a list of words. f(prefix, suffix) returns the largest index of a word that starts with the prefix and ends with the suffix, or −1.
IN: words = ["apple","banana"], f("a","e"), f("ba","na"), f("a","na")
OUT: [0,1,-1]
USE: Trie with "suffix#word"
WHY: A trie can only search from the beginning. The trick is to move the ending to the front: for "apple" also store "e#apple", "le#apple" and so on.
HOW:
- For each word and each of its endings, insert ending + "#" + word.
- Save the word index in every node on the way. Later words overwrite earlier ones, so the largest index stays.
- A question is one walk: suffix + "#" + prefix.
CODE:
class WordFilter {
    private static class Node { Node[] next = new Node[27]; int index; }     // 26 letters and '#'
    private final Node root = new Node();

    //@ Store every ending in front :: A word with 5 letters is inserted 6 times: "apple#apple", "pple#apple", … "#apple".
    public WordFilter(String[] words) {
        for (int i = 0; i < words.length; i++)
            for (int cut = 0; cut <= words[i].length(); cut++)
                insert(words[i].substring(cut) + "#" + words[i], i);
    }
    private void insert(String s, int index) {
        Node cur = root;
        for (char c : s.toCharArray()) {
            int k = c == '#' ? 26 : c - 'a';
            if (cur.next[k] == null) cur.next[k] = new Node();
            cur = cur.next[k];
            cur.index = index;
        }
    }
    //@ Ask with one walk :: If the walk "suffix#prefix" works, some word has this ending and this beginning. The node knows the newest index.
    public int f(String prefix, String suffix) {
        Node cur = root;
        for (char c : (suffix + "#" + prefix).toCharArray()) {
            cur = cur.next[c == '#' ? 26 : c - 'a'];
            //~ suffix + "#" + prefix | c | cur == null ? "no path, return -1" : "index " + cur.index
            if (cur == null) return -1;
        }
        return cur.index;
    }
    //@end
}
TEST: WordFilter w = new WordFilter(new String[]{"apple", "banana"}); return List.of(w.f("a", "e"), w.f("ba", "na"), w.f("a", "na"));
DRY: walk | letter | node
COST: O(n × L²) to build, O(L) per question | O(n × L²)

### 336 | Palindrome Pairs | H | palindrome-pairs
Q: Find all pairs (i, j) so that words[i] + words[j] is a palindrome.
IN: words = ["abcd","dcba","lls","s","sssll"]
OUT: [[1,0],[0,1],[3,2],[2,4]]
USE: Lookup of reversed words (map or trie)
WHY: Checking all pairs is O(n²). Instead, cut a word in two. If one part is already a palindrome, the partner must be the other part, reversed. That is a lookup.
HOW:
- Store every word reversed in a map.
- Cut each word into left + right at every place.
- If left is a palindrome, a partner in front must be right reversed.
- If right is a palindrome, a partner behind must be left reversed.
CODE:
class Solution {
    public List<List<Integer>> palindromePairs(String[] words) {
        Map<String, Integer> reversed = new HashMap<>();
        for (int i = 0; i < words.length; i++) reversed.put(new StringBuilder(words[i]).reverse().toString(), i);
        List<List<Integer>> res = new ArrayList<>();
        for (int i = 0; i < words.length; i++) {
            for (int cut = 0; cut <= words[i].length(); cut++) {
                String left = words[i].substring(0, cut), right = words[i].substring(cut);
                //@ Partner in front :: partner + left + right. The middle (left) is a palindrome, and the partner mirrors right.
                Integer j = reversed.get(right);
                if (j != null && j != i && isPalindrome(left)) {
                    res.add(List.of(j, i));
                    //~ words[i] | left + " + " + right | words[j] + " in front" | words[j] + words[i]
                }
                //@ Partner behind :: left + right + partner. Skip the empty right part, because the case above has already found that pair.
                j = reversed.get(left);
                if (j != null && j != i && !right.isEmpty() && isPalindrome(right)) {
                    res.add(List.of(i, j));
                    //~ words[i] | left + " + " + right | words[j] + " behind" | words[i] + words[j]
                }
                //@end
            }
        }
        return res;
    }
    //@ Palindrome check :: Two pointers from both ends. An empty text counts as a palindrome.
    private boolean isPalindrome(String s) {
        for (int i = 0, j = s.length() - 1; i < j; i++, j--) if (s.charAt(i) != s.charAt(j)) return false;
        return true;
    }
    //@end
}
DRY: word | cut | partner | palindrome
COST: O(n × L²) | O(n × L)

### 212 | hub
Q: Find all words from a list that can be spelled in a grid of letters.
WHY: Searching each word alone repeats the same walks. A trie searches all words at the same time and stops as soon as no word continues this way.
PART: Put the words in a trie :: The last node of a word stores the word itself. So you do not have to rebuild it later. :: Node root = new Node() ~~ n.word = w
PART: Start at every cell :: Any cell can be the first letter of a word. :: for (int r = 0 ~~ for (int c = 0
PART: Walk through grid and trie together :: No child for this letter means no word continues here, so stop. If a word ends here, save it and clear it, so that it is found only once. :: Node n = parent.next ~~ if (n.word != null)
PART: Mark and go back :: Mark the cell as used, try the four neighbours, then restore the letter. :: char ch = ~~ b[r][c] = ch

### 1032 | Stream of Characters | H | stream-of-characters
Q: Letters arrive one by one. After each letter, tell if the last letters form a word from the list.
IN: words = ["cd","f","kl"], query a, b, c, d, e, f
OUT: [false,false,false,true,false,true]
USE: Trie of reversed words
WHY: The word must end at the newest letter. So read backward from the newest letter, and store the words backward too.
HOW:
- Insert each word reversed.
- Save all letters that arrived.
- For each question, walk back through the letters and down the trie until a word ends or no path is left.
CODE:
class StreamChecker {
    private static class Node { Node[] next = new Node[26]; boolean end; }
    private final Node root = new Node();
    private final StringBuilder letters = new StringBuilder();

    //@ Store the words backward :: "cd" becomes d → c. The first step in the trie is then the newest letter.
    public StreamChecker(String[] words) {
        for (String w : words) {
            Node cur = root;
            for (int i = w.length() - 1; i >= 0; i--) {
                int k = w.charAt(i) - 'a';
                if (cur.next[k] == null) cur.next[k] = new Node();
                cur = cur.next[k];
            }
            cur.end = true;
        }
    }
    //@ Read backward from the newest letter :: Most walks stop after one or two letters, because no word continues that way.
    public boolean query(char letter) {
        letters.append(letter);
        Node cur = root;
        boolean found = false;
        for (int i = letters.length() - 1; i >= 0 && cur != null && !found; i--) {
            cur = cur.next[letters.charAt(i) - 'a'];
            found = cur != null && cur.end;
        }
        //~ letter | letters | found
        return found;
    }
    //@end
}
TEST: StreamChecker s = new StreamChecker(new String[]{"cd", "f", "kl"}); List<Boolean> r = new ArrayList<>(); for (char c : "abcdef".toCharArray()) r.add(s.query(c)); return r;
DRY: new letter | letters so far | word ends here?
COST: O(longest word) per letter | O(total letters)

### 2416 | Sum of Prefix Scores of Strings | H | sum-of-prefix-scores-of-strings
Q: The score of a text is the number of words that start with it. For each word, add up the scores of all its beginnings.
IN: words = ["abc","ab","bc","b"]
OUT: [5,4,3,2]
USE: Trie with a counter in each node
WHY: Each node of a trie is one beginning. If you count how many words pass through a node, you have its score.
HOW:
- Insert all words and add 1 at each node on the way.
- Walk through each word again and add up the counters.
CODE:
class Solution {
    private static class Node { Node[] next = new Node[26]; int count; }

    public int[] sumPrefixScores(String[] words) {
        //@ Count the words at each node :: After this step, node.count is the score of that beginning.
        Node root = new Node();
        for (String w : words) {
            Node cur = root;
            for (char c : w.toCharArray()) {
                if (cur.next[c - 'a'] == null) cur.next[c - 'a'] = new Node();
                cur = cur.next[c - 'a'];
                cur.count++;
            }
        }
        //@ Add up along each word :: The walk always works, because the word itself was inserted.
        int[] res = new int[words.length];
        for (int i = 0; i < words.length; i++) {
            Node cur = root;
            for (char c : words[i].toCharArray()) {
                cur = cur.next[c - 'a'];
                res[i] += cur.count;
                //~ words[i] | c | cur.count | res[i]
            }
        }
        //@end
        return res;
    }
}
DRY: word | letter | words with this beginning | sum
COST: O(total letters) | O(total letters)

### 425 | Word Squares | H | word-squares
Q: Put words of the same length under each other so that row k and column k are the same word. Return all possible squares. A word can be used more than once.
IN: words = ["area","lead","wall","lady","ball"]
OUT: [["wall","area","lead","lady"],["ball","area","lead","lady"]]
USE: Backtracking + prefix lookup
WHY: After some rows, the next row already has a fixed beginning: the letters in that column. So you only need words with this prefix, and that is a trie or a prefix map.
HOW:
- Store for each prefix the words that start with it.
- Choose any word as the first row.
- For row k, read column k from top to bottom. This is the prefix of the next word.
- Try each fitting word, go on, and take it back.
CODE:
class Solution {
    private final Map<String, List<String>> byPrefix = new HashMap<>();
    private final List<List<String>> res = new ArrayList<>();

    public List<List<String>> wordSquares(String[] words) {
        //@ Words by prefix :: The empty prefix contains all words, so the first row needs no special case.
        for (String w : words)
            for (int len = 0; len < w.length(); len++)
                byPrefix.computeIfAbsent(w.substring(0, len), x -> new ArrayList<>()).add(w);
        fill(new ArrayList<>(), words[0].length());
        //@end
        return res;
    }
    private void fill(List<String> rows, int size) {
        //@ Finished square :: When there are as many rows as letters, save a copy.
        if (rows.size() == size) { res.add(new ArrayList<>(rows)); return; }
        //@ Read the next prefix :: Row k must begin with the letters of column k in the rows above.
        StringBuilder prefix = new StringBuilder();
        for (String r : rows) prefix.append(r.charAt(rows.size()));
        List<String> fitting = byPrefix.getOrDefault(prefix.toString(), List.of());
        //~? !fitting.isEmpty() ? rows | prefix.length() == 0 ? "(any)" : prefix.toString() | fitting
        //@ Try each fitting word :: Add it, fill the next row, then remove it again.
        for (String w : fitting) {
            rows.add(w);
            fill(rows, size);
            rows.remove(rows.size() - 1);
        }
        //@end
    }
}
DRY: rows so far | next prefix | fitting words
COST: O(n × 26^L) in the worst case, much less in practice | O(n × L)
`);
