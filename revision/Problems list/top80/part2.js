// Top 80: Stack, Linked List, Trees, Heap
addGroup({
  id: 'stk', title: 'Stack',
  tip: 'Matching pairs or "undo the last thing"? Use a stack. "Next greater / smaller"? Keep a monotonic stack of indexes.',
  items: [
    { lc: 20, t: 'Valid Parentheses', slug: 'valid-parentheses', d: 'E', mine: true,
      idea: 'Push opening brackets. On a closing bracket, the top of the stack must be its matching opener. Stack must be empty at the end.',
      ex: '"()[]{}" → true, "(]" → false', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public boolean isValid(String s) {

        Stack<Character> stack = new Stack<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '{' || c == '[') {
                stack.push(c);
            } else {
                if (stack.isEmpty()) {
                    return false;
                }
                char top = stack.pop();
                if ((c == ')' && top != '(')
                    || (c == '}' && top != '{')
                    || (c == ']' && top != '[')) {
                    return false;
                }
            }
        }
        return stack.isEmpty();
    }
}` },

    { lc: 155, t: 'Min Stack', slug: 'min-stack', d: 'M',
      idea: 'Use a second stack that holds the minimum so far. Push to it when the new value is <= its top; pop from it when the popped value equals its top.',
      ex: 'push -2, push 0, push -3, getMin → -3, pop, getMin → -2', tc: 'O(1) each', sc: 'O(n)',
      code: String.raw`
class MinStack {
    Stack<Integer> stack = new Stack<>();
    Stack<Integer> minStack = new Stack<>();

    public void push(int val) {
        stack.push(val);
        if (minStack.isEmpty() || val <= minStack.peek()) {
            minStack.push(val);
        }
    }

    public void pop() {
        int top = stack.pop();
        if (top == minStack.peek()) {
            minStack.pop();
        }
    }

    public int top() {
        return stack.peek();
    }

    public int getMin() {
        return minStack.peek();
    }
}` },

    { lc: 739, t: 'Daily Temperatures', slug: 'daily-temperatures', d: 'M',
      idea: 'Stack keeps indexes of days still waiting for a warmer day. When today is warmer than the top, pop it and answer = today - that day.',
      ex: '[73,74,75,71,69,72,76,73] → [1,1,4,2,1,1,0,0]', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        int n = temperatures.length;
        int[] answer = new int[n];
        Stack<Integer> stack = new Stack<>();          // indexes

        for (int i = 0; i < n; i++) {
            while (!stack.isEmpty() && temperatures[i] > temperatures[stack.peek()]) {
                int prev = stack.pop();
                answer[prev] = i - prev;
            }
            stack.push(i);
        }
        return answer;
    }
}` },

    { lc: 394, t: 'Decode String', slug: 'decode-string', d: 'M',
      idea: 'On "[" save the current number and string on stacks and start fresh. On "]" pop them and append the inner string that many times.',
      ex: '"3[a2[c]]" → "accaccacc"', tc: 'O(output)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public String decodeString(String s) {
        Stack<Integer> counts = new Stack<>();
        Stack<StringBuilder> strings = new Stack<>();
        StringBuilder curr = new StringBuilder();
        int num = 0;

        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) {
                num = num * 10 + (c - '0');
            } else if (c == '[') {
                counts.push(num);
                strings.push(curr);
                curr = new StringBuilder();
                num = 0;
            } else if (c == ']') {
                int times = counts.pop();
                StringBuilder prev = strings.pop();
                for (int i = 0; i < times; i++) {
                    prev.append(curr);
                }
                curr = prev;
            } else {
                curr.append(c);
            }
        }
        return curr.toString();
    }
}` },

    { lc: 735, t: 'Asteroid Collision', slug: 'asteroid-collision', d: 'M',
      idea: 'Only a left-moving asteroid (negative) can hit a right-moving one (positive) on the stack. Smaller one explodes; equal → both explode.',
      ex: '[5,10,-5] → [5,10]', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public int[] asteroidCollision(int[] asteroids) {
        Stack<Integer> stack = new Stack<>();

        for (int a : asteroids) {
            boolean alive = true;
            while (alive && a < 0 && !stack.isEmpty() && stack.peek() > 0) {
                if (stack.peek() < -a) {
                    stack.pop();               // top explodes, keep checking
                } else if (stack.peek() == -a) {
                    stack.pop();               // both explode
                    alive = false;
                } else {
                    alive = false;             // a explodes
                }
            }
            if (alive) stack.push(a);
        }

        int[] result = new int[stack.size()];
        for (int i = result.length - 1; i >= 0; i--) {
            result[i] = stack.pop();
        }
        return result;
    }
}` },

    { lc: 84, t: 'Largest Rectangle in Histogram', slug: 'largest-rectangle-in-histogram', d: 'H',
      idea: 'Keep bar indexes in increasing height. When a shorter bar comes, pop: the popped bar is the height, and the width runs between the new top and i.',
      ex: '[2,1,5,6,2,3] → 10', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public int largestRectangleArea(int[] heights) {
        Stack<Integer> stack = new Stack<>();
        int maxArea = 0;
        int n = heights.length;

        for (int i = 0; i <= n; i++) {
            int h = (i == n) ? 0 : heights[i];     // 0 at the end flushes the stack
            while (!stack.isEmpty() && h < heights[stack.peek()]) {
                int height = heights[stack.pop()];
                int width = stack.isEmpty() ? i : i - stack.peek() - 1;
                maxArea = Math.max(maxArea, height * width);
            }
            stack.push(i);
        }
        return maxArea;
    }
}` },
  ]
});

addGroup({
  id: 'll', title: 'Linked List',
  tip: 'Draw the boxes and arrows. Use a dummy node when the head might change, and slow/fast pointers for the middle or a cycle.',
  items: [
    { lc: 206, t: 'Reverse Linked List', slug: 'reverse-linked-list', d: 'E', mine: true,
      idea: 'Walk the list and flip each arrow backwards. Save next before flipping so you don\'t lose the rest of the list.',
      ex: '1→2→3→4→5 → 5→4→3→2→1', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev=null;
        ListNode curr=head;

        while(curr!=null){
            ListNode next=curr.next;
            curr.next=prev;
            prev=curr;
            curr=next;
        }
        return prev;
    }
}` },

    { lc: 21, t: 'Merge Two Sorted Lists', slug: 'merge-two-sorted-lists', d: 'E',
      idea: 'Dummy node + tail. Attach the smaller head each time, then attach whatever is left.',
      ex: '1→2→4 and 1→3→4 → 1→1→2→3→4→4', tc: 'O(m + n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;

        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) {
                tail.next = list1;
                list1 = list1.next;
            } else {
                tail.next = list2;
                list2 = list2.next;
            }
            tail = tail.next;
        }
        tail.next = (list1 != null) ? list1 : list2;
        return dummy.next;
    }
}` },

    { lc: 141, t: 'Linked List Cycle', slug: 'linked-list-cycle', d: 'E',
      idea: 'Slow moves 1 step, fast moves 2. If there is a loop, fast catches up to slow. If fast reaches null, no loop.',
      ex: '3→2→0→-4→(back to 2) → true', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
public class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;

        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                return true;
            }
        }
        return false;
    }
}` },

    { lc: 19, t: 'Remove Nth Node From End of List', slug: 'remove-nth-node-from-end-of-list', d: 'M',
      idea: 'Move fast n+1 steps ahead of slow (both start at a dummy). Move both until fast is null; slow is now just before the node to delete.',
      ex: '1→2→3→4→5, n = 2 → 1→2→3→5', tc: 'O(n)', sc: 'O(1)',
      code: String.raw`
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0);
        dummy.next = head;
        ListNode fast = dummy;
        ListNode slow = dummy;

        for (int i = 0; i <= n; i++) {
            fast = fast.next;
        }
        while (fast != null) {
            fast = fast.next;
            slow = slow.next;
        }
        slow.next = slow.next.next;            // skip the nth node
        return dummy.next;
    }
}` },

    { lc: 2, t: 'Add Two Numbers', slug: 'add-two-numbers', d: 'M',
      idea: 'Add digit by digit like on paper, keeping a carry. Digits are already reversed, so just walk both lists.',
      ex: '2→4→3 + 5→6→4 → 7→0→8 (342 + 465 = 807)', tc: 'O(max(m, n))', sc: 'O(1) extra',
      code: String.raw`
class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        int carry = 0;

        while (l1 != null || l2 != null || carry != 0) {
            int sum = carry;
            if (l1 != null) { sum += l1.val; l1 = l1.next; }
            if (l2 != null) { sum += l2.val; l2 = l2.next; }

            carry = sum / 10;
            tail.next = new ListNode(sum % 10);
            tail = tail.next;
        }
        return dummy.next;
    }
}` },

    { lc: 138, t: 'Copy List with Random Pointer', slug: 'copy-list-with-random-pointer', d: 'M',
      idea: 'Pass 1: make a copy of every node in a map old → new. Pass 2: set next and random of each copy using the map.',
      ex: '[[7,null],[13,0],[11,4],[10,2],[1,0]] → deep copy', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public Node copyRandomList(Node head) {
        Map<Node, Node> map = new HashMap<>();

        Node curr = head;
        while (curr != null) {
            map.put(curr, new Node(curr.val));
            curr = curr.next;
        }

        curr = head;
        while (curr != null) {
            map.get(curr).next = map.get(curr.next);       // get(null) gives null
            map.get(curr).random = map.get(curr.random);
            curr = curr.next;
        }
        return map.get(head);
    }
}` },

    { lc: 146, t: 'LRU Cache', slug: 'lru-cache', d: 'M',
      idea: 'HashMap for O(1) lookup + doubly linked list for order. Most recent at the front, least recent at the back. On get/put, move the node to the front; when full, remove from the back.',
      ex: 'cap 2: put(1,1) put(2,2) get(1)=1 put(3,3) → evicts 2, get(2) = -1', tc: 'O(1) each', sc: 'O(capacity)',
      code: String.raw`
