section('stack', 'Stack and Monotonic Stack', {
  intro: 'A stack gives back the most recent thing first. Use it when the newest open item must be finished first. A monotonic stack keeps its items sorted, and answers "next greater / next smaller" in one pass.',
  clues: [['Brackets, nested text, undo', 'Plain stack'], ['Next greater or smaller element', 'Monotonic stack of indexes'], ['Make the smallest / largest number by removing digits', 'Monotonic stack'], ['Calculate an expression', 'Stack of numbers, handle × and ÷ first']]
}, String.raw`
### 20 | hub
Q: Are all brackets closed by the right type and in the right order?
WHY: The bracket opened last must be closed first. That is exactly the order of a stack.

### 155 | hub
Q: Build a stack that can also return its smallest value in O(1).
WHY: When you pop, the old minimum must come back. So store the minimum for each level of the stack.

### 739 | hub
Q: For each day, how many days do you wait for a warmer one?
WHY: This is "next greater element", with the distance as the answer.

### 496 | hub
Q: For each number of nums1, find the next bigger number to its right in nums2.
WHY: "Next greater" is the sign for a monotonic stack. Store the answers for nums2 in a map.

### 503 | hub
Q: The next bigger number for each position, but the array is a circle.
WHY: Same as before. To handle the circle, go through the array twice with index % n.

### 394 | hub
Q: Decode a text such as 3[a2[c]] into accaccacc.
WHY: Brackets inside brackets: the inner one must be finished first. Save the outer state on a stack.

### 150 | Evaluate Reverse Polish Notation | M | evaluate-reverse-polish-notation
Q: Calculate an expression where the operator comes after its two numbers. Example: 2 1 + 3 * means (2 + 1) × 3.
IN: tokens = ["2","1","+","3","*"]
OUT: 9
USE: Stack of numbers
WHY: An operator always uses the two most recent results. The top of a stack holds exactly those.
HOW:
- Push each number.
- For an operator, pop two numbers and push the result.
- The first one you pop is the right side. This matters for − and ÷.
CODE:
class Solution {
    public int evalRPN(String[] tokens) {
        Deque<Integer> stack = new ArrayDeque<>();
        for (String t : tokens) {
            if (t.length() == 1 && "+-*/".contains(t)) {
                int b = stack.pop(), a = stack.pop();
                stack.push(switch (t) { case "+" -> a + b; case "-" -> a - b; case "*" -> a * b; default -> a / b; });
            } else {
                stack.push(Integer.parseInt(t));
            }
            //~ t | stack
        }
        return stack.pop();
    }
}
DRY: token | stack (top first)
COST: O(n) | O(n)

### 1047 | Remove All Adjacent Duplicates In String | E | remove-all-adjacent-duplicates-in-string
Q: Remove two equal neighbours again and again until none are left.
IN: s = "abbaca"
OUT: "ca"
USE: Stack
WHY: After a pair is gone, the letter before it meets the next letter. A stack always has that last remaining letter on top.
HOW:
- If the letter equals the last one in the result, remove that one.
- Otherwise add the letter.
- A StringBuilder works as the stack.
CODE:
class Solution {
    public String removeDuplicates(String s) {
        StringBuilder stack = new StringBuilder();
        for (char c : s.toCharArray()) {
            int top = stack.length() - 1;
            boolean pair = top >= 0 && stack.charAt(top) == c;
            if (pair) stack.deleteCharAt(top);
            else stack.append(c);
            //~ c | pair ? "remove pair" : "add" | stack
        }
        return stack.toString();
    }
}
DRY: letter | action | stack
COST: O(n) | O(n)

### 402 | Remove K Digits | M | remove-k-digits
Q: Remove k digits so that the remaining number is as small as possible.
IN: num = "1432219", k = 3
OUT: "1219"
USE: Monotonic stack (digits go up)
WHY: A digit on the left counts more. So if a digit is bigger than the next one, removing it makes the number smaller. That is a stack that only goes up.
HOW:
- Before adding a digit, remove bigger digits before it while k is left.
- If k is still left at the end, cut from the end.
- Remove zeroes at the front. An empty result is "0".
CODE:
class Solution {
    public String removeKdigits(String num, int k) {
        StringBuilder stack = new StringBuilder();
        for (char c : num.toCharArray()) {
            while (k > 0 && stack.length() > 0 && stack.charAt(stack.length() - 1) > c) {
                stack.deleteCharAt(stack.length() - 1);
                k--;
            }
            stack.append(c);
            //~ c | stack | k
        }
        stack.setLength(stack.length() - k);
        int start = 0;
        while (start < stack.length() && stack.charAt(start) == '0') start++;
        return start == stack.length() ? "0" : stack.substring(start);
    }
}
DRY: digit | stack | k left
COST: O(n) | O(n)

### 84 | hub
Q: Find the largest rectangle that fits inside a histogram.
WHY: For each bar you need the first shorter bar on the left and on the right. A stack of rising bars gives both at the moment a bar is popped.
PART: Keep bars that go up :: A bar stays on the stack as long as no shorter bar comes. While it is there, its rectangle can still grow to the right. :: Deque<Integer> st ~~ int cur
PART: A shorter bar closes the taller ones :: The popped bar gives the height. The new bar is the right limit, and the new top of the stack is the left limit. :: while (!st.isEmpty() ~~ best = Math.max
PART: The extra bar at the end :: At i = n the height is 0. This pops every bar that is left, so you need no second loop. :: for (int i = 0; i <= n ~~ int cur

### 735 | hub
Q: Asteroids move left or right. When two meet, the smaller one explodes. Which ones are left?
WHY: A new one flying left meets the most recent one flying right first. The most recent one is on top of a stack.

### 844 | Backspace String Compare | E | backspace-string-compare
Q: "#" is the backspace key. Do both texts end up equal?
IN: s = "ab#c", t = "ad#c"
OUT: true
USE: Stack
WHY: Backspace deletes the most recent letter, which is a pop.
HOW:
- Type each text: a letter is a push, "#" is a pop.
- Compare the two results.
- For O(1) memory, walk both texts from the end and skip deleted letters.
CODE:
class Solution {
    public boolean backspaceCompare(String s, String t) {
        return type(s).equals(type(t));
    }
    private String type(String s) {
        StringBuilder stack = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (c != '#') stack.append(c);
            else if (stack.length() > 0) stack.deleteCharAt(stack.length() - 1);
            //~ s | c | stack
        }
        return stack.toString();
    }
}
DRY: text | key | typed so far
COST: O(n + m) | O(n + m)

### 225 | Implement Stack using Queues | E | implement-stack-using-queues
Q: Build a stack (last in, first out) using only queue operations.
IN: push(1), push(2), top(), pop(), empty()
OUT: [2,2,false]
USE: One queue, rotate after each push
WHY: A queue gives the oldest item first, but you want the newest. So after a push, move all older items behind it.
HOW:
- Add the new item at the end.
- Take every older item from the front and add it at the end again.
- Now the newest is at the front, so pop and top are simple.
CODE:
class MyStack {
    private final Queue<Integer> queue = new ArrayDeque<>();

    public void push(int x) {
        queue.add(x);
        for (int i = 1; i < queue.size(); i++) queue.add(queue.poll());
        //~ "push " + x | queue | "-"
    }
    public int pop() {
        int x = queue.poll();
        //~ "pop" | queue | x
        return x;
    }
    public int top() { return queue.peek(); }
    public boolean empty() { return queue.isEmpty(); }
}
TEST: MyStack s = new MyStack(); s.push(1); s.push(2); return List.of(s.top(), s.pop(), s.empty());
DRY: call | queue (front first) | returns
COST: O(n) for push, O(1) for the rest | O(n)

### 71 | Simplify Path | M | simplify-path
Q: Shorten a Unix path. "." means this folder, ".." means one folder up, and several slashes count as one.
IN: path = "/home/user/Documents/../Pictures"
OUT: "/home/user/Pictures"
USE: Stack of folder names
WHY: ".." removes the folder you entered last. That is a pop.
HOW:
- Split the path at "/".
- Ignore empty parts and ".".
- For "..", remove the last folder if there is one. Otherwise add the folder.
CODE:
class Solution {
    public String simplifyPath(String path) {
        Deque<String> stack = new ArrayDeque<>();
        for (String part : path.split("/")) {
            if (part.equals("..")) stack.pollLast();
            else if (!part.isEmpty() && !part.equals(".")) stack.addLast(part);
            //~ part.isEmpty() ? "(empty)" : part | stack
        }
        return "/" + String.join("/", stack);
    }
}
DRY: part | folders
COST: O(n) | O(n)

### 227 | Basic Calculator II | M | basic-calculator-ii
Q: Calculate a text with +, −, × and ÷, without brackets. Division drops the decimals.
IN: s = "3+2*2"
OUT: 7
USE: Stack, × and ÷ at once, + and − later
WHY: × and ÷ belong to the number right before them, so do them at once with the top of the stack. + and − can wait until the end.
HOW:
- Read a full number and remember the operator before it.
- + pushes the number, − pushes it as negative.
- × and ÷ change the top of the stack.
- Add up the stack.
CODE:
class Solution {
    public int calculate(String s) {
        Deque<Integer> stack = new ArrayDeque<>();
        int num = 0;
        char op = '+';                                 // operator before the current number
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (Character.isDigit(c)) num = num * 10 + (c - '0');
            if ((!Character.isDigit(c) && c != ' ') || i == s.length() - 1) {
                if (op == '+') stack.push(num);
                if (op == '-') stack.push(-num);
                if (op == '*') stack.push(stack.pop() * num);
                if (op == '/') stack.push(stack.pop() / num);
                //~ op | num | stack
                op = c;
                num = 0;
            }
        }
        int sum = 0;
        for (int x : stack) sum += x;
        return sum;
    }
}
DRY: operator | number | stack (top first)
COST: O(n) | O(n)

### 224 | Basic Calculator | H | basic-calculator
Q: Calculate a text with +, − and brackets.
IN: s = "8-(4-(1+2))"
OUT: 7
USE: Running result + stack for brackets
WHY: A bracket is a small calculation inside another one. Save the outer calculation on a stack, do the inner one, then go back.
HOW:
- Keep a result and the sign (+1 or −1) of the next number.
- "(" saves the result and the sign, and starts again from 0.
- ")" finishes the inner result, multiplies it by the saved sign and adds the saved result.
CODE:
class Solution {
    public int calculate(String s) {
        Deque<Integer> stack = new ArrayDeque<>();
        int result = 0, sign = 1, num = 0;
        for (char c : s.toCharArray()) {
            //@ Without brackets :: Collect the digits of a number. At + or −, add the finished number with its sign, then remember the new sign.
            if (Character.isDigit(c)) {
                num = num * 10 + (c - '0');
            } else if (c == '+' || c == '-') {
                result += sign * num;
                num = 0;
                sign = c == '+' ? 1 : -1;
            //@ Open bracket :: Put the outer result and the sign in front of the bracket on the stack. Start fresh inside.
            } else if (c == '(') {
                stack.push(result);
                stack.push(sign);
                result = 0;
                sign = 1;
            //@ Close bracket :: Finish the inner result. Then: outer result + sign × inner result.
            } else if (c == ')') {
                result += sign * num;
                num = 0;
                result = result * stack.pop() + stack.pop();
            }
            //@end
            //~ c | num | sign | result | stack
        }
        return result + sign * num;                    // last number, if the text ends with one
    }
}
DRY: char | number | sign | result | stack (top first)
COST: O(n) | O(n)

### 32 | Longest Valid Parentheses | H | longest-valid-parentheses
Q: Find the length of the longest substring in which all brackets are correctly closed.
IN: s = ")()())"
OUT: 4
USE: Stack of indexes
WHY: Matching brackets means a stack. You want a length, so store indexes and not the brackets themselves.
HOW:
- The bottom of the stack is always the last place that broke the text. It starts at −1.
- Push the index of "(".
- For ")", pop. If the stack is empty now, this index is the new broken place. If not, the valid part goes from the new top to here.
CODE:
class Solution {
    public int longestValidParentheses(String s) {
        //@ The base :: A valid part starts right after the last bracket that could not be matched. At the beginning this is index −1.
        Deque<Integer> stack = new ArrayDeque<>();
        stack.push(-1);
        int best = 0;
        //@ Match and measure :: After the pop, the top is the last index that is not part of the valid text. So the length is i − top.
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) == '(') {
                stack.push(i);
            } else {
                stack.pop();
                if (stack.isEmpty()) stack.push(i);
                else best = Math.max(best, i - stack.peek());
            }
            //~ i | s.charAt(i) | stack | best
        }
        //@end
        return best;
    }
}
DRY: i | char | stack (top first) | best
COST: O(n) | O(n)
`);
