section('backtracking', 'Backtracking and Recursion', {
  intro: 'Choose, go deeper, undo the choice. Backtracking tries every way but stops early when a way cannot work any more. Always decide: what can I choose, when is it finished, and when can I stop early?',
  clues: [['All subsets or combinations', 'Loop from a start index'], ['All orders', 'used[] array'], ['The input has repeats', 'Sort, then skip an equal neighbour on the same level'], ['Fill a board under rules', 'Try a value, check, undo'], ['The smaller case has the same form', 'Plain recursion']]
}, String.raw`
### factorial | Factorial | E |
Q: Calculate n! = n × (n − 1) × … × 1.
IN: n = 5
OUT: 120
USE: Basic recursion
WHY: n! contains (n − 1)!, so the smaller case has the same form.
HOW:
- Stop at 0 or 1 and return 1.
- Otherwise return n × factorial(n − 1).
CODE:
class Solution {
    public long factorial(int n) {
        long res = n <= 1 ? 1 : n * factorial(n - 1);
        //~ n | n <= 1 ? "stop" : n + " × " + res / n | res
        return res;
    }
}
DRY: n | calculation | returns
COST: O(n) | O(n) for the recursion

### 50 | Pow(x, n) | M | powx-n
AKA: Power Function
Q: Calculate x to the power of n. n can be negative.
IN: x = 2.0, n = 10
OUT: 1024.0
USE: Recursion, half the power each time
WHY: x¹⁰ is x⁵ × x⁵. So one multiplication halves the problem: O(log n) instead of O(n).
HOW:
- Power 0 is 1.
- Calculate half = x^(n / 2) once and use it two times.
- If n is odd, multiply by x once more.
- For a negative n use 1 / x. Use long, because −n can overflow.
CODE:
class Solution {
    public double myPow(double x, int n) {
        return n < 0 ? 1 / power(x, -(long) n) : power(x, n);
    }
    private double power(double x, long n) {
        if (n == 0) return 1;
        double half = power(x, n / 2);
        double res = n % 2 == 0 ? half * half : half * half * x;
        //~ n | half | n % 2 == 0 ? "even" : "odd, × x" | res
        return res;
    }
}
DRY: n | half | case | returns
COST: O(log n) | O(log n)

### hanoi | Tower of Hanoi | M | https://www.geeksforgeeks.org/problems/tower-of-hanoi-1587115621/1
Q: Move n disks from A to C. Move one disk at a time and never put a larger disk on a smaller one. Return all moves.
IN: n = 3
OUT: ["A→C","A→B","C→B","A→C","B→A","B→C","A→C"]
USE: Recursion
WHY: The largest disk can only move when all others are on the helper rod. Moving those others is the same problem with n − 1 disks.
HOW:
- Move n − 1 disks from A to B.
- Move the largest disk from A to C.
- Move the n − 1 disks from B to C.
CODE:
class Solution {
    public List<String> hanoi(int n) {
        List<String> moves = new ArrayList<>();
        move(n, 'A', 'C', 'B', moves);
        return moves;
    }
    private void move(int n, char from, char to, char helper, List<String> moves) {
        if (n == 0) return;
        move(n - 1, from, helper, to, moves);
        moves.add(from + "→" + to);
        //~ moves.size() | "disk " + n | from + "→" + to
        move(n - 1, helper, to, from, moves);
    }
}
DRY: move | disk (1 = smallest) | from → to
COST: O(2ⁿ) | O(n) for the recursion

### binary-strings | All Binary Strings of Length n | E |
Q: Return all texts of length n that contain only 0 and 1.
IN: n = 2
OUT: ["00","01","10","11"]
USE: Recursion with two choices
WHY: At each place there are two choices, so the calls form a tree with 2ⁿ ends. This is the basic form of backtracking.
HOW:
- If the text has n characters, save it.
- Otherwise go on once with 0 and once with 1.
CODE:
class Solution {
    public List<String> binaryStrings(int n) {
        List<String> res = new ArrayList<>();
        build(n, "", res);
        return res;
    }
    private void build(int n, String text, List<String> res) {
        boolean full = text.length() == n;
        //~ text.isEmpty() ? "(empty)" : text | full ? "save" : "try 0, then 1"
        if (full) { res.add(text); return; }
        build(n, text + "0", res);
        build(n, text + "1", res);
    }
}
DRY: text | action
COST: O(2ⁿ × n) | O(n) besides the result

### 78 | hub
Q: Return all subsets of different numbers.
WHY: Each number is in or out. "All subsets" is the most basic backtracking question.

### 90 | Subsets II | M | subsets-ii
Q: Return all subsets, but the numbers can repeat. The result must not contain the same subset twice.
IN: nums = [1,2,2]
OUT: [[],[1],[1,2],[1,2,2],[2],[2,2]]
USE: Backtracking, skip equal neighbours
WHY: The same as Subsets, with repeats. After sorting, equal numbers are neighbours, so you can skip them.
HOW:
- Sort the numbers.
- Every call saves the current subset.
- In the loop, skip a number that is equal to the one before it on the same level.
CODE:
class Solution {
    private final List<List<Integer>> res = new ArrayList<>();

    public List<List<Integer>> subsetsWithDup(int[] nums) {
        Arrays.sort(nums);
        build(nums, 0, new ArrayList<>());
        return res;
    }
    private void build(int[] nums, int start, List<Integer> cur) {
        res.add(new ArrayList<>(cur));
        //~ start | cur | res.size()
        for (int i = start; i < nums.length; i++) {
            if (i > start && nums[i] == nums[i - 1]) continue;     // same number, same level
            cur.add(nums[i]);
            build(nums, i + 1, cur);
            cur.remove(cur.size() - 1);
        }
    }
}
DRY: start | saved subset | subsets so far
COST: O(2ⁿ × n) | O(n) besides the result

### 77 | Combinations | M | combinations
Q: Return all groups of k numbers from 1 to n. The order inside a group does not matter.
IN: n = 4, k = 2
OUT: [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]
USE: Backtracking with a start index
WHY: The order does not matter, so only go forward: after 2, use only 3 and higher. Then no group appears twice.
HOW:
- If the group has k numbers, save it.
- Otherwise try every number from start.
- Stop the loop when there are not enough numbers left.
CODE:
class Solution {
    private final List<List<Integer>> res = new ArrayList<>();

    public List<List<Integer>> combine(int n, int k) {
        build(n, k, 1, new ArrayList<>());
        return res;
    }
    private void build(int n, int k, int start, List<Integer> cur) {
        //~ start | cur | cur.size() == k ? "save" : "choose next"
        if (cur.size() == k) { res.add(new ArrayList<>(cur)); return; }
        for (int i = start; i <= n - (k - cur.size()) + 1; i++) {
            cur.add(i);
            build(n, k, i + 1, cur);
            cur.remove(cur.size() - 1);
        }
    }
}
DRY: start | group | action
COST: O(C(n, k) × k) | O(k) besides the result

### 39 | hub
Q: Find all groups of numbers with the given sum. Each number can be used many times.
WHY: "All combinations." The recursive call starts at i again, not at i + 1, because the number can be used again.

### 40 | Combination Sum II | M | combination-sum-ii
Q: Find all groups with the given sum. Each number can be used once. The input can have repeats, the result cannot.
IN: candidates = [2,5,2,1,2], target = 5
OUT: [[1,2,2],[5]]
USE: Backtracking, skip equal neighbours
WHY: Combination Sum and Subsets II together: go to i + 1 after each number, and skip equal numbers on the same level.
HOW:
- Sort the numbers.
- If the number is larger than the rest, stop, because all later ones are larger too.
- Skip equal neighbours on the same level.
CODE:
class Solution {
    private final List<List<Integer>> res = new ArrayList<>();

    public List<List<Integer>> combinationSum2(int[] candidates, int target) {
        Arrays.sort(candidates);
        build(candidates, target, 0, new ArrayList<>());
        return res;
    }
    private void build(int[] nums, int rest, int start, List<Integer> cur) {
        //~ cur | rest | rest == 0 ? "save" : start < nums.length && nums[start] <= rest ? "go on" : "dead end"
        if (rest == 0) { res.add(new ArrayList<>(cur)); return; }
        for (int i = start; i < nums.length && nums[i] <= rest; i++) {
            if (i > start && nums[i] == nums[i - 1]) continue;
            cur.add(nums[i]);
            build(nums, rest - nums[i], i + 1, cur);
            cur.remove(cur.size() - 1);
        }
    }
}
DRY: group | rest | action
COST: O(2ⁿ × n) | O(n) besides the result

### 46 | hub
Q: Return all orders of different numbers.
WHY: At each place, try every number that is not used yet.

### 47 | Permutations II | M | permutations-ii
Q: Return all different orders of numbers that can repeat.
IN: nums = [1,1,2]
OUT: [[1,1,2],[1,2,1],[2,1,1]]
USE: Backtracking with used[] and a rule for repeats
WHY: Two equal numbers would give the same order twice. A fixed rule avoids that: use equal numbers only from left to right.
HOW:
- Sort the numbers.
- Skip a number if it is used, or if its equal left neighbour is not used yet.
- When all are used, save a copy.
CODE:
class Solution {
    private final List<List<Integer>> res = new ArrayList<>();

    public List<List<Integer>> permuteUnique(int[] nums) {
        Arrays.sort(nums);
        build(nums, new boolean[nums.length], new ArrayList<>());
        return res;
    }
    private void build(int[] nums, boolean[] used, List<Integer> cur) {
        //~ cur | cur.size() == nums.length ? "save" : "choose next"
        if (cur.size() == nums.length) { res.add(new ArrayList<>(cur)); return; }
        for (int i = 0; i < nums.length; i++) {
            if (used[i] || (i > 0 && nums[i] == nums[i - 1] && !used[i - 1])) continue;
            used[i] = true;
            cur.add(nums[i]);
            build(nums, used, cur);
            cur.remove(cur.size() - 1);
            used[i] = false;
        }
    }
}
DRY: order so far | action
COST: O(n! × n) | O(n) besides the result

### 784 | Letter Case Permutation | M | letter-case-permutation
Q: Each letter can be lower case or upper case. Return all possible texts. Digits stay as they are.
IN: s = "a1b2"
OUT: ["a1b2","a1B2","A1b2","A1B2"]
USE: Backtracking with two choices per letter
WHY: "All possible texts", and each letter has two choices. A digit has only one.
HOW:
- At the end of the text, save it.
- For a digit, just go on.
- For a letter, go on once in lower case and once in upper case.
CODE:
class Solution {
    public List<String> letterCasePermutation(String s) {
        List<String> res = new ArrayList<>();
        build(s.toCharArray(), 0, res);
        return res;
    }
    private void build(char[] text, int i, List<String> res) {
        //~ i | new String(text) | i == text.length ? "save" : Character.isDigit(text[i]) ? "digit, go on" : "two choices"
        if (i == text.length) { res.add(new String(text)); return; }
        if (Character.isLetter(text[i])) {
            text[i] = Character.toLowerCase(text[i]);
            build(text, i + 1, res);
            text[i] = Character.toUpperCase(text[i]);
        }
        build(text, i + 1, res);
    }
}
DRY: i | text | action
COST: O(2ⁿ × n) | O(n) besides the result

### 17 | hub
Q: Which letter combinations can a phone number stand for?
WHY: Each digit has 3 or 4 letters. Choose one for each digit and try all.

### 22 | hub
Q: Return all correct texts with n pairs of brackets.
WHY: Build them step by step. Add "(" while some are left, and ")" only if more are open. Then you never build a wrong one.

### 79 | hub
Q: Can you spell the word by walking through a grid of letters? Each cell can be used once.
WHY: Try every start and walk in four directions. Mark a cell when you enter it and restore it when you leave.

### 131 | Palindrome Partitioning | M | palindrome-partitioning
Q: Cut the text so that every piece is a palindrome. Return all ways.
IN: s = "aab"
OUT: [["a","a","b"],["aa","b"]]
USE: Backtracking on the cut positions
WHY: "All ways to cut": choose the end of the next piece, check it, and go on behind it.
HOW:
- At the end of the text, save the pieces.
- Try each end for the next piece. Go on only if the piece is a palindrome.
CODE:
class Solution {
    private final List<List<String>> res = new ArrayList<>();

    public List<List<String>> partition(String s) {
        build(s, 0, new ArrayList<>());
        return res;
    }
    private void build(String s, int start, List<String> pieces) {
        if (start == s.length()) { res.add(new ArrayList<>(pieces)); return; }
        for (int end = start + 1; end <= s.length(); end++) {
            String piece = s.substring(start, end);
            boolean ok = isPalindrome(piece);
            //~ pieces | piece | !ok ? "no palindrome, skip" : end == s.length() ? "take it, finished" : "take it"
            if (!ok) continue;
            pieces.add(piece);
            build(s, end, pieces);
            pieces.remove(pieces.size() - 1);
        }
    }
    private boolean isPalindrome(String s) {
        for (int i = 0, j = s.length() - 1; i < j; i++, j--) if (s.charAt(i) != s.charAt(j)) return false;
        return true;
    }
}
DRY: pieces | next piece | action
COST: O(2ⁿ × n) | O(n) besides the result

### 93 | Restore IP Addresses | M | restore-ip-addresses
Q: Put three dots into the digits so that you get a correct IP address. Return all. Each part is 0 to 255 without extra zeroes in front.
IN: s = "10203"
OUT: ["1.0.20.3","10.2.0.3"]
USE: Backtracking on the cut positions
WHY: Exactly four parts with one to three digits each. That is a very small search, and most ways stop early.
HOW:
- Try a part of 1, 2 or 3 digits.
- Skip it if it starts with 0 and has more digits, or if it is more than 255.
- Skip it if the remaining digits cannot fill the remaining parts.
- With four parts and no digits left, save it.
CODE:
class Solution {
    public List<String> restoreIpAddresses(String s) {
        List<String> res = new ArrayList<>();
        build(s, 0, new ArrayList<>(), res);
        return res;
    }
    private void build(String s, int start, List<String> parts, List<String> res) {
        //~ parts | s.substring(start) | parts.size() == 4 ? "save" : "choose part " + (parts.size() + 1)
        if (parts.size() == 4) { res.add(String.join(".", parts)); return; }
        for (int len = 1; len <= 3 && start + len <= s.length(); len++) {
            String part = s.substring(start, start + len);
            if ((len > 1 && part.charAt(0) == '0') || Integer.parseInt(part) > 255) break;
            int digits = s.length() - start - len, open = 3 - parts.size();
            if (digits < open || digits > 3 * open) continue;      // does not fit any more
            parts.add(part);
            build(s, start + len, parts, res);
            parts.remove(parts.size() - 1);
        }
    }
}
DRY: parts | digits left | action
COST: O(3⁴), a fixed limit | O(1) besides the result

### 401 | Binary Watch | E | binary-watch
Q: A watch shows hours with 4 lights and minutes with 6 lights. Return all times with exactly turnedOn lights.
IN: turnedOn = 1
OUT: ["0:01","0:02","0:04","0:08","0:16","0:32","1:00","2:00","4:00","8:00"]
USE: Try all times, count the bits
WHY: The list calls it backtracking, but there are only 12 × 60 = 720 times. Checking all of them is shorter and safe.
HOW:
- Go through every hour and every minute.
- Count the 1 bits of both. If the sum is right, save the time.
- Write minutes with two digits.
CODE:
class Solution {
    public List<String> readBinaryWatch(int turnedOn) {
        List<String> res = new ArrayList<>();
        for (int h = 0; h < 12; h++)
            for (int m = 0; m < 60; m++)
                if (Integer.bitCount(h) + Integer.bitCount(m) == turnedOn) {
                    res.add(h + ":" + (m < 10 ? "0" : "") + m);
                    //~ Integer.toBinaryString(h) | Integer.toBinaryString(m) | res.get(res.size() - 1)
                }
        return res;
    }
}
DRY: hour lights | minute lights | time
COST: O(720) | O(1) besides the result

### 473 | Matchsticks to Square | M | matchsticks-to-square
Q: Can you build a square from all matchsticks without breaking one?
IN: matchsticks = [2,2,2,1,1]
OUT: true
USE: Backtracking into four groups
WHY: Four sides with the same length, at most 15 sticks. Put each stick on one side and try all, with early stops.
HOW:
- The total must be divisible by 4.
- Sort from long to short, so that bad ways end early.
- Try each side where the stick fits. If a side is as long as an earlier one, skip it, because the result would be the same.
CODE:
class Solution {
    public boolean makesquare(int[] matchsticks) {
        int total = 0;
        for (int x : matchsticks) total += x;
        if (total % 4 != 0) return false;
        Arrays.sort(matchsticks);
        return place(matchsticks, matchsticks.length - 1, new int[4], total / 4);
    }
    private boolean place(int[] sticks, int i, int[] side, int length) {
        //~ i < 0 ? "none left" : "" + sticks[i] | side | length
        if (i < 0) return true;                        // all placed, so every side is full
        for (int s = 0; s < 4; s++) {
            if (side[s] + sticks[i] > length || (s > 0 && side[s] == side[s - 1])) continue;
            side[s] += sticks[i];
            if (place(sticks, i - 1, side, length)) return true;
            side[s] -= sticks[i];
        }
        return false;
    }
}
DRY: next stick | sides now | side length
COST: O(4ⁿ) | O(n)

### rat-in-a-maze | Rat in a Maze | M | https://www.geeksforgeeks.org/problems/rat-in-a-maze-problem/1
Q: A rat goes from the top left to the bottom right through cells with 1. Return all paths, written with D, L, R and U.
IN: maze = [[1,0,0,0],[1,1,0,1],[1,1,0,0],[0,1,1,1]]
OUT: ["DDRDRR","DRDDRR"]
USE: Backtracking on a grid
WHY: "All paths" in a grid. Mark cells on the current path, so the rat does not run in circles, and free them when you go back.
HOW:
- Stop at the edge, at 0, or at a cell on the current path.
- At the goal, save the path.
- Try D, L, R, U. This order gives the paths in alphabetical order.
CODE:
class Solution {
    public List<String> findPath(int[][] maze) {
        List<String> res = new ArrayList<>();
        walk(maze, 0, 0, "", res);
        return res;
    }
    private void walk(int[][] maze, int r, int c, String path, List<String> res) {
        int n = maze.length;
        if (r < 0 || c < 0 || r == n || c == n || maze[r][c] == 0) return;
        boolean goal = r == n - 1 && c == n - 1;
        //~ r + ", " + c | path.isEmpty() ? "(start)" : path | goal ? "save" : "go on"
        if (goal) { res.add(path); return; }
        maze[r][c] = 0;                                // on the current path
        walk(maze, r + 1, c, path + "D", res);
        walk(maze, r, c - 1, path + "L", res);
        walk(maze, r, c + 1, path + "R", res);
        walk(maze, r - 1, c, path + "U", res);
        maze[r][c] = 1;
    }
}
DRY: cell | path | action
COST: O(3^(n²)) in the worst case | O(n²)

### 51 | N-Queens | H | n-queens
Q: Put n queens on an n × n board so that none attacks another one. Return all boards.
IN: n = 4
OUT: [[".Q..","...Q","Q...","..Q."],["..Q.","Q...","...Q",".Q.."]]
USE: Backtracking row by row
WHY: Every row has exactly one queen. So go row by row and only choose the column. A column or diagonal that is taken stops a way early.
HOW:
- For each row, try every column.
- Check the column and both diagonals with three arrays in O(1).
- Place the queen, go to the next row, take it back.
CODE:
class Solution {
    private final List<List<String>> res = new ArrayList<>();
    //@ Who is attacked? :: Cells on a falling diagonal have the same row − column. Cells on a rising diagonal have the same row + column. So one array for each is enough.
    private boolean[] cols, down, up;

    public List<List<String>> solveNQueens(int n) {
        cols = new boolean[n];
        down = new boolean[2 * n];
        up = new boolean[2 * n];
        place(0, n, new int[n]);
        return res;
    }
    //@ One row at a time :: Try each column. If it is free, mark all three lines, solve the next row and remove the marks again.
    private void place(int r, int n, int[] queen) {
        if (r == n) { save(queen); return; }
        for (int c = 0; c < n; c++) {
            if (cols[c] || down[r - c + n] || up[r + c]) continue;
            queen[r] = c;
            cols[c] = down[r - c + n] = up[r + c] = true;
            //~ "row " + r | "column " + c | Arrays.copyOf(queen, r + 1) | r == n - 1 ? "board found" : "next row"
            place(r + 1, n, queen);
            cols[c] = down[r - c + n] = up[r + c] = false;
        }
    }
    //@ Draw the board :: queen[r] is the column in row r. Turn it into text only at the end.
    private void save(int[] queen) {
        List<String> board = new ArrayList<>();
        for (int c : queen) board.add(".".repeat(c) + "Q" + ".".repeat(queen.length - c - 1));
        res.add(board);
    }
    //@end
}
DRY: row | queen in | columns so far | action
COST: O(n!) | O(n) besides the result

### 37 | Sudoku Solver | H | sudoku-solver
Q: Fill the empty cells of a sudoku. Each row, column and 3 × 3 box has every digit from 1 to 9 once.
IN: board = [[".",".",".","6","7","8","9","1","2"],["6","7","2","1","9","5","3","4","8"],["1","9","8","3","4","2","5","6","7"],[".",".","9","7","6","1","4","2","3"],["4","2","6","8","5","3","7","9","1"],["7","1","3","9","2","4","8","5","6"],["9","6","1","5","3","7","2","8","4"],["2","8","7","4","1","9","6","3","5"],[".","4","5","2","8","6","1","7","9"]]
OUT: [[5,3,4,6,7,8,9,1,2],[6,7,2,1,9,5,3,4,8],[1,9,8,3,4,2,5,6,7],[8,5,9,7,6,1,4,2,3],[4,2,6,8,5,3,7,9,1],[7,1,3,9,2,4,8,5,6],[9,6,1,5,3,7,2,8,4],[2,8,7,4,1,9,6,3,5],[3,4,5,2,8,6,1,7,9]]
USE: Backtracking cell by cell
WHY: Fill a board under rules. A digit that fits now can still be wrong later, so you must be able to take it back.
HOW:
- Find the next empty cell.
- Try each digit that is not in the row, the column or the box.
- If the rest can be solved, finished. If not, empty the cell and try the next digit.
CODE:
class Solution {
    public void solveSudoku(char[][] board) {
        solve(board, 0);
    }
    //@ Go through the cells :: Number the cells from 0 to 80. A filled cell is skipped. After cell 80 everything is solved.
    private boolean solve(char[][] board, int cell) {
        if (cell == 81) return true;
        int r = cell / 9, c = cell % 9;
        if (board[r][c] != '.') return solve(board, cell + 1);
        //@ Try, go deeper, undo :: The result true goes back through all calls, so the finished board stays as it is.
        for (char d = '1'; d <= '9'; d++) {
            if (!fits(board, r, c, d)) continue;
            board[r][c] = d;
            //~ r + ", " + c | d | "try"
            if (solve(board, cell + 1)) return true;
            board[r][c] = '.';
            //~ r + ", " + c | d | "wrong, undo"
        }
        return false;
    }
    //@ Does the digit fit? :: One loop checks nine cells of the row, the column and the box at the same time.
    private boolean fits(char[][] board, int r, int c, char d) {
        for (int i = 0; i < 9; i++)
            if (board[r][i] == d || board[i][c] == d || board[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] == d) return false;
        return true;
    }
    //@end
}
DRY: cell | digit | action
COST: O(9^empty cells) in the worst case | O(empty cells)

### 282 | Expression Add Operators | H | expression-add-operators
Q: Put +, − or × between the digits so that the result is the target. Return all ways. Several digits can form one number, but not with a zero in front.
IN: num = "123", target = 6
OUT: ["1+2+3","1*2*3"]
USE: Backtracking with the last part saved
WHY: "All ways" is backtracking. The hard part is ×, because it belongs to the number before it. If you know the last part, you can take it out of the sum and multiply it.
HOW:
- Choose the next number: 1 digit, 2 digits and so on.
- + and − add a new part to the sum.
- × takes the last part out and puts last × number in.
- At the end, compare with the target.
CODE:
class Solution {
    private final List<String> res = new ArrayList<>();

    public List<String> addOperators(String num, int target) {
        build(num, target, 0, "", 0, 0);
        return res;
    }
    private void build(String num, int target, int start, String text, long sum, long last) {
        //@ Finished :: All digits are used. Save the text if the sum is right.
        if (start == num.length()) {
            if (sum == target) res.add(text);
            //~ text | sum | last | sum == target ? "save" : "no"
            return;
        }
        //@ Choose the next number :: Take one or more digits. Stop after a single 0, because 05 is not allowed.
        for (int end = start + 1; end <= num.length(); end++) {
            if (end > start + 1 && num.charAt(start) == '0') break;
            long x = Long.parseLong(num.substring(start, end));
            //@ Choose the operator :: In 1 + 2 × 3, the sum before × is 3 and the last part is 2. So: 3 − 2 + 2 × 3 = 7.
            if (start == 0) {
                build(num, target, end, "" + x, x, x);
            } else {
                build(num, target, end, text + "+" + x, sum + x, x);
                build(num, target, end, text + "-" + x, sum - x, -x);
                build(num, target, end, text + "*" + x, sum - last + last * x, last * x);
            }
            //@end
        }
    }
}
DRY: text | result | last part | equal to target?
COST: O(4ⁿ × n) | O(n) besides the result

### knights-tour | The Knight's Tour | H | https://www.geeksforgeeks.org/problems/steps-by-knight/0
Q: A knight starts in the top left corner. Find a way that visits every cell of an n × n board exactly once. Write the step number in each cell.
IN: n = 5
OUT: [[1,22,11,16,7],[12,17,8,21,10],[25,2,23,6,15],[18,13,4,9,20],[3,24,19,14,5]]
USE: Backtracking, difficult cells first
WHY: Every cell once means: try, and go back if you are stuck. Simple backtracking is slow, so visit cells with few ways out first. Later they would be impossible to reach.
HOW:
- Write the step number in the cell.
- Collect all free cells you can jump to. Sort them by the number of their own free jumps.
- Try them in this order. If none works, empty the cell and go back.
CODE:
class Solution {
    private static final int[][] JUMPS = {{2, 1}, {1, 2}, {-1, 2}, {-2, 1}, {-2, -1}, {-1, -2}, {1, -2}, {2, -1}};

    public int[][] knightsTour(int n) {
        int[][] board = new int[n][n];
        return jump(board, 0, 0, 1) ? board : new int[0][];
    }
    //@ Try, go deeper, undo :: Step n × n means that every cell is filled. If all jumps fail, set the cell back to 0.
    private boolean jump(int[][] board, int r, int c, int step) {
        board[r][c] = step;
        if (step == board.length * board.length) return true;
        List<int[]> next = free(board, r, c);
        next.sort((a, b) -> Integer.compare(free(board, a[0], a[1]).size(), free(board, b[0], b[1]).size()));
        //~ step | r + ", " + c | next
        for (int[] p : next) if (jump(board, p[0], p[1], step + 1)) return true;
        board[r][c] = 0;
        return false;
    }
    //@ Free jumps :: Used for two things: where to go next, and how difficult a cell is. Few ways out means: go there early.
    private List<int[]> free(int[][] board, int r, int c) {
        List<int[]> res = new ArrayList<>();
        for (int[] j : JUMPS) {
            int x = r + j[0], y = c + j[1];
            if (x >= 0 && y >= 0 && x < board.length && y < board.length && board[x][y] == 0) res.add(new int[]{x, y});
        }
        return res;
    }
    //@end
}
DRY: step | cell | free jumps, fewest ways out first
COST: O(8^(n²)) in the worst case, close to O(n²) with this order | O(n²)
`);
