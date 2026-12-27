questions(String.raw`
### max-sum-k
You get an array of numbers and a size ~k~. Look at every group of ~k~ numbers that stand **directly next to each other**. Which group has the largest sum? Return that sum.
GET: ~nums~, an array of numbers, and ~k~.
RET: The largest sum of k neighbours.
WHY: The groups of 3 have the sums 8, 7, 9 and 6. The largest one is 5 + 1 + 3 = 9.
EX: nums = [4,4,4], k = 3 => 12 :: There is only one group of 3.
MAX: The array can have 100,000 numbers. Adding up each group from the start is slow when k is large.

### 643
You get an array of numbers and a size ~k~. Look at every group of ~k~ numbers that stand directly next to each other and find the largest **average**.
- The average is the sum divided by k.
- The numbers can be negative.
GET: ~nums~, an array of numbers, and ~k~.
RET: The largest average, as a decimal number.
WHY: 12 + (-5) + (-6) + 50 = 51, and 51 / 4 = 12.75. No other 4 neighbours are better.
EX: nums = [5], k = 1 => 5.0 :: One number is its own average.
MAX: 1 to 100,000 numbers.

### 209
You get an array of **positive** numbers and a target. Find the **shortest** group of neighbours with a sum of **at least** the target. Return its length.
- Return 0 if even the whole array is too small.
GET: ~target~ and ~nums~, an array of positive numbers.
RET: The length of the shortest group, or 0.
WHY: 4 + 3 = 7 needs only 2 numbers. No single number reaches 7.
EX: target = 11, nums = [1,1,1,1] => 0 :: All numbers together are only 4.
MAX: 1 to 100,000 numbers. The target can be 1 billion.

### 713
You get an array of **positive** numbers and a limit ~k~. Count how many groups of neighbours have a **product** (all numbers multiplied) that is **smaller** than ~k~.
- A single number is a group too.
- The product must be really smaller. Equal to ~k~ does not count.
GET: ~nums~, an array of positive numbers, and ~k~.
RET: The count of such groups.
WHY: The 8 groups are [10], [5], [2], [6], [10,5], [5,2], [2,6] and [5,2,6]. The group [10,5,2] gives exactly 100 and does not count.
EX: nums = [1,2,3], k = 0 => 0 :: Every product is at least 1, so nothing is below 0.
MAX: 1 to 30,000 numbers from 1 to 1000.

### 3
You get a text. Find the longest part of it, without gaps, in which **no character appears twice**. Return its length.
- A part without gaps is called a substring. "wke" is a substring of "pwwkew", but "pwke" is not.
GET: ~s~, a text of letters, digits, signs and spaces.
RET: The length of the longest such part.
WHY: "abc" has 3 different letters. Every part of length 4 contains some letter twice.
EX: s = "pwwkew" => 3 :: "wke" is the longest. "pw" ends because the w comes twice.
MAX: 0 to 50,000 characters.

### 567
You get two texts. Check if the second text contains the letters of the first one **directly next to each other, in any order**.
In other words: is some rearrangement of ~s1~ a part of ~s2~ without gaps?
GET: ~s1~, the letters to look for, and ~s2~, the text to look in.
RET: ~true~ or ~false~.
WHY: "ba" is a rearrangement of "ab", and it stands in "eid**ba**ooo".
EX: s1 = "ab", s2 = "eidboaoo" => false :: There is a b and an a, but an o stands between them.
MAX: Each text has 1 to 10,000 small letters. Trying out all rearrangements is impossible.

### 438
An anagram uses the same letters, each the same number of times, in any order. Find **all places** in ~s~ where an anagram of ~p~ begins.
- The places are counted from 0 and may overlap.
GET: ~s~, the text to look in, and ~p~, the pattern.
RET: A list of all start places.
WHY: "cba" at place 0 and "bac" at place 6 both consist of a, b and c.
EX: s = "abab", p = "ab" => [0,1,2] :: "ab", "ba", "ab". They overlap, and all of them count.
MAX: Each text has 1 to 30,000 small letters.

### 239
A window of size ~k~ slides over an array from left to right, one place at a time. At each stop you see ~k~ numbers. Write down the **largest** of them.
GET: ~nums~, an array of numbers, and the window size ~k~.
RET: One number per stop, so n - k + 1 numbers in total.
WHY: The first window is 1, 3, -1 with the largest number 3. The next is 3, -1, -3, again 3. Then 5, 5, 6, 7.
EX: nums = [9,8,7], k = 2 => [9,8] :: The numbers only go down, so the left one is always the largest.
MAX: 1 to 100,000 numbers. Searching all k numbers at each stop is too slow.

### 424
You get a text of capital letters. You may **replace up to ~k~ letters** by any other letter. What is the longest part, without gaps, in which all letters are the same after that?
GET: ~s~, a text of capital letters, and ~k~.
RET: The length of the longest such part.
WHY: Take the first four letters, "AABA", and replace the B by A. That gives four A in a row. Every part of length 5 would need two changes.
EX: s = "ABAB", k = 2 => 4 :: Change both A to B, and the whole text is the same letter.
MAX: 1 to 100,000 letters.

### 1248
Count the groups of neighbours that contain **exactly ~k~ odd numbers**. Such a group is called nice.
- Even numbers may be in the group as well, as many as you like.
GET: ~nums~, an array of positive numbers, and ~k~.
RET: The count of nice groups.
WHY: With 3 odd numbers: [1,1,2,1] and [1,2,1,1]. The whole array has 4 odd numbers, which is too many.
EX: nums = [2,4,6], k = 1 => 0 :: There is no odd number at all.
MAX: 1 to 50,000 numbers.

### 340
You get a text. Find the longest part, without gaps, that contains **at most ~k~ different** characters. Return its length.
- Each character may appear as often as it likes. Only the count of different ones matters.
GET: ~s~, a text, and ~k~.
RET: The length of the longest such part.
WHY: "ece" has only e and c. One more letter to the right would add the b as a third one.
EX: s = "aa", k = 1 => 2 :: The whole text has one kind of character.
MAX: 1 to 50,000 characters.

### 30
You get a text and a list of words that all have the **same length**. Find all places in the text where **all words** stand directly one after another, in any order and with nothing between them.
- Each word must be used exactly as often as it is in the list. The list may contain a word twice.
GET: ~s~, the text, and ~words~, the list.
RET: A list of all start places, counted from 0.
WHY: At place 0 stands "barfoo", and at place 9 "foobar". Both are made of "foo" and "bar".
EX: s = "wordgoodgoodgoodbestword", words = ["word","good","best","word"] => [] :: "word" is needed twice, but no 16 letters in a row contain exactly these four words.
MAX: The text has up to 10,000 letters, the list up to 5,000 words of up to 30 letters.

### 1456
You get a text and a size ~k~. Look at every part of exactly ~k~ letters without gaps. What is the largest count of **vowels** in such a part?
- The vowels are a, e, i, o and u.
GET: ~s~, a text of small letters, and ~k~.
RET: The largest count of vowels.
WHY: "iii" consists of 3 vowels. More than k is not possible.
EX: s = "rhythms", k = 4 => 0 :: There is no vowel in the text.
MAX: 1 to 100,000 letters.

### 1876
Count the parts of **exactly three** neighbouring letters in which all three letters are **different**.
- If the same three letters appear at two places, both are counted.
GET: ~s~, a text of small letters.
RET: The count of such parts.
WHY: The parts are "xyz", "yzz", "zza" and "zaz". Only "xyz" has three different letters.
EX: s = "aababcabc" => 4 :: "abc", "bca", "cab" and "abc" again. The last one counts too.
MAX: 1 to 100 letters.

### no-three-same
Find the longest part of a text, without gaps, in which **no letter stands three times in a row**. Return its length.
- Two equal letters in a row are allowed. The same letter may also come again later.
GET: ~s~, a text of small letters.
RET: The length of the longest such part.
WHY: "aabb" has 4 letters. The next b would be the third b in a row. "bbaa" also has 4.
EX: s = "aaaa" => 2 :: Two a in a row are allowed, a third one is not.
MAX: The text can have 100,000 letters or more, so one pass is the goal.

### 1695
You get an array of **positive** numbers. Choose a group of neighbours in which **no number appears twice**. Your score is the sum of the group. Return the best score.
GET: ~nums~, an array of positive numbers.
RET: The largest possible sum.
WHY: 2 + 4 + 5 + 6 = 17. The first 4 cannot be added, because then 4 would be in the group twice.
EX: nums = [5,5,5] => 5 :: Two neighbours are always equal, so only one number can be chosen.
MAX: 1 to 100,000 numbers from 1 to 10,000.

### 1004
You get an array of only 0s and 1s. You may turn **up to ~k~ zeroes into ones**. How long can the longest row of ones without a gap become?
GET: ~nums~, an array of 0 and 1, and ~k~.
RET: The length of the longest row of ones after the changes.
WHY: Turn two zeroes just before the second block of ones: 0, 0, 1, 1, 1, 1 becomes six ones in a row.
EX: nums = [0,0,1,1], k = 0 => 2 :: Nothing may be changed, so the row that is there counts.
MAX: 1 to 100,000 numbers.

### 76
You get a text ~s~ and a text ~t~. Find the **shortest** part of ~s~, without gaps, that contains **all characters of ~t~**.
- If a character is in ~t~ twice, the part must contain it at least twice.
- The order does not matter, and other characters may stand between them.
- Return an empty text if there is no such part.
GET: ~s~, the text to look in, and ~t~, the needed characters.
RET: The shortest part. There is only one shortest part in all tests.
WHY: "BANC" contains A, B and C and has only 4 letters. "ADOBEC" works too, but it is longer.
EX: s = "a", t = "aa" => "" :: Two a are needed, but there is only one.
MAX: Each text has 1 to 100,000 letters.
`);
