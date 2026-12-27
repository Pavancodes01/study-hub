questions(String.raw`
### 206
Turn a linked list around: the last node becomes the first one, and every arrow points the other way.
- Change the arrows, do not build a new list.
- The list may be empty.
GET: ~head~, the first node.
RET: The new first node. That is the old last one.
WHY: 5 was the last node and is the first one now. From it you walk back to 1.
EX: head = [1,2] => [2,1] :: One arrow is turned around and 1 is the new end.
MAX: 0 to 5,000 nodes. Can you do it with a loop and also with recursion?

### 25
Cut a linked list into groups of ~k~ nodes, from the front. Turn around **each group** and connect the groups again in the same order.
- If fewer than ~k~ nodes are left at the end, leave them as they are.
- You may not change the values, only the arrows.
GET: ~head~, the first node, and the group size ~k~.
RET: The first node of the changed list.
WHY: The groups are [1,2], [3,4] and a rest [5]. Turned around: 2, 1 and 4, 3. The 5 is alone and stays.
EX: head = [1,2,3,4,5], k = 3 => [3,2,1,4,5] :: Only one full group. 4 and 5 are too few and keep their order.
MAX: 1 to 5,000 nodes, and k is not larger than the length. Constant extra memory is the goal.

### 21
You get two linked lists that are both **sorted**. Join them into one sorted list.
- Use the nodes that are already there. You do not need new ones.
- One list or both can be empty.
GET: The first nodes of the two lists.
RET: The first node of the merged list.
WHY: Always take the smaller front node: 1, 1, 2, 3, 4, 4.
EX: a = [], b = [0] => [0] :: One list is empty, so the other one is the answer.
MAX: Each list has 0 to 50 nodes.

### 23
You get ~k~ linked lists, and each of them is **sorted**. Join all of them into one sorted list.
- Some lists, or all of them, can be empty.
GET: ~lists~, an array with the first node of each list.
RET: The first node of the merged list.
WHY: All values together in order: 1, 1, 2, 3, 4, 4, 5, 6.
EX: lists = [[2,6],[],[1]] => [1,2,6] :: The empty list adds nothing.
MAX: Up to 10,000 lists and 10,000 nodes in total. Looking at all k fronts for every node can be slow.

### 2
Two numbers are stored in linked lists, one digit per node, **in reverse order**: the ones come first, then the tens, and so on. Add the two numbers and return the sum in the same form.
- The lists can have different lengths.
- Do not forget the carry, just like when you add on paper.
- The numbers can be far too long for an ~int~ or a ~long~.
GET: ~l1~ and ~l2~, the first nodes of the two numbers.
RET: The first node of the sum, ones first.
WHY: 342 + 465 = 807. Written from the back: 7, 0, 8.
EX: l1 = [9,9], l2 = [1] => [0,0,1] :: 99 + 1 = 100. The carry makes a new digit at the end.
MAX: Each number has 1 to 100 digits.

### 61
Move a linked list ~k~ places to the **right**. In each move, the last node goes to the front.
- ~k~ can be much larger than the length of the list. Then it goes round several times.
- The list may be empty.
GET: ~head~, the first node, and ~k~.
RET: The new first node.
WHY: After one move: 5, 1, 2, 3, 4. After two moves: 4, 5, 1, 2, 3.
EX: head = [0,1,2], k = 4 => [2,0,1] :: After 3 moves the list looks as it did at the start, so 4 moves are the same as 1.
MAX: 0 to 500 nodes, but k can be 2 billion. You cannot make every single move.

### 138
In this linked list every node has two arrows: ~next~ goes to the following node, and ~random~ goes to **any** node of the list or to nothing. Make a complete copy of the list.
- The copy must consist only of **new** nodes. No arrow may lead back into the old list.
- The new nodes must have the same values and the same connections as the old ones.
GET: ~head~, the first node. In the examples each node is written as [value, place of its random node].
RET: The first node of the copy.
WHY: The copy looks the same: 5 new nodes, and for example the random arrow of the new 13 goes to the new 7.
EX: head = [[1,1],[2,1]] => [[1,1],[2,1]] :: Both random arrows go to the second node. For 2 that is itself, and the new 2 must point to the **new** 2.
RUN: Node a = new Node(1), b = new Node(2); a.next = b; a.random = b; b.random = b; Node c = new Solution().copyRandomList(a); boolean ok = c != a && c.next != b && c.random == c.next && c.next.random == c.next && c.next.next == null; return ok ? "[[" + c.val + ",1],[" + c.next.val + ",1]]" : "wrong";
MAX: 0 to 1,000 nodes.
`);
