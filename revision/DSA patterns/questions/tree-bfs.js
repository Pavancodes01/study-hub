questions(String.raw`
### 102
Read a binary tree **level by level**: first the root, then all its children, then their children. Inside a level, go from left to right. Return one list per level.
GET: ~root~, the top of the tree. It may be empty.
RET: A list of lists, one per level.
WHY: Level 1 is 3. Level 2 is 9 and 20. Level 3 is 15 and 7, the children of 20.
EX: root = [1,2,null,3] => [[1],[2],[3]] :: Each level has only one node.
MAX: 0 to 2,000 nodes.

### 107
Read a binary tree level by level, but return the levels **from the bottom to the top**. Inside a level the order is still from left to right.
GET: ~root~, the top of the tree. It may be empty.
RET: A list of lists, the deepest level first.
WHY: The deepest level is 15, 7. Above it 9, 20. The root 3 comes last.
EX: root = [1,2] => [[2],[1]] :: First the child, then the root.
MAX: 0 to 2,000 nodes.

### 103
Read a binary tree level by level in a **zigzag**: the first level from left to right, the second from right to left, the third from left to right again, and so on.
GET: ~root~, the top of the tree. It may be empty.
RET: A list of lists, one per level.
WHY: Level 2 is read from the right: 20, then 9. Level 3 from the left again: 15, 7.
EX: root = [1,2,3,4,null,null,5] => [[1],[3,2],[4,5]] :: Only the second level is turned around.
MAX: 0 to 2,000 nodes.

### 199
Imagine that you stand on the **right side** of a binary tree and look at it. On each level you see only the node that is furthest to the right. Return these nodes from top to bottom.
GET: ~root~, the top of the tree. It may be empty.
RET: One value per level.
WHY: On level 2 the 3 hides the 2. On level 3 the 4 hides the 5.
EX: root = [1,2] => [1,2] :: There is no right child, so you see the left one.
MAX: 0 to 100 nodes.

### 637
Return the **average** of the values on each level of a binary tree.
GET: ~root~, the top of the tree.
RET: One decimal number per level, from top to bottom.
WHY: Level 1: 3. Level 2: (9 + 20) / 2 = 14.5. Level 3: (15 + 7) / 2 = 11.
EX: root = [5,2,-3] => [5.0,-0.5] :: (2 - 3) / 2 = -0.5.
MAX: 1 to 10,000 nodes. The sum of a level can be too large for an ~int~.

### 111
Find the shortest way from the root of a binary tree **down to a leaf**. Return how many nodes it has.
- A leaf is a node **without any children**.
- A node with only one child is not a leaf. You have to go on there.
GET: ~root~, the top of the tree. It may be empty.
RET: The number of nodes on the shortest way, or 0 for an empty tree.
WHY: The 9 is a leaf directly below the root. The way 3 → 9 has 2 nodes.
EX: root = [2,null,3,null,4] => 3 :: The root has no left child, but that does not make it a leaf. The only leaf is the 4.
MAX: 0 to 100,000 nodes.

### 116
You get a **perfect** binary tree: every node has two children or none, and all leaves are on the same level. Each node has an extra arrow ~next~. Let it point to the node **directly to its right** on the same level.
- The last node of each level points to ~null~.
- Can you do it with constant extra memory?
GET: ~root~, the top of the tree. All ~next~ arrows are ~null~ at first.
RET: The same root, now with all arrows set.
WHY: On level 2 the 2 points to the 3. On level 3 the arrows go 4, 5, 6, 7. Note that 5 and 6 have different parents.
EX: root = [1,2,3] => 1, 2→3 :: 2 points to 3. The 1 and the 3 are the last ones on their levels.
RUN: Node a = new Node(1), b = new Node(2), c = new Node(3); a.left = b; a.right = c; new Solution().connect(a); return a.next == null && b.next == c && c.next == null ? "1, 2→3" : "wrong";
MAX: 0 to 4,095 nodes.

### 993
Two nodes of a binary tree are **cousins** if they are on the same level but have **different parents**. Check if the nodes with the values ~x~ and ~y~ are cousins.
- All values in the tree are different, and both x and y are in it.
GET: ~root~, the top of the tree, and ~x~ and ~y~.
RET: ~true~ or ~false~.
WHY: 5 is a child of 3, and 4 is a child of 2. Both are on level 3.
EX: root = [1,2,3], x = 2, y = 3 => false :: Same level, but also the same parent. They are siblings.
MAX: 2 to 100 nodes.

### 515
Return the **largest value of each level** of a binary tree.
GET: ~root~, the top of the tree. It may be empty.
RET: One value per level, from top to bottom.
WHY: Level 1: 1. Level 2: the larger of 3 and 2. Level 3: the largest of 5, 3 and 9.
EX: root = [-1,-5,-3] => [-1,-3] :: All values are negative, and -3 is larger than -5.
MAX: 0 to 10,000 nodes. The values can be negative.
`);
