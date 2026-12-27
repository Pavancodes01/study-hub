questions(String.raw`
### 1
You get an array of numbers and a target. Find the **two numbers that add up to the target** and return their places.
- There is exactly one solution.
- You may not use the same place twice.
- The array is **not sorted**. The order of the two places in the answer does not matter.
GET: ~nums~, an array of numbers, and ~target~.
RET: The two places, counted from 0.
WHY: 2 + 4 = 6, and they stand at places 1 and 2. 3 + 3 is not allowed, because there is only one 3.
EX: nums = [3,3], target = 6 => [0,1] :: Here the 3 is there twice, at two different places. That is allowed.
MAX: 2 to 10,000 numbers. Comparing all pairs works, but can you do better than O(n²)?

### 217
Does any number appear **more than once** in the array?
GET: ~nums~, an array of numbers.
RET: ~true~ if some number appears at least twice, ~false~ if all are different.
WHY: The 1 stands at the start and at the end.
EX: nums = [1,2,3,4] => false :: All numbers are different.
MAX: 1 to 100,000 numbers.

### 242
Two words are anagrams if they use **the same letters, each the same number of times**, in any order. Check if two words are anagrams.
GET: ~s~ and ~t~, two texts of small letters.
RET: ~true~ or ~false~.
WHY: Both have three a, one n, one g, one r and one m.
EX: s = "rat", t = "car" => false :: The t is missing in "car", and the c is missing in "rat".
MAX: 1 to 50,000 letters. Words of different length are never anagrams.

### 49
You get a list of words. Put words that are **anagrams of each other** into the same group. Anagrams use the same letters, each the same number of times.
- The order of the groups and the order inside a group do not matter.
GET: ~strs~, a list of words with small letters.
RET: A list of groups.
WHY: "eat", "tea" and "ate" share their letters. So do "tan" and "nat". "bat" has no partner and is a group of its own.
EX: strs = ["a"] => [["a"]] :: One word is one group.
MAX: 1 to 10,000 words, each up to 100 letters long.

### 205
Two texts are isomorphic if you can turn the first into the second by **replacing letters**. Each letter always gets the same replacement, and two different letters never get the same one.
- A letter may be replaced by itself.
- The order of the letters stays.
GET: ~s~ and ~t~, two texts of the same length.
RET: ~true~ or ~false~.
WHY: p becomes t, a becomes i, e becomes l, r becomes e. Both p become t, so it fits.
EX: s = "foo", t = "bar" => false :: The o would have to become a and r at the same time.
MAX: 1 to 50,000 characters.

### 290
You get a pattern of letters and a text of words. Check if the words follow the pattern: each letter stands for **exactly one word**, and each word for exactly one letter.
GET: ~pattern~, for example "abba", and ~s~, words separated by spaces.
RET: ~true~ or ~false~.
WHY: a stands for dog and b for cat. "dog cat cat dog" fits "abba".
EX: pattern = "aa", s = "dog cat" => false :: The a would have to stand for two different words.
MAX: The pattern has 1 to 300 letters, the text up to 3,000 characters.

### 128
You get an **unsorted** array. Find the longest chain of numbers that follow each other, like 4, 5, 6, 7. Return its length.
- The numbers of the chain may stand anywhere in the array.
- Repeated numbers count only once.
- It must work in O(n), so sorting is not allowed.
GET: ~nums~, an array of numbers.
RET: The length of the longest chain.
WHY: 1, 2, 3 and 4 are all in the array. 5 and 0 are not, so the chain has length 4.
EX: nums = [1,2,0,1] => 3 :: 0, 1, 2. The second 1 does not make the chain longer.
MAX: 0 to 100,000 numbers.

### 169
One number appears **more than half of the time** in the array. Find it.
- You can be sure that such a number exists.
- Can you do it with constant extra memory?
GET: ~nums~, an array of numbers.
RET: The number that appears more than n / 2 times.
WHY: The array has 7 numbers, and the 2 appears 4 times.
EX: nums = [3,2,3] => 3 :: 2 of 3 numbers are a 3.
MAX: 1 to 50,000 numbers.

### 1207
Count how often each number appears. Are all these counts **different**?
GET: ~arr~, an array of numbers.
RET: ~true~ if no two numbers appear equally often, else ~false~.
WHY: The 1 appears 3 times, the 2 twice and the 3 once. The counts 3, 2 and 1 are all different.
EX: arr = [1,2] => false :: Both appear once.
MAX: 1 to 1,000 numbers.

### 387
Find the first letter of a text that appears **only once in the whole text**. Return its place, or -1 if every letter repeats.
GET: ~s~, a text of small letters.
RET: The place of that letter, counted from 0, or -1.
WHY: The l comes again and so does the o. The v at place 2 is the first letter that never comes back.
EX: s = "aabb" => -1 :: Every letter is there twice.
MAX: 1 to 100,000 letters.

### 2131
You get a list of words with **two letters** each. Choose some of them and put them one after another, in any order, so that the result is a **palindrome** (it reads the same from both sides). How long can it get?
- Each word can be used at most once. A word that is in the list twice can be used twice.
- Return 0 if no palindrome is possible.
GET: ~words~, a list of words with two small letters.
RET: The length of the longest palindrome.
WHY: "lc" + "gg" + "cl" gives "lcggcl" with 6 letters. "gg" can stand in the middle, because it is a palindrome itself.
EX: words = ["ab","ty","yt","lc","cl","ab"] => 8 :: "ty" + "lc" + "cl" + "yt". There is no "ba", so "ab" cannot be used.
MAX: 1 to 100,000 words.

### 442
You get an array of n numbers, each between 1 and n. Each number appears **once or twice**. Return all numbers that appear twice.
- It must work in O(n) and with constant extra memory (the result does not count).
GET: ~nums~, with n numbers from 1 to n.
RET: A list of all numbers that appear twice.
WHY: The 2 and the 3 are there twice.
EX: nums = [1,1,2] => [1] :: Only the 1 is repeated.
MAX: 1 to 100,000 numbers.

### 652
You get a binary tree. Find all subtrees that appear **more than once**. Two subtrees are equal if they have the same shape and the same values.
- A subtree is a node together with everything below it.
- Report each kind only once, even if it appears three times. Return the top node of any one of them.
GET: ~root~, the top of the tree.
RET: A list with one node per repeated subtree.
WHY: The leaf 4 appears three times. The node 2 with a left child 4 appears twice.
EX: root = [2,1,1] => [1] :: Both leaves are a 1.
MAX: 1 to 5,000 nodes.

### 314
You get a binary tree. Imagine columns: the root stands in column 0, a left child is one column to the **left** of its parent, a right child one column to the **right**. Return the values column by column, from left to right.
- Inside a column, go from top to bottom.
- Two nodes in the same row and column: the left one comes first.
GET: ~root~, the top of the tree.
RET: One list per column.
WHY: 9 is in column -1. 3 and 15 are both in column 0, because 15 is the left child of a right child. 20 is in column 1 and 7 in column 2.
EX: root = [1,2,3,4,5,6] => [[4],[2],[1,5,6],[3]] :: 1, 5 and 6 share the middle column. The 5 comes before the 6, because it stands further left.
MAX: 0 to 100 nodes.

### 146
Build a cache that can hold only a fixed number of entries. When it is full and a new key comes in, throw out the key that was **not used for the longest time** (LRU: least recently used).
~get(key)~ returns the value, or -1 if the key is not there. ~put(key, value)~ adds the key or changes its value.
- Both get and put count as "used".
- Both must work in O(1).
GET: ~capacity~ when the cache is created, then calls of ~get~ and ~put~.
RET: ~get~ returns the value or -1. ~put~ returns nothing.
WHY: get(1) makes key 1 fresh, so put(3,3) throws out key 2, and get(2) gives -1. Then put(4,4) throws out key 1. Keys 3 and 4 are left.
EX: capacity 1: put(1,1), put(2,2), get(1), get(2) => [-1,2] :: There is room for one key only, so key 2 pushes out key 1.
RUN: LRUCache c = new LRUCache(1); c.put(1, 1); c.put(2, 2); return List.of(c.get(1), c.get(2));
MAX: Capacity up to 3,000 and up to 200,000 calls.

### 12
Write a number in **Roman numerals**. The signs are I = 1, V = 5, X = 10, L = 50, C = 100, D = 500 and M = 1000.
- Normally the signs go from large to small and are added: VI = 6.
- Six cases put a smaller sign **in front**, and it is subtracted: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900.
GET: ~num~, a whole number.
RET: The Roman numeral as text.
WHY: M = 1000, CM = 900, XC = 90, IV = 4. Together 1994.
EX: num = 58 => "LVIII" :: L = 50, V = 5, III = 3. No subtraction is needed.
MAX: 1 to 3999.

### 13
Turn a **Roman numeral** into a normal number. The signs are I = 1, V = 5, X = 10, L = 50, C = 100, D = 500 and M = 1000.
- Normally all signs are added.
- If a smaller sign stands directly before a larger one, it is **subtracted**: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900.
GET: ~s~, a correct Roman numeral.
RET: The number.
WHY: M = 1000, CM = 900, XC = 90, IV = 4. Together 1994.
EX: s = "LVIII" => 58 :: 50 + 5 + 1 + 1 + 1. Everything is added.
MAX: The numeral stands for a number from 1 to 3999.

### 14
Find the longest beginning that **all words** share.
- Return an empty text if they share nothing.
GET: ~strs~, a list of words.
RET: The shared beginning.
WHY: All three start with "fl". The third letter is o, o and i, so it ends there.
EX: strs = ["dog","racecar","car"] => "" :: Already the first letters differ.
MAX: 1 to 200 words, each up to 200 letters long.

### 28
Look for a small text inside a larger one. Return the place where it begins for the **first time**, or -1 if it is not there.
- This is what ~indexOf~ does in Java. Here you write it yourself.
GET: ~haystack~, the text to look in, and ~needle~, the text to look for.
RET: The first place, counted from 0, or -1.
WHY: "ll" begins at the third letter of "hello", so at place 2.
EX: haystack = "leetcode", needle = "leeto" => -1 :: "leet" fits, but then comes a c and not an o.
MAX: Each text has 1 to 10,000 letters.
`);
