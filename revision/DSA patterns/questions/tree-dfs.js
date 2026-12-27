questions(String.raw`
### 94
Visit all nodes of a binary tree in **inorder**: first everything on the left, then the node itself, then everything on the right. The same rule holds for every node below.
- With recursion it is easy. Can you also do it with a loop?
GET: ~root~, the top of the tree. It may be empty.
RET: The values in the order of the visit.
WHY: 1 has no left side, so it comes first. Then the right side: the 3 is left of the 2, so 3, then 2.
EX: root = [2,1,3] => [1,2,3] :: Left, node, right. In a search tree this gives the sorted order.
MAX: 0 to 100 nodes.

### 144
Visit all nodes of a binary tree in **preorder**: first the node itself, then everything on the left, then everything on the right.
- With recursion it is easy. Can you also do it with a loop?
GET: ~root~, the top of the tree. It may be empty.
RET: The values in the order of the visit.
WHY: First the 1, then the whole left side 2, 4, 5, then the right side 3.
EX: root = [1,null,2,3] => [1,2,3] :: There is no left side. Then the 2 comes before its left child 3.
MAX: 0 to 100 nodes.

### 145
Visit all nodes of a binary tree in **postorder**: first everything on the left, then everything on the right, and the node itself **last**.
- With recursion it is easy. Can you also do it with a loop?
GET: ~root~, the top of the tree. It may be empty.
RET: The values in the order of the visit.
WHY: Left side: 4, 5, then their parent 2. Right side: 3. At the very end the root 1.
EX: root = [1,null,2,3] => [3,2,1] :: The root is always the last one.
MAX: 0 to 100 nodes.

### 104
How **deep** is a binary tree? Count the nodes on the longest way from the root down to a leaf.
GET: ~root~, the top of the tree. It may be empty.
RET: The number of levels, 0 for an empty tree.
WHY: The longest way is 3 → 20 → 15 (or 7). That is 3 nodes.
EX: root = [1,null,2] => 2 :: The root and its only child.
MAX: 0 to 10,000 nodes.

### 543
Find the **longest way between any two nodes** of a binary tree. Return its length, counted in **steps** (connections), not in nodes.
- The way may go up and then down again. It does not have to pass the root.
GET: ~root~, the top of the tree.
RET: The number of steps on the longest way.
WHY: 4 → 2 → 1 → 3 has 3 steps.
EX: root = [1,2] => 1 :: Two nodes with one connection.
MAX: 1 to 10,000 nodes.

### 110
A binary tree is **balanced** if at **every** node the left and the right side differ in height by at most 1. Check if a tree is balanced.
- It is not enough to look at the root.
GET: ~root~, the top of the tree. It may be empty.
RET: ~true~ or ~false~.
WHY: At the root the left side is 3 levels high and the right side only 1. The difference is 2.
EX: root = [3,9,20,null,null,15,7] => true :: At the root the heights are 1 and 2, and everywhere else they are equal.
MAX: 0 to 5,000 nodes. An empty tree is balanced.

### 100
Are two binary trees **exactly the same**? They must have the same shape and the same value at every place.
GET: ~p~ and ~q~, the tops of the two trees. They may be empty.
RET: ~true~ or ~false~.
WHY: Both have 1 at the top, 2 on the left and 3 on the right.
EX: p = [1,2], q = [1,null,2] => false :: The values are the same, but once the 2 is on the left and once on the right.
MAX: 0 to 100 nodes each.

### 101
Is a binary tree **its own mirror image**? Imagine a line down through the middle: the left side must look like the right side, turned around.
GET: ~root~, the top of the tree.
RET: ~true~ or ~false~.
WHY: On the left stands 2 with 3 and 4. On the right stands 2 with 4 and 3. That is exactly mirrored.
EX: root = [1,2,2,null,3,null,3] => false :: Both 3s are right children. In a mirror, one would have to be a left child.
MAX: 1 to 1,000 nodes.

### 226
Turn a binary tree into its **mirror image**: swap the left and the right child at every node.
GET: ~root~, the top of the tree. It may be empty.
RET: The same root, with all children swapped.
WHY: 2 and 7 change places. Below them 6 and 9 change places, and so do 1 and 3.
EX: root = [2,1,3] => [2,3,1] :: The two children change places.
MAX: 0 to 100 nodes.

### 572
You get a large tree and a small one. Is there a node in the large tree from which **everything downwards** looks exactly like the small tree?
- It must be the complete rest below that node. If the large tree has one more node there, it does not count.
GET: ~root~, the large tree, and ~subRoot~, the small one.
RET: ~true~ or ~false~.
WHY: The node 4 with its children 1 and 2 is exactly the small tree.
EX: root = [3,4,5,1,2,null,null,null,null,0], subRoot = [4,1,2] => false :: In the large tree the 2 has a child 0. The small tree does not have it.
MAX: Up to 2,000 nodes in the large tree and 1,000 in the small one.

### 112
Is there a way from the **root down to a leaf** whose values add up to exactly the target?
- A leaf is a node without children. The way must go all the way down.
- Values can be negative, so you cannot stop early when the sum is too large.
GET: ~root~, the top of the tree (it may be empty), and ~targetSum~.
RET: ~true~ or ~false~.
WHY: 5 + 4 + 11 + 2 = 22, and the 2 is a leaf.
EX: root = [1,2], targetSum = 1 => false :: The root alone would be 1, but it is not a leaf.
MAX: 0 to 5,000 nodes.

### 113
Find **all** ways from the root down to a leaf whose values add up to exactly the target. Return the values of each way.
- A leaf is a node without children.
GET: ~root~, the top of the tree (it may be empty), and ~targetSum~.
RET: A list of all such ways. It may be empty.
WHY: 5 + 4 + 11 + 2 = 22 and 5 + 8 + 4 + 5 = 22.
EX: root = [1,2,3], targetSum = 5 => [] :: The ways have the sums 3 and 4.
MAX: 0 to 5,000 nodes.

### 257
Return **all ways from the root to a leaf** as text. Put "->" between the values.
- The order of the ways does not matter.
GET: ~root~, the top of the tree.
RET: A list of texts.
WHY: The leaves are 5 and 3. The ways are 1 → 2 → 5 and 1 → 3.
EX: root = [1] => ["1"] :: The root is a leaf itself.
MAX: 1 to 100 nodes.

### 404
Add up the values of all **left leaves** of a binary tree. A left leaf is a node without children that is the **left** child of its parent.
GET: ~root~, the top of the tree.
RET: The sum.
WHY: 9 and 15 are left children without children of their own: 9 + 15 = 24. The 7 is a right child.
EX: root = [1,2,3,4,5] => 4 :: The 2 is a left child but not a leaf. Only the 4 is both.
MAX: 1 to 1,000 nodes.

### 236
Find the **lowest common ancestor** of two nodes: the deepest node that has both of them below it.
- A node counts as its own ancestor. So the answer can be one of the two nodes.
- All values are different, and both nodes are in the tree.
GET: ~root~, the top of the tree, and the nodes ~p~ and ~q~.
RET: The lowest common ancestor.
WHY: 4 lies below 5 (5 → 2 → 4). So 5 itself is the deepest node that covers both.
EX: root = [3,5,1], p = 5, q = 1 => 3 :: The two are on different sides, so they only meet at the root.
RUN: TreeNode r = T.tree(3, 5, 1); return new Solution().lowestCommonAncestor(r, r.left, r.right).val;
MAX: 2 to 100,000 nodes.

### 124
A path goes from node to node along the connections and uses **no node twice**. Find the path with the **largest sum** of values.
- The path may begin and end anywhere. It may go up and then down again, but it does not have to pass the root.
- It has at least one node. Values can be negative.
GET: ~root~, the top of the tree.
RET: The largest sum.
WHY: 15 → 20 → 7 gives 42. Going on to the root would add -10 and lose the 7.
EX: root = [-3] => -3 :: At least one node must be used, even if it is negative.
MAX: 1 to 30,000 nodes, values from -1000 to 1000.

### 105
You get the values of a binary tree in two orders: **preorder** (node, left, right) and **inorder** (left, node, right). Build the tree again.
- All values are different, so there is exactly one such tree.
GET: ~preorder~ and ~inorder~, two arrays with the same values.
RET: The root of the tree.
WHY: The first value in preorder, 3, is the root. In inorder the 9 stands left of the 3, and 15, 20, 7 stand right of it. So you know both sides.
EX: preorder = [1,2], inorder = [2,1] => [1,2] :: 1 is the root. The 2 stands left of it in inorder, so it is the left child.
MAX: 1 to 3,000 nodes.

### 297
Turn a binary tree into a **text**, and turn that text back into the **same tree**. You choose how the text looks.
- It must also work when children are missing. So you have to mark the empty places.
GET: ~serialize~ gets the root of a tree, ~deserialize~ gets your text.
RET: ~serialize~ returns the text, ~deserialize~ the root of the tree.
WHY: Here # marks an empty place. From "1,2,#,#,3,4,#,#,5,#,#" exactly the same tree can be built again.
EX: root = [1,2] => 1,2,#,#,# -> [1,2] :: The 2 has two empty places below it, and the 1 has an empty place on the right.
RUN: Codec c = new Codec(); String s = c.serialize(T.tree(1, 2)); return s + " -> " + T.treeStr(c.deserialize(s));
MAX: 0 to 10,000 nodes.

### 98
Check if a binary tree is a correct **binary search tree**. The rule for every node: **all** values on its left side are smaller, and **all** values on its right side are larger.
- It is not enough to compare each node with its two children.
- Equal values are not allowed.
GET: ~root~, the top of the tree.
RET: ~true~ or ~false~.
WHY: The 4 stands on the right side of the 5, but it is smaller than 5.
EX: root = [5,4,6,null,null,3,7] => false :: 3 is smaller than its parent 6, so it looks fine there. But it stands on the right side of the 5.
MAX: 1 to 10,000 nodes.

### 230
Find the ~k~-th smallest value in a **binary search tree**. There, everything on the left of a node is smaller and everything on the right is larger.
GET: ~root~, the top of the tree, and ~k~, counted from 1.
RET: The k-th smallest value.
WHY: The values in order are 1, 2, 3, 4. The second one is 2.
EX: root = [5,3,6,2,4,null,null,1], k = 3 => 3 :: In order: 1, 2, 3, 4, 5, 6.
MAX: 1 to 10,000 nodes.

### 235
Find the lowest common ancestor of two nodes in a **binary search tree**: the deepest node that has both below it.
- A node counts as its own ancestor.
- In a search tree smaller values are on the left and larger ones on the right. Use that, and you do not have to search the whole tree.
GET: ~root~, the top of the tree, and the nodes ~p~ and ~q~.
RET: The lowest common ancestor.
WHY: 4 lies below 2, so 2 itself is the answer.
EX: root = [6,2,8], p = 2, q = 8 => 6 :: 2 is smaller than 6 and 8 is larger, so they are on different sides.
RUN: TreeNode r = T.tree(6, 2, 8); return new Solution().lowestCommonAncestor(r, r.left, r.right).val;
MAX: 2 to 100,000 nodes.

### 108
Turn a **sorted** array into a binary search tree that is **balanced**: at each node, the heights of the two sides differ by at most 1.
- Often there are several right answers.
GET: ~nums~, a sorted array of different numbers.
RET: The root of the tree.
WHY: The middle number 0 becomes the root. -10 and -3 go to the left side, 5 and 9 to the right side.
EX: nums = [1,2,3] => [2,1,3] :: The middle number becomes the root, and both sides have one node.
MAX: 1 to 10,000 numbers.
`);
