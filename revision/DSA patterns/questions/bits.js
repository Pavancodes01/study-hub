questions(String.raw`
### get-set-bit
A computer stores a number as a row of **bits**, so 0s and 1s. The bits are counted from the right, and the first one has the place 0. Do two things with the bit at place ~i~: **read** it, and return the number that you get when this bit is **set to 1**.
GET: ~n~, a number, and ~i~, the place of the bit.
RET: [the bit, the number with the bit set].
WHY: 5 is 101 in binary. The bit at place 1 is 0. If you set it, you get 111, and that is 7.
EX: n = 4, i = 2 => [1,4] :: 4 is 100. The bit at place 2 is already 1, so the number does not change.
MAX: Places 0 to 30.

### 231
Is a number a **power of two**? These are 1, 2, 4, 8, 16, 32 and so on.
- 0 and negative numbers are none.
- Can you do it without a loop?
GET: ~n~, a whole number.
RET: ~true~ or ~false~.
WHY: 16 = 2 · 2 · 2 · 2.
EX: n = 6 => false :: 6 lies between 4 and 8.
MAX: Any ~int~.

### 191
Count how many bits of a number are **1**.
GET: ~n~, a positive number.
RET: The number of 1 bits.
WHY: 11 is 1011 in binary. That has three 1s.
EX: n = 128 => 1 :: 128 is 10000000.
MAX: Any positive ~int~.

### 338
For **every number from 0 to ~n~**, count how many of its bits are 1. Return all counts.
- It should work in O(n), without counting each number from the start.
GET: ~n~, a number that is not negative.
RET: An array with n + 1 counts.
WHY: 0 = 0, 1 = 1, 2 = 10, 3 = 11, 4 = 100, 5 = 101. The counts are 0, 1, 1, 2, 1, 2.
EX: n = 2 => [0,1,1] :: 0, 1 and 10.
MAX: n up to 100,000.

### 190
A number has 32 bits. **Turn their order around**: the last bit becomes the first one, and so on. Return the new number.
GET: ~n~, a number with 32 bits.
RET: The number with the bits in reverse order.
WHY: 00000010100101000001111010011100 becomes 00111001011110000010100101000000, and that is 964176192.
EX: n = 2 => 1073741824 :: The only 1 stands at place 1 from the right. After that it stands at place 1 from the left, and that is 2^30.
MAX: Always exactly 32 bits, with the zeros in front.

### 136
In an array every number appears **twice**, except for one. Find that single number.
- It must work in O(n) and with constant extra memory. So no map and no set.
GET: ~nums~, an array of numbers.
RET: The number that appears only once.
WHY: 1 and 2 appear twice, the 4 only once.
EX: nums = [7] => 7 :: There is only one number.
MAX: 1 to 30,000 numbers.

### 137
In an array every number appears **three times**, except for one that appears once. Find it.
- It must work in O(n) and with constant extra memory.
GET: ~nums~, an array of numbers.
RET: The number that appears only once.
WHY: The 2 appears three times, the 3 only once.
EX: nums = [0,1,0,1,0,1,99] => 99 :: 0 and 1 appear three times each.
MAX: 1 to 30,000 numbers.

### 260
In an array every number appears twice, except for **two different numbers** that appear once each. Find both.
- The order of the two does not matter.
- It must work in O(n) and with constant extra memory.
GET: ~nums~, an array of numbers.
RET: The two single numbers.
WHY: 1 and 2 appear twice. 3 and 5 appear once.
EX: nums = [4,4,6,9] => [9,6] :: The 4 appears twice. 6 and 9 are left.
MAX: 2 to 30,000 numbers.

### 268
You get n different numbers from 0 to n. That range has n + 1 numbers, so **exactly one is missing**. Find it.
- Can you do it with constant extra memory?
GET: ~nums~, an array of n different numbers.
RET: The missing number.
WHY: There are 3 numbers, so the range is 0 to 3. The 2 is missing.
EX: nums = [0,1] => 2 :: The range is 0 to 2. The last number is missing.
MAX: 1 to 10,000 numbers.

### xor-range
XOR (written ~^~) compares two numbers bit by bit: equal bits give 0, different bits give 1. Combine **all numbers from ~left~ to ~right~** with XOR.
- Do it without a loop. There is a pattern that repeats every 4 numbers.
GET: ~left~ and ~right~.
RET: ~left ^ (left + 1) ^ … ^ right~
WHY: 3 ^ 4 = 7, 7 ^ 5 = 2, 2 ^ 6 = 4, 4 ^ 7 = 3.
EX: left = 5, right = 5 => 5 :: Only one number, so nothing is combined.
MAX: The range can have billions of numbers, so a loop would take too long.

### subsets-bitmask
You get different numbers. Return **all subsets**, from nothing to everything, but **without recursion**. The idea: count from 0 to 2^n - 1. Each bit of the counter says if one number is in the subset or not.
GET: ~nums~, an array of different numbers.
RET: A list of all subsets.
WHY: The counter 5 is 101 in binary. So it takes the first and the third number: [1,3].
EX: nums = [7] => [[],[7]] :: The counter is 0 (take nothing) and 1 (take the 7).
MAX: Up to about 20 numbers. That is already a million subsets.

### 421
Choose two numbers of an array and combine them with **XOR** (~^~): equal bits give 0, different bits give 1. What is the **largest** result?
GET: ~nums~, an array of numbers that are not negative.
RET: The largest XOR of two numbers.
WHY: 5 is 00101 and 25 is 11001. Together 11100, and that is 28.
EX: nums = [2,4] => 6 :: 010 ^ 100 = 110.
MAX: Up to 200,000 numbers. Trying all pairs is too slow.
`);
