questions(String.raw`
### 303
You get an array of numbers that never changes. After that, many questions come in. Each one asks: what is the **sum** of all numbers from place ~left~ to place ~right~?
Write a class that is created with the array once and then answers each question quickly.
- Both ends are included.
- The array does not change between the questions.
GET: ~nums~ when the object is created, then ~left~ and ~right~ for each question.
RET: ~sumRange(left, right)~ returns the sum of that part.
WHY: Places 0 to 2 hold -2, 0, 3, and their sum is 1. Places 2 to 5 hold 3, -5, 2, -1, and their sum is -1.
EX: nums = [4,6], sumRange(1,1), sumRange(0,1) => [6,10] :: A question may ask for a single number.
RUN: NumArray a = new NumArray(new int[]{4, 6}); return List.of(a.sumRange(1, 1), a.sumRange(0, 1));
MAX: Up to 10,000 numbers and 10,000 questions. Adding up each part from the start is a lot of repeated work.

### 560
Count how many groups of neighbours have a sum of **exactly** ~k~.
- A group is one or more numbers that stand directly next to each other.
- The numbers can be negative or zero. So the sum does not always grow when you add a number.
GET: ~nums~, an array of numbers, and ~k~.
RET: The count of groups with sum k.
WHY: 1 + 2 = 3, and the 3 alone is 3. That is 2 groups.
EX: nums = [1,-1,0], k = 0 => 3 :: The groups are [1,-1], [1,-1,0] and [0].
MAX: 1 to 20,000 numbers.

### 325
Find the **longest** group of neighbours with a sum of exactly ~k~ and return its length.
- The numbers can be negative.
- Return 0 if no group has this sum.
GET: ~nums~, an array of numbers, and ~k~.
RET: The length of the longest group, or 0.
WHY: 1 - 1 + 5 - 2 = 3 uses 4 numbers. The last 3 alone works too, but it is shorter.
EX: nums = [-2,-1,2,1], k = 1 => 2 :: -1 + 2 = 1 has length 2. The last 1 alone has only length 1.
MAX: 1 to 200,000 numbers.

### 724
Find the place in the array where the sum of all numbers to the **left** is the same as the sum of all numbers to the **right**.
- The number at that place belongs to neither side.
- If nothing stands on a side, its sum is 0. So the first or the last place can be the answer.
- If several places work, return the most left one. If none works, return -1.
GET: ~nums~, an array of numbers.
RET: The place, counted from 0, or -1.
WHY: Left of place 3 stand 1 + 7 + 3 = 11. Right of it stand 5 + 6 = 11.
EX: nums = [2,1,-1] => 0 :: Nothing stands to the left, so 0. To the right 1 + (-1) = 0.
MAX: 1 to 10,000 numbers, each from -1000 to 1000.

### 930
You get an array of only 0s and 1s and a goal. Count the groups of neighbours with a sum of exactly the goal. In other words: count the groups with exactly that many ones.
- Groups of the same content at different places count separately.
GET: ~nums~, an array of 0 and 1, and ~goal~.
RET: The count of such groups.
WHY: The groups with two ones are [1,0,1] at the start, [1,0,1,0], [0,1,0,1] and [1,0,1] at the end.
EX: nums = [0,0,0], goal = 0 => 6 :: Every group works: three of length 1, two of length 2 and one of length 3.
MAX: 1 to 30,000 numbers.

### 795
Count the groups of neighbours whose **largest** number lies between ~left~ and ~right~ (both included).
- Smaller numbers may be in the group. Only the largest one is checked.
GET: ~nums~, an array of numbers, and the limits ~left~ and ~right~.
RET: The count of such groups.
WHY: [2], [2,1] and [3] have the largest numbers 2, 2 and 3. The [1] alone is too small, and everything with the 4 is too large.
EX: nums = [1,1], left = 2, right = 3 => 0 :: The largest number is always 1, and that is below 2.
MAX: 1 to 100,000 numbers.

### 523
Is there a group of **at least two** neighbours whose sum is a **multiple of ~k~**?
- 0 is a multiple of every number, so a sum of 0 counts.
GET: ~nums~, an array of numbers that are not negative, and ~k~.
RET: ~true~ if there is such a group, else ~false~.
WHY: 2 + 4 = 6 is a multiple of 6, and the group has two numbers.
EX: nums = [6,1], k = 6 => false :: The 6 alone is a multiple, but one number is not enough. 6 + 1 = 7 is none.
MAX: 1 to 100,000 numbers.

### 1493
You get an array of 0s and 1s. You **must** remove exactly one element. After that, how long is the longest row of ones without a gap?
- If there is no row of ones, return 0.
- You have to remove something even if all numbers are 1.
GET: ~nums~, an array of 0 and 1.
RET: The length of the longest row of ones after one element is removed.
WHY: Remove the 0 at place 4. The three ones before it and the two ones after it join to 5.
EX: nums = [1,1,1] => 2 :: There is no 0, so you must give up a 1.
MAX: 1 to 100,000 numbers.

### 1524
Count the groups of neighbours with an **odd** sum.
- The count can get very large. So return the rest after dividing it by 1,000,000,007.
GET: ~arr~, an array of positive numbers.
RET: The count, modulo 1,000,000,007.
WHY: [1], [3] and [5] are odd, and so is [1,3,5] with 9. The groups [1,3] and [3,5] have even sums.
EX: arr = [2,4,6] => 0 :: Even numbers always add up to something even.
MAX: 1 to 100,000 numbers. That can be 5 billion groups, so you cannot look at each of them.

### longest-sum-at-most-k
You get an array of **positive** numbers. Find the longest group of neighbours with a sum of **at most** ~k~ and return its length.
- Return 0 if every single number is already too large.
GET: ~nums~, an array of positive numbers, and ~k~.
RET: The length of the longest such group.
WHY: 1 + 2 + 1 = 4 is at most 5 and has 3 numbers. All groups of 4 have a larger sum.
EX: nums = [6,7], k = 5 => 0 :: Both numbers are larger than 5.
MAX: The array can have 100,000 numbers.

### 238
You get an array. Build a new array in which each place holds the **product of all other numbers**, so everything except the number at that place.
- You may not use division.
- It should work in O(n), so without multiplying everything again for each place.
GET: ~nums~, an array of numbers.
RET: An array of the same length with the products.
WHY: Without the 1: 2 × 3 × 4 = 24. Without the 2: 1 × 3 × 4 = 12. Then 8 and 6.
EX: nums = [0,2,3] => [6,0,0] :: Only at the place of the 0 is the 0 left out. All other products contain it.
MAX: 2 to 100,000 numbers. All products fit into an ~int~.
`);
