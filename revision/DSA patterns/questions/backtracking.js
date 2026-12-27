questions(String.raw`
### factorial
The factorial of n, written ~n!~, is the product of all whole numbers from 1 to n. Calculate it with a method that **calls itself**.
- By definition 0! = 1.
GET: ~n~, a number that is not negative.
RET: n!
WHY: 5 · 4 · 3 · 2 · 1 = 120.
EX: n = 0 => 1 :: This is the point where the calls end.
MAX: Up to 20. 21! no longer fits into a ~long~.

### 50
Calculate x to the power of n, so x multiplied n times. ~n~ can also be **negative**: then it is 1 divided by x to the power of -n.
- Do not use the ready-made ~Math.pow~.
- Multiplying n times is too slow.
GET: ~x~, a decimal number, and ~n~, a whole number.
RET: x to the power of n.
WHY: 2 multiplied ten times is 1024.
EX: x = 2.0, n = -2 => 0.25 :: 1 / (2 · 2) = 0.25.
MAX: n can be between about -2 billion and 2 billion.

### hanoi
There are three pegs, A, B and C. On A lie ~n~ disks, the largest at the bottom and the smallest on top. Bring **all of them to C**.
- You may move only **one disk at a time**, always the top one.
- A larger disk may **never** lie on a smaller one.
GET: ~n~, the number of disks.
RET: The list of all moves, for example "A→C".
WHY: Three disks need 7 moves. The largest one is moved only once, in the middle: A→C.
EX: n = 2 => ["A→B","A→C","B→C"] :: The small one goes aside to B, the large one goes to C, and the small one follows.
MAX: It always takes 2^n - 1 moves. With 20 disks that is already more than a million.

### binary-strings
Return **all texts of length ~n~** that consist only of 0 and 1.
GET: ~n~, the length.
RET: A list of all texts.
WHY: Each of the two places can be 0 or 1, so there are 2 · 2 = 4 texts.
EX: n = 1 => ["0","1"] :: One place, two possibilities.
MAX: There are 2^n texts. With 20 places that is about a million.

### 78
You get different numbers. Return **all subsets**: every possible choice of them, from nothing to everything.
- The empty choice counts too.
- [1,2] and [2,1] are the same subset. The order of the result does not matter.
GET: ~nums~, an array of different numbers.
RET: A list of all subsets.
WHY: Each number is either in or not: 2 · 2 · 2 = 8 subsets.
EX: nums = [0] => [[],[0]] :: Take nothing, or take the 0.
MAX: Up to 10 numbers, so at most 1,024 subsets.

### 90
You get numbers, and some of them can be **equal**. Return all subsets, but each one **only once**.
- The empty choice counts too. The order of the result does not matter.
GET: ~nums~, an array of numbers.
RET: A list of all different subsets.
WHY: [1,2] could be made with the first or with the second 2. It is listed only once.
EX: nums = [5,5] => [[],[5],[5,5]] :: No 5, one 5 or both.
MAX: Up to 10 numbers.

### 77
Return all ways to choose ~k~ numbers from **1 to ~n~**.
- The order inside a choice does not matter: [1,2] and [2,1] are the same.
GET: ~n~ and ~k~.
RET: A list of all choices.
WHY: There are 6 pairs with the numbers 1 to 4.
EX: n = 3, k = 3 => [[1,2,3]] :: If you need all numbers, there is only one choice.
MAX: n up to 20.

### 39
You get different numbers and a target. Find all combinations that add up to the target. You may use **each number as often as you like**.
- The order does not matter: [2,2,3] and [3,2,2] are the same combination.
GET: ~candidates~, different positive numbers, and ~target~.
RET: A list of all combinations. It may be empty.
WHY: 2 + 2 + 3 = 7, and the 7 alone.
EX: candidates = [2], target = 1 => [] :: 2 is already too large.
MAX: Up to 30 numbers and a target of up to 40.

### 40
You get numbers and a target. Find all combinations that add up to the target. This time you may use **each place only once**, and the array can contain **equal numbers**.
- The result may not contain the same combination twice.
GET: ~candidates~, positive numbers, and ~target~.
RET: A list of all different combinations.
WHY: 1 + 2 + 2 = 5, and the 5 alone. The array has three 2s, but [1,2,2] is listed only once.
EX: candidates = [1,1], target = 1 => [[1]] :: You can take the first or the second 1, but that is the same combination.
MAX: Up to 100 numbers and a target of up to 30.

### 46
You get different numbers. Return **all orders** in which you can write them down.
GET: ~nums~, an array of different numbers.
RET: A list of all orders (permutations).
WHY: 3 choices for the first place, 2 for the second, 1 for the last: 6 orders.
EX: nums = [0,1] => [[0,1],[1,0]] :: Two numbers have two orders.
MAX: Up to 6 numbers. That gives at most 720 orders.

### 47
You get numbers, and some of them can be **equal**. Return all orders, but each **different** one only once.
GET: ~nums~, an array of numbers.
RET: A list of all different orders.
WHY: If you swap the two 1s, you see the same thing. So only 3 orders are left instead of 6.
EX: nums = [3,3] => [[3,3]] :: Both orders look the same.
MAX: Up to 8 numbers.

### 784
You get a text of letters and digits. Each **letter** may be written small or big. Return all texts that you can make in this way.
- Digits stay as they are.
GET: ~s~, a text.
RET: A list of all versions.
WHY: The a and the b each have 2 forms: 2 · 2 = 4 versions.
EX: s = "3z4" => ["3z4","3Z4"] :: There is only one letter, so two versions.
MAX: 1 to 12 characters.

### 17
On old phones each digit stands for several letters: 2 = abc, 3 = def, 4 = ghi, 5 = jkl, 6 = mno, 7 = pqrs, 8 = tuv, 9 = wxyz. Somebody presses some digits. Return **all letter combinations** that this could mean.
- The order of the result does not matter.
- For an empty input, return an empty list.
GET: ~digits~, a text of digits from 2 to 9.
RET: A list of all combinations.
WHY: 3 letters for the 2 and 3 letters for the 3 give 9 combinations.
EX: digits = "9" => ["w","x","y","z"] :: The 9 has four letters.
MAX: 0 to 4 digits.

### 22
You have ~n~ pairs of round brackets. Return **all correct ways** to write them down.
- Correct means: every bracket is closed, and none is closed before it was opened.
GET: ~n~, the number of pairs.
RET: A list of all correct texts.
WHY: With 3 pairs there are exactly 5 correct ways.
EX: n = 1 => ["()"] :: ")(" is not correct.
MAX: 1 to 8 pairs.

### 79
You get a board of letters and a word. Can you **spell the word on the board**? Go from letter to letter, up, down, left or right.
- You may not use the same cell twice.
GET: ~board~, a table of letters, and ~word~.
RET: ~true~ or ~false~.
WHY: A, B and C in the top row, then down to C, down to E and left to D.
EX: board = [["a","b"]], word = "aba" => false :: For the second a you would have to use the same cell again.
MAX: Up to 6 rows and 6 columns, words of up to 15 letters.

### 131
Cut a text into pieces so that **every piece is a palindrome** (it reads the same from both sides). Return **all ways** to do that.
- A single letter is always a palindrome. No letter may be left out.
GET: ~s~, a text of small letters.
RET: A list of all ways. Each way is a list of pieces.
WHY: "a" + "a" + "b", or "aa" + "b". "aab" as a whole is no palindrome.
EX: s = "aba" => [["a","b","a"],["aba"]] :: All single letters, or the whole text.
MAX: 1 to 16 letters.

### 93
An IP address has **four numbers from 0 to 255**, separated by dots, like 192.168.0.1. Somebody lost the dots. Return all correct addresses that the digits could mean.
- Use all digits, and do not change their order.
- A number has no zero in front: "0" is fine, "01" is not.
GET: ~s~, a text of digits.
RET: A list of all correct addresses.
WHY: 1.0.20.3 and 10.2.0.3 are correct. 1.02.0.3 is not, because of the zero in front of the 2.
EX: s = "0000" => ["0.0.0.0"] :: Each number can only be a single 0.
MAX: 1 to 20 digits.

### 401
A binary watch shows the hours (0 to 11) with **4 lights** (8, 4, 2, 1) and the minutes (0 to 59) with **6 lights** (32, 16, 8, 4, 2, 1). You add up the lights that are on. Return all times that are possible when exactly ~turnedOn~ lights are on.
- The hour has no zero in front: "1:00". The minutes always have two digits: "10:02".
GET: ~turnedOn~, the number of lights that are on.
RET: A list of all possible times, in any order.
WHY: With one light it is either a minute light (hour 0) or an hour light (minute 00). 6 + 4 = 10 times.
EX: turnedOn = 9 => [] :: With 9 of 10 lights the hour would be too large or the minutes would be 60 or more.
MAX: 0 to 10 lights.

### 473
You get matchsticks of different lengths. Can you lay a **square** with them so that **every** matchstick is used?
- You may not break a matchstick. You may put several in a row for one side.
GET: ~matchsticks~, the lengths.
RET: ~true~ or ~false~.
WHY: All together have length 8, so each side needs 2. Three sides are single sticks, and the last one is 1 + 1.
EX: matchsticks = [3,3,3,3,4] => false :: All together have length 16, so each side needs 4. The four sticks with 3 fit nowhere.
MAX: Up to 15 matchsticks.

### rat-in-a-maze
A rat stands in the top left corner of a square maze and wants to go to the bottom right one. It can walk over cells with **1**, but not over cells with 0. Return **all ways** as texts of the letters D (down), L (left), R (right) and U (up).
- On one way, no cell may be used twice.
- Return an empty list if there is no way.
GET: ~maze~, a table of n × n cells with 0 and 1.
RET: A list of all ways, in alphabetical order.
WHY: Both ways begin with D. One goes down once more first, the other one goes right first.
EX: maze = [[1,0],[0,1]] => [] :: Both neighbours of the start are blocked.
MAX: Only for small mazes, because the number of ways grows very fast.

### 51
Put ~n~ queens on an n × n chess board so that **no queen can take another one**. A queen moves any distance in her row, in her column and on both diagonals. Return **all solutions**.
- A solution is a list of rows. "Q" is a queen and "." an empty cell.
GET: ~n~, the size of the board.
RET: A list of all solutions.
WHY: For 4 queens there are exactly two solutions. They are mirror images of each other.
EX: n = 2 => [] :: On such a small board two queens can always take each other.
MAX: 1 to 9.

### 37
Fill in a **Sudoku**. In the end each of the digits 1 to 9 must appear exactly once in **every row**, in **every column** and in **each of the nine 3 × 3 boxes**.
- Empty cells are marked with ".".
- There is exactly one solution.
GET: ~board~, a table of 9 × 9 characters.
RET: Nothing. The board itself is filled in.
WHY: In the first row 3, 4 and 5 are missing. The columns and boxes decide which one goes where: 5, 3, 4.
EX: first row [".",3,4,6,7,8,9,1,2], all other rows complete => [5,3,4,6,7,8,9,1,2] :: Only the 5 is missing in the row.
RUN: String[] r = {".34678912", "672195348", "198342567", "859761423", "426853791", "713924856", "961537284", "287419635", "345286179"}; char[][] b = new char[9][]; for (int i = 0; i < 9; i++) b[i] = r[i].toCharArray(); new Solution().solveSudoku(b); return b[0];
MAX: The board always has 9 × 9 cells.

### 282
You get a text of digits and a target. Put ~+~, ~-~ or ~*~ between the digits so that the result is exactly the target. Return all ways.
- You may also put nothing between two digits. Then they form one number: 1 and 2 become 12.
- A number has no zero in front: "05" is not allowed.
- Multiplication comes first, as always.
GET: ~num~, a text of digits, and ~target~.
RET: A list of all expressions.
WHY: 1 + 2 + 3 = 6 and 1 · 2 · 3 = 6.
EX: num = "105", target = 5 => ["1*0+5","10-5"] :: 0 + 5 = 5, and 10 - 5 = 5. "1*05" is not allowed.
MAX: 1 to 10 digits.

### knights-tour
A knight stands in the top left corner of an n × n board. He moves as in chess: two cells in one direction and one to the side. Find a way on which he visits **every cell exactly once**. Write into each cell the number of the step in which he gets there.
- The start gets the number 1.
GET: ~n~, the size of the board.
RET: The board with the step numbers.
WHY: The knight starts at 1, jumps to 2, then to 3, and so on, up to 25. No cell is left out.
EX: n = 1 => [[1]] :: There is only one cell.
MAX: There is no way for n = 2, 3 and 4. Large boards need a clever order of the moves.
`);