class LRUCache {
    class Node {
        int key, val;
        Node prev, next;
        Node(int key, int val) { this.key = key; this.val = val; }
    }

    Map<Integer, Node> map = new HashMap<>();
    int capacity;
    Node head = new Node(0, 0);    // dummy: most recent side
    Node tail = new Node(0, 0);    // dummy: least recent side

    public LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    public int get(int key) {
        if (!map.containsKey(key)) return -1;
        Node node = map.get(key);
        remove(node);
        addToFront(node);
        return node.val;
    }

    public void put(int key, int value) {
        if (map.containsKey(key)) {
            remove(map.get(key));
        } else if (map.size() == capacity) {
            Node lru = tail.prev;
            remove(lru);
            map.remove(lru.key);
        }
        Node node = new Node(key, value);
        addToFront(node);
        map.put(key, node);
    }

    private void remove(Node node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void addToFront(Node node) {
        node.next = head.next;
        node.prev = head;
        head.next.prev = node;
        head.next = node;
    }
}` },

    { lc: 23, t: 'Merge k Sorted Lists', slug: 'merge-k-sorted-lists', d: 'H',
      idea: 'Put the head of every list in a min-heap. Take the smallest, attach it, and push its next node into the heap.',
      ex: '[1→4→5, 1→3→4, 2→6] → 1→1→2→3→4→4→5→6', tc: 'O(N log k)', sc: 'O(k)',
      code: String.raw`
class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> pq = new PriorityQueue<>((a, b) -> a.val - b.val);
        for (ListNode node : lists) {
            if (node != null) pq.add(node);
        }

        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        while (!pq.isEmpty()) {
            ListNode smallest = pq.poll();
            tail.next = smallest;
            tail = smallest;
            if (smallest.next != null) {
                pq.add(smallest.next);
            }
        }
        return dummy.next;
    }
}` },
  ]
});

addGroup({
  id: 'tree', title: 'Trees',
  tip: 'Most tree problems: "solve for left, solve for right, combine at root" (recursion). Level by level? Use a queue (BFS).',
  items: [
    { lc: 104, t: 'Maximum Depth of Binary Tree', slug: 'maximum-depth-of-binary-tree', d: 'E',
      idea: 'Depth of a tree = 1 + the deeper of its left and right subtrees. Empty tree has depth 0.',
      ex: '[3,9,20,null,null,15,7] → 3', tc: 'O(n)', sc: 'O(h)',
      code: String.raw`
