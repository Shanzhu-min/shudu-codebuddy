/**
 * 游戏逻辑控制器
 * 负责管理游戏状态、计时、统计等核心逻辑
 */

class GameLogic {
    constructor() {
        this.gameState = {
            difficulty: 'beginner',
            currentGrid: Array(9).fill().map(() => Array(9).fill(0)),
            solutionGrid: Array(9).fill().map(() => Array(9).fill(0)),
            initialGrid: Array(9).fill().map(() => Array(9).fill(0)),
            selectedCell: { row: -1, col: -1 },
            isPlaying: false,
            isPaused: false,
            isCompleted: false,
            startTime: null,
            currentTime: 0,
            hintsEnabled: true,
            errors: [],
            history: [],
            theme: 'blue'
        };

        this.timer = null;
        this.generator = new SudokuGenerator();
        this.solver = new SudokuSolver();
        this.statistics = this.loadStatistics();
        
        this.initializeEventListeners();
    }

    /**
     * 初始化事件监听器
     */
    initializeEventListeners() {
        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (this.gameState.isPlaying && !this.gameState.isPaused) {
                this.handleKeyPress(e);
            }
        });

        // 防止页面刷新时丢失游戏状态
        window.addEventListener('beforeunload', () => {
            this.saveGameState();
        });
    }

    /**
     * 开始新游戏
     */
    startNewGame(difficulty = null) {
        if (difficulty) {
            this.gameState.difficulty = difficulty;
        }

        // 生成新题目
        const puzzleData = this.generator.generatePuzzle(this.gameState.difficulty);
        
        this.gameState.currentGrid = puzzleData.puzzle.map(row => [...row]);
        this.gameState.solutionGrid = puzzleData.solution.map(row => [...row]);
        this.gameState.initialGrid = puzzleData.puzzle.map(row => [...row]);
        
        // 重置游戏状态
        this.gameState.isPlaying = true;
        this.gameState.isPaused = false;
        this.gameState.isCompleted = false;
        this.gameState.selectedCell = { row: -1, col: -1 };
        this.gameState.errors = [];
        this.gameState.history = [];
        this.gameState.startTime = Date.now();
        this.gameState.currentTime = 0;

        // 开始计时
        this.startTimer();

        // 保存游戏状态
        this.saveGameState();

        // 触发UI更新
        this.notifyStateChange('gameStarted', {
            difficulty: this.gameState.difficulty,
            grid: this.gameState.currentGrid,
            initialGrid: this.gameState.initialGrid
        });
    }

    /**
     * 暂停/继续游戏
     */
    togglePause() {
        if (!this.gameState.isPlaying || this.gameState.isCompleted) {
            return;
        }

        this.gameState.isPaused = !this.gameState.isPaused;
        
        if (this.gameState.isPaused) {
            this.stopTimer();
        } else {
            this.startTimer();
        }

        this.notifyStateChange('pauseToggled', {
            isPaused: this.gameState.isPaused
        });
    }

    /**
     * 重置当前游戏
     */
    resetGame() {
        if (!this.gameState.isPlaying) {
            return;
        }

        this.gameState.currentGrid = this.gameState.initialGrid.map(row => [...row]);
        this.gameState.selectedCell = { row: -1, col: -1 };
        this.gameState.errors = [];
        this.gameState.history = [];
        this.gameState.startTime = Date.now();
        this.gameState.currentTime = 0;
        this.gameState.isPaused = false;
        this.gameState.isCompleted = false;

        this.startTimer();

        this.notifyStateChange('gameReset', {
            grid: this.gameState.currentGrid
        });
    }

    /**
     * 选择格子
     */
    selectCell(row, col) {
        if (!this.gameState.isPlaying || this.gameState.isPaused || this.gameState.isCompleted) {
            return;
        }

        this.gameState.selectedCell = { row, col };
        
        this.notifyStateChange('cellSelected', {
            row,
            col,
            candidates: this.gameState.hintsEnabled ? 
                this.solver.getCandidates(this.gameState.currentGrid, row, col) : []
        });
    }

    /**
     * 输入数字
     */
    inputNumber(number) {
        const { row, col } = this.gameState.selectedCell;
        
        if (row === -1 || col === -1 || !this.gameState.isPlaying || 
            this.gameState.isPaused || this.gameState.isCompleted) {
            return;
        }

        // 检查是否是初始数字
        if (this.gameState.initialGrid[row][col] !== 0) {
            this.notifyStateChange('error', {
                message: '不能修改题目给定的数字'
            });
            return;
        }

        // 保存历史记录
        this.saveMove(row, col, this.gameState.currentGrid[row][col], number);

        // 更新网格
        const oldNumber = this.gameState.currentGrid[row][col];
        this.gameState.currentGrid[row][col] = number;

        // 检查是否有错误 - 修复验证逻辑
        let isValid = true;
        if (number !== 0) {
            // 直接验证，因为isValidMove已经修复了排除当前位置的逻辑
            isValid = this.solver.isValidMove(this.gameState.currentGrid, row, col, number);
        }
        
        if (!isValid && number !== 0) {
            // 添加错误记录
            this.gameState.errors.push({ row, col, number });
            
            this.notifyStateChange('invalidMove', {
                row, col, number,
                message: '这个数字与已有数字冲突'
            });
        } else {
            // 移除可能存在的错误记录
            this.gameState.errors = this.gameState.errors.filter(
                error => !(error.row === row && error.col === col)
            );
        }

        // 检查是否完成
        if (this.solver.isComplete(this.gameState.currentGrid)) {
            this.completeGame();
        }

        // 保存游戏状态
        this.saveGameState();

        // 通知UI更新
        this.notifyStateChange('numberInput', {
            row, col, number, oldNumber,
            isValid,
            completionPercentage: this.solver.getCompletionPercentage(this.gameState.currentGrid)
        });
    }

    /**
     * 撤销操作
     */
    undo() {
        if (this.gameState.history.length === 0) {
            return;
        }

        const lastMove = this.gameState.history.pop();
        this.gameState.currentGrid[lastMove.row][lastMove.col] = lastMove.oldNumber;

        // 移除相关错误记录
        this.gameState.errors = this.gameState.errors.filter(
            error => !(error.row === lastMove.row && error.col === lastMove.col)
        );

        this.notifyStateChange('undo', {
            row: lastMove.row,
            col: lastMove.col,
            number: lastMove.oldNumber
        });
    }

    /**
     * 获取提示
     */
    getHint() {
        const { row, col } = this.gameState.selectedCell;
        
        if (row === -1 || col === -1) {
            return {
                type: 'info',
                message: '请先选择一个空格子'
            };
        }

        if (!this.gameState.hintsEnabled) {
            return {
                type: 'info',
                message: '提示功能已关闭'
            };
        }

        return this.solver.getHint(this.gameState.currentGrid, row, col);
    }

    /**
     * 获取智能提示
     */
    getSmartHint() {
        if (!this.gameState.hintsEnabled) {
            return {
                type: 'info',
                message: '提示功能已关闭'
            };
        }

        // 获取最佳下一步
        const bestMove = this.solver.getNextBestMove(this.gameState.currentGrid);
        
        if (!bestMove) {
            return {
                type: 'success',
                message: '恭喜！数独已完成！'
            };
        }

        // 获取解题技巧
        const technique = this.solver.getTechnique(this.gameState.currentGrid);
        
        return {
            type: 'info',
            message: technique.message,
            bestMove: bestMove,
            technique: technique
        };
    }

    /**
     * 检查错误
     */
    checkErrors() {
        const errors = this.solver.checkErrors(this.gameState.currentGrid);
        this.gameState.errors = errors;

        this.notifyStateChange('errorsChecked', {
            errors: errors,
            hasErrors: errors.length > 0
        });

        return errors;
    }

    /**
     * 切换提示功能
     */
    toggleHints() {
        this.gameState.hintsEnabled = !this.gameState.hintsEnabled;
        
        this.notifyStateChange('hintsToggled', {
            hintsEnabled: this.gameState.hintsEnabled
        });
    }

    /**
     * 切换主题
     */
    toggleTheme() {
        this.gameState.theme = this.gameState.theme === 'blue' ? 'green' : 'blue';
        document.documentElement.setAttribute('data-theme', this.gameState.theme);
        
        this.notifyStateChange('themeChanged', {
            theme: this.gameState.theme
        });
    }

    /**
     * 完成游戏
     */
    completeGame() {
        this.gameState.isCompleted = true;
        this.gameState.isPlaying = false;
        this.stopTimer();

        // 更新统计数据
        const completionTime = this.gameState.currentTime;
        const isNewRecord = this.updateStatistics(this.gameState.difficulty, completionTime);

        this.notifyStateChange('gameCompleted', {
            time: completionTime,
            difficulty: this.gameState.difficulty,
            isNewRecord: isNewRecord,
            statistics: this.statistics
        });
    }

    /**
     * 处理键盘输入
     */
    handleKeyPress(event) {
        const key = event.key;
        
        // 数字键 1-9
        if (key >= '1' && key <= '9') {
            event.preventDefault();
            this.inputNumber(parseInt(key));
        }
        // 删除键
        else if (key === 'Delete' || key === 'Backspace' || key === '0') {
            event.preventDefault();
            this.inputNumber(0);
        }
        // 方向键
        else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
            event.preventDefault();
            this.handleArrowKey(key);
        }
        // 空格键暂停
        else if (key === ' ') {
            event.preventDefault();
            this.togglePause();
        }
        // Ctrl+Z 撤销
        else if (event.ctrlKey && key === 'z') {
            event.preventDefault();
            this.undo();
        }
    }

    /**
     * 处理方向键
     */
    handleArrowKey(key) {
        let { row, col } = this.gameState.selectedCell;
        
        if (row === -1 || col === -1) {
            row = 4;
            col = 4;
        }

        switch (key) {
            case 'ArrowUp':
                row = Math.max(0, row - 1);
                break;
            case 'ArrowDown':
                row = Math.min(8, row + 1);
                break;
            case 'ArrowLeft':
                col = Math.max(0, col - 1);
                break;
            case 'ArrowRight':
                col = Math.min(8, col + 1);
                break;
        }

        this.selectCell(row, col);
    }

    /**
     * 开始计时器
     */
    startTimer() {
        this.stopTimer();
        this.timer = setInterval(() => {
            this.gameState.currentTime = Date.now() - this.gameState.startTime;
            this.notifyStateChange('timerUpdate', {
                time: this.gameState.currentTime
            });
        }, 1000);
    }

    /**
     * 停止计时器
     */
    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    /**
     * 保存移动历史
     */
    saveMove(row, col, oldNumber, newNumber) {
        this.gameState.history.push({
            row, col, oldNumber, newNumber, timestamp: Date.now()
        });

        // 限制历史记录数量
        if (this.gameState.history.length > 100) {
            this.gameState.history.shift();
        }
    }

    /**
     * 更新统计数据
     */
    updateStatistics(difficulty, time) {
        if (!this.statistics.bestTimes[difficulty] || time < this.statistics.bestTimes[difficulty]) {
            this.statistics.bestTimes[difficulty] = time;
            this.statistics.gamesCompleted[difficulty]++;
            this.saveStatistics();
            return true;
        }
        
        this.statistics.gamesCompleted[difficulty]++;
        this.saveStatistics();
        return false;
    }

    /**
     * 加载统计数据
     */
    loadStatistics() {
        const defaultStats = {
            bestTimes: {
                beginner: null,
                easy: null,
                medium: null,
                hard: null
            },
            gamesCompleted: {
                beginner: 0,
                easy: 0,
                medium: 0,
                hard: 0
            }
        };

        try {
            const saved = localStorage.getItem('sudoku_statistics');
            return saved ? { ...defaultStats, ...JSON.parse(saved) } : defaultStats;
        } catch (e) {
            return defaultStats;
        }
    }

    /**
     * 保存统计数据
     */
    saveStatistics() {
        try {
            localStorage.setItem('sudoku_statistics', JSON.stringify(this.statistics));
        } catch (e) {
            console.warn('无法保存统计数据:', e);
        }
    }

    /**
     * 保存游戏状态
     */
    saveGameState() {
        try {
            const stateToSave = {
                ...this.gameState,
                startTime: this.gameState.startTime,
                currentTime: this.gameState.currentTime
            };
            localStorage.setItem('sudoku_gamestate', JSON.stringify(stateToSave));
        } catch (e) {
            console.warn('无法保存游戏状态:', e);
        }
    }

    /**
     * 加载游戏状态
     */
    loadGameState() {
        try {
            const saved = localStorage.getItem('sudoku_gamestate');
            if (saved) {
                const loadedState = JSON.parse(saved);
                
                // 恢复游戏状态
                Object.assign(this.gameState, loadedState);
                
                // 重新计算当前时间
                if (this.gameState.isPlaying && !this.gameState.isCompleted) {
                    const now = Date.now();
                    this.gameState.currentTime = now - this.gameState.startTime;
                    
                    if (!this.gameState.isPaused) {
                        this.startTimer();
                    }
                }
                
                return true;
            }
        } catch (e) {
            console.warn('无法加载游戏状态:', e);
        }
        return false;
    }

    /**
     * 获取当前游戏状态
     */
    getGameState() {
        return { ...this.gameState };
    }

    /**
     * 获取统计数据
     */
    getStatistics() {
        return { ...this.statistics };
    }

    /**
     * 格式化时间
     */
    formatTime(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    /**
     * 通知状态变化（观察者模式）
     */
    notifyStateChange(event, data) {
        // 触发自定义事件
        document.dispatchEvent(new CustomEvent('gameStateChange', {
            detail: { event, data, gameState: this.getGameState() }
        }));
    }

    /**
     * 销毁游戏实例
     */
    destroy() {
        this.stopTimer();
        this.saveGameState();
        this.saveStatistics();
    }
}