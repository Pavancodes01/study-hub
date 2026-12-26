section('linked-list', 'Linked List', {
  intro: 'Most list problems are about changing next pointers in the right order. Save the next node before you break a link, and use a dummy node when the head itself may change.',
  clues: [['Reverse all or a part of a list', 'prev, cur, next'], ['Merge sorted lists', 'Dummy node and a tail pointer'], ['The head may change', 'Dummy node before the head'], ['Copy a list with extra pointers', 'Map from old node to new node']]
}, String.raw`
### 206 | hub
Q: Reverse a linked list.
WHY: Each arrow must point the other way. Three pointers are enough: the previous node, the current one, and the next one saved before you change the arrow.

### 25 | Reverse Nodes in k-Group | H | reverse-nodes-in-k-group
Q: Reverse the list k nodes at a time. If fewer than k nodes are left at the end, leave them as they are.
IN: head = [1,2,3,4,5], k = 2
OUT: 2→1→4→3→5
USE: In-place reversal, group by group
WHY: It is a normal reversal, repeated on small pieces. The new work is only joining each reversed piece to the rest.
HOW:
- Check that k nodes are left. If not, stop.
- Reverse those k nodes.
- Join the piece: the node before it → new first node, and old first node → the rest.
CODE:
class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        ListNode dummy = new ListNode(0, head), before = dummy;
        while (true) {
            //@ Find the end of the group :: Walk k steps. If the list ends too early, this last piece stays as it is.
            ListNode end = before;
            for (int i = 0; i < k && end != null; i++) end = end.next;
            if (end == null) break;
            //@ Reverse the group :: Start with prev = the node after the group. Then the old first node already points to the rest when we finish.
            ListNode first = before.next, rest = end.next, prev = rest, cur = first;
            while (cur != rest) { ListNode next = cur.next; cur.next = prev; prev = cur; cur = next; }
            //@ Join and move on :: The group now starts at end. The old first node is its last node, so it comes before the next group.
            before.next = end;
            before = first;
            //@end
            //~ first.val + " to " + end.val | dummy.next | before.val
        }
        return dummy.next;
    }
}
DRY: group | list so far | next group starts after
COST: O(n) | O(1)

### 21 | hub
Q: Merge two sorted linked lists into one sorted list.
WHY: Both are sorted, so the smallest remaining node is always one of the two first nodes.

### 23 | hub
Q: Merge k sorted linked lists into one sorted list.
WHY: The next smallest node is one of the k first nodes. A min-heap finds the smallest of k in O(log k).
PART: Put the first node of each list in a heap :: The heap never holds more than k nodes, one per list. :: PriorityQueue ~~ for (ListNode head
PART: Take the smallest and refill :: The smallest node goes to the result. Its next node takes its place in the heap. :: while (!heap ~~ if (node.next

### 2 | hub
Q: Two numbers are stored as linked lists, with the last digit first. Return their sum as a list.
WHY: The digits already come in the order in which you add on paper: smallest place first. Walk both lists together and keep a carry.

### 61 | Rotate List | M | rotate-list
Q: Move the last k nodes of the list to the front.
IN: head = [1,2,3,4,5], k = 2
OUT: 4→5→1→2→3
USE: Close the list into a ring, then cut
WHY: Rotating does not change the order in the ring, only the place where it starts. So make a ring and cut it somewhere else.
HOW:
- Walk to the last node and count the length. Link the last node to the head.
- k can be larger than the length, so use k % length.
- The new last node is at position length − k. Cut after it.
CODE:
class Solution {
    public ListNode rotateRight(ListNode head, int k) {
        if (head == null) return null;
        int length = 1;
        ListNode tail = head;
        while (tail.next != null) { tail = tail.next; length++; }
        tail.next = head;                               // now it is a ring
        //~ "ring closed" | tail.val | length
        for (int i = 0; i < length - k % length; i++) {
            tail = tail.next;
            //~ "walk to the new end" | tail.val | length
        }
        ListNode newHead = tail.next;
        tail.next = null;
        //~ "cut, new head is " + newHead.val | tail.val | length
        return newHead;
    }
}
DRY: step | tail | length
COST: O(n) | O(1)

### 138 | hub
Q: Copy a linked list in which each node also has a random pointer to any node.
WHY: When you copy a random pointer, its target may not exist yet. A map from old node to new node solves this.
`);