class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;

        int left = maxDepth(root.left);
        int right = maxDepth(root.right);
        return 1 + Math.max(left, right);
    }
}` },

    { lc: 226, t: 'Invert Binary Tree', slug: 'invert-binary-tree', d: 'E',
      idea: 'Swap the left and right child of every node, then do the same for both children.',
      ex: '[4,2,7,1,3,6,9] → [4,7,2,9,6,3,1]', tc: 'O(n)', sc: 'O(h)',
      code: String.raw`
class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;

        TreeNode temp = root.left;
        root.left = root.right;
        root.right = temp;

        invertTree(root.left);
        invertTree(root.right);
        return root;
    }
}` },

    { lc: 543, t: 'Diameter of Binary Tree', slug: 'diameter-of-binary-tree', d: 'E',
      idea: 'At each node, the longest path through it = left height + right height. Compute heights recursively and keep the best sum.',
      ex: '[1,2,3,4,5] → 3 (4→2→1→3)', tc: 'O(n)', sc: 'O(h)',
      code: String.raw`
class Solution {
    int diameter = 0;

    public int diameterOfBinaryTree(TreeNode root) {
        height(root);
        return diameter;
    }

    private int height(TreeNode node) {
        if (node == null) return 0;

        int left = height(node.left);
        int right = height(node.right);
        diameter = Math.max(diameter, left + right);   // path through this node
        return 1 + Math.max(left, right);
    }
}` },

    { lc: 102, t: 'Binary Tree Level Order Traversal', slug: 'binary-tree-level-order-traversal', d: 'M',
      idea: 'BFS with a queue. queue.size() at the start of each round = number of nodes on this level.',
      ex: '[3,9,20,null,null,15,7] → [[3],[9,20],[15,7]]', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> result = new ArrayList<>();
        if (root == null) return result;

        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);

        while (!queue.isEmpty()) {
            int size = queue.size();
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                level.add(node.val);
                if (node.left != null) queue.add(node.left);
                if (node.right != null) queue.add(node.right);
            }
            result.add(level);
        }
        return result;
    }
}` },

    { lc: 199, t: 'Binary Tree Right Side View', slug: 'binary-tree-right-side-view', d: 'M',
      idea: 'Level order BFS, but only keep the last node of each level: that is the one you see from the right.',
      ex: '[1,2,3,null,5,null,4] → [1,3,4]', tc: 'O(n)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        if (root == null) return result;

        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);

        while (!queue.isEmpty()) {
            int size = queue.size();
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                if (i == size - 1) result.add(node.val);   // last on this level
                if (node.left != null) queue.add(node.left);
                if (node.right != null) queue.add(node.right);
            }
        }
        return result;
    }
}` },

    { lc: 98, t: 'Validate Binary Search Tree', slug: 'validate-binary-search-tree', d: 'M',
      idea: 'Each node must sit inside a (min, max) range. Going left, the max becomes the node\'s value; going right, the min does.',
      ex: '[5,1,4,null,null,3,6] → false (4 is right of 5 but smaller)', tc: 'O(n)', sc: 'O(h)',
      code: String.raw`
