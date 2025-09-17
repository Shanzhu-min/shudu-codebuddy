/**
 * UI控制器
 * 负责管理用户界面的更新和交互
 */

class UIController {
    constructor(gameLogic) {
        this.gameLogic = gameLogic;
        this.elements = {};
        this.animations = {
            numberPop: 'number-pop',
            shake: 'shake',
            pulse: 'pulse'
        };
        
        this.initializeElements();
        this.bindEvents();
        this.setupGameStateListener();
    }

    /**
     * 初始化DOM元素引用
     */
    initializeElements() {
        this.elements = {
            // 主要容器
            sudokuGrid: document.getElementById('sudokuGrid'),
            gameStatus: document.getElementById('gameStatus'),
            timer: document.getElementById('timer'),
            bestTime: document.getElementById('bestTime'),
            
            // 控制按钮
            difficultyBtns: document.querySelectorAll('.difficulty-btn'),
            newGameBtn: document.getElementById('newGameBtn'),
            pauseBtn: document.getElementById('pauseBtn'),
            resetBtn: document.getElementById('resetBtn'),
            checkBtn: document.getElementById('checkBtn'),
            hintsToggle: document.getElementById('hintsToggle'),
            themeToggle: document.getElementById('themeToggle'),
            
            // 数字输入
            numberBtns: document.querySelectorAll('.number-btn'),
            mobileNumberBtns: document.querySelectorAll('.mobile-number-btn'),
            
            // 提示相关
            hintContent: document.getElementById('hintContent'),
            getHintBtn: document.getElementById('getHintBtn'),
            
            // 打印相关
            printSingleBtn: document.getElementById('printSingleBtn'),
            printMultipleBtn: document.getElementById('printMultipleBtn'),
            printContainer: document.getElementById('printContainer'),
            
            // 模态框
            completionModal: document.getElementById('completionModal'),
            pauseOverlay: document.getElementById('pauseOverlay'),
            finalTime: document.getElementById('finalTime'),
            finalDifficulty: document.getElementById('finalDifficulty'),
            newRecord: document.getElementById('newRecord'),
            playAgainBtn: document.getElementById('playAgainBtn'),
            changeDifficultyBtn: document.getElementById('changeDifficultyBtn'),
            resumeBtn: document.getElementById('resumeBtn'),
            
            // 移动端控制
            mobileNumberPanel: document.getElementById('mobileNumberPanel'),
            mobileHintBtn: document.getElementById('mobileHintBtn'),
            mobilePauseBtn: document.getElementById('mobilePauseBtn'),
            mobileNewGameBtn: document.getElementById('mobileNewGameBtn'),
            mobilePrintBtn: document.getElementById('mobilePrintBtn')
        };
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 难度选择
        this.elements.difficultyBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const difficulty = btn.dataset.difficulty;
                this.selectDifficulty(difficulty);
                this.gameLogic.startNewGame(difficulty);
            });
        });

        // 游戏控制按钮
        this.elements.newGameBtn?.addEventListener('click', () => {
            this.gameLogic.startNewGame();
        });

        this.elements.pauseBtn?.addEventListener('click', () => {
            this.gameLogic.togglePause();
        });

        this.elements.resetBtn?.addEventListener('click', () => {
            if (confirm('确定要重置当前游戏吗？')) {
                this.gameLogic.resetGame();
            }
        });

        this.elements.checkBtn?.addEventListener('click', () => {
            this.gameLogic.checkErrors();
        });

        // 提示开关
        this.elements.hintsToggle?.addEventListener('change', () => {
            this.gameLogic.toggleHints();
        });

        // 主题切换
        this.elements.themeToggle?.addEventListener('click', () => {
            this.gameLogic.toggleTheme();
        });

        // 数字输入按钮
        [...this.elements.numberBtns, ...this.elements.mobileNumberBtns].forEach(btn => {
            btn.addEventListener('click', () => {
                const number = parseInt(btn.dataset.number);
                this.gameLogic.inputNumber(number);
                this.highlightSelectedNumber(number);
            });
        });

        // 提示按钮
        this.elements.getHintBtn?.addEventListener('click', () => {
            this.showHint();
        });

        // 打印按钮
        this.elements.printSingleBtn?.addEventListener('click', () => {
            this.printSingle();
        });

        this.elements.printMultipleBtn?.addEventListener('click', () => {
            this.printMultiple();
        });

        // 模态框按钮
        this.elements.playAgainBtn?.addEventListener('click', () => {
            this.hideCompletionModal();
            this.gameLogic.startNewGame();
        });

        this.elements.changeDifficultyBtn?.addEventListener('click', () => {
            this.hideCompletionModal();
        });

        this.elements.resumeBtn?.addEventListener('click', () => {
            this.gameLogic.togglePause();
        });

        // 移动端控制按钮
        this.elements.mobileHintBtn?.addEventListener('click', () => {
            this.showHint();
        });

        this.elements.mobilePauseBtn?.addEventListener('click', () => {
            this.gameLogic.togglePause();
        });

        this.elements.mobileNewGameBtn?.addEventListener('click', () => {
            this.gameLogic.startNewGame();
        });

        this.elements.mobilePrintBtn?.addEventListener('click', () => {
            this.showPrintOptions();
        });

        // 点击模态框外部关闭
        this.elements.completionModal?.addEventListener('click', (e) => {
            if (e.target === this.elements.completionModal) {
                this.hideCompletionModal();
            }
        });

        // 触摸事件优化
        this.setupTouchEvents();
    }

    /**
     * 设置游戏状态监听器
     */
    setupGameStateListener() {
        document.addEventListener('gameStateChange', (e) => {
            const { event, data, gameState } = e.detail;
            this.handleGameStateChange(event, data, gameState);
        });
    }

    /**
     * 处理游戏状态变化
     */
    handleGameStateChange(event, data, gameState) {
        switch (event) {
            case 'gameStarted':
                this.renderGrid(data.grid, data.initialGrid);
                this.updateTimer(0);
                this.updateBestTime(gameState.difficulty);
                this.showStatus('游戏开始！', 'info');
                break;

            case 'cellSelected':
                this.selectCell(data.row, data.col);
                this.highlightRelatedCells(data.row, data.col);
                if (data.candidates && data.candidates.length > 0) {
                    this.showCandidates(data.row, data.col, data.candidates);
                }
                break;

            case 'numberInput':
                this.updateCell(data.row, data.col, data.number, data.isValid);
                this.animateNumberInput(data.row, data.col, data.number);
                this.updateCompletionProgress(data.completionPercentage);
                break;

            case 'invalidMove':
                this.showError(data.row, data.col, data.message);
                break;

            case 'gameCompleted':
                this.showCompletionModal(data);
                break;

            case 'pauseToggled':
                this.togglePauseOverlay(data.isPaused);
                break;

            case 'timerUpdate':
                this.updateTimer(data.time);
                break;

            case 'hintsToggled':
                this.updateHintsToggle(data.hintsEnabled);
                break;

            case 'themeChanged':
                this.updateThemeButton(data.theme);
                break;

            case 'errorsChecked':
                this.highlightErrors(data.errors);
                this.showStatus(
                    data.hasErrors ? `发现 ${data.errors.length} 个错误` : '没有发现错误！',
                    data.hasErrors ? 'error' : 'success'
                );
                break;

            case 'gameReset':
                this.renderGrid(data.grid);
                this.clearHighlights();
                this.showStatus('游戏已重置', 'info');
                break;
        }
    }

    /**
     * 创建数独网格
     */
    createGrid() {
        this.elements.sudokuGrid.innerHTML = '';
        
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const cell = document.createElement('div');
                cell.className = 'sudoku-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                // 添加点击事件
                cell.addEventListener('click', () => {
                    this.gameLogic.selectCell(row, col);
                });

                this.elements.sudokuGrid.appendChild(cell);
            }
        }
    }

    /**
     * 渲染网格
     */
    renderGrid(grid, initialGrid = null) {
        if (!this.elements.sudokuGrid.children.length) {
            this.createGrid();
        }

        const cells = this.elements.sudokuGrid.children;
        
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const index = row * 9 + col;
                const cell = cells[index];
                const value = grid[row][col];
                
                // 清除所有样式类
                cell.className = 'sudoku-cell';
                
                // 设置数字
                cell.textContent = value === 0 ? '' : value;
                
                // 添加初始数字样式
                if (initialGrid && initialGrid[row][col] !== 0) {
                    cell.classList.add('given');
                }
                
                // 清除候选数字
                const candidates = cell.querySelector('.candidates');
                if (candidates) {
                    candidates.remove();
                }
            }
        }
    }

    /**
     * 更新单个格子
     */
    updateCell(row, col, number, isValid = true) {
        const index = row * 9 + col;
        const cell = this.elements.sudokuGrid.children[index];
        
        if (cell) {
            cell.textContent = number === 0 ? '' : number;
            
            // 移除错误样式
            cell.classList.remove('error');
            
            // 如果无效，添加错误样式
            if (!isValid && number !== 0) {
                cell.classList.add('error');
            }
        }
    }

    /**
     * 选择格子
     */
    selectCell(row, col) {
        // 清除之前的选择
        document.querySelectorAll('.sudoku-cell.selected').forEach(cell => {
            cell.classList.remove('selected');
        });

        // 选择新格子
        const index = row * 9 + col;
        const cell = this.elements.sudokuGrid.children[index];
        if (cell) {
            cell.classList.add('selected');
        }
    }

    /**
     * 高亮相关格子
     */
    highlightRelatedCells(row, col) {
        // 清除之前的高亮
        document.querySelectorAll('.sudoku-cell.highlighted, .sudoku-cell.same-number').forEach(cell => {
            cell.classList.remove('highlighted', 'same-number');
        });

        const selectedCell = this.elements.sudokuGrid.children[row * 9 + col];
        const selectedNumber = selectedCell.textContent;

        // 高亮同行、同列、同宫格
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                const index = i * 9 + j;
                const cell = this.elements.sudokuGrid.children[index];
                
                // 同行、同列或同宫格
                if (i === row || j === col || 
                    (Math.floor(i / 3) === Math.floor(row / 3) && 
                     Math.floor(j / 3) === Math.floor(col / 3))) {
                    if (!(i === row && j === col)) {
                        cell.classList.add('highlighted');
                    }
                }

                // 相同数字
                if (selectedNumber && cell.textContent === selectedNumber && 
                    !(i === row && j === col)) {
                    cell.classList.add('same-number');
                }
            }
        }
    }

    /**
     * 显示候选数字
     */
    showCandidates(row, col, candidates) {
        const index = row * 9 + col;
        const cell = this.elements.sudokuGrid.children[index];
        
        if (cell && cell.textContent === '' && candidates.length > 0) {
            // 移除现有候选数字
            const existingCandidates = cell.querySelector('.candidates');
            if (existingCandidates) {
                existingCandidates.remove();
            }

            // 创建候选数字容器
            const candidatesDiv = document.createElement('div');
            candidatesDiv.className = 'candidates';
            
            for (let i = 1; i <= 9; i++) {
                const candidateDiv = document.createElement('div');
                candidateDiv.className = 'candidate';
                if (candidates.includes(i)) {
                    candidateDiv.textContent = i;
                }
                candidatesDiv.appendChild(candidateDiv);
            }
            
            cell.appendChild(candidatesDiv);
        }
    }

    /**
     * 数字输入动画
     */
    animateNumberInput(row, col, number) {
        const index = row * 9 + col;
        const cell = this.elements.sudokuGrid.children[index];
        
        if (cell) {
            cell.classList.add(this.animations.numberPop);
            setTimeout(() => {
                cell.classList.remove(this.animations.numberPop);
            }, 200);
        }
    }

    /**
     * 显示错误
     */
    showError(row, col, message) {
        const index = row * 9 + col;
        const cell = this.elements.sudokuGrid.children[index];
        
        if (cell) {
            cell.classList.add('error');
            cell.classList.add(this.animations.shake);
            
            setTimeout(() => {
                cell.classList.remove(this.animations.shake);
            }, 500);
        }

        this.showStatus(message, 'error');
    }

    /**
     * 高亮错误格子
     */
    highlightErrors(errors) {
        // 清除之前的错误高亮
        document.querySelectorAll('.sudoku-cell.error').forEach(cell => {
            cell.classList.remove('error');
        });

        // 高亮新错误
        errors.forEach(error => {
            const index = error.row * 9 + error.col;
            const cell = this.elements.sudokuGrid.children[index];
            if (cell) {
                cell.classList.add('error');
            }
        });
    }

    /**
     * 清除高亮
     */
    clearHighlights() {
        document.querySelectorAll('.sudoku-cell').forEach(cell => {
            cell.classList.remove('selected', 'highlighted', 'same-number', 'error');
        });
    }

    /**
     * 选择难度
     */
    selectDifficulty(difficulty) {
        this.elements.difficultyBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.difficulty === difficulty) {
                btn.classList.add('active');
            }
        });
    }

    /**
     * 高亮选中的数字
     */
    highlightSelectedNumber(number) {
        // 清除之前的选择
        document.querySelectorAll('.number-btn.selected, .mobile-number-btn.selected').forEach(btn => {
            btn.classList.remove('selected');
        });

        // 高亮新选择
        document.querySelectorAll(`[data-number="${number}"]`).forEach(btn => {
            btn.classList.add('selected');
        });
    }

    /**
     * 更新计时器
     */
    updateTimer(time) {
        if (this.elements.timer) {
            this.elements.timer.textContent = this.gameLogic.formatTime(time);
        }
    }

    /**
     * 更新最佳时间
     */
    updateBestTime(difficulty) {
        if (this.elements.bestTime) {
            const stats = this.gameLogic.getStatistics();
            const bestTime = stats.bestTimes[difficulty];
            this.elements.bestTime.textContent = bestTime ? 
                `最佳: ${this.gameLogic.formatTime(bestTime)}` : '最佳: --:--';
        }
    }

    /**
     * 更新完成进度
     */
    updateCompletionProgress(percentage) {
        // 可以在这里添加进度条显示
        console.log(`完成进度: ${percentage}%`);
    }

    /**
     * 显示状态信息
     */
    showStatus(message, type = 'info') {
        if (this.elements.gameStatus) {
            this.elements.gameStatus.textContent = message;
            this.elements.gameStatus.className = `game-status ${type}`;
            
            // 自动隐藏
            setTimeout(() => {
                this.elements.gameStatus.textContent = '';
                this.elements.gameStatus.className = 'game-status';
            }, 3000);
        }
    }

    /**
     * 显示提示
     */
    showHint() {
        const hint = this.gameLogic.getHint();
        
        if (this.elements.hintContent) {
            this.elements.hintContent.innerHTML = `
                <div class="hint-type">${this.getHintTypeIcon(hint.type)} ${hint.technique || '提示'}</div>
                <div class="hint-message">${hint.message}</div>
                ${hint.candidates ? `<div class="hint-candidates">候选数字: ${hint.candidates.join(', ')}</div>` : ''}
            `;
        }

        // 如果有具体数字提示，高亮显示
        if (hint.number) {
            this.highlightSelectedNumber(hint.number);
        }
    }

    /**
     * 获取提示类型图标
     */
    getHintTypeIcon(type) {
        const icons = {
            'success': '✅',
            'error': '❌',
            'info': '💡',
            'warning': '⚠️'
        };
        return icons[type] || '💡';
    }

    /**
     * 更新提示开关
     */
    updateHintsToggle(enabled) {
        if (this.elements.hintsToggle) {
            this.elements.hintsToggle.checked = enabled;
        }
    }

    /**
     * 更新主题按钮
     */
    updateThemeButton(theme) {
        if (this.elements.themeToggle) {
            this.elements.themeToggle.textContent = theme === 'blue' ? '🌿' : '💙';
        }
    }

    /**
     * 显示完成模态框
     */
    showCompletionModal(data) {
        if (this.elements.completionModal) {
            this.elements.finalTime.textContent = this.gameLogic.formatTime(data.time);
            this.elements.finalDifficulty.textContent = this.getDifficultyName(data.difficulty);
            
            if (data.isNewRecord) {
                this.elements.newRecord.style.display = 'block';
            } else {
                this.elements.newRecord.style.display = 'none';
            }
            
            this.elements.completionModal.style.display = 'block';
        }
    }

    /**
     * 隐藏完成模态框
     */
    hideCompletionModal() {
        if (this.elements.completionModal) {
            this.elements.completionModal.style.display = 'none';
        }
    }

    /**
     * 切换暂停遮罩
     */
    togglePauseOverlay(isPaused) {
        if (this.elements.pauseOverlay) {
            this.elements.pauseOverlay.style.display = isPaused ? 'block' : 'none';
        }
    }

    /**
     * 获取难度名称
     */
    getDifficultyName(difficulty) {
        const names = {
            'beginner': '入门',
            'easy': '简单',
            'medium': '中等',
            'hard': '困难'
        };
        return names[difficulty] || difficulty;
    }

    /**
     * 打印单个题目
     */
    printSingle() {
        const gameState = this.gameLogic.getGameState();
        const printContent = this.generatePrintContent([{
            puzzle: gameState.currentGrid,
            difficulty: gameState.difficulty
        }], false);
        
        this.elements.printContainer.innerHTML = printContent;
        window.print();
    }

    /**
     * 打印多个题目
     */
    printMultiple() {
        const gameState = this.gameLogic.getGameState();
        const generator = new SudokuGenerator();
        const puzzles = generator.generateMultiple(gameState.difficulty, 4);
        
        const printContent = this.generatePrintContent(puzzles, true);
        this.elements.printContainer.innerHTML = printContent;
        window.print();
    }

    /**
     * 生成打印内容
     */
    generatePrintContent(puzzles, isMultiple) {
        const now = new Date();
        const dateStr = now.toLocaleDateString('zh-CN');
        const timeStr = now.toLocaleTimeString('zh-CN');
        
        let html = `
            <div class="print-page">
                <div class="print-header">
                    <h1>数独题目</h1>
                    <p>生成时间: ${dateStr} ${timeStr}</p>
                </div>
        `;

        if (isMultiple) {
            html += '<div class="four-grid-container">';
            puzzles.forEach((puzzle, index) => {
                html += this.generateSinglePrintGrid(puzzle, index + 1);
            });
            html += '</div>';
        } else {
            html += this.generateSinglePrintGrid(puzzles[0], 1);
        }

        html += '</div>';
        return html;
    }

    /**
     * 生成单个打印网格
     */
    generateSinglePrintGrid(puzzleData, index) {
        const difficultyName = this.getDifficultyName(puzzleData.difficulty);
        
        let html = `
            <div class="print-sudoku">
                <div class="print-header">
                    <div class="print-title">题目 ${index} - ${difficultyName}</div>
                </div>
                <div class="print-grid">
        `;

        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const value = puzzleData.puzzle[row][col];
                html += `<div class="print-cell">${value === 0 ? '' : value}</div>`;
            }
        }

        html += '</div></div>';
        return html;
    }

    /**
     * 显示打印选项（移动端）
     */
    showPrintOptions() {
        const options = ['打印当前题目', '打印4题合集', '取消'];
        const choice = prompt('选择打印选项:\n1. 打印当前题目\n2. 打印4题合集\n\n请输入数字 1 或 2:');
        
        if (choice === '1') {
            this.printSingle();
        } else if (choice === '2') {
            this.printMultiple();
        }
    }

    /**
     * 设置触摸事件
     */
    setupTouchEvents() {
        // 防止双击缩放
        document.addEventListener('touchstart', (e) => {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        });

        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        });

        // 优化移动端点击响应
        const buttons = document.querySelectorAll('button, .sudoku-cell');
        buttons.forEach(button => {
            button.addEventListener('touchstart', () => {
                button.style.transform = 'scale(0.95)';
            });
            
            button.addEventListener('touchend', () => {
                setTimeout(() => {
                    button.style.transform = '';
                }, 100);
            });
        });
    }

    /**
     * 响应式布局调整
     */
    handleResize() {
        const isMobile = window.innerWidth <= 992;
        
        if (isMobile) {
            this.elements.mobileNumberPanel.style.display = 'block';
        } else {
            this.elements.mobileNumberPanel.style.display = 'none';
        }
    }

    /**
     * 初始化UI
     */
    initialize() {
        // 创建网格
        this.createGrid();
        
        // 设置响应式监听
        window.addEventListener('resize', () => this.handleResize());
        this.handleResize();
        
        // 尝试加载保存的游戏状态
        if (this.gameLogic.loadGameState()) {
            const gameState = this.gameLogic.getGameState();
            this.renderGrid(gameState.currentGrid, gameState.initialGrid);
            this.selectDifficulty(gameState.difficulty);
            this.updateTimer(gameState.currentTime);
            this.updateBestTime(gameState.difficulty);
            this.updateHintsToggle(gameState.hintsEnabled);
            
            if (gameState.isPlaying && !gameState.isCompleted) {
                this.showStatus('游戏已恢复', 'info');
            }
        } else {
            // 开始新游戏
            this.gameLogic.startNewGame();
        }
        
        // 设置主题
        const gameState = this.gameLogic.getGameState();
        document.documentElement.setAttribute('data-theme', gameState.theme);
        this.updateThemeButton(gameState.theme);
    }
}