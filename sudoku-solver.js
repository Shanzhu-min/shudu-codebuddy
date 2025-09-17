/**
 * 数独求解器
 * 负责求解数独题目和提供智能提示
 */

class SudokuSolver {
    constructor() {
        this.grid = null;
        this.solutionCount = 0;
    }

    /**
     * 求解数独
     */
    solve(grid) {
        this.grid = grid.map(row => [...row]);
        return this.backtrack();
    }

    /**
     * 回溯算法求解
     */
    backtrack() {
        const emptyCell = this.findEmptyCell();
        if (!emptyCell) {
            return true; // 已完成
        }

        const [row, col] = emptyCell;
        
        for (let num = 1; num <= 9; num++) {
            if (this.isValid(row, col, num)) {
                this.grid[row][col] = num;
                
                if (this.backtrack()) {
                    return true;
                }
                
                this.grid[row][col] = 0; // 回溯
            }
        }
        
        return false;
    }

    /**
     * 查找空格子
     */
    findEmptyCell() {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.grid[row][col] === 0) {
                    return [row, col];
                }
            }
        }
        return null;
    }

    /**
     * 检查数字是否有效
     */
    isValid(row, col, num) {
        // 检查行
        for (let j = 0; j < 9; j++) {
            if (this.grid[row][j] === num) {
                return false;
            }
        }

        // 检查列
        for (let i = 0; i < 9; i++) {
            if (this.grid[i][col] === num) {
                return false;
            }
        }

        // 检查3x3宫格
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                if (this.grid[i][j] === num) {
                    return false;
                }
            }
        }

        return true;
    }

    /**
     * 计算解的数量（用于验证唯一性）
     */
    countSolutions(grid, maxSolutions = 2) {
        this.grid = grid.map(row => [...row]);
        this.solutionCount = 0;
        this.countBacktrack(maxSolutions);
        return this.solutionCount;
    }

    /**
     * 计算解数量的回溯算法
     */
    countBacktrack(maxSolutions) {
        if (this.solutionCount >= maxSolutions) {
            return;
        }

        const emptyCell = this.findEmptyCell();
        if (!emptyCell) {
            this.solutionCount++;
            return;
        }

        const [row, col] = emptyCell;
        
        for (let num = 1; num <= 9; num++) {
            if (this.isValid(row, col, num)) {
                this.grid[row][col] = num;
                this.countBacktrack(maxSolutions);
                this.grid[row][col] = 0;
            }
        }
    }

    /**
     * 获取候选数字
     */
    getCandidates(grid, row, col) {
        if (grid[row][col] !== 0) {
            return [];
        }

        const candidates = [];
        for (let num = 1; num <= 9; num++) {
            if (this.isValidMove(grid, row, col, num)) {
                candidates.push(num);
            }
        }
        return candidates;
    }

    /**
     * 检查移动是否有效
     */
    isValidMove(grid, row, col, num) {
        // 检查行（排除当前位置）
        for (let j = 0; j < 9; j++) {
            if (j !== col && grid[row][j] === num) {
                return false;
            }
        }

        // 检查列（排除当前位置）
        for (let i = 0; i < 9; i++) {
            if (i !== row && grid[i][col] === num) {
                return false;
            }
        }

        // 检查3x3宫格（排除当前位置）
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
     * 获取智能提示
     */
    getHint(grid, row, col) {
        const hints = [];
        
        if (grid[row][col] !== 0) {
            return { type: 'info', message: '这个格子已经填入了数字' };
        }

        const candidates = this.getCandidates(grid, row, col);
        
        if (candidates.length === 0) {
            return { type: 'error', message: '这个位置无法填入任何数字，请检查已填入的数字' };
        }

        if (candidates.length === 1) {
            return { 
                type: 'success', 
                message: `这个位置只能填入数字 ${candidates[0]}`,
                number: candidates[0],
                technique: '唯一候选数'
            };
        }

        // 检查隐性单一
        const hiddenSingle = this.findHiddenSingle(grid, row, col, candidates);
        if (hiddenSingle) {
            return {
                type: 'success',
                message: `在这个${hiddenSingle.area}中，只有这个位置可以填入数字 ${hiddenSingle.number}`,
                number: hiddenSingle.number,
                technique: '隐性单一'
            };
        }

        // 提供候选数字信息
        return {
            type: 'info',
            message: `这个位置可以填入: ${candidates.join(', ')}`,
            candidates: candidates,
            technique: '候选数字分析'
        };
    }

    /**
     * 查找隐性单一
     */
    findHiddenSingle(grid, row, col, candidates) {
        for (const num of candidates) {
            // 检查行中的隐性单一
            let rowCount = 0;
            for (let j = 0; j < 9; j++) {
                if (grid[row][j] === 0 && this.isValidMove(grid, row, j, num)) {
                    rowCount++;
                }
            }
            if (rowCount === 1) {
                return { number: num, area: '行' };
            }

            // 检查列中的隐性单一
            let colCount = 0;
            for (let i = 0; i < 9; i++) {
                if (grid[i][col] === 0 && this.isValidMove(grid, i, col, num)) {
                    colCount++;
                }
            }
            if (colCount === 1) {
                return { number: num, area: '列' };
            }

            // 检查宫格中的隐性单一
            const boxRow = Math.floor(row / 3) * 3;
            const boxCol = Math.floor(col / 3) * 3;
            let boxCount = 0;
            
            for (let i = boxRow; i < boxRow + 3; i++) {
                for (let j = boxCol; j < boxCol + 3; j++) {
                    if (grid[i][j] === 0 && this.isValidMove(grid, i, j, num)) {
                        boxCount++;
                    }
                }
            }
            if (boxCount === 1) {
                return { number: num, area: '宫格' };
            }
        }
        
        return null;
    }

    /**
     * 获取下一步最佳位置
     */
    getNextBestMove(grid) {
        let bestCell = null;
        let minCandidates = 10;

        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (grid[row][col] === 0) {
                    const candidates = this.getCandidates(grid, row, col);
                    if (candidates.length < minCandidates && candidates.length > 0) {
                        minCandidates = candidates.length;
                        bestCell = { row, col, candidates };
                    }
                }
            }
        }

        return bestCell;
    }

    /**
     * 检查当前状态是否有错误
     */
    checkErrors(grid) {
        const errors = [];

        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (grid[row][col] !== 0) {
                    const num = grid[row][col];
                    
                    // 直接检查是否有效（使用修复后的isValidMove）
                    if (!this.isValidMove(grid, row, col, num)) {
                        errors.push({ row, col, number: num });
                    }
                }
            }
        }

        return errors;
    }

    /**
     * 检查是否完成
     */
    isComplete(grid) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (grid[row][col] === 0) {
                    return false;
                }
            }
        }
        return this.checkErrors(grid).length === 0;
    }

    /**
     * 获取完成度百分比
     */
    getCompletionPercentage(grid) {
        let filledCells = 0;
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (grid[row][col] !== 0) {
                    filledCells++;
                }
            }
        }
        return Math.round((filledCells / 81) * 100);
    }

    /**
     * 获取解题技巧提示
     */
    getTechnique(grid) {
        // 查找裸单一（只有一个候选数字的格子）
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (grid[row][col] === 0) {
                    const candidates = this.getCandidates(grid, row, col);
                    if (candidates.length === 1) {
                        return {
                            type: 'naked_single',
                            message: `位置 (${row + 1}, ${col + 1}) 只能填入数字 ${candidates[0]}`,
                            position: { row, col },
                            number: candidates[0]
                        };
                    }
                }
            }
        }

        // 查找隐性单一
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (grid[row][col] === 0) {
                    const candidates = this.getCandidates(grid, row, col);
                    const hiddenSingle = this.findHiddenSingle(grid, row, col, candidates);
                    if (hiddenSingle) {
                        return {
                            type: 'hidden_single',
                            message: `位置 (${row + 1}, ${col + 1}) 在其${hiddenSingle.area}中只能填入数字 ${hiddenSingle.number}`,
                            position: { row, col },
                            number: hiddenSingle.number
                        };
                    }
                }
            }
        }

        return {
            type: 'general',
            message: '寻找候选数字最少的空格，从那里开始分析'
        };
    }
}