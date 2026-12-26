section('matrix', 'Matrix', {
  intro: 'These need no special algorithm, only clean index work. Draw a small matrix, name the borders, and check a matrix with only one row or one column.',
  clues: [['Walk around the outside', 'Four borders that move inward'], ['Rotate in place', 'Transpose + reverse the rows'], ['Mark rows and columns with O(1) memory', 'Use the first row and column as notes']]
}, String.raw`
### 54 | Spiral Matrix | M | spiral-matrix
Q: Return all numbers in spiral order: right, down, left, up, and again inside.
IN: matrix = [[1,2,3],[4,5,6],[7,8,9]]
OUT: [1,2,3,6,9,8,7,4,5]
USE: Four borders
WHY: Each side of the spiral is one full row or column of the part that is left. After you read it, move that border inward.
HOW:
- Keep top, bottom, left and right.
- Read the top row, the right column, the bottom row and the left column.
- Before the last two, check that a row or column is still left. Otherwise you read it twice.
CODE:
class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        List<Integer> res = new ArrayList<>();
        int top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) res.add(matrix[top][c]);
            top++;
            //~ "right" | res
            for (int r = top; r <= bottom; r++) res.add(matrix[r][right]);
            right--;
            //~ "down" | res
            if (top <= bottom) {
                for (int c = right; c >= left; c--) res.add(matrix[bottom][c]);
                bottom--;
                //~ "left" | res
            }
            if (left <= right) {
                for (int r = bottom; r >= top; r--) res.add(matrix[r][left]);
                left++;
                //~ "up" | res
            }
        }
        return res;
    }
}
DRY: direction | result
COST: O(m × n) | O(1) besides the result

### 48 | Rotate Image | M | rotate-image
Q: Rotate a square matrix by 90 degrees to the right, in place.
IN: matrix = [[1,2,3],[4,5,6],[7,8,9]]
OUT: [[7,4,1],[8,5,2],[9,6,3]]
USE: Transpose, then reverse each row
WHY: The first row must become the last column. Swapping rows and columns makes it the first column, and reversing each row moves it to the end.
HOW:
- Swap matrix[r][c] with matrix[c][r] for c > r.
- Reverse each row with two pointers.
CODE:
class Solution {
    public void rotate(int[][] matrix) {
        int n = matrix.length;
        for (int r = 0; r < n; r++)
            for (int c = r + 1; c < n; c++) { int t = matrix[r][c]; matrix[r][c] = matrix[c][r]; matrix[c][r] = t; }
        //~ "rows and columns swapped" | matrix
        for (int[] row : matrix)
            for (int i = 0, j = n - 1; i < j; i++, j--) { int t = row[i]; row[i] = row[j]; row[j] = t; }
        //~ "each row reversed" | matrix
    }
}
DRY: step | matrix
COST: O(n²) | O(1)

### 73 | Set Matrix Zeroes | M | set-matrix-zeroes
Q: If a cell is 0, set its whole row and column to 0. Do it in place with O(1) extra memory.
IN: matrix = [[1,1,1],[1,0,1],[1,1,1]]
OUT: [[1,0,1],[0,0,0],[1,0,1]]
USE: First row and column as notes
WHY: You must remember which rows and columns get zeroes. The first row and the first column have exactly enough places for these notes.
HOW:
- Remember if the first row or the first column has a zero itself.
- For each other zero, write 0 at the start of its row and its column.
- Use these notes to fill the inside.
- Fill the first row and column last, or you destroy the notes.
CODE:
class Solution {
    public void setZeroes(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        //@ The notes themselves :: The first row and column are both data and notes. So first remember if they had a zero of their own.
        boolean firstRow = false, firstCol = false;
        for (int c = 0; c < n; c++) if (matrix[0][c] == 0) firstRow = true;
        for (int r = 0; r < m; r++) if (matrix[r][0] == 0) firstCol = true;
        //@ Write the notes :: A zero at (r, c) puts a 0 at the start of row r and at the top of column c.
        for (int r = 1; r < m; r++)
            for (int c = 1; c < n; c++)
                if (matrix[r][c] == 0) matrix[r][0] = matrix[0][c] = 0;
        //~ "notes written" | matrix
        //@ Use the notes :: Fill the inside first. The first row and column come last.
        for (int r = 1; r < m; r++)
            for (int c = 1; c < n; c++)
                if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;
        if (firstRow) Arrays.fill(matrix[0], 0);
        if (firstCol) for (int r = 0; r < m; r++) matrix[r][0] = 0;
        //~ "zeroes filled" | matrix
        //@end
    }
}
DRY: step | matrix
COST: O(m × n) | O(1)
`);
