section('fast-slow', 'Fast and Slow Pointers', {
  intro: 'One pointer moves 1 step, the other moves 2. If there is a loop, the fast one catches the slow one. If there is no loop, the slow one is in the middle when the fast one reaches the end.',
  clues: [['Is there a cycle?', 'Fast catches slow'], ['Find the middle in one pass', 'Slow is at the middle when fast ends'], ['Nth node from the end', 'Two pointers with a gap of n'], ['Values that lead to other values (numbers 1 to n, digit sums)', 'Treat each value as a "next" pointer']]
}, String.raw`
### 141 | hub
Q: Does this linked list have a cycle?
WHY: In a loop, a faster runner always catches a slower one. Without a loop, the fast one simply reaches the end. No extra memory needed.

### 142 | Linked List Cycle II | M | linked-list-cycle-ii
Q: Return the node where the cycle begins, or null if there is no cycle. Here the last node links back to the node with value 2.
IN: head = [3,2,0,-4], cycle starts at position 1
OUT: 2
USE: Fast and slow, then a second walk
WHY: "Cycle" with O(1) memory. After the two pointers meet, the distance from the head to the start of the cycle equals the distance from the meeting point to that start (plus full rounds).
HOW:
- Move slow by 1 and fast by 2 until they meet.
- Put one pointer back at the head.
- Move both by 1. They meet exactly where the cycle begins.
CODE:
class Solution {
    public ListNode detectCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            //~ "find the meeting point" | slow | fast.val
            if (slow == fast) {
                slow = head;
                //~ "slow back to head" | slow.val | fast.val
                while (slow != fast) {
                    slow = slow.next;
                    fast = fast.next;
                    //~ "both move 1" | slow.val | fast.val
                }
                return slow;
            }
        }
        return null;
    }
}
TEST: return new Solution().detectCycle(T.cycle(1, 3, 2, 0, -4)).val;
DRY: phase | slow | fast
COST: O(n) | O(1)

### 876 | Middle of the Linked List | E | middle-of-the-linked-list
Q: Return the middle node of a linked list. If there are two middle nodes, return the second one.
IN: head = [1,2,3,4,5]
OUT: 3→4→5
USE: Fast and slow pointers
WHY: Fast covers twice the distance, so when fast is at the end, slow has done exactly half.
HOW:
- Start both at the head.
- Move slow by 1 and fast by 2 while fast can still move.
- Return slow.
CODE:
class Solution {
    public ListNode middleNode(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            //~ slow.val | fast == null ? "end" : "" + fast.val
        }
        return slow;
    }
}
DRY: slow | fast
COST: O(n) | O(1)

### gfg-circular-middle | Find Middle of Circular Linked List | E | https://www.geeksforgeeks.org/find-the-middle-of-a-given-linked-list
Q: The last node points back to the head. Return the middle node. With an even number of nodes, return the first of the two middles.
IN: head = [1,2,3,4,5], last node points to the first
OUT: 3
USE: Fast and slow pointers
WHY: Same idea as the normal middle. The only difference is how you notice the end: fast comes back to the head instead of reaching null.
HOW:
- Start both at the head.
- Stop when fast.next or fast.next.next is the head again.
- Return slow.
CODE:
class Solution {
    public ListNode middle(ListNode head) {
        if (head == null) return null;
        ListNode slow = head, fast = head;
        while (fast.next != head && fast.next.next != head) {
            slow = slow.next;
            fast = fast.next.next;
            //~ slow.val | fast.val | fast.next == head ? "yes, stop" : "no"
        }
        return slow;
    }
}
TEST: return new Solution().middle(T.cycle(0, 1, 2, 3, 4, 5)).val;
DRY: slow | fast | next of fast is the head?
COST: O(n) | O(1)

### gfg-circular-check | Detect Cycle in Circular Linked List | E | https://www.geeksforgeeks.org/detect-loop-in-a-linked-list
Q: Is the list circular, meaning the last node points back to the head? A loop that starts in the middle does not count.
IN: head = [1,2,3], last node points to the first
OUT: true
USE: Fast and slow pointers
WHY: A walk along the list could run forever if the loop starts in the middle. Fast and slow always stops, in both cases.
HOW:
- Find the meeting point as usual. No meeting means no cycle.
- Find the start of the cycle.
- The list is circular only if that start is the head.
CODE:
class Solution {
    public boolean isCircular(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            //~ slow.val | fast.val | slow == fast ? "yes" : "no"
            if (slow == fast) {
                for (slow = head; slow != fast; slow = slow.next) fast = fast.next;
                return slow == head;
            }
        }
        return false;
    }
}
TEST: return new Solution().isCircular(T.cycle(0, 1, 2, 3)) && !new Solution().isCircular(T.cycle(1, 1, 2, 3));
DRY: slow | fast | met?
COST: O(n) | O(1)

### gfg-loop-length | Detect Loop Length in Linked List | E | https://www.geeksforgeeks.org/find-length-of-loop-in-linked-list
Q: Return how many nodes are in the loop, or 0 if there is no loop. Here node 5 links back to node 2.
IN: head = [1,2,3,4,5], cycle starts at position 1
OUT: 4
USE: Fast and slow pointers
WHY: Where fast meets slow, you are surely inside the loop. One more walk around it gives the length.
HOW:
- Find the meeting point.
- Keep one pointer there and walk the other until it comes back, counting the steps.
CODE:
class Solution {
    public int loopLength(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            //~ "meet" | slow.val | fast.val | 0
            if (slow == fast) {
                int length = 1;
                for (ListNode p = slow.next; p != slow; p = p.next) {
                    length++;
                    //~ "count" | slow.val | p.val | length
                }
                return length;
            }
        }
        return 0;
    }
}
TEST: return new Solution().loopLength(T.cycle(1, 1, 2, 3, 4, 5));
DRY: phase | slow | other pointer | length
COST: O(n) | O(1)

### 202 | Happy Number | E | happy-number
Q: Replace a number by the sum of the squares of its digits, again and again. Is it possible to reach 1? If not, it loops forever.
IN: n = 19
OUT: true
USE: Fast and slow on number changes
WHY: "It loops forever" is a cycle. Each number points to exactly one next number, like a linked list.
HOW:
- Write a helper that gives the next number.
- Move slow by 1 change and fast by 2.
- If fast reaches 1 the number is happy. If they meet at another number, it is a loop.
CODE:
class Solution {
    public boolean isHappy(int n) {
        int slow = n, fast = next(n);
        while (fast != 1 && slow != fast) {
            //~ slow | fast
            slow = next(slow);
            fast = next(next(fast));
        }
        //~ slow | fast
        return fast == 1;
    }
    private int next(int n) {
        int sum = 0;
        for (; n > 0; n /= 10) sum += (n % 10) * (n % 10);
        return sum;
    }
}
DRY: slow | fast
COST: O(log n) | O(1)

### 234 | Palindrome Linked List | E | palindrome-linked-list
Q: Does the linked list read the same forward and backward? Use O(1) extra memory.
IN: head = [1,2,2,1]
OUT: true
USE: Find the middle, then reverse the second half
WHY: You cannot walk a linked list backward. So make the second half go backward by reversing it, after fast and slow give you the middle.
HOW:
- Find the middle with fast and slow.
- Reverse the second half.
- Compare the two halves node by node.
CODE:
class Solution {
    public boolean isPalindrome(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        ListNode back = reverse(slow), front = head;
        while (back != null) {
            //~ front.val | back.val | front.val == back.val ? "same" : "different"
            if (front.val != back.val) return false;
            front = front.next;
            back = back.next;
        }
        return true;
    }
    private ListNode reverse(ListNode node) {
        ListNode prev = null;
        while (node != null) { ListNode next = node.next; node.next = prev; prev = node; node = next; }
        return prev;
    }
}
DRY: from the front | from the back | compare
COST: O(n) | O(1)

### 19 | Remove Nth Node From End of List | M | remove-nth-node-from-end-of-list
Q: Remove the nth node counted from the end, in one pass.
IN: head = [1,2,3,4,5], n = 2
OUT: 1→2→3→5
USE: Two pointers with a fixed gap
WHY: You do not know the length, but a gap of n nodes tells you when you are n away from the end.
HOW:
- Put a dummy node before the head, so removing the first node is not special.
- Move fast n steps ahead.
- Move both until fast is on the last node. Slow is now just before the one to remove.
CODE:
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head), slow = dummy, fast = dummy;
        for (int i = 0; i < n; i++) fast = fast.next;
        //~ "gap of n" | slow == dummy ? "dummy" : "" + slow.val | fast.val
        while (fast.next != null) {
            slow = slow.next;
            fast = fast.next;
            //~ "move both" | slow.val | fast.val
        }
        slow.next = slow.next.next;
        //~ "skip the node" | slow.val | fast.val
        return dummy.next;
    }
}
DRY: step | slow | fast
COST: O(n) | O(1)

### 143 | Reorder List | M | reorder-list
Q: Change 1→2→3→4→5 into 1→5→2→4→3: first, last, second, second last, and so on.
IN: head = [1,2,3,4,5]
OUT: 1→5→2→4→3
USE: Middle, reverse, merge
WHY: You need nodes from the back in reverse order. Reversing the second half gives exactly that.
HOW:
- Find the middle and cut the list there.
- Reverse the second half.
- Take one node from each half in turn.
CODE:
class Solution {
    public void reorderList(ListNode head) {
        //@ Find the middle :: Slow stops at the end of the first half.
        ListNode slow = head, fast = head;
        while (fast.next != null && fast.next.next != null) { slow = slow.next; fast = fast.next.next; }
        //@ Cut and reverse the second half :: After this there are two lists: 1→2→3 and 5→4.
        ListNode second = null, cur = slow.next;
        slow.next = null;
        while (cur != null) { ListNode next = cur.next; cur.next = second; second = cur; cur = next; }
        //~ "after the cut" | head | second
        //@ Mix the two lists :: Put one node of the second list after each node of the first.
        ListNode first = head;
        while (second != null) {
            ListNode a = first.next, b = second.next;
            first.next = second;
            second.next = a;
            first = a;
            second = b;
            //~ "after one mix" | head | second
        }
        //@end
    }
}
DRY: step | list from the head | second half left
COST: O(n) | O(1)

### 287 | Find the Duplicate Number | M | find-the-duplicate-number
Q: The array has n + 1 numbers, each from 1 to n. One number is repeated. Find it without changing the array and with O(1) memory.
IN: nums = [1,3,4,2,2]
OUT: 2
USE: Cycle detection in an array
WHY: Read each value as "go to this index". Two places hold the same value, so two arrows point to the same index. That is the start of a cycle.
HOW:
- Move slow = nums[slow] and fast = nums[nums[fast]] until they meet.
- Start again from 0 with one pointer and move both by 1.
- They meet at the start of the cycle, which is the repeated number.
CODE:
class Solution {
    public int findDuplicate(int[] nums) {
        int slow = 0, fast = 0;
        do {
            slow = nums[slow];
            fast = nums[nums[fast]];
            //~ "find the meeting point" | slow | fast
        } while (slow != fast);
        slow = 0;
        while (slow != fast) {
            slow = nums[slow];
            fast = nums[fast];
            //~ "find the cycle start" | slow | fast
        }
        return slow;
    }
}
DRY: phase | slow | fast
COST: O(n) | O(1)

### 457 | Circular Array Loop | M | circular-array-loop
Q: From index i you jump nums[i] places, around the end if needed. Is there a loop of more than one element in which all jumps go in the same direction?
IN: nums = [2,-1,1,2,2]
OUT: true
USE: Fast and slow pointers on indexes
WHY: Each index leads to exactly one next index, so this is a linked list in disguise. "Loop" means cycle detection.
HOW:
- Try every index as a start.
- Move slow by 1 and fast by 2, but stop if the direction changes.
- When they meet, check that the loop has more than one element.
- Mark the visited path as 0, so no index is checked twice.
CODE:
class Solution {
    public boolean circularArrayLoop(int[] nums) {
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            if (nums[i] == 0) continue;
            int slow = i, fast = next(nums, i);
            while (nums[i] * nums[fast] > 0 && nums[i] * nums[next(nums, fast)] > 0) {
                //~ i | slow | fast
                if (slow == fast) {
                    if (slow == next(nums, slow)) break;      // a loop of one element does not count
                    return true;
                }
                slow = next(nums, slow);
                fast = next(nums, next(nums, fast));
            }
            int sign = nums[i];
            for (int j = i; nums[j] * sign > 0; ) { int k = next(nums, j); nums[j] = 0; j = k; }
        }
        return false;
    }
    private int next(int[] nums, int i) {
        int n = nums.length;
        return ((i + nums[i]) % n + n) % n;                   // + n keeps it positive
    }
}
DRY: start | slow | fast
COST: O(n) | O(1)

### 160 | Intersection of Two Linked Lists | E | intersection-of-two-linked-lists
Q: Two lists join at some node and share the rest. Return that node, or null.
IN: A = [4,1,8,4,5], B = [5,6,1,8,4,5], joined at 8
OUT: 8
USE: Two pointers that switch lists
WHY: The lists have different lengths before the join. If each pointer walks A and then B (or B and then A), both walk the same total distance and arrive together.
HOW:
- Move both pointers one step at a time.
- When a pointer reaches the end, continue at the head of the other list.
- They meet at the join, or both become null if there is none.
CODE:
class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        ListNode a = headA, b = headB;
        while (a != b) {
            //~ a == null ? "end, go to B" : "" + a.val | b == null ? "end, go to A" : "" + b.val
            a = a == null ? headB : a.next;
            b = b == null ? headA : b.next;
        }
        //~ a == null ? "null" : a.val + " (same node)" | b == null ? "null" : b.val + " (same node)"
        return a;
    }
}
TEST: ListNode c = T.list(8, 4, 5), x = T.list(4, 1), y = T.list(5, 6, 1); x.next.next = c; y.next.next.next = c; return new Solution().getIntersectionNode(x, y).val;
DRY: pointer a | pointer b
COST: O(n + m) | O(1)

### 1669 | Merge In Between Linked Lists | M | merge-in-between-linked-lists
Q: Remove the nodes from position a to position b in list1 and put list2 in their place.
IN: list1 = [10,1,13,6,9,5], a = 3, b = 4, list2 = [100,101]
OUT: 10→1→13→100→101→5
USE: Walk to the cut points and relink
WHY: Only two links change: the one before position a and the one after position b. So find those two nodes.
HOW:
- Walk to the node just before a.
- Continue to the node just after b.
- Link: before → list2 … end of list2 → after.
CODE:
class Solution {
    public ListNode mergeInBetween(ListNode list1, int a, int b, ListNode list2) {
        ListNode before = list1;
        for (int i = 0; i < a - 1; i++) before = before.next;
        ListNode after = before;
        for (int i = a - 1; i <= b; i++) after = after.next;
        //~ "found the cut" | before.val | after.val | list1
        before.next = list2;
        while (list2.next != null) list2 = list2.next;
        list2.next = after;
        //~ "linked" | before.val | after.val | list1
        return list1;
    }
}
DRY: step | before | after | list1
COST: O(n + m) | O(1)

### 148 | Sort List | M | sort-list
Q: Sort a linked list in O(n log n).
IN: head = [4,2,1,3]
OUT: 1→2→3→4
USE: Merge sort with fast and slow for the middle
WHY: Quick sort and heap sort need random access. Merge sort only needs to split in the middle and merge, and both are easy on a linked list.
HOW:
- Split the list in the middle.
- Sort both halves with the same method.
- Merge the two sorted halves.
CODE:
class Solution {
    public ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head;
        //@ Split in the middle :: Fast starts one step ahead, so slow stops at the end of the first half. Cutting there gives two lists.
        ListNode slow = head, fast = head.next;
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        ListNode right = slow.next;
        slow.next = null;
        //~ "split" | head | right
        //@ Sort each half :: The method calls itself until a list has one node, which is already sorted.
        ListNode a = sortList(head), b = sortList(right);
        //~ "merge" | a | b
        //@ Merge :: Take the smaller first node of the two lists again and again.
        ListNode dummy = new ListNode(0), tail = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { tail.next = a; a = a.next; }
            else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = a != null ? a : b;
        //@end
        return dummy.next;
    }
}
DRY: step | left half | right half
COST: O(n log n) | O(log n) for the recursion
`);
