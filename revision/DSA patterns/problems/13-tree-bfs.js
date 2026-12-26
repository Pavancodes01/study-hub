section('tree-bfs', 'Tree BFS (level by level)', {
  intro: 'A queue visits the tree level by level. The trick is always the same: read the queue size first. That many nodes belong to the current level.',
  clues: [['One result per level', 'BFS with the level size'], ['Leftmost or rightmost of a level', 'First or last node of the level'], ['Nearest leaf', 'BFS, stop at the first leaf'], ['Zigzag or bottom-up', 'Normal BFS, only the output changes']]
}, String.raw`
### 102 | hub
Q: Return the values of a tree level by level.
WHY: "Level by level" is what a queue does.

### 107 | Binary Tree Level Order Traversal II | M | binary-tree-level-order-traversal-ii
Q: Return the levels from the bottom to the top.
IN: root = [3,9,20,null,null,15,7]
OUT: [[15,7],[9,20],[3]]
USE: BFS, add each level at the front
WHY: The visit is a normal level order. Only the order of the result changes.
HOW:
- Do a BFS and collect each level.
- Put each finished level at the front of the result.
CODE:
class Solution {
    public List<List<Integer>> levelOrderBottom(TreeNode root) {
        LinkedList<List<Integer>> res = new LinkedList<>();
        Queue<TreeNode> queue = new ArrayDeque<>();
        if (root != null) queue.add(root);
        while (!queue.isEmpty()) {
            List<Integer> level = new ArrayList<>();
            for (int size = queue.size(); size > 0; size--) {
                TreeNode node = queue.poll();
                level.add(node.val);
                if (node.left != null) queue.add(node.left);
                if (node.right != null) queue.add(node.right);
            }
            res.addFirst(level);
            //~ level | queue | res
        }
        return res;
    }
}
DRY: level | queue after | result
COST: O(n) | O(n)

### 103 | Binary Tree Zigzag Level Order Traversal | M | binary-tree-zigzag-level-order-traversal
Q: Read the first level from left to right, the next from right to left, and so on.
IN: root = [3,9,20,null,null,15,7]
OUT: [[3],[20,9],[15,7]]
USE: BFS, change the side on which you add
WHY: Again a normal BFS. For every second level, add the values at the front of the level list.
HOW:
- Keep a flag for the direction.
- Left to right: add at the end. Right to left: add at the front.
- Switch the flag after each level.
CODE:
class Solution {
    public List<List<Integer>> zigzagLevelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        Queue<TreeNode> queue = new ArrayDeque<>();
        if (root != null) queue.add(root);
        boolean toRight = true;
        while (!queue.isEmpty()) {
            LinkedList<Integer> level = new LinkedList<>();
            for (int size = queue.size(); size > 0; size--) {
                TreeNode node = queue.poll();
                if (toRight) level.addLast(node.val);
                else level.addFirst(node.val);
                if (node.left != null) queue.add(node.left);
                if (node.right != null) queue.add(node.right);
            }
            res.add(level);
            //~ toRight ? "left to right" : "right to left" | level | queue
            toRight = !toRight;
        }
        return res;
    }
}
DRY: direction | level | queue after
COST: O(n) | O(n)

### 199 | hub
Q: You look at the tree from the right side. Which nodes do you see?
WHY: You see the last node of each level.

### 637 | Average of Levels in Binary Tree | E | average-of-levels-in-binary-tree
Q: Return the average value of each level.
IN: root = [3,9,20,null,null,15,7]
OUT: [3.0,14.5,11.0]
USE: BFS with the level size
WHY: One result per level. The level size is also the number you divide by.
HOW:
- Add up the values of one level.
- Divide by the level size. Use double, because the sum can be larger than an int.
CODE:
class Solution {
    public List<Double> averageOfLevels(TreeNode root) {
        List<Double> res = new ArrayList<>();
        Queue<TreeNode> queue = new ArrayDeque<>(List.of(root));
        while (!queue.isEmpty()) {
            int size = queue.size();
            double sum = 0;
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                sum += node.val;
                if (node.left != null) queue.add(node.left);
                if (node.right != null) queue.add(node.right);
            }
            res.add(sum / size);
            //~ size | sum | sum / size | queue
        }
        return res;
    }
}
DRY: nodes in level | sum | average | queue after
COST: O(n) | O(n)

### 111 | Minimum Depth of Binary Tree | E | minimum-depth-of-binary-tree
Q: How many nodes are on the shortest way from the root to a leaf?
IN: root = [3,9,20,null,null,15,7]
OUT: 2
USE: BFS, stop at the first leaf
WHY: BFS reaches near nodes first. So the first leaf you see is the nearest one, and the rest of the tree can be ignored.
HOW:
- Go level by level and count the depth.
- Return the depth at the first node without children.
CODE:
class Solution {
    public int minDepth(TreeNode root) {
        if (root == null) return 0;
        Queue<TreeNode> queue = new ArrayDeque<>(List.of(root));
        for (int depth = 1; ; depth++) {
            for (int size = queue.size(); size > 0; size--) {
                TreeNode node = queue.poll();
                boolean leaf = node.left == null && node.right == null;
                //~ depth | node | leaf ? "yes, return " + depth : "no"
                if (leaf) return depth;
                if (node.left != null) queue.add(node.left);
                if (node.right != null) queue.add(node.right);
            }
        }
    }
}
DRY: depth | node | leaf?
COST: O(n) | O(n)

### 116 | Populating Next Right Pointers in Each Node | M | populating-next-right-pointers-in-each-node
Q: The tree is perfect (every level is full). Set the next pointer of each node to its right neighbour on the same level.
IN: root = [1,2,3,4,5,6,7]
OUT: 1, 2→3, 4→5→6→7
USE: Walk each level with the next pointers
WHY: It is a level order task. But once a level is connected, you can walk along it without a queue, so you need no extra memory.
HOW:
- Start at the leftmost node of a level that is already connected.
- Connect its children: left → right, and right → left child of the next neighbour.
- Go down one level.
CODE:
class Solution {
    public Node connect(Node root) {
        for (Node first = root; first != null && first.left != null; first = first.left) {
            for (Node cur = first; cur != null; cur = cur.next) {
                cur.left.next = cur.right;
                if (cur.next != null) cur.right.next = cur.next.left;
                //~ cur | cur.left + "→" + cur.right | cur.next == null ? "none" : cur.right + "→" + cur.next.left
            }
        }
        return root;
    }
}
TEST: Node[] t = new Node[8]; for (int i = 7; i > 0; i--) { t[i] = new Node(i); if (i < 4) { t[i].left = t[2 * i]; t[i].right = t[2 * i + 1]; } } new Solution().connect(t[1]); return t[1] + ", " + t[2] + "→" + t[2].next + ", " + t[4] + "→" + t[4].next + "→" + t[5].next + "→" + t[6].next;
DRY: at node | inside the family | to the neighbour family
COST: O(n) | O(1)

### 993 | Cousins in Binary Tree | E | cousins-in-binary-tree
Q: Are x and y cousins, meaning on the same level but with different parents?
IN: root = [1,2,3,null,4,null,5], x = 5, y = 4
OUT: true
USE: BFS with the parent of each found node
WHY: "Same level" is a level order question. You only have to remember the parents of x and y inside one level.
HOW:
- Go level by level. For each child, check if it is x or y and save its parent.
- After a level: both found means compare the parents. Only one found means false.
CODE:
class Solution {
    public boolean isCousins(TreeNode root, int x, int y) {
        Queue<TreeNode> queue = new ArrayDeque<>(List.of(root));
        while (!queue.isEmpty()) {
            TreeNode parentX = null, parentY = null;
            for (int size = queue.size(); size > 0; size--) {
                TreeNode node = queue.poll();
                for (TreeNode child : new TreeNode[]{node.left, node.right}) {
                    if (child == null) continue;
                    if (child.val == x) parentX = node;
                    if (child.val == y) parentY = node;
                    queue.add(child);
                }
            }
            //~ queue | parentX | parentY
            if (parentX != null && parentY != null) return parentX != parentY;
            if (parentX != null || parentY != null) return false;
        }
        return false;
    }
}
DRY: next level | parent of x | parent of y
COST: O(n) | O(n)

### 515 | Find Largest Value in Each Tree Row | M | find-largest-value-in-each-tree-row
Q: Return the largest value of each level.
IN: root = [1,3,2,5,3,null,9]
OUT: [1,3,9]
USE: BFS with the level size
WHY: One result per level, so BFS. Keep a maximum instead of a list.
HOW:
- For each level, start with the smallest possible number.
- Update the maximum with each node of the level.
CODE:
class Solution {
    public List<Integer> largestValues(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        Queue<TreeNode> queue = new ArrayDeque<>();
        if (root != null) queue.add(root);
        while (!queue.isEmpty()) {
            int max = Integer.MIN_VALUE;
            //~ queue | res
            for (int size = queue.size(); size > 0; size--) {
                TreeNode node = queue.poll();
                max = Math.max(max, node.val);
                if (node.left != null) queue.add(node.left);
                if (node.right != null) queue.add(node.right);
            }
            res.add(max);
        }
        //~ "empty" | res
        return res;
    }
}
DRY: level | largest values so far
COST: O(n) | O(n)
`);
