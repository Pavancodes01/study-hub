questions(String.raw`
### 141
You get the first node of a linked list. Normally the last node points to nothing. But it may happen that some node points **back** to an earlier one. Then the list never ends: it has a **cycle**.
Find out if the list has a cycle.
- You only get the first node. Nobody tells you where the cycle starts.
- Try to use constant extra memory, so without remembering all nodes.
GET: ~head~, the first node.
RET: ~true~ if you would walk in circles forever, else ~false~.
WHY: After -4 the list goes back to the 2. So you walk 2, 0, -4, 2, 0, -4 … without an end.
EX: head = [1,2] => false :: The 2 points to nothing. The list ends, so there is no cycle.
MAX: 0 to 10,000 nodes. The list may be empty.

### 142
You get a linked list that may have a cycle, which means a node that points back to an earlier node. Return the node **where the cycle begins**: the first node you would see a second time.
- Return ~null~ if there is no cycle.
- Do not change the list. Try to use constant extra memory.
GET: ~head~, the first node.
RET: The node at the start of the cycle, or ~null~.
WHY: -4 points back to the node with value 2, so 2 is the first node you meet again.
EX: head = [1,2], cycle starts at position 0 => 1 :: The 2 points back to the first node, so the whole list is one circle.
RUN: return new Solution().detectCycle(T.cycle(0, 1, 2)).val;
MAX: 0 to 10,000 nodes.

### 876
You get the first node of a linked list. Return its **middle** node.
- If the count is even there are two middle nodes. Return the **second** one.
- You do not know the length in advance.
GET: ~head~, the first node.
RET: The middle node, and with it everything that follows.
WHY: With 5 nodes the 3rd one is the middle. From there the list is 3, 4, 5.
EX: head = [1,2,3,4] => [3,4] :: Both 2 and 3 are in the middle. The second one counts.
MAX: 1 to 100 nodes.

### gfg-circular-middle
In a **circular** linked list the last node points to the first one again, so there is no end with ~null~. Find the middle node of such a list, counted from the head.
- With an even count, this solution returns the **first** of the two middle nodes.
GET: ~head~, one node of the circle that counts as the first.
RET: The middle node.
WHY: From the head the nodes are 1, 2, 3, 4, 5. The middle one is 3.
EX: head = [1,2,3,4], last node points to the first => 2 :: 2 and 3 are both in the middle, and the first of them is returned.
RUN: return new Solution().middle(T.cycle(0, 1, 2, 3, 4)).val;
MAX: The list has at least one node. You walk around the circle once.

### gfg-circular-check
Check if a linked list is **circular**. That means: the last node points to the **first** node.
- A cycle that goes back to some node in the middle does not count. The circle must close at the head.
GET: ~head~, the first node.
RET: ~true~ if the list is circular, else ~false~.
WHY: 3 is the last node and points to 1, the head. The whole list is one circle.
EX: head = [1,2,3], last node points to the second => false :: There is a cycle, but it closes at 2 and not at the head.
RUN: return new Solution().isCircular(T.cycle(1, 1, 2, 3));
MAX: The list can have thousands of nodes, so remembering all of them is wasteful.

### gfg-loop-length
A linked list may contain a loop. Count how many nodes are **inside the loop**. Nodes that come before the loop do not count.
- Return 0 if there is no loop.
GET: ~head~, the first node.
RET: The count of nodes in the loop, or 0.
WHY: 5 points back to 2. The loop is 2, 3, 4, 5, so it has 4 nodes. The 1 is outside.
EX: head = [1,2,3] => 0 :: The list ends at 3, so there is no loop.
MAX: The list can have thousands of nodes. One or two walks through it are fine.

### 202
Take a whole number. Replace it by the **sum of the squares of its digits**. Repeat this again and again.
Some numbers arrive at 1 and stay there. They are called **happy**. All others run in a circle forever and never reach 1. Decide if a number is happy.
GET: ~n~, a positive number.
RET: ~true~ if it reaches 1, else ~false~.
WHY: 19 → 1 + 81 = 82 → 64 + 4 = 68 → 36 + 64 = 100 → 1. It arrives at 1, so it is happy.
EX: n = 2 => false :: 2 → 4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4. The 4 comes again, so it never ends.
MAX: 1 to about 2 billion (the largest ~int~).

### 234
Check if a linked list is a palindrome: its values read the same from the front and from the back.
- A linked list has no way back. You can only walk forward.
- Can you do it in one pass and with constant extra memory?
GET: ~head~, the first node.
RET: ~true~ if the list is a palindrome, else ~false~.
WHY: From the front 1, 2, 2, 1. From the back also 1, 2, 2, 1.
EX: head = [1,2] => false :: From the back it is 2, 1.
MAX: 1 to 100,000 nodes, each with a digit from 0 to 9.

### 19
Remove one node from a linked list: the one at place ~n~ **counted from the end**. Then return the first node of the list.
- n = 1 means the last node.
- The removed node can be the first one, so the head may change.
- Try to do it in one pass.
GET: ~head~, the first node, and ~n~.
RET: The first node of the changed list.
WHY: Counted from the end: 5 is place 1, 4 is place 2. So 4 is removed.
EX: head = [1,2], n = 2 => [2] :: The second from the end is the first node. The list now starts at 2.
MAX: 1 to 30 nodes, and n is never larger than the length.

### 143
Reorder a linked list so that it takes turns between the front and the back: first node, last node, second node, second to last, and so on.
- You may not just change the values. You have to connect the nodes in a new way.
GET: ~head~, the first node.
RET: Nothing. The list itself is changed.
WHY: Front, back, front, back: 1, 5, 2, 4, and the 3 in the middle is left for the end.
EX: head = [1,2,3,4] => [1,4,2,3] :: 1 from the front, 4 from the back, 2 from the front, 3 from the back.
MAX: 1 to 50,000 nodes.

### 287
You get an array with n + 1 numbers, and each number is between 1 and n. So at least one number must appear more than once. Exactly **one** number is repeated. Find it.
- The repeated number may appear two times or many times.
- Do not change the array and use only constant extra memory. So neither sorting nor a set is allowed.
GET: ~nums~, with n + 1 numbers from 1 to n.
RET: The number that is repeated.
WHY: There are 5 numbers from 1 to 4. The 2 appears twice.
EX: nums = [3,3,3,3] => 3 :: 4 places, values from 1 to 3 allowed. The 3 fills all places.
MAX: n can be 100,000. Comparing all pairs is too slow.

### 457
You get a **circular** array: after the last place comes the first one again. Each number says how far to jump from there: a positive number jumps forward, a negative one backward.
Find out if there is a cycle: a start from where you come back to the same place.
- The cycle must be longer than 1 place. Jumping from a place to itself does not count.
- All jumps in the cycle must go in the **same direction**: all forward or all backward.
GET: ~nums~, an array of numbers that are not zero.
RET: ~true~ if such a cycle exists, else ~false~.
WHY: Start at place 0 and jump 2 to place 2. From there jump 1 to place 3, and from there jump 2, over the end, back to place 0. All three jumps go forward.
EX: nums = [-1,2] => false :: Place 1 jumps by 2 and lands on itself. That is only one place, so it does not count.
MAX: 1 to 5,000 numbers. Can you do it in O(n) time and with constant memory?

### 160
Two linked lists can **join**: from some node on, they share the same nodes until the end, like two roads that become one. Return the node where they join.
- The same **value** is not enough. It must be the same node in memory.
- Return ~null~ if they never join.
- Do not change the lists.
GET: ~headA~ and ~headB~, the first nodes of the two lists. They can have different lengths.
RET: The first shared node, or ~null~.
WHY: List A goes 4, 1 and then joins at 8. List B goes 5, 6, 1 and joins at the same 8. The two nodes with value 1 are different nodes, so they do not count.
EX: A = [2,6,4], B = [1,5], not joined => null :: Both lists end without a shared node.
RUN: return new Solution().getIntersectionNode(T.list(2, 6, 4), T.list(1, 5));
MAX: Up to 30,000 nodes in each list. O(m + n) time and constant memory is the goal.

### 1669
You get two linked lists. In the first one, remove the nodes from place ~a~ to place ~b~ and put the **whole second list** into the gap.
- Places are counted from 0, and both ~a~ and ~b~ are removed too.
- The first and the last node of the first list always stay.
GET: ~list1~, the places ~a~ and ~b~, and ~list2~.
RET: The first node of the combined list.
WHY: Places 3 and 4 hold 6 and 9. They are taken out and 100, 101 take their place.
EX: list1 = [0,1,2], a = 1, b = 1, list2 = [7,8,9] => [0,7,8,9,2] :: Only the node at place 1 is removed. The new part may be longer than the gap.
MAX: ~list1~ has 3 to 10,000 nodes, ~list2~ 1 to 10,000.

### 148
Sort a linked list from small to big and return its first node.
- The goal is O(n log n) time.
- You cannot jump to the middle of a linked list like in an array. That makes it harder.
GET: ~head~, the first node.
RET: The first node of the sorted list.
WHY: The values 4, 2, 1, 3 in order are 1, 2, 3, 4.
EX: head = [-1,5,3,4,0] => [-1,0,3,4,5] :: Negative numbers come first.
MAX: 0 to 50,000 nodes. Sorting by comparing all pairs is too slow.
`);
