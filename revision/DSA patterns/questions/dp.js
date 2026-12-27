questions(String.raw`
### 509
The Fibonacci numbers begin with 0 and 1. Every further number is the **sum of the two before it**: 0, 1, 1, 2, 3, 5, 8, 13 and so on. Return the number at place ~n~.
GET: ~n~, the place, counted from 0.
RET: The Fibonacci number at this place.
WHY: Place 6 is 3 + 5 = 8.
EX: n = 1 => 1 :: The first two numbers are given: place 0 is 0 and place 1 is 1.
MAX: 0 to 30.

### 70
You climb a staircase with ~n~ steps. Each time you can take **1 step or 2 steps**. In how many **different ways** can you reach the top?
- The order counts: "1, 2" and "2, 1" are two ways.
GET: ~n~, the number of steps.
RET: The number of ways.
WHY: The last move comes from step 4 (5 ways) or from step 3 (3 ways). Together 8.
EX: n = 2 => 2 :: 1 + 1, or 2 at once.
MAX: 1 to 45. The largest result just fits into an ~int~.

### 746
Every step of a staircase has a price. When you have paid for a step, you may go up **1 or 2 steps**. You may begin on step 0 or on step 1. How little can you pay to get to the top?
- The top is **behind** the last step.
GET: ~cost~, the price of each step.
RET: The smallest total price.
WHY: Begin on step 1, pay 15 and go up 2 steps. That is already the top.
EX: cost = [5,3] => 3 :: Begin on step 1, pay 3 and go up one step.
MAX: 2 to 1,000 steps.

### 198
Houses stand in a row, and in each one there is some money. You are a thief, but if you rob **two neighbouring houses** in the same night, the alarm goes off. How much can you take at most?
GET: ~nums~, the money in each house.
RET: The largest amount without an alarm.
WHY: Take 2 + 9 + 1 = 12. No two of these houses are neighbours.
EX: nums = [2,1,1,2] => 4 :: Take the first and the last one. Always taking every second house would give only 3.
MAX: 1 to 100 houses.

### 213
Houses stand in a **circle**, and in each one there is some money. If you rob two neighbouring houses in the same night, the alarm goes off. The first and the last house are **neighbours too**. How much can you take at most?
GET: ~nums~, the money in each house.
RET: The largest amount without an alarm.
WHY: The first and the last house (2 + 2) are neighbours. So the 3 alone is the best.
EX: nums = [1,2,3,1] => 4 :: Take the first and the third one: 1 + 3.
MAX: 1 to 100 houses.

### 91
A text was turned into digits: A = 1, B = 2, up to Z = 26. All digits were written one after another without spaces. In **how many ways** can you read the digits as letters again?
- A 0 alone stands for no letter. "06" does not count as 6.
- Return 0 if there is no way at all.
GET: ~s~, a text of digits.
RET: The number of ways.
WHY: 2 2 6 is BBF, 22 6 is VF, and 2 26 is BZ. That is 3 ways.
EX: s = "06" => 0 :: No letter begins with 0.
MAX: 1 to 100 digits.

### 53
Find the group of neighbours with the **largest sum** and return that sum.
- The group must have at least one number.
- The numbers can be negative.
GET: ~nums~, an array of numbers.
RET: The largest sum.
WHY: 4 - 1 + 2 + 1 = 6. The -1 in the middle is worth it, because more comes after it.
EX: nums = [-3,-1] => -1 :: All numbers are negative. One must be taken, so take the largest.
MAX: 1 to 100,000 numbers.

### 152
Find the group of neighbours with the **largest product** (all numbers multiplied) and return that product.
- The group must have at least one number.
- Two negative numbers give a positive product. A 0 makes everything 0.
GET: ~nums~, an array of numbers.
RET: The largest product.
WHY: 2 · 3 · (-2) · 4 · (-1) = 48. The two minus signs cancel each other out.
EX: nums = [-2,0,-1] => 0 :: The 0 separates the two negative numbers. So 0 is the best.
MAX: 1 to 20,000 numbers. All products fit into an ~int~.

### 300
Remove some numbers from an array, or none, **without changing the order** of the others. The rest should go **strictly up**. How long can it be at most?
- Such a rest is called a subsequence. The numbers do not have to be neighbours.
- Equal numbers do not count as going up.
GET: ~nums~, an array of numbers.
RET: The length of the longest rising subsequence.
WHY: 2, 3, 7, 101 goes up and has 4 numbers. 2, 5, 7, 18 works too.
EX: nums = [7,7,7] => 1 :: Equal numbers do not go up, so only one is left.
MAX: 1 to 2,500 numbers. Can you also do it in O(n log n)?

### 322
You have coins of certain values, and as many of each as you like. Pay an amount **exactly**, with **as few coins as possible**. How many do you need?
- Return -1 if it cannot be paid exactly.
GET: ~coins~, the values, and ~amount~.
RET: The smallest number of coins, or -1.
WHY: 5 + 5 + 1 = 11. That is 3 coins.
EX: coins = [2], amount = 3 => -1 :: With coins of 2 you can only pay even amounts.
MAX: Up to 12 kinds of coins and an amount of up to 10,000.

### 377
You get different positive numbers and a target. In how many ways can you add them up to the target? You may use each number as often as you like, and a **different order counts as a different way**.
- So 1 + 1 + 2 and 2 + 1 + 1 are two ways.
GET: ~nums~, different positive numbers, and ~target~.
RET: The number of ways.
WHY: 1+1+1+1, 1+1+2, 1+2+1, 2+1+1, 2+2, 1+3 and 3+1. That is 7.
EX: nums = [9], target = 3 => 0 :: 9 is already too large.
MAX: Up to 200 numbers and a target of up to 1,000.

### 139
You get a text without spaces and a dictionary. Can you cut the text into pieces so that **every piece is a word of the dictionary**?
- You may use a word several times.
- No letter may be left over.
GET: ~s~, the text, and ~wordDict~, the list of words.
RET: ~true~ or ~false~.
WHY: "leet" + "code".
EX: s = "cars", wordDict = ["car","ca","rs"] => true :: "car" leaves an s, and that is no word. But "ca" + "rs" works.
MAX: The text has up to 300 letters, the dictionary up to 1,000 words.

### 62
A robot stands in the top left corner of a grid. It can only go **right or down**. In how many different ways can it reach the bottom right corner?
GET: ~m~ rows and ~n~ columns.
RET: The number of ways.
WHY: Every way has 3 steps right and 2 steps down. There are 10 different orders for them.
EX: m = 1, n = 5 => 1 :: With one row the robot can only go right.
MAX: Up to 100 rows and columns. The result fits into an ~int~.

### 64
You get a grid of numbers. Go from the top left to the bottom right, only **right or down**. Add up all numbers on your way, with the start and the end. What is the **smallest** possible sum?
GET: ~grid~, a table of numbers that are not negative.
RET: The smallest sum.
WHY: 1 → 3 → 1 → 1 → 1 gives 7.
EX: grid = [[1,2,3],[4,5,6]] => 12 :: 1 + 2 + 3 + 6.
MAX: Up to 200 rows and 200 columns.

### 1143
You get two texts. Remove some letters from each of them, or none, so that **the same text** is left of both. The order stays. How long can this common rest be at most?
- The letters do not have to stand next to each other.
- Return 0 if they have nothing in common.
GET: ~text1~ and ~text2~.
RET: The length of the longest common subsequence.
WHY: Remove b and d from "abcde", and "ace" is left. That is the whole second text.
EX: text1 = "abc", text2 = "def" => 0 :: They share no letter.
MAX: 1 to 1,000 letters each.

### 516
Remove some letters of a text, or none, so that the rest is a **palindrome** (it reads the same from both sides). The order stays. How long can the rest be at most?
- The letters that are left do not have to be neighbours in the old text.
GET: ~s~, a text of small letters.
RET: The length of the longest such rest.
WHY: Remove the a, and "bbbb" is left.
EX: s = "cbbd" => 2 :: Only "bb" is left.
MAX: 1 to 1,000 letters.

### 5
Find the longest part of a text, **without gaps**, that is a palindrome (it reads the same from both sides). Return the part itself.
- If several are equally long, any one is right.
GET: ~s~, a text.
RET: The longest such part.
WHY: "bab" reads the same from both sides. "aba" would also be right.
EX: s = "cbbd" => "bb" :: The middle can also lie between two letters.
MAX: 1 to 1,000 characters.

### 647
Count all parts of a text, **without gaps**, that are palindromes (they read the same from both sides).
- Every single letter is a palindrome.
- Equal parts at different places count separately.
GET: ~s~, a text of small letters.
RET: The count.
WHY: "a" three times, "aa" twice and "aaa" once. Together 6.
EX: s = "abc" => 3 :: Only the three single letters.
MAX: 1 to 1,000 letters.

### 718
You get two arrays. Find the longest group of neighbours that appears **in both**. Return its length.
- The numbers must stand directly next to each other, in the same order.
GET: ~nums1~ and ~nums2~.
RET: The length of the longest common part.
WHY: 3, 2, 1 stands at the end of the first and at the start of the second array.
EX: nums1 = [0,0,0], nums2 = [0,0] => 2 :: More than two zeros in a row are not in the second array.
MAX: 1 to 1,000 numbers each.

### 72
Turn one word into another. In each step you may do one of three things: **insert** a letter, **delete** a letter or **replace** a letter. How many steps do you need at least?
GET: ~word1~ and ~word2~. They may be empty.
RET: The smallest number of steps.
WHY: horse → rorse (replace the h) → rose (delete an r) → ros (delete the e).
EX: word1 = "", word2 = "abc" => 3 :: Insert three letters.
MAX: 0 to 500 letters each.

### knapsack-01
You have a bag that can carry only a certain weight, and items with a weight and a value. Fill the bag so that the value is as large as possible. You take an item **completely or not at all**, and each one only once.
GET: ~weights~, ~values~ and ~capacity~, the weight that the bag can carry.
RET: The largest total value.
WHY: The items with weights 1 and 3 fit together exactly: 15 + 20 = 35. The one with weight 4 alone gives only 30.
EX: weights = [5], values = [10], capacity = 4 => 0 :: The only item is too heavy.
MAX: O(n · capacity). With 30 items there are already a billion combinations, so you cannot try them all.

### 416
Can you split an array into **two groups with the same sum**? Every number must be in exactly one group.
- The groups may have different sizes.
GET: ~nums~, an array of positive numbers.
RET: ~true~ or ~false~.
WHY: 1 + 5 + 5 = 11, and the other group is the 11 alone.
EX: nums = [1,2,3,5] => false :: The total is 11. An odd number cannot be split into two equal sums.
MAX: Up to 200 numbers, each up to 100.

### 494
Write a **plus or a minus in front of every number** and add everything up. In how many ways do you get exactly the target?
GET: ~nums~, an array of numbers that are not negative, and ~target~.
RET: The number of ways.
WHY: Exactly one of the five 1s must get a minus: 4 - 1 = 3. There are 5 choices for it.
EX: nums = [1,2], target = 3 => 1 :: Only +1 +2 works.
MAX: Up to 20 numbers with a total of up to 1,000.

### 174
A knight wants to save a princess. He starts in the top left room and goes only **right or down** to the bottom right one. In each room he **loses health** (negative number) or **gains health** (positive number). If his health ever falls to 0 or below, he dies at once. How much health does he need at the start, at least?
- The first and the last room count too.
GET: ~dungeon~, a table of numbers.
RET: The smallest start value. It is at least 1.
WHY: With 7 he goes right, right, down, down and has 5, 2, 5, 6 and at the end 1.
EX: dungeon = [[0]] => 1 :: Nothing happens, but he must always have at least 1.
MAX: Up to 200 rows and 200 columns.

### 1463
Two robots collect cherries on a grid. One starts in the **top left**, the other in the **top right**. In each step both go **one row down**, either straight or diagonally to the left or right. They collect all cherries on their cells. How many can they collect together?
- If both stand on the same cell, its cherries count only **once**.
- They may not leave the grid.
GET: ~grid~, a table with the number of cherries.
RET: The largest total.
WHY: Robot 1 collects 3 + 2 + 5 + 2 = 12, and robot 2 collects 1 + 5 + 5 + 1 = 12. Together 24.
EX: grid = [[1,0,0],[0,9,0]] => 10 :: 1 at the start, and the 9 counts only once, even if both robots go there.
MAX: Up to 70 rows and 70 columns.

### 132
Cut a text into pieces so that **every piece is a palindrome** (it reads the same from both sides). How many cuts do you need at least?
- A single letter is always a palindrome.
GET: ~s~, a text of small letters.
RET: The smallest number of cuts.
WHY: "a" + "aba" + "c" needs 2 cuts.
EX: s = "aba" => 0 :: The whole text is already a palindrome.
MAX: 1 to 2,000 letters.
`);
