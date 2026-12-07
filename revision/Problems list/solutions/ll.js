addSolutions('ll', {
  intro: 'Draw the boxes and arrows. Three tools cover almost everything: a **dummy head** (no special case for the first node), **prev / cur / next** pointers for reversing, and **slow / fast** pointers for cycles and middles. Save `next` before you overwrite a pointer.',
  problems: {
    2: {
      slug: 'add-two-numbers',
      title: 'Add Two Numbers',
      idea: [
        'Digits are stored in reverse, so walk both lists from the head like column addition, carrying into the next node.',
        'Keep going while either list has nodes **or** a carry is left.'
      ],
      code: String.raw`
/**
 * Definition for singly-linked list.
 * public class ListNode { int val; ListNode next; ... }
 */
class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0), tail = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int sum = carry;
            if (l1 != null) { sum += l1.val; l1 = l1.next; }
            if (l2 != null) { sum += l2.val; l2 = l2.next; }
            tail.next = new ListNode(sum % 10);   // digit
            tail = tail.next;
            carry = sum / 10;                      // 0 or 1
        }
        return dummy.next;
    }
}`,
      dry: {
        input: 'l1 = [2,4,3] (342), l2 = [5,6,4] (465)',
        cols: ['l1 digit', 'l2 digit', 'carry in', 'sum', 'digit out', 'carry out'],
        rows: [
          [2, 5, 0, 7, 7, 0],
          [4, 6, 0, 10, 0, 1],
          [3, 4, 1, 8, 8, 0]
        ],
        out: '[7, 0, 8]'
      },
      remember: [
        '**Dummy head + carry**; digit = `sum % 10`, carry = `sum / 10`.',
        'Loop condition includes `carry != 0` (e.g. 5 + 5 = [0,1]).',
        'Lists can be different lengths.'
      ],
      pattern: 'Linked List · dummy head, build as you go',
      java: [
        ['new ListNode(x)', 'create a node'],
        ['sum % 10 / sum / 10', 'last digit / carry (int division)'],
        ['return dummy.next', 'skip the placeholder node']
      ],
      time: 'O(max(m, n))', space: 'O(1) extra (output aside)',
      test: { call: 'addTwoNumbers(L(2,4,3), L(5,6,4))', expect: '[7, 0, 8]' }
    },

    21: {
      slug: 'merge-two-sorted-lists',
      title: 'Merge Two Sorted Lists',
      idea: [
        'Dummy head, then repeatedly attach the smaller of the two current nodes.',
        'When one list runs out, attach the rest of the other in one step.'
      ],
      code: String.raw`
class Solution {
    public ListNode mergeTwoLists(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { tail.next = a; a = a.next; }
            else { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = (a != null) ? a : b;     // leftover is already sorted
        return dummy.next;
    }
}`,
      dry: {
        input: 'a = [1,2,4], b = [1,3,4]',
        cols: ['a', 'b', 'take', 'merged'],
        rows: [
          [1, 1, 'a (tie)', '1'],
          [2, 1, 'b', '1,1'],
          [2, 3, 'a', '1,1,2'],
          [4, 3, 'b', '1,1,2,3'],
          [4, 4, 'a (tie)', '1,1,2,3,4'],
          ['null', 4, 'attach rest of b', '1,1,2,3,4,4']
        ],
        out: '[1, 1, 2, 3, 4, 4]'
      },
      remember: [
        '**Dummy + tail**, take the smaller, attach the leftover.',
        'Reuses existing nodes: O(1) extra space.',
        'Building block for merge sort on lists and Merge k Lists.'
      ],
      pattern: 'Linked List · merge with dummy head',
      java: [
        ['tail.next = a', 'relink an existing node, no copying'],
        ['cond ? a : b', 'attach whichever list is left']
      ],
      time: 'O(m + n)', space: 'O(1)',
      test: { call: 'mergeTwoLists(L(1,2,4), L(1,3,4))', expect: '[1, 1, 2, 3, 4, 4]' }
    },

    23: {
      slug: 'merge-k-sorted-lists',
      title: 'Merge k Sorted Lists',
      idea: [
        'Put the head of every list in a min-heap by value. Poll the smallest, attach it, and push its `next`.',
        'The heap never holds more than k nodes.'
      ],
      code: String.raw`
class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> heap = new PriorityQueue<>((x, y) -> Integer.compare(x.val, y.val));
        for (ListNode head : lists) if (head != null) heap.offer(head);
        ListNode dummy = new ListNode(0), tail = dummy;
        while (!heap.isEmpty()) {
            ListNode node = heap.poll();          // smallest current head
            tail.next = node;
            tail = node;
            if (node.next != null) heap.offer(node.next);
        }
        return dummy.next;
    }
}`,
      dry: {
        input: 'lists = [[1,4,5],[1,3,4],[2,6]]',
        cols: ['heap (values)', 'poll', 'push next', 'merged'],
        rows: [
          ['[1, 1, 2]', 1, 4, '1'],
          ['[1, 2, 4]', 1, 3, '1,1'],
          ['[2, 3, 4]', 2, 6, '1,1,2'],
          ['[3, 4, 6]', 3, 4, '…,3'],
          ['[4, 4, 6]', 4, 5, '…,4'],
          ['[4, 5, 6]', 4, '–', '…,4'],
          ['[5, 6]', 5, '–', '…,5'],
          ['[6]', 6, '–', '1,1,2,3,4,4,5,6']
        ],
        out: '[1, 1, 2, 3, 4, 4, 5, 6]'
      },
      remember: [
        '**Min-heap of the k current heads.** Poll, attach, push `next`.',
        'Skip null lists when seeding the heap.',
        'Alternative: merge pairs (divide and conquer), also O(N log k).'
      ],
      pattern: 'Linked List + Heap · k-way merge',
      java: [
        ['new PriorityQueue<>((x, y) -> Integer.compare(x.val, y.val))', 'heap ordered by node value'],
        ['for (ListNode head : lists)', 'for-each over an array of lists']
      ],
      time: 'O(N log k)', space: 'O(k)',
      test: { call: 'mergeKLists(new ListNode[]{L(1,4,5), L(1,3,4), L(2,6)})', expect: '[1, 1, 2, 3, 4, 4, 5, 6]' }
    },

    141: {
      slug: 'linked-list-cycle',
      title: 'Linked List Cycle',
      idea: [
        'Floyd\'s tortoise and hare: `slow` moves 1 step, `fast` moves 2.',
        'If there is a cycle, fast laps slow and they meet. If fast hits null, there is no cycle.'
      ],
      code: String.raw`
class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;       // fast caught up inside the loop
        }
        return false;
    }
}`,
      dry: {
        input: 'head = [3,2,0,-4], tail connects to index 1 (node 2)',
        cols: ['step', 'slow', 'fast', 'meet?'],
        rows: [
          [0, 3, 3, 'start'],
          [1, 2, 0, 'no'],
          [2, 0, 2, 'no (fast went -4 → 2)'],
          [3, -4, -4, 'yes → true']
        ],
        out: 'true'
      },
      remember: [
        '**Slow 1, fast 2.** Same node → cycle.',
        'Guard `fast != null && fast.next != null` before `fast.next.next`.',
        'Follow-up (LC 142): reset one pointer to head, move both by 1; they meet at the cycle start.'
      ],
      pattern: 'Linked List · fast and slow pointers',
      java: [
        ['slow == fast', 'compares references (same node), not values']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { run: 'ListNode h = L(3,2,0,-4); ListNode t = h; while (t.next != null) t = t.next; t.next = h.next; return new Solution().hasCycle(h);', expect: 'true' }
    },

    138: {
      slug: 'copy-list-with-random-pointer',
      title: 'Copy List with Random Pointer',
      idea: [
        'Pass 1: make a copy of every node and store `original → copy` in a map.',
        'Pass 2: wire each copy\'s `next` and `random` by looking up the originals\' targets in the map.'
      ],
      code: String.raw`
/*
// Definition for a Node.
class Node { int val; Node next; Node random; Node(int val) { ... } }
*/
class Solution {
    public Node copyRandomList(Node head) {
        Map<Node, Node> copy = new HashMap<>();
        for (Node cur = head; cur != null; cur = cur.next) copy.put(cur, new Node(cur.val));
        for (Node cur = head; cur != null; cur = cur.next) {
            copy.get(cur).next = copy.get(cur.next);       // get(null) → null
            copy.get(cur).random = copy.get(cur.random);
        }
        return copy.get(head);
    }
}`,
      dry: {
        input: 'head = [[7,null],[13,0],[11,4],[10,2],[1,0]]  ([val, random index])',
        cols: ['pass', 'node', 'next →', 'random →'],
        rows: [
          [1, 'all', '', 'copies 7′ 13′ 11′ 10′ 1′ in the map'],
          [2, "7′", "13′", 'null'],
          [2, "13′", "11′", "7′"],
          [2, "11′", "10′", "1′"],
          [2, "10′", "1′", "11′"],
          [2, "1′", 'null', "7′"]
        ],
        out: '[[7, null], [13, 0], [11, 4], [10, 2], [1, 0]]'
      },
      remember: [
        '**Map original → copy**, then wire `next` and `random` via the map.',
        '`map.get(null)` returns null, so no null checks needed.',
        'O(1)-space trick: interleave copies (A → A′ → B → B′), set randoms, then split.'
      ],
      pattern: 'Linked List + HashMap · deep copy',
      java: [
        ['Map<Node, Node>', 'keys use identity hashCode (Node does not override equals)'],
        ['for (Node cur = head; cur != null; cur = cur.next)', 'classic list loop in a for header'],
        ['map.get(null)', 'HashMap allows a null key lookup; returns null here']
      ],
      time: 'O(n)', space: 'O(n)',
      test: {
        prelude: 'class Node { int val; Node next, random; Node(int v) { val = v; } }',
        run: String.raw`
    int[][] spec = {{7, -1}, {13, 0}, {11, 4}, {10, 2}, {1, 0}};
    Node[] orig = new Node[spec.length];
    for (int i = 0; i < spec.length; i++) orig[i] = new Node(spec[i][0]);
    for (int i = 0; i < spec.length; i++) { if (i + 1 < spec.length) orig[i].next = orig[i + 1]; if (spec[i][1] >= 0) orig[i].random = orig[spec[i][1]]; }
    Node c = new Solution().copyRandomList(orig[0]);
    List<Node> nodes = new ArrayList<>(); for (Node x = c; x != null; x = x.next) { for (Node o : orig) if (o == x) return "not a deep copy"; nodes.add(x); }
    List<String> out = new ArrayList<>();
    for (Node x : nodes) out.add("[" + x.val + ", " + (x.random == null ? "null" : String.valueOf(nodes.indexOf(x.random))) + "]");
    return out;`,
        expect: '[[7, null], [13, 0], [11, 4], [10, 2], [1, 0]]'
      }
    },

    206: {
      slug: 'reverse-linked-list',
      title: 'Reverse Linked List',
      idea: [
        'Walk the list once, turning each arrow around. Keep `prev` (already reversed part) and `cur`.',
        'Save `cur.next` before overwriting it, point `cur` back to `prev`, then move both forward.'
      ],
      code: String.raw`
class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null, cur = head;
        while (cur != null) {
            ListNode next = cur.next;   // 1. save
            cur.next = prev;            // 2. reverse the arrow
            prev = cur;                 // 3. move prev
            cur = next;                 // 4. move cur
        }
        return prev;                    // new head
    }
}`,
      dry: {
        input: 'head = [1,2,3,4,5]',
        cols: ['cur', 'next saved', 'reversed part (prev…)', 'rest'],
        rows: [
          [1, 2, '1', '2 → 3 → 4 → 5'],
          [2, 3, '2 → 1', '3 → 4 → 5'],
          [3, 4, '3 → 2 → 1', '4 → 5'],
          [4, 5, '4 → 3 → 2 → 1', '5'],
          [5, 'null', '5 → 4 → 3 → 2 → 1', '–']
        ],
        out: '[5, 4, 3, 2, 1]'
      },
      remember: [
        '**Save next → reverse → move prev → move cur.**',
        'Return `prev`, not `cur` (cur ends as null).',
        'Recursive: `newHead = reverse(head.next); head.next.next = head; head.next = null;`'
      ],
      pattern: 'Linked List · in-place reversal',
      java: [
        ['ListNode prev = null', 'the old head will point to null'],
        ['ListNode next = cur.next', 'local temp so the rest of the list is not lost']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'reverseList(L(1,2,3,4,5))', expect: '[5, 4, 3, 2, 1]' }
    }
  }
});
