questions(String.raw`
### 20
You get a text that contains only brackets: ( ) [ ] { }. Check if they are **closed correctly**.
- Every opening bracket needs a closing one of the **same kind**.
- The bracket that was opened **last** must be closed **first**. So "([)]" is wrong.
GET: ~s~, a text of brackets.
RET: ~true~ or ~false~.
WHY: The [ ] stands inside the ( ), and then comes a complete { }. Everything is closed in the right order.
EX: s = "([)]" => false :: The ) comes while the [ is still open.
MAX: 1 to 10,000 characters.

### 155
Build a stack that can also tell its **smallest value** at any time. It needs ~push~, ~pop~, ~top~ and ~getMin~.
- **Every** method must work in O(1). So ~getMin~ may not search through the stack.
GET: Calls of ~push(val)~, ~pop()~, ~top()~ and ~getMin()~.
RET: ~top~ returns the value on top, ~getMin~ the smallest value in the stack.
WHY: With -2, 0, -3 in the stack the smallest value is -3. After the pop, 0 is on top and -2 is the smallest.
EX: push(5), push(5), pop(), getMin() => [5] :: The 5 was there twice. After one pop it is still the smallest value.
RUN: MinStack s = new MinStack(); s.push(5); s.push(5); s.pop(); return List.of(s.getMin());
MAX: Up to 30,000 calls. ~pop~, ~top~ and ~getMin~ are never called on an empty stack.

### 739
You get the temperature of each day. For each day, answer: **how many days** do you have to wait until it is warmer?
- "Warmer" means really higher, not equal.
- Write 0 if no warmer day follows.
GET: ~temps~, one temperature per day.
RET: One number per day.
WHY: After 73 the next day is already warmer (74), so 1. After 75 it takes 4 days until the 76.
EX: temps = [60,50,40] => [0,0,0] :: It only gets colder.
MAX: 1 to 100,000 days. Looking ahead from every day can be slow.

### 496
You get two arrays. Every number of ~nums1~ is also in ~nums2~. For each number of ~nums1~: find it in ~nums2~ and look to the **right**. Which is the **first larger** number?
- Write -1 if there is none.
- All numbers in an array are different.
GET: ~nums1~, the questions, and ~nums2~, the array to look in.
RET: One answer per number of ~nums1~.
WHY: Right of the 4 stands only a 2, so -1. Right of the 1 the 3 is the first larger one. Right of the 2 stands nothing.
EX: nums1 = [2,4], nums2 = [1,2,3,4] => [3,-1] :: After the 2 comes the 3. After the 4 comes nothing.
MAX: ~nums2~ has up to 1,000 numbers. Can you do it in O(n + m)?

### 503
For each number of a **circular** array, find the first larger number to its right. Circular means: after the last place you go on at the first one.
- Write -1 if no number is larger.
- Numbers can repeat.
GET: ~nums~, a circular array.
RET: One answer per place.
WHY: For the first 1 it is the 2. For the 2 nothing is larger. For the last 1 you go round to the start and find the 2.
EX: nums = [5,4] => [-1,5] :: The 4 goes round to the start and finds the 5.
MAX: 1 to 10,000 numbers.

### 394
A text is packed like this: ~k[part]~ means that the part in the brackets is repeated k times. Unpack the text.
- Brackets can stand **inside each other**, like 3[a2[c]].
- Digits are only used for the repeat counts. A count can have several digits.
GET: ~s~, the packed text.
RET: The unpacked text.
WHY: The inner part 2[c] is "cc". So the outer part is "acc", and three times that is "accaccacc".
EX: s = "2[abc]3[cd]ef" => "abcabccdcdcdef" :: "abc" twice, "cd" three times, and "ef" once at the end.
MAX: The packed text has up to 30 characters, the result up to 100,000.

### 150
Calculate an expression in **Reverse Polish Notation**. There, the sign stands **after** its two numbers: "2 1 +" means 2 + 1. This way no brackets are needed.
- The signs are +, -, * and /.
- A division cuts off everything after the point: 7 / 2 = 3 and -7 / 2 = -3.
- The expression is always correct.
GET: ~tokens~, a list of numbers and signs as texts.
RET: The result.
WHY: 2 1 + gives 3. Then 3 3 * gives 9.
EX: tokens = ["4","13","5","/","+"] => 6 :: 13 / 5 is 2, and 4 + 2 is 6.
MAX: 1 to 10,000 tokens.

### 1047
If two **equal letters stand next to each other**, remove both. Repeat this until no such pair is left.
- Removing a pair can bring two other equal letters together. Then they go as well.
GET: ~s~, a text of small letters.
RET: The text that is left. It is always the same, no matter in which order you remove.
WHY: Remove "bb" and you have "aaca". Now "aa" stands together. Remove it, and "ca" is left.
EX: s = "azxxzy" => "ay" :: "xx" goes, then "zz" stands together and goes too.
MAX: 1 to 100,000 letters.

### 402
You get a large number as text. Remove exactly ~k~ digits so that the number that is left is **as small as possible**.
- The order of the digits stays.
- The result has no zeros in front. If nothing is left, return "0".
GET: ~num~, the number as text, and ~k~.
RET: The smallest possible number, as text.
WHY: Remove the 4, the 3 and one 2. "1219" is left.
EX: num = "10200", k = 1 => "200" :: Remove the 1. "0200" is left, and the zero in front is dropped.
MAX: The number has up to 100,000 digits. That fits into no number type.

### 84
You get the heights of bars that stand side by side, each one step wide. Find the **largest rectangle** that fits into this picture.
- The rectangle covers one or more neighbouring bars. Its height is the height of the **lowest** of them.
GET: ~heights~, the bar heights.
RET: The area of the largest rectangle.
WHY: The bars 5 and 6 stand side by side. The lower one is 5, so 5 × 2 = 10.
EX: heights = [2,4] => 4 :: The 4 alone gives 4, and both bars together give 2 × 2 = 4.
MAX: 1 to 100,000 bars.

### 735
Asteroids fly in a row, all at the same speed. The number is the size. **Positive** ones fly to the right, **negative** ones to the left. If two meet, the smaller one explodes. If both have the same size, both explode.
- Two that fly in the same direction never meet.
- One that flies left and stands left of one that flies right never meets it either.
GET: ~asteroids~, sizes with direction. No number is 0.
RET: The asteroids that are left, in order.
WHY: The -5 flies left and hits the 2, which explodes. Then it hits the 10 and explodes itself.
EX: asteroids = [8,-8] => [] :: Same size, so both are gone.
MAX: 2 to 10,000 asteroids.

### 844
You type two texts into empty fields. The sign # means **backspace**: it deletes the character before it. Are the two texts equal in the end?
- A backspace in an empty field does nothing.
- Can you do it with constant extra memory?
GET: ~s~ and ~t~, the keys that were pressed.
RET: ~true~ if both fields show the same.
WHY: In the first the # deletes the b, in the second the d. Both show "ac".
EX: s = "a#c", t = "b" => false :: The first field shows "c", the second "b".
MAX: 1 to 200 characters each.

### 225
Build a **stack** (last in, first out), but use only **queues** (first in, first out) inside.
- You may only use the normal queue methods: add at the end, look at or remove the front, size, and empty.
GET: Calls of ~push(x)~, ~pop()~, ~top()~ and ~empty()~.
RET: ~pop~ and ~top~ return the value that was added last. ~empty~ returns true or false.
WHY: 2 was added last, so top and pop both return 2. The 1 is still there, so the stack is not empty.
EX: push(5), pop(), empty() => [5,true] :: The only value is removed, and then the stack is empty.
RUN: MyStack s = new MyStack(); s.push(5); return List.of(s.pop(), s.empty());
MAX: Up to 100 calls. ~pop~ and ~top~ are never called on an empty stack.

### 71
You get a path in a Unix system, like "/home/user/../docs". Write it in its **shortest form**.
- One dot "." means "this folder" and can be left out.
- Two dots ".." mean "one folder up".
- Several slashes in a row count as one.
- The result begins with one slash and has none at the end (except for "/" itself).
- Three dots "..." are a normal name.
GET: ~path~, a path that begins with a slash.
RET: The shortest path.
WHY: ".." goes back from Documents to user. Then comes Pictures.
EX: path = "/../a//b/" => "/a/b" :: You cannot go higher than "/". The double slash and the one at the end disappear.
MAX: 1 to 3,000 characters.

### 227
Calculate an expression given as text. It contains whole numbers, spaces and the signs +, -, * and /. **Multiplication and division come first.** There are no brackets.
- A division cuts off everything after the point.
- You may not use a ready-made method that calculates texts.
GET: ~s~, a correct expression.
RET: The result.
WHY: First 2 * 2 = 4, then 3 + 4 = 7.
EX: s = " 3/2 " => 1 :: 3 / 2 is 1.5, and the .5 is cut off. The spaces do not matter.
MAX: 1 to 300,000 characters.

### 224
Calculate an expression given as text. It contains whole numbers, spaces, the signs + and -, and **brackets**.
- A minus can also stand directly before a bracket or at the start, like "-(2 + 3)".
- There is no multiplication and no division.
- You may not use a ready-made method that calculates texts.
GET: ~s~, a correct expression.
RET: The result.
WHY: Inside: 1 + 2 = 3, then 4 - 3 = 1, then 8 - 1 = 7.
EX: s = "-(2 + 3)" => -5 :: The minus turns the sign of the whole bracket.
MAX: 1 to 300,000 characters.

### 32
You get a text that contains only ( and ). Find the longest part, without gaps, in which all brackets are **closed correctly**. Return its length.
GET: ~s~, a text of ( and ). It may be empty.
RET: The length of the longest correct part.
WHY: "()()" from place 1 to 4 is correct. The first ) and the last ) have no partner.
EX: s = "()(()" => 2 :: The third bracket is never closed, so it separates the two correct pairs.
MAX: 0 to 30,000 characters.
`);
