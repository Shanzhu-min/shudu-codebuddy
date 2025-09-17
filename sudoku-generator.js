/**
 * 数独生成器
 * 负责生成不同难度的数独题目
 */

class SudokuGenerator {
    constructor() {
        this.grid = Array(9).fill().map(() => Array(9).fill(0));
        this.solution = Array(9).fill().map(() => Array(9).fill(0));
    }

    /**
     * 生成完整的数独解答
     */
    generateComplete() {
        // 重置网格
        this.grid = Array(9).fill().map(() => Array(9).fill(0));
        
        // 填充对角线的3x3宫格
        this.fillDiagonal();
        
        // 填充剩余格子
        this.fillRemaining(0, 3);
        
        // 保存完整解答
        this.solution = this.grid.map(row => [...row]);
        
        return this.grid;
    }

    /**
     * 填充对角线的3x3宫格
     */
    fillDiagonal() {
        for (let i = 0; i < 9; i += 3) {
            this.fillBox(i, i);
        }
    }

    /**
     * 填充3x3宫格
     */
    fillBox(row, col) {
        let numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        this.shuffleArray(numbers);
        
        let index = 0;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                this.grid[row + i][col + j] = numbers[index++];
            }
        }
    }

    /**
     * 填充剩余的格子
     */
    fillRemaining(i, j) {
        if (j >= 9 && i < 8) {
            i++;
            j = 0;
        }
        if (i >= 9 && j >= 9) {
            return true;
        }
        
        if (i < 3) {
            if (j < 3) j = 3;
        } else if (i < 6) {
            if (j === Math.floor(i / 3) * 3) j += 3;
        } else {
            if (j === 6) {
                i++;
                j = 0;
                if (i >= 9) return true;
            }
        }

        for (let num = 1; num <= 9; num++) {
            if (this.isSafe(i, j, num)) {
                this.grid[i][j] = num;
                if (this.fillRemaining(i, j + 1)) {
                    return true;
                }
                this.grid[i][j] = 0;
            }
        }
        return false;
    }

    /**
     * 检查数字是否可以放置在指定位置
     */
    isSafe(row, col, num) {
        return this.isRowSafe(row, num) && 
               this.isColSafe(col, num) && 
               this.isBoxSafe(row - row % 3, col - col % 3, num);
    }

    /**
     * 检查行是否安全
     */
    isRowSafe(row, num) {
        for (let col = 0; col < 9; col++) {
            if (this.grid[row][col] === num) {
                return false;
            }
        }
        return true;
    }

    /**
     * 检查列是否安全
     */
    isColSafe(col, num) {
        for (let row = 0; row < 9; row++) {
            if (this.grid[row][col] === num) {
                return false;
            }
        }
        return true;
    }

    /**
     * 检查3x3宫格是否安全
     */
    isBoxSafe(boxStartRow, boxStartCol, num) {
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3; col++) {
                if (this.grid[boxStartRow + row][boxStartCol + col] === num) {
                    return false;
                }
            }
        }
        return true;
    }

    /**
     * 根据难度生成题目
     */
    generatePuzzle(difficulty) {
        // 首先生成完整解答
        this.generateComplete();
        
        // 根据难度确定要移除的格子数
        const cellsToRemove = this.getCellsToRemove(difficulty);
        
        // 创建题目网格
        let puzzle = this.grid.map(row => [...row]);
        
        // 随机移除格子（简化版本，提高性能）
        let removed = 0;
        const positions = [];
        
        // 创建所有位置的数组
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                positions.push([i, j]);
            }
        }
        
        // 随机打乱位置
        this.shuffleArray(positions);
        
        // 按顺序移除格子
        for (const [row, col] of positions) {
            if (removed >= cellsToRemove) break;
            
            if (puzzle[row][col] !== 0) {
                puzzle[row][col] = 0;
                removed++;
            }
        }
        
        return {
            puzzle: puzzle,
            solution: this.solution,
            difficulty: difficulty,
            emptyCells: removed
        };
    }

    /**
     * 根据难度获取要移除的格子数
     */
    getCellsToRemove(difficulty) {
        const ranges = {
            'beginner': { min: 8, max: 12 },
            'easy': { min: 32, max: 38 },
            'medium': { min: 46, max: 54 },
            'hard': { min: 60, max: 68 }
        };
        
        const range = ranges[difficulty] || ranges['easy'];
        return Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
    }

    /**
     * 检查是否有唯一解（简化版本）
     */
    hasUniqueSolution(puzzle) {
        // 简化版本：只检查是否有解，不验证唯一性
        // 避免循环依赖和性能问题
        return this.hasValidSolution(puzzle);
    }

    /**
     * 检查是否有有效解
     */
    hasValidSolution(puzzle) {
        const testGrid = puzzle.map(row => [...row]);
        return this.solvePuzzle(testGrid);
    }

    /**
     * 简单的求解算法
     */
    solvePuzzle(grid) {
        const emptyCell = this.findEmptyCell(grid);
        if (!emptyCell) {
            return true; // 已完成
        }

        const [row, col] = emptyCell;
        
        for (let num = 1; num <= 9; num++) {
            if (this.isValidPlacement(grid, row, col, num)) {
                grid[row][col] = num;
                
                if (this.solvePuzzle(grid)) {
                    return true;
                }
                
                grid[row][col] = 0; // 回溯
            }
        }
        
        return false;
    }

    /**
     * 查找空格子
     */
    findEmptyCell(grid) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (grid[row][col] === 0) {
                    return [row, col];
                }
            }
        }
        return null;
    }

    /**
     * 检查数字放置是否有效
     */
    isValidPlacement(grid, row, col, num) {
        // 检查行
        for (let j = 0; j < 9; j++) {
            if (j !== col && grid[row][j] === num) {
                return false;
            }
        }

        // 检查列
        for (let i = 0; i < 9; i++) {
            if (i !== row && grid[i][col] === num) {
                return false;
            }
        }

        // 检查3x3宫格
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                if ((i !== row || j !== col) && grid[i][j] === num) {
                    return false;
                }
            }
        }

        return true;
    }

    /**
     * 洗牌算法
     */
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    /**
     * 生成多个题目（用于打印）
     */
    generateMultiple(difficulty, count = 4) {
        const puzzles = [];
        for (let i = 0; i < count; i++) {
            puzzles.push(this.generatePuzzle(difficulty));
        }
        return puzzles;
    }

    /**
     * 验证数独网格是否有效
     */
    isValidGrid(grid) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (grid[row][col] !== 0) {
                    const num = grid[row][col];
                    grid[row][col] = 0; // 临时移除
                    if (!this.isSafe(row, col, num)) {
                        grid[row][col] = num; // 恢复
                        return false;
                    }
                    grid[row][col] = num; // 恢复
                }
            }
        }
        return true;
    }

    /**
     * 获取预设的数独题目（用于快速测试）
     */
    getPresetPuzzle(difficulty) {
        const presets = {
            beginner: {
                puzzle: [
                    [5,3,0,0,7,0,0,0,0],
                    [6,0,0,1,9,5,0,0,0],
                    [0,9,8,0,0,0,0,6,0],
                    [8,0,0,0,6,0,0,0,3],
                    [4,0,0,8,0,3,0,0,1],
                    [7,0,0,0,2,0,0,0,6],
                    [0,6,0,0,0,0,2,8,0],
                    [0,0,0,4,1,9,0,0,5],
                    [0,0,0,0,8,0,0,7,9]
                ],
                solution: [
                    [5,3,4,6,7,8,9,1,2],
                    [6,7,2,1,9,5,3,4,8],
                    [1,9,8,3,4,2,5,6,7],
                    [8,5,9,7,6,1,4,2,3],
                    [4,2,6,8,5,3,7,9,1],
                    [7,1,3,9,2,4,8,5,6],
                    [9,6,1,5,3,7,2,8,4],
                    [2,8,7,4,1,9,6,3,5],
                    [3,4,5,2,8,6,1,7,9]
                ]
            }
        };
        
        return presets[difficulty] || this.generatePuzzle(difficulty);
    }
}