class Solution {
    public boolean isValidBST(TreeNode root) {
        return check(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    private boolean check(TreeNode node, long min, long max) {
        if (node == null) return true;
        if (node.val <= min || node.val >= max) return false;

        return check(node.left, min, node.val)
            && check(node.right, node.val, max);
    }
}` },

    { lc: 230, t: 'Kth Smallest Element in a BST', slug: 'kth-smallest-element-in-a-bst', d: 'M',
      idea: 'Inorder traversal (left, root, right) of a BST visits values in sorted order. Count as you visit; the kth one is the answer.',
      ex: 'root = [3,1,4,null,2], k = 1 → 1', tc: 'O(h + k)', sc: 'O(h)',
      code: String.raw`
class Solution {
    int count = 0;
    int answer = 0;

    public int kthSmallest(TreeNode root, int k) {
        inorder(root, k);
        return answer;
    }

    private void inorder(TreeNode node, int k) {
        if (node == null || count >= k) return;

        inorder(node.left, k);
        count++;
        if (count == k) {
            answer = node.val;
            return;
        }
        inorder(node.right, k);
    }
}` },

    { lc: 236, t: 'Lowest Common Ancestor of a Binary Tree', slug: 'lowest-common-ancestor-of-a-binary-tree', d: 'M',
      idea: 'Search both sides. If p and q are found on different sides, this node is the LCA. If only one side finds something, pass that up.',
      ex: 'root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1 → 3', tc: 'O(n)', sc: 'O(h)',
      code: String.raw`
class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;

        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);

        if (left != null && right != null) return root;   // one on each side
        return (left != null) ? left : right;
    }
}` },

    { lc: 124, t: 'Binary Tree Maximum Path Sum', slug: 'binary-tree-maximum-path-sum', d: 'H',
      idea: 'At each node, best path through it = node + left gain + right gain (ignore negative gains). Return node + the better single side to the parent.',
      ex: '[-10,9,20,null,null,15,7] → 42 (15→20→7)', tc: 'O(n)', sc: 'O(h)',
      code: String.raw`
