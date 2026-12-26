section('tree-dfs', 'Tree DFS and BST', {
  intro: 'Trust the recursion: ask the left child, ask the right child, combine both answers. In a binary search tree, everything on the left is smaller and everything on the right is bigger, so inorder gives sorted values.',
  clues: [['A value that comes from the children (height, balance)', 'Bottom-up: use the return value'], ['A path from the root', 'Top-down: pass the state as a parameter'], ['Longest or best path that can bend', 'Return one side, update the best with both sides'], ['BST', 'Inorder is sorted, or drop half at each node']]
}, String.raw`
### 94 | Binary Tree Inorder Traversal | E | binary-tree-inorder-traversal
Q: Return the values in the order: left subtree, node, right subtree. Do it without recursion.
IN: root = [1,null,2,3]
OUT: [1,3,2]
USE: DFS with your own stack
WHY: The recursive form is three lines. Interviewers often ask for the loop, where a stack does what recursion does for you.
HOW:
- Go left as far as possible and push every node.
- Pop one node and write its value.
- Continue with its right child.
CODE:
class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode cur = root;
        while (cur != null || !stack.isEmpty()) {
            while (cur != null) { stack.push(cur); cur = cur.left; }
            cur = stack.pop();
            res.add(cur.val);
            //~ cur | stack | res
            cur = cur.right;
        }
        return res;
    }
}
DRY: popped | stack after | result
COST: O(n) | O(h) for height h

### 144 | Binary Tree Preorder Traversal | E | binary-tree-preorder-traversal
Q: Return the values in the order: node, left subtree, right subtree.
IN: root = [1,2,3,4,5]
OUT: [1,2,4,5,3]
USE: DFS, node first
WHY: Preorder visits a parent before its children. It is the order you use to copy or save a tree.
HOW:
- Push the root.
- Pop a node, write it, push the right child and then the left child.
- The left child is on top now, so it comes first.
CODE:
class Solution {
    public List<Integer> preorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        Deque<TreeNode> stack = new ArrayDeque<>();
        if (root != null) stack.push(root);
        while (!stack.isEmpty()) {
            TreeNode node = stack.pop();
            res.add(node.val);
            if (node.right != null) stack.push(node.right);
            if (node.left != null) stack.push(node.left);
            //~ node | stack | res
        }
        return res;
    }
}
DRY: popped | stack after (top first) | result
COST: O(n) | O(h)

### 145 | Binary Tree Postorder Traversal | E | binary-tree-postorder-traversal
Q: Return the values in the order: left subtree, right subtree, node.
IN: root = [1,2,3,4,5]
OUT: [4,5,2,3,1]
USE: DFS, node last
WHY: Postorder visits the children before the parent. It is the order for everything that needs the answers of the children first: height, delete, size.
HOW:
- Visit the left child, then the right child.
- Then write the value of the node.
CODE:
class Solution {
    public List<Integer> postorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        visit(root, res);
        return res;
    }
    private void visit(TreeNode node, List<Integer> res) {
        if (node == null) return;
        visit(node.left, res);
        visit(node.right, res);
        res.add(node.val);
        //~ node | res
    }
}
DRY: node finished | result
COST: O(n) | O(h)

### 104 | hub
Q: How many nodes are on the longest way from the root to a leaf?
WHY: The depth of a node is 1 + the larger depth of its two children. That is the simplest bottom-up recursion.

### 543 | hub
Q: What is the longest path between any two nodes, counted in edges?
WHY: The longest path bends at some node: left depth + right depth. Return the depth, and update the best on the side.

### 110 | Balanced Binary Tree | E | balanced-binary-tree
Q: Is the height difference between the left and right side at most 1 at every node?
IN: root = [1,2,2,3,3,null,null,4,4]
OUT: false
USE: Bottom-up height, −1 means "not balanced"
WHY: You need the height of both children at every node. If you return the height from below, each node is visited only once.
HOW:
- Get the height of the left and the right child.
- If one of them is −1 or they differ by more than 1, return −1.
- Otherwise return the larger one + 1.
CODE:
class Solution {
    public boolean isBalanced(TreeNode root) {
        return height(root) != -1;
    }
    private int height(TreeNode node) {
        if (node == null) return 0;
        int left = height(node.left);
        int right = left == -1 ? -1 : height(node.right);
        int res = left == -1 || right == -1 || Math.abs(left - right) > 1 ? -1 : 1 + Math.max(left, right);
        //~ node | left | right | res
        return res;
    }
}
DRY: node | left height | right height | returns
COST: O(n) | O(h)

### 100 | Same Tree | E | same-tree
Q: Do two trees have the same shape and the same values?
IN: p = [1,2,3], q = [1,2,3]
OUT: true
USE: DFS on two trees together
WHY: Two trees are equal if the roots are equal, the left sides are equal and the right sides are equal. That is already the recursion.
HOW:
- Both empty: true. Only one empty, or different values: false.
- Otherwise compare left with left and right with right.
CODE:
class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        //~ p | q | p == null && q == null ? "both empty" : p == null || q == null || p.val != q.val ? "different" : "equal, go on"
        if (p == null && q == null) return true;
        if (p == null || q == null || p.val != q.val) return false;
        return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
    }
}
DRY: node in p | node in q | check
COST: O(n) | O(h)

### 101 | Symmetric Tree | E | symmetric-tree
Q: Is the tree a mirror image of itself?
IN: root = [1,2,2,3,4,4,3]
OUT: true
USE: DFS on two mirrored nodes
WHY: It is Same Tree with one change: compare the left child of one side with the right child of the other side.
HOW:
- Start with the two children of the root.
- Outer pair: left.left with right.right.
- Inner pair: left.right with right.left.
CODE:
class Solution {
    public boolean isSymmetric(TreeNode root) {
        return root == null || mirror(root.left, root.right);
    }
    private boolean mirror(TreeNode a, TreeNode b) {
        if (a == null && b == null) return true;
        //~ a | b | a != null && b != null && a.val == b.val ? "equal" : "different"
        if (a == null || b == null || a.val != b.val) return false;
        return mirror(a.left, b.right) && mirror(a.right, b.left);
    }
}
DRY: left side | right side | check
COST: O(n) | O(h)

### 226 | Invert Binary Tree | E | invert-binary-tree
Q: Swap left and right at every node.
IN: root = [4,2,7,1,3,6,9]
OUT: [4,7,2,9,6,3,1]
USE: DFS, swap the children
WHY: The same small job at every node, so any traversal works.
HOW:
- Swap the two children.
- Do the same for both children.
CODE:
class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode t = root.left;
        root.left = root.right;
        root.right = t;
        //~ root | root.left | root.right
        invertTree(root.left);
        invertTree(root.right);
        return root;
    }
}
DRY: node | left is now | right is now
COST: O(n) | O(h)

### 572 | Subtree of Another Tree | E | subtree-of-another-tree
Q: Does the second tree appear inside the first one as a full subtree?
IN: root = [3,4,5,1,2], subRoot = [4,1,2]
OUT: true
USE: DFS + Same Tree at each node
WHY: The second tree can start at any node. So ask "same tree?" at every node.
HOW:
- If the trees are equal here, return true.
- Otherwise try the left child and the right child.
CODE:
class Solution {
    public boolean isSubtree(TreeNode root, TreeNode subRoot) {
        if (root == null) return false;
        boolean here = same(root, subRoot);
        //~ root | here ? "yes" : "no"
        return here || isSubtree(root.left, subRoot) || isSubtree(root.right, subRoot);
    }
    private boolean same(TreeNode a, TreeNode b) {
        if (a == null || b == null) return a == b;
        return a.val == b.val && same(a.left, b.left) && same(a.right, b.right);
    }
}
DRY: start at node | same tree?
COST: O(n × m) | O(h)

### 112 | Path Sum | E | path-sum
Q: Is there a path from the root to a leaf whose values add up to the target?
IN: root = [5,4,8,11,null,13,4,7,2,null,null,null,1], targetSum = 22
OUT: true
USE: Top-down DFS
WHY: A path from the root means: carry the remaining sum down. At a leaf you only check if it is used up.
HOW:
- Subtract the value of the node from the target.
- At a leaf, check if the rest is 0.
- Otherwise ask the children with the rest.
CODE:
class Solution {
    public boolean hasPathSum(TreeNode root, int targetSum) {
        if (root == null) return false;
        int rest = targetSum - root.val;
        boolean leaf = root.left == null && root.right == null;
        //~ root | targetSum | rest | leaf ? (rest == 0 ? "leaf, found" : "leaf, no") : "go down"
        if (leaf) return rest == 0;
        return hasPathSum(root.left, rest) || hasPathSum(root.right, rest);
    }
}
DRY: node | needed | rest | action
COST: O(n) | O(h)

### 113 | Path Sum II | M | path-sum-ii
Q: Return all paths from the root to a leaf that add up to the target.
IN: root = [5,4,8,11,null,13,4,7,2,null,null,5,1], targetSum = 22
OUT: [[5,4,11,2],[5,8,4,5]]
USE: DFS + backtracking
WHY: Now you need the paths themselves. Keep one list, add the node when you go in and remove it when you leave.
HOW:
- Add the node to the path.
- At a leaf with rest 0, save a copy of the path.
- Visit the children, then remove the node again.
CODE:
class Solution {
    private final List<List<Integer>> res = new ArrayList<>();

    public List<List<Integer>> pathSum(TreeNode root, int targetSum) {
        visit(root, targetSum, new ArrayList<>());
        return res;
    }
    private void visit(TreeNode node, int need, List<Integer> path) {
        if (node == null) return;
        path.add(node.val);
        int rest = need - node.val;
        boolean leaf = node.left == null && node.right == null;
        if (leaf && rest == 0) res.add(new ArrayList<>(path));     // copy, because path will change
        //~ node | path | rest | leaf ? (rest == 0 ? "save" : "dead end") : "go down"
        visit(node.left, rest, path);
        visit(node.right, rest, path);
        path.remove(path.size() - 1);
    }
}
DRY: node | path | rest | action
COST: O(n × h) | O(h) besides the result

### 257 | Binary Tree Paths | E | binary-tree-paths
Q: Return all paths from the root to the leaves as text.
IN: root = [1,2,3,null,5]
OUT: ["1->2->5","1->3"]
USE: Top-down DFS with a text
WHY: Each path starts at the root, so carry the text down. A String cannot change, so there is nothing to undo.
HOW:
- Add the node to the text.
- At a leaf, save the text.
- Otherwise go on with "->".
CODE:
class Solution {
    public List<String> binaryTreePaths(TreeNode root) {
        List<String> res = new ArrayList<>();
        visit(root, "", res);
        return res;
    }
    private void visit(TreeNode node, String path, List<String> res) {
        if (node == null) return;
        path += node.val;
        if (node.left == null && node.right == null) res.add(path);
        //~ node | path | res
        visit(node.left, path + "->", res);
        visit(node.right, path + "->", res);
    }
}
DRY: node | path | result
COST: O(n × h) | O(h) besides the result

### 404 | Sum of Left Leaves | E | sum-of-left-leaves
Q: Add up all leaves that are a left child.
IN: root = [3,9,20,null,null,15,7]
OUT: 24
USE: DFS with an "is left child" flag
WHY: A leaf does not know on which side it hangs. So the parent tells it.
HOW:
- Pass a flag to each child: true for the left one, false for the right one.
- A leaf with the flag true returns its value.
CODE:
class Solution {
    public int sumOfLeftLeaves(TreeNode root) {
        return visit(root, false);
    }
    private int visit(TreeNode node, boolean isLeft) {
        if (node == null) return 0;
        boolean leaf = node.left == null && node.right == null;
        //~ node | leaf ? "yes" : "no" | isLeft ? "yes" : "no" | leaf && isLeft ? node.val : 0
        if (leaf) return isLeft ? node.val : 0;
        return visit(node.left, true) + visit(node.right, false);
    }
}
DRY: node | leaf? | left child? | adds
COST: O(n) | O(h)

### 236 | hub
Q: Find the lowest node that has both p and q below it (or is one of them).
WHY: Ask both sides: "did you find p or q?". The first node where both sides say yes is the answer.

### 124 | hub
Q: Find the path with the largest sum. It can start and end at any node.
WHY: The best path bends at some node. Each node gives its parent only one side, because a path cannot split.
PART: What a node gives to its parent :: Its own value plus the better side. A path that goes up can use only one of the two sides. :: return node.val + Math.max ~~ return node.val
PART: Ignore bad sides :: A side with a negative sum makes the path worse, so count it as 0. :: int left = Math.max ~~ int right
PART: The path that bends here :: Use both sides and the node. It cannot go up any more, so only compare it with the best. :: best = Math.max ~~ best = Math.max

### 105 | Construct Binary Tree from Preorder and Inorder Traversal | M | construct-binary-tree-from-preorder-and-inorder-traversal
Q: Build the tree from its preorder and inorder lists. All values are different.
IN: preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]
OUT: [3,9,20,null,null,15,7]
USE: Divide and conquer + index map
WHY: The first preorder value is the root. In the inorder list, everything left of it is the left subtree and everything right of it is the right subtree.
HOW:
- Take the next preorder value as the root.
- Find its place in the inorder list with a map.
- Build the left part, then the right part.
CODE:
class Solution {
    //@ Prepare :: The map finds the place of a root in O(1). The pointer "next" walks through the preorder list once.
    private final Map<Integer, Integer> place = new HashMap<>();
    private int next = 0;

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        for (int i = 0; i < inorder.length; i++) place.put(inorder[i], i);
        return build(preorder, 0, inorder.length - 1);
    }
    //@ Build one subtree :: low to high is its part of the inorder list. The left side must be built first, because its values come next in preorder.
    private TreeNode build(int[] preorder, int low, int high) {
        if (low > high) return null;
        TreeNode root = new TreeNode(preorder[next++]);
        int mid = place.get(root.val);
        //~ low + " to " + high | root | low > mid - 1 ? "empty" : low + " to " + (mid - 1) | mid + 1 > high ? "empty" : (mid + 1) + " to " + high
        root.left = build(preorder, low, mid - 1);
        root.right = build(preorder, mid + 1, high);
        return root;
    }
    //@end
}
DRY: inorder part | root | left part | right part
COST: O(n) | O(n)

### 297 | hub
Q: Turn a tree into a text and build the same tree again from that text.
WHY: Preorder with a mark for empty children describes the shape completely. Reading in the same order builds it again.
PART: Write :: Preorder: node, left, right. Write # for an empty child, otherwise the shape is lost. :: private void write ~~ write(node.right
PART: Read :: Take the next word. # means empty. Otherwise make a node and read its left and right side, in the same order as you wrote them. :: private TreeNode read ~~ return node;
PART: Connect both :: Cut the text at the commas and put the words in a queue, so that each word is used once. :: public TreeNode deserialize ~~ return read

### 98 | hub
Q: Is this a correct binary search tree?
WHY: Comparing only with the parent is not enough. Each node must be between a lower and an upper limit, which you pass down.

### 230 | Kth Smallest Element in a BST | M | kth-smallest-element-in-a-bst
Q: Find the k-th smallest value in a binary search tree.
IN: root = [3,1,4,null,2], k = 2
OUT: 2
USE: Inorder traversal, stop early
WHY: Inorder in a BST gives the values from small to large. So the k-th visited node is the answer.
HOW:
- Go left as far as possible with a stack.
- Each pop is the next smallest value. Lower k by 1.
- When k is 0, return.
CODE:
class Solution {
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode cur = root;
        while (true) {
            while (cur != null) { stack.push(cur); cur = cur.left; }
            cur = stack.pop();
            k--;
            //~ cur | k | k == 0 ? "return" : "go on"
            if (k == 0) return cur.val;
            cur = cur.right;
        }
    }
}
DRY: next smallest | k left | action
COST: O(h + k) | O(h)

### 235 | Lowest Common Ancestor of a Binary Search Tree | M | lowest-common-ancestor-of-a-binary-search-tree
Q: Find the lowest common ancestor of p and q in a binary search tree.
IN: root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 4
OUT: 2
USE: Walk down the BST
WHY: The order of a BST shows the way. While both values are on the same side, go there. The first node where they split is the answer.
HOW:
- Both smaller than the node: go left. Both bigger: go right.
- Otherwise the node is between them or is one of them. Return it.
CODE:
class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        while (true) {
            //~ root | p.val < root.val && q.val < root.val ? "both smaller, left" : p.val > root.val && q.val > root.val ? "both bigger, right" : "split here, return"
            if (p.val < root.val && q.val < root.val) root = root.left;
            else if (p.val > root.val && q.val > root.val) root = root.right;
            else return root;
        }
    }
}
TEST: TreeNode r = T.tree(6, 2, 8, 0, 4, 7, 9, null, null, 3, 5); return new Solution().lowestCommonAncestor(r, T.find(r, 2), T.find(r, 4)).val;
DRY: node | action
COST: O(h) | O(1)

### 108 | Convert Sorted Array to Binary Search Tree | E | convert-sorted-array-to-binary-search-tree
Q: Build a balanced binary search tree from a sorted array.
IN: nums = [-10,-3,0,5,9]
OUT: [0,-10,5,null,-3,null,9]
USE: Divide and conquer, middle as the root
WHY: Balanced means both sides have about the same size. The middle number gives exactly that.
HOW:
- The middle number is the root.
- The left part builds the left subtree, the right part the right subtree.
CODE:
class Solution {
    public TreeNode sortedArrayToBST(int[] nums) {
        return build(nums, 0, nums.length - 1);
    }
    private TreeNode build(int[] nums, int low, int high) {
        if (low > high) return null;
        int mid = (low + high) / 2;
        TreeNode node = new TreeNode(nums[mid]);
        //~ low + " to " + high | mid | node
        node.left = build(nums, low, mid - 1);
        node.right = build(nums, mid + 1, high);
        return node;
    }
}
DRY: range | middle | node
COST: O(n) | O(log n)
`);
