addSolutions('tree', {
  intro: 'Most tree problems are one recursive function: trust it to solve the left and right subtrees, then combine at the current node. Decide what the function **returns** to its parent (height, gain, found node) and what it **records** globally (best answer). Use `long` bounds for BST checks.',
  problems: {
    98: {
      slug: 'validate-binary-search-tree',
      title: 'Validate Binary Search Tree',
      idea: [
        'Every node must sit inside a range `(low, high)` set by its ancestors, not just compare with its direct children.',
        'Going left tightens `high` to the node value; going right tightens `low`.'
      ],
      code: String.raw`
class Solution {
    public boolean isValidBST(TreeNode root) {
        return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }
    private boolean valid(TreeNode node, long low, long high) {
        if (node == null) return true;
        if (node.val <= low || node.val >= high) return false;     // outside allowed range
        return valid(node.left, low, node.val) && valid(node.right, node.val, high);
    }
}`,
      dry: {
        input: 'root = [5,1,4,null,null,3,6]',
        cols: ['node', 'allowed range', 'ok?'],
        rows: [
          [5, '(−∞, ∞)', 'yes'],
          [1, '(−∞, 5)', 'yes (children null)'],
          [4, '(5, ∞)', '4 ≤ 5 → false']
        ],
        out: 'false'
      },
      remember: [
        'Pass **(low, high) bounds** down; a child check alone misses grandchildren.',
        'Use `long` bounds so `Integer.MIN_VALUE` / `MAX_VALUE` node values work.',
        'Alternative: inorder traversal must be strictly increasing.'
      ],
      pattern: 'Tree DFS · top-down bounds',
      java: [
        ['Long.MIN_VALUE / Long.MAX_VALUE', 'bounds wider than any int'],
        ['int compared with long', 'int is widened to long automatically']
      ],
      time: 'O(n)', space: 'O(h) recursion',
      test: { call: 'isValidBST(T(5,1,4,null,null,3,6))', expect: 'false' }
    },

    104: {
      slug: 'maximum-depth-of-binary-tree',
      title: 'Maximum Depth of Binary Tree',
      idea: [
        'Depth of a node = 1 + the deeper of its two subtrees. An empty tree has depth 0.'
      ],
      code: String.raw`
class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}`,
      dry: {
        input: 'root = [3,9,20,null,null,15,7]',
        cols: ['node', 'left depth', 'right depth', 'returns'],
        rows: [
          [9, 0, 0, 1],
          [15, 0, 0, 1],
          [7, 0, 0, 1],
          [20, 1, 1, 2],
          [3, 1, 2, 3]
        ],
        out: '3'
      },
      remember: [
        '**1 + max(left, right)**, null → 0.',
        'Bottom-up: children return before the parent computes.',
        'BFS alternative: count levels.'
      ],
      pattern: 'Tree DFS · bottom-up height',
      java: [
        ['Math.max(a, b)', 'deeper subtree']
      ],
      time: 'O(n)', space: 'O(h) recursion',
      test: { call: 'maxDepth(T(3,9,20,null,null,15,7))', expect: '3' }
    },

    124: {
      slug: 'binary-tree-maximum-path-sum',
      title: 'Binary Tree Maximum Path Sum',
      idea: [
        '`gain(node)` = best sum of a path that **starts at node and goes down one side**. Negative gains are dropped (`max(0, …)`).',
        'At each node, a path can bend through it: `node + leftGain + rightGain`. Record that as a candidate; return only one side to the parent.'
      ],
      code: String.raw`
class Solution {
    private int best = Integer.MIN_VALUE;

    public int maxPathSum(TreeNode root) {
        gain(root);
        return best;
    }
    private int gain(TreeNode node) {
        if (node == null) return 0;
        int left = Math.max(0, gain(node.left));      // ignore negative branches
        int right = Math.max(0, gain(node.right));
        best = Math.max(best, node.val + left + right); // path that bends here
        return node.val + Math.max(left, right);        // parent can extend only one side
    }
}`,
      dry: {
        input: 'root = [-10,9,20,null,null,15,7]',
        cols: ['node', 'left gain', 'right gain', 'bend path', 'best', 'returns'],
        rows: [
          [9, 0, 0, 9, 9, 9],
          [15, 0, 0, 15, 15, 15],
          [7, 0, 0, 7, 15, 7],
          [20, 15, 7, '20 + 15 + 7 = 42', 42, 35],
          [-10, 9, 35, '-10 + 9 + 35 = 34', 42, 25]
        ],
        out: '42'
      },
      remember: [
        '**Return one side, record both sides.**',
        'Clamp child gains with `max(0, gain)`.',
        'Start `best` at `Integer.MIN_VALUE` (all-negative trees).'
      ],
      pattern: 'Tree DFS · return vs record (global best)',
      java: [
        ['private int best field', 'global answer shared across recursive calls'],
        ['Integer.MIN_VALUE', 'start below any real sum']
      ],
      time: 'O(n)', space: 'O(h) recursion',
      test: { call: 'maxPathSum(T(-10,9,20,null,null,15,7))', expect: '42' }
    },

    236: {
      slug: 'lowest-common-ancestor-of-a-binary-tree',
      title: 'Lowest Common Ancestor of a Binary Tree',
      idea: [
        'Search both subtrees. If the current node is p or q, return it. If both sides return something, this node is where they split: it is the LCA.',
        'If only one side returns a node, pass it up.'
      ],
      code: String.raw`
class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);
        if (left != null && right != null) return root;   // p and q on different sides
        return left != null ? left : right;               // pass up whatever was found
    }
}`,
      dry: {
        input: 'root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 4',
        cols: ['node', 'left returns', 'right returns', 'returns'],
        rows: [
          [5, '–', '–', '5 (it is p, stop here)'],
          [0, 'null', 'null', 'null'],
          [8, 'null', 'null', 'null'],
          [1, 'null', 'null', 'null'],
          [3, '5', 'null', '5']
        ],
        out: '5'
      },
      remember: [
        'Return the node if it **is p or q**; both sides non-null → current node is the LCA.',
        'If q is below p, p is returned straight away and is the answer.',
        'For a BST: walk from the root using values instead.'
      ],
      pattern: 'Tree DFS · bottom-up search',
      java: [
        ['root == p', 'reference comparison: same node object'],
        ['cond ? a : b', 'pass up the non-null side']
      ],
      time: 'O(n)', space: 'O(h) recursion',
      test: { run: 'TreeNode r = T(3,5,1,6,2,0,8,null,null,7,4); return new Solution().lowestCommonAncestor(r, find(r, 5), find(r, 4)).val;', expect: '5' }
    },

    543: {
      slug: 'diameter-of-binary-tree',
      title: 'Diameter of Binary Tree',
      idea: [
        'The longest path through a node has `leftHeight + rightHeight` edges. Record that at every node.',
        'Return the height `1 + max(left, right)` to the parent.'
      ],
      code: String.raw`
class Solution {
    private int best = 0;

    public int diameterOfBinaryTree(TreeNode root) {
        height(root);
        return best;
    }
    private int height(TreeNode node) {
        if (node == null) return 0;
        int l = height(node.left), r = height(node.right);
        best = Math.max(best, l + r);          // edges in a path that bends here
        return 1 + Math.max(l, r);
    }
}`,
      dry: {
        input: 'root = [1,2,3,4,5]',
        cols: ['node', 'left h', 'right h', 'l + r', 'best', 'returns'],
        rows: [
          [4, 0, 0, 0, 0, 1],
          [5, 0, 0, 0, 0, 1],
          [2, 1, 1, 2, 2, 2],
          [3, 0, 0, 0, 2, 1],
          [1, 2, 1, 3, 3, 3]
        ],
        out: '3'
      },
      remember: [
        'Same shape as 124: **return height, record l + r**.',
        'Diameter counts **edges**, so no +1 in the record.',
        'May not pass through the root.'
      ],
      pattern: 'Tree DFS · return vs record',
      java: [
        ['int l = ..., r = ...', 'two declarations on one line']
      ],
      time: 'O(n)', space: 'O(h) recursion',
      test: { call: 'diameterOfBinaryTree(T(1,2,3,4,5))', expect: '3' }
    },

    297: {
      slug: 'serialize-and-deserialize-binary-tree',
      title: 'Serialize and Deserialize Binary Tree',
      idea: [
        'Preorder (node, left, right) with `#` for null. The markers make the shape unambiguous.',
        'Deserialize reads tokens in the same preorder: take one token, build the node, then build its left and right from the following tokens.'
      ],
      code: String.raw`
class Codec {   // LeetCode declares it public
    public String serialize(TreeNode root) {
        StringBuilder sb = new StringBuilder();
        write(root, sb);
        sb.setLength(sb.length() - 1);                 // drop the trailing comma
        return sb.toString();
    }
    private void write(TreeNode node, StringBuilder sb) {
        if (node == null) { sb.append("#,"); return; }
        sb.append(node.val).append(',');
        write(node.left, sb);
        write(node.right, sb);
    }

    public TreeNode deserialize(String data) {
        Deque<String> tokens = new ArrayDeque<>(Arrays.asList(data.split(",")));
        return read(tokens);
    }
    private TreeNode read(Deque<String> tokens) {
        String t = tokens.poll();
        if (t.equals("#")) return null;
        TreeNode node = new TreeNode(Integer.parseInt(t));
        node.left = read(tokens);                      // same order as write()
        node.right = read(tokens);
        return node;
    }
}`,
      dry: {
        input: 'root = [1,2,3,null,null,4,5]',
        cols: ['step', 'tokens / action', 'output'],
        rows: [
          ['write 1', 'then left subtree', '1,'],
          ['write 2', 'left #, right #', '1,2,#,#,'],
          ['write 3', 'left 4 (#,#), right 5 (#,#)', '1,2,#,#,3,4,#,#,5,#,#,'],
          ['trim', 'remove last comma', '1,2,#,#,3,4,#,#,5,#,#'],
          ['read', '1 → left reads 2,#,# → right reads 3,4,#,#,5,#,#', 'tree [1,2,3,null,null,4,5]']
        ],
        out: '1,2,#,#,3,4,#,#,5,#,# -> [1, 2, 3, null, null, 4, 5]'
      },
      remember: [
        '**Preorder + null markers** = enough to rebuild.',
        'Read tokens with a queue, in exactly the order you wrote them.',
        'BFS (level order) with nulls works too; it matches LeetCode\'s format.'
      ],
      pattern: 'Tree DFS · preorder encode / decode',
      java: [
        ['data.split(",")', 'String[] of tokens'],
        ['new ArrayDeque<>(Arrays.asList(arr))', 'queue of tokens'],
        ['Integer.parseInt(s)', 'String → int (handles "-5")'],
        ['sb.setLength(n)', 'truncate a StringBuilder']
      ],
      time: 'O(n)', space: 'O(n)',
      test: { run: 'Codec c = new Codec(); String s = c.serialize(T(1,2,3,null,null,4,5)); return s + " -> " + show(c.deserialize(s));', expect: '1,2,#,#,3,4,#,#,5,#,# -> [1, 2, 3, null, null, 4, 5]' }
    }
  }
});
