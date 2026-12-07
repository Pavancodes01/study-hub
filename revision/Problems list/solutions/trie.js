addSolutions('trie', {
  intro: 'A trie is a tree of characters: each node has up to 26 children and an "end of word" flag. Insert and lookup cost O(word length), independent of how many words are stored. Reach for it when the question is about **prefixes** or many words searched at once.',
  problems: {
    208: {
      slug: 'implement-trie-prefix-tree',
      title: 'Implement Trie (Prefix Tree)',
      idea: [
        'Each node holds `next[26]` and a boolean `end`. Insert walks the letters, creating missing children, then marks `end`.',
        '`search` needs the walk to succeed **and** `end == true`; `startsWith` needs only the walk.'
      ],
      code: String.raw`
class Trie {
    private final Trie[] next = new Trie[26];
    private boolean end;                       // a word finishes here

    public Trie() {}

    public void insert(String word) {
        Trie node = this;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            if (node.next[i] == null) node.next[i] = new Trie();
            node = node.next[i];
        }
        node.end = true;
    }

    public boolean search(String word) {
        Trie node = walk(word);
        return node != null && node.end;
    }

    public boolean startsWith(String prefix) {
        return walk(prefix) != null;
    }

    private Trie walk(String s) {              // follow s; null if a letter is missing
        Trie node = this;
        for (char c : s.toCharArray()) {
            node = node.next[c - 'a'];
            if (node == null) return null;
        }
        return node;
    }
}`,
      dry: {
        input: 'insert("apple"), search("apple"), search("app"), startsWith("app"), insert("app"), search("app")',
        cols: ['call', 'walk', 'returns'],
        rows: [
          ['insert("apple")', 'creates a → p → p → l → e, end at e', '–'],
          ['search("apple")', 'reaches e, end = true', 'true'],
          ['search("app")', 'reaches 2nd p, end = false', 'false'],
          ['startsWith("app")', 'reaches 2nd p', 'true'],
          ['insert("app")', 'marks end at 2nd p', '–'],
          ['search("app")', 'end = true now', 'true']
        ],
        out: '[true, false, true, true]'
      },
      remember: [
        '**Node = children[26] + end flag.**',
        'search = walk + `end`; startsWith = walk only.',
        'One private `walk` helper removes duplicate loops.'
      ],
      pattern: 'Trie · basic insert / search / prefix',
      java: [
        ['Trie[] next = new Trie[26]', 'children array, null = no child'],
        ['Trie node = this', 'the object itself is the root'],
        ["c - 'a'", 'letter → child index']
      ],
      time: 'O(L) per operation', space: 'O(total letters × 26)',
      test: { run: 'Trie t = new Trie(); List<Boolean> out = new ArrayList<>(); t.insert("apple"); out.add(t.search("apple")); out.add(t.search("app")); out.add(t.startsWith("app")); t.insert("app"); out.add(t.search("app")); return out;', expect: '[true, false, true, true]' }
    },

    211: {
      slug: 'design-add-and-search-words-data-structure',
      title: 'Design Add and Search Words Data Structure',
      idea: [
        'Store words in a trie. Search with DFS: a normal letter follows one child; a `.` tries **every** child.'
      ],
      code: String.raw`
class WordDictionary {
    private static class Node { Node[] next = new Node[26]; boolean end; }
    private final Node root = new Node();

    public WordDictionary() {}

    public void addWord(String word) {
        Node n = root;
        for (char c : word.toCharArray()) {
            if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
            n = n.next[c - 'a'];
        }
        n.end = true;
    }

    public boolean search(String word) { return dfs(root, word, 0); }

    private boolean dfs(Node n, String w, int i) {
        if (n == null) return false;
        if (i == w.length()) return n.end;
        char c = w.charAt(i);
        if (c != '.') return dfs(n.next[c - 'a'], w, i + 1);
        for (Node child : n.next)                      // '.' matches any letter
            if (dfs(child, w, i + 1)) return true;
        return false;
    }
}`,
      dry: {
        input: 'addWord bad, dad, mad; search "pad", "bad", ".ad", "b.."',
        cols: ['search', 'path tried', 'returns'],
        rows: [
          ['"pad"', 'no child p at root', 'false'],
          ['"bad"', 'b → a → d, end', 'true'],
          ['".ad"', 'try b: b → a → d ✓', 'true'],
          ['"b.."', 'b → any (a) → any (d) ✓', 'true']
        ],
        out: '[false, true, true, true]'
      },
      remember: [
        '**Wildcard → loop over all 26 children** recursively.',
        'Null child returns false at the top of `dfs`, so no null checks in the loop.',
        'Worst case with many dots is 26^dots.'
      ],
      pattern: 'Trie + DFS · wildcard search',
      java: [
        ['private static class Node', 'nested helper type inside the design class'],
        ['for (Node child : n.next)', 'loop over the children array, nulls included']
      ],
      time: 'O(L) add, O(26^dots · L) search', space: 'O(total letters)',
      test: { run: 'WordDictionary d = new WordDictionary(); d.addWord("bad"); d.addWord("dad"); d.addWord("mad"); List<Boolean> out = new ArrayList<>(); for (String q : new String[]{"pad","bad",".ad","b.."}) out.add(d.search(q)); return out;', expect: '[false, true, true, true]' }
    },

    212: {
      slug: 'word-search-ii',
      title: 'Word Search II',
      idea: [
        'Put all words in a trie (store the full word at its end node). DFS from every cell, walking the trie and the board together.',
        'Stop a path as soon as the trie has no child for the letter. When a node holds a word, record it and clear it so it is not added twice.'
      ],
      code: String.raw`
class Solution {
    private static class Node { Node[] next = new Node[26]; String word; }

    public List<String> findWords(char[][] board, String[] words) {
        Node root = new Node();
        for (String w : words) {
            Node n = root;
            for (char c : w.toCharArray()) {
                if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
                n = n.next[c - 'a'];
            }
            n.word = w;
        }
        List<String> res = new ArrayList<>();
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++) dfs(board, r, c, root, res);
        return res;
    }
    private void dfs(char[][] b, int r, int c, Node parent, List<String> res) {
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] == '#') return;
        Node n = parent.next[b[r][c] - 'a'];
        if (n == null) return;                          // no word continues this way
        if (n.word != null) { res.add(n.word); n.word = null; }   // found; avoid duplicates
        char ch = b[r][c];
        b[r][c] = '#';
        dfs(b, r + 1, c, n, res); dfs(b, r - 1, c, n, res);
        dfs(b, r, c + 1, n, res); dfs(b, r, c - 1, n, res);
        b[r][c] = ch;
    }
}`,
      dry: {
        input: 'board = [[o,a,a,n],[e,t,a,e],[i,h,k,r],[i,f,l,v]], words = [oath,pea,eat,rain]',
        cols: ['start cell', 'path', 'result'],
        rows: [
          ['(0,0) o', 'o → a (0,1) → t (1,1) → h (2,1)', 'found "oath"'],
          ['(1,0) e', 'e: neighbours o, t, i, none is "a" → stop', ''],
          ['(1,3) e', 'e → a (1,2) → t (1,1)', 'found "eat"'],
          ['others', '"pea" needs p (not on board); "rain" r → a? no', '']
        ],
        out: '[oath, eat]'
      },
      remember: [
        '**One trie for all words**, one DFS per cell: far faster than searching each word.',
        'Store the word at its end node; set it to null after adding.',
        'Prune when `parent.next[letter] == null`.'
      ],
      pattern: 'Trie + Backtracking on a grid',
      java: [
        ['String word field', 'end node remembers which word ends here'],
        ["b[r][c] - 'a'", 'board letter → child index']
      ],
      time: 'O(m · n · 4 · 3^(L-1))', space: 'O(total letters)',
      test: { call: "findWords(new char[][]{{'o','a','a','n'},{'e','t','a','e'},{'i','h','k','r'},{'i','f','l','v'}}, new String[]{\"oath\",\"pea\",\"eat\",\"rain\"})", expect: '[oath, eat]' }
    },

    648: {
      slug: 'replace-words',
      title: 'Replace Words',
      idea: [
        'Insert every root into a trie. For each word in the sentence, walk the trie and stop at the **first** node marked as a root end: that is the shortest root.',
        'If the walk breaks first, keep the word unchanged.'
      ],
      code: String.raw`
class Solution {
    private static class Node { Node[] next = new Node[26]; boolean end; }

    public String replaceWords(List<String> dictionary, String sentence) {
        Node root = new Node();
        for (String w : dictionary) {
            Node n = root;
            for (char c : w.toCharArray()) {
                if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
                n = n.next[c - 'a'];
            }
            n.end = true;
        }
        StringBuilder sb = new StringBuilder();
        for (String word : sentence.split(" ")) {
            if (sb.length() > 0) sb.append(' ');
            sb.append(shortestRoot(root, word));
        }
        return sb.toString();
    }
    private String shortestRoot(Node root, String word) {
        Node n = root;
        for (int i = 0; i < word.length(); i++) {
            n = n.next[word.charAt(i) - 'a'];
            if (n == null) return word;                 // no root is a prefix
            if (n.end) return word.substring(0, i + 1); // first root found = shortest
        }
        return word;
    }
}`,
      dry: {
        input: 'dictionary = [cat,bat,rat], sentence = "the cattle was rattled by the battery"',
        cols: ['word', 'trie walk', 'output'],
        rows: [
          ['the', 't: no child', 'the'],
          ['cattle', 'c → a → t (end)', 'cat'],
          ['was', 'w: no child', 'was'],
          ['rattled', 'r → a → t (end)', 'rat'],
          ['by', 'b → y: no child', 'by'],
          ['the', '', 'the'],
          ['battery', 'b → a → t (end)', 'bat']
        ],
        out: '"the cat was rat by the bat"'
      },
      remember: [
        'Walk the trie and return at the **first `end`** = shortest root.',
        'Missing child → keep the word.',
        'Join with single spaces via StringBuilder.'
      ],
      pattern: 'Trie · shortest prefix match',
      java: [
        ['sentence.split(" ")', 'words separated by single spaces'],
        ['word.substring(0, i + 1)', 'prefix of length i + 1'],
        ['String.join(" ", list)', 'alternative way to rebuild the sentence']
      ],
      time: 'O(total chars)', space: 'O(dictionary chars)',
      test: { call: 'replaceWords(Arrays.asList("cat","bat","rat"), "the cattle was rattled by the battery")', expect: 'the cat was rat by the bat' }
    },

    677: {
      slug: 'map-sum-pairs',
      title: 'Map Sum Pairs',
      idea: [
        'Each trie node stores the sum of values of all keys passing through it. `sum(prefix)` is then one walk.',
        'Re-inserting a key must replace its old value: keep a map of current values and add only the **difference** along the path.'
      ],
      code: String.raw`
class MapSum {
    private static class Node { Node[] next = new Node[26]; int sum; }
    private final Node root = new Node();
    private final Map<String, Integer> vals = new HashMap<>();

    public MapSum() {}

    public void insert(String key, int val) {
        int delta = val - vals.getOrDefault(key, 0);   // replace, not add
        vals.put(key, val);
        Node n = root;
        for (char c : key.toCharArray()) {
            if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
            n = n.next[c - 'a'];
            n.sum += delta;
        }
    }

    public int sum(String prefix) {
        Node n = root;
        for (char c : prefix.toCharArray()) {
            n = n.next[c - 'a'];
            if (n == null) return 0;
        }
        return n.sum;
    }
}`,
      dry: {
        input: 'insert("apple", 3), sum("ap"), insert("app", 2), sum("ap")',
        cols: ['call', 'delta', 'node sums on path', 'returns'],
        rows: [
          ['insert apple 3', 3, 'a:3 p:3 p:3 l:3 e:3', '–'],
          ['sum("ap")', '', 'p node = 3', 3],
          ['insert app 2', 2, 'a:5 p:5 p:5', '–'],
          ['sum("ap")', '', 'p node = 5', 5]
        ],
        out: '[3, 5]'
      },
      remember: [
        '**Prefix sums stored in nodes**; query = one walk.',
        'Use `delta = new - old` so updates replace the old value.',
        'Missing prefix → 0.'
      ],
      pattern: 'Trie · aggregate per node',
      java: [
        ['vals.getOrDefault(key, 0)', 'old value or 0 for a new key'],
        ['n.sum += delta', 'update every node on the path']
      ],
      time: 'O(L) per call', space: 'O(total letters)',
      test: { run: 'MapSum ms = new MapSum(); List<Integer> out = new ArrayList<>(); ms.insert("apple", 3); out.add(ms.sum("ap")); ms.insert("app", 2); out.add(ms.sum("ap")); return out;', expect: '[3, 5]' }
    },

    1268: {
      slug: 'search-suggestions-system',
      title: 'Search Suggestions System',
      idea: [
        'Sort products first. Insert them into a trie in sorted order, and let each node keep the first 3 products that pass through it: those are the 3 smallest.',
        'For each typed prefix, walk one step and return that node\'s list (empty once the walk breaks).'
      ],
      code: String.raw`
class Solution {
    private static class Node { Node[] next = new Node[26]; List<String> top = new ArrayList<>(); }

    public List<List<String>> suggestedProducts(String[] products, String searchWord) {
        Arrays.sort(products);                                 // lexicographic
        Node root = new Node();
        for (String p : products) {
            Node n = root;
            for (char c : p.toCharArray()) {
                if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
                n = n.next[c - 'a'];
                if (n.top.size() < 3) n.top.add(p);            // first 3 in sorted order
            }
        }
        List<List<String>> res = new ArrayList<>();
        Node n = root;
        for (char c : searchWord.toCharArray()) {
            n = (n == null) ? null : n.next[c - 'a'];
            res.add(n == null ? new ArrayList<>() : n.top);
        }
        return res;
    }
}`,
      dry: {
        input: 'products = [mobile,mouse,moneypot,monitor,mousepad], searchWord = "mouse" → sorted [mobile, moneypot, monitor, mouse, mousepad]',
        cols: ['prefix', 'node list (max 3)'],
        rows: [
          ['m', '[mobile, moneypot, monitor]'],
          ['mo', '[mobile, moneypot, monitor]'],
          ['mou', '[mouse, mousepad]'],
          ['mous', '[mouse, mousepad]'],
          ['mouse', '[mouse, mousepad]']
        ],
        out: '[[mobile, moneypot, monitor], [mobile, moneypot, monitor], [mouse, mousepad], [mouse, mousepad], [mouse, mousepad]]'
      },
      remember: [
        '**Sort, then cap each node at 3** while inserting.',
        'Once the walk hits null, every later prefix is empty too.',
        'Alternative: sort + binary search (lower bound) per prefix.'
      ],
      pattern: 'Trie · top-k per prefix',
      java: [
        ['Arrays.sort(String[])', 'lexicographic order'],
        ['List<String> top per node', 'precomputed suggestions'],
        ['n == null ? … : …', 'keep returning empty lists after a miss']
      ],
      time: 'O(sort + total chars)', space: 'O(total chars)',
      test: { call: 'suggestedProducts(new String[]{"mobile","mouse","moneypot","monitor","mousepad"}, "mouse")', expect: '[[mobile, moneypot, monitor], [mobile, moneypot, monitor], [mouse, mousepad], [mouse, mousepad], [mouse, mousepad]]' }
    }
  }
});
