questions(String.raw`
### 207
There are courses with the numbers 0 to n - 1. Some courses need others first: [a, b] means that you must finish **b before a**. Can you finish **all** courses?
- It fails only if the rules form a circle, for example when 0 needs 1 and 1 needs 0.
GET: ~numCourses~ and ~prerequisites~, a list of [course, needed course].
RET: ~true~ or ~false~.
WHY: First 0, then 1 and 2, then 3. No rule is broken.
EX: numCourses = 2, prerequisites = [[1,0],[0,1]] => false :: Each of the two needs the other one first.
MAX: Up to 2,000 courses and 5,000 rules.

### 210
There are courses with the numbers 0 to n - 1. [a, b] means that you must finish **b before a**. Return an **order** in which you can take all courses.
- Often several orders are right. Any one of them is fine.
- Return an empty list if it is impossible.
GET: ~numCourses~ and ~prerequisites~, a list of [course, needed course].
RET: One possible order, or an empty list.
WHY: 0 needs nothing. After it 1 and 2 are possible, and 3 needs both. [0,2,1,3] would be right too.
EX: numCourses = 2, prerequisites = [[1,0],[0,1]] => [] :: The two need each other, so you can start with neither.
MAX: Up to 2,000 courses.

### 269
A foreign language uses our small letters, but in a **different alphabetical order**. You get a list of words that is sorted by this order. Find the order of the letters.
- Compare two neighbouring words: the first letter that differs tells you which one comes earlier.
- If several orders fit, any one is right. If the list contradicts itself, return "".
- A longer word may not stand before its own beginning: "abc" before "ab" is a contradiction.
GET: ~words~, a sorted list of words.
RET: All letters that appear, in the right order.
WHY: wrt before wrf: t before f. wrf before er: w before e. er before ett: r before t. ett before rftt: e before r. Together w, e, r, t, f.
EX: words = ["z","x","z"] => "" :: z would come before x and x before z. That is impossible.
MAX: Up to 100 words, each up to 100 letters long.

### 310
You get a tree: n nodes that are all connected, without a circle. You may choose **any node as the root**. The height is then the number of steps to the node furthest away. Which roots give the **smallest height**?
- There are always one or two such nodes.
GET: ~n~ and ~edges~, a list of n - 1 connections.
RET: A list of all best roots.
WHY: With 3 or 4 as the root, no node is further than 2 steps away. With 5 as the root it would be 3.
EX: n = 4, edges = [[1,0],[1,2],[1,3]] => [1] :: 1 stands in the middle and reaches everybody in one step.
MAX: Up to 20,000 nodes. Trying every node as the root is too slow.

### 1136
There are n courses, and [a, b] means that you must finish **a before b**. In one semester you may take **as many courses as you like**, if you have finished everything they need in earlier semesters. How many semesters do you need at least?
- Return -1 if it is impossible.
GET: ~n~ (courses are numbered from 1) and ~relations~, a list of [first, then].
RET: The smallest number of semesters, or -1.
WHY: Semester 1: courses 1 and 2. Semester 2: course 3.
EX: n = 3, relations = [[1,2],[2,3],[3,1]] => -1 :: The three form a circle, so you can start with none of them.
MAX: Up to 5,000 courses.

### 1494
There are n courses, and [a, b] means that you must finish **a before b**. In one semester you can take **at most ~k~ courses**, and only those whose needed courses you finished in earlier semesters. How many semesters do you need at least?
- It is always possible.
GET: ~n~ (courses are numbered from 1), ~relations~ and ~k~.
RET: The smallest number of semesters.
WHY: Semester 1: courses 2 and 3. Semester 2: course 1. Semester 3: course 4.
EX: n = 5, relations = [[2,1],[3,1],[4,1],[1,5]], k = 2 => 4 :: Course 1 needs three others, and that takes two semesters. Then 1, then 5.
MAX: Up to 15 courses. So you can look at every set of courses.

### 444
You get a sequence ~nums~ that contains the numbers 1 to n, and several shorter sequences. Every shorter one keeps its numbers in the right order. Can you rebuild ~nums~ from them **without any doubt**?
That means: ~nums~ is the **only shortest** sequence that contains all the shorter ones in the right order. Other numbers may stand in between.
GET: ~nums~ and ~sequences~, a list of sequences.
RET: ~true~ if only ~nums~ is possible, else ~false~.
WHY: 1 before 2 and 2 before 3. So only 1, 2, 3 is possible.
EX: nums = [1,2,3], sequences = [[1,2],[1,3]] => false :: Nobody says if 2 or 3 comes first. [1,3,2] would fit as well.
MAX: n up to 10,000.

### longest-path-dag
You get a graph of one-way streets with costs and **without circles** (a DAG). Find the **longest** way from the source to every node.
- Costs can be negative.
- A node that cannot be reached gets -∞.
GET: ~n~, the number of nodes, ~edges~ as [from, to, cost], and ~source~.
RET: One number per node: the largest total cost from the source.
WHY: To node 3 the direct way has 6, but 1 → 2 → 3 has 2 + 7 = 9. From there 1 more leads to node 5, together 10. Nothing leads to node 0.
EX: n = 3, edges = [[0,1,3],[1,2,4],[0,2,5]], source = 0 => [0,3,7] :: To node 2 the way over 1 is longer: 3 + 4 = 7.
MAX: O(n + e). In a graph with circles there is no such fast way.

### build-system
A program consists of modules. [a, b] means that module **a needs module b**, so b must be built first. Modules that do not wait for each other can be built **at the same time**. Return the groups in the order in which they can be built.
- Build each module as early as possible.
- Return an empty list if the rules form a circle.
GET: ~modules~, a list of names, and ~needs~, a list of [module, needed module].
RET: A list of groups.
WHY: core and utils need nothing. After them lib can be built, and after that app.
EX: modules = ["a","b"], needs = [["a","b"],["b","a"]] => [] :: a waits for b and b waits for a.
MAX: Each module and each rule should be looked at only once.

### 1462
There are n courses, and [a, b] means that you must finish **a before b**. Then come many questions [u, v]: is u needed for v, **directly or over other courses**?
- If a is needed for b and b for c, then a is needed for c as well.
GET: ~numCourses~, ~prerequisites~ and ~queries~.
RET: One ~true~ or ~false~ per question.
WHY: The rules say 1 before 2, 1 before 0 and 2 before 0. So 1 is needed for 0 and also for 2.
EX: numCourses = 3, prerequisites = [[0,1],[1,2]], queries = [[0,2],[2,0]] => [true,false] :: 0 is needed for 2 over course 1. The other way round it is not.
MAX: Up to 100 courses and 10,000 questions.
`);
