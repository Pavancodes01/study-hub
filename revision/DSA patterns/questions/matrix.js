questions(String.raw`
### 54
You get a table of numbers. Read it like a **spiral**: along the top row to the right, down the last column, along the bottom row to the left, up the first column, and then in the same way one ring further inside, until all numbers are read.
GET: ~matrix~, a table. It does not have to be square.
RET: All numbers in the order of the spiral.
WHY: 1, 2, 3, then down 6, 9, then left 8, 7, then up 4. The 5 in the middle is left.
EX: matrix = [[1,2,3,4],[5,6,7,8]] => [1,2,3,4,8,7,6,5] :: Two rows: to the right along the top, and back along the bottom.
MAX: Up to 10 rows and 10 columns.

### 48
You get a square table, for example the points of a picture. Turn it **90 degrees to the right** (clockwise).
- Work **in place**: change the table itself and do not create a second one.
GET: ~matrix~, a table of n × n numbers.
RET: Nothing. The table itself is changed.
WHY: The first column 1, 4, 7 becomes the first row, read from the bottom: 7, 4, 1.
EX: matrix = [[1,2],[3,4]] => [[3,1],[4,2]] :: The 1 moves from the top left to the top right.
MAX: Up to 20 rows and columns.

### 73
You get a table of numbers. If a cell is **0**, set its **whole row and its whole column** to 0.
- Only the zeros that were there **at the start** count. New zeros must not delete further rows and columns.
- Work in place. Can you do it with constant extra memory?
GET: ~matrix~, a table of numbers.
RET: Nothing. The table itself is changed.
WHY: The 0 stands in the middle. So the middle row and the middle column become 0.
EX: matrix = [[0,1],[1,1]] => [[0,0],[0,1]] :: The first row and the first column become 0. The last cell stays.
MAX: Up to 200 rows and 200 columns.
`);