class Solution {
    int maxSum = Integer.MIN_VALUE;

    public int maxPathSum(TreeNode root) {
        gain(root);
        return maxSum;
    }

    private int gain(TreeNode node) {
        if (node == null) return 0;

        int left = Math.max(gain(node.left), 0);      // drop negative paths
        int right = Math.max(gain(node.right), 0);

        maxSum = Math.max(maxSum, node.val + left + right);
        return node.val + Math.max(left, right);       // parent can use one side only
    }
}` },
  ]
});

addGroup({
  id: 'heap', title: 'Heap / Top K',
  tip: '"K largest" → min-heap of size k (pop the smallest when it grows past k). "K smallest" → max-heap of size k.',
  items: [
    { lc: 215, t: 'Kth Largest Element in an Array', slug: 'kth-largest-element-in-an-array', d: 'M',
      idea: 'Keep a min-heap of the k biggest numbers seen. When it has more than k, remove the smallest. The top is the kth largest.',
      ex: 'nums = [3,2,1,5,6,4], k = 2 → 5', tc: 'O(n log k)', sc: 'O(k)',
      code: String.raw`
class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();

        for (int num : nums) {
            minHeap.add(num);
            if (minHeap.size() > k) {
                minHeap.poll();
            }
        }
        return minHeap.peek();
    }
}` },

    { lc: 347, t: 'Top K Frequent Elements', slug: 'top-k-frequent-elements', d: 'M',
      idea: 'Count with a map. Then keep a min-heap of size k ordered by count, so the k most frequent stay.',
      ex: 'nums = [1,1,1,2,2,3], k = 2 → [1,2]', tc: 'O(n log k)', sc: 'O(n)',
      code: String.raw`
class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int num : nums) {
            count.put(num, count.getOrDefault(num, 0) + 1);
        }

        PriorityQueue<Integer> minHeap = new PriorityQueue<>((a, b) -> count.get(a) - count.get(b));
        for (int num : count.keySet()) {
            minHeap.add(num);
            if (minHeap.size() > k) {
                minHeap.poll();
            }
        }

        int[] result = new int[k];
        for (int i = 0; i < k; i++) {
            result[i] = minHeap.poll();
        }
        return result;
    }
}` },

    { lc: 973, t: 'K Closest Points to Origin', slug: 'k-closest-points-to-origin', d: 'M',
      idea: 'Max-heap by distance (x² + y², no square root needed). Keep only k points; when it grows past k, drop the farthest.',
      ex: 'points = [[1,3],[-2,2]], k = 1 → [[-2,2]]', tc: 'O(n log k)', sc: 'O(k)',
      code: String.raw`
class Solution {
    public int[][] kClosest(int[][] points, int k) {
        PriorityQueue<int[]> maxHeap = new PriorityQueue<>(
            (a, b) -> (b[0] * b[0] + b[1] * b[1]) - (a[0] * a[0] + a[1] * a[1]));

        for (int[] p : points) {
            maxHeap.add(p);
            if (maxHeap.size() > k) {
                maxHeap.poll();                // remove the farthest
            }
        }

        int[][] result = new int[k][];
        for (int i = 0; i < k; i++) {
            result[i] = maxHeap.poll();
        }
        return result;
    }
}` },

    { lc: 295, t: 'Find Median from Data Stream', slug: 'find-median-from-data-stream', d: 'H',
      idea: 'Two heaps: a max-heap for the smaller half, a min-heap for the bigger half. Keep them balanced; the median is at their tops.',
      ex: 'add 1, add 2, median → 1.5, add 3, median → 2', tc: 'add O(log n), median O(1)', sc: 'O(n)',
      code: String.raw`
class MedianFinder {
    PriorityQueue<Integer> small = new PriorityQueue<>(Collections.reverseOrder()); // max-heap
    PriorityQueue<Integer> large = new PriorityQueue<>();                           // min-heap

    public void addNum(int num) {
        small.add(num);
        large.add(small.poll());               // biggest of small half moves up
        if (large.size() > small.size()) {
            small.add(large.poll());           // keep small the same size or 1 bigger
        }
    }

    public double findMedian() {
        if (small.size() > large.size()) return small.peek();
        return (small.peek() + large.peek()) / 2.0;
    }
}` },
  ]
});
