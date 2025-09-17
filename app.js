/**
 * 应用程序入口文件
 * 初始化游戏并启动应用
 */

class SudokuApp {
    constructor() {
        this.gameLogic = null;
        this.uiController = null;
        this.isInitialized = false;
    }

    /**
     * 初始化应用程序
     */
    async initialize() {
        try {
            console.log('🎮 初始化数独游戏...');
            
            // 检查浏览器兼容性
            if (!this.checkBrowserCompatibility()) {
                this.showCompatibilityError();
                return;
            }

            // 初始化游戏逻辑
            this.gameLogic = new GameLogic();
            console.log('✅ 游戏逻辑初始化完成');

            // 初始化UI控制器
            this.uiController = new UIController(this.gameLogic);
            console.log('✅ UI控制器初始化完成');

            // 初始化UI
            this.uiController.initialize();
            console.log('✅ UI初始化完成');

            // 设置全局错误处理
            this.setupErrorHandling();

            // 设置性能监控
            this.setupPerformanceMonitoring();

            // 标记为已初始化
            this.isInitialized = true;
            
            console.log('🎉 数独游戏初始化成功！');
            
            // 显示欢迎信息
            this.showWelcomeMessage();

        } catch (error) {
            console.error('❌ 应用初始化失败:', error);
            this.showInitializationError(error);
        }
    }

    /**
     * 检查浏览器兼容性
     */
    checkBrowserCompatibility() {
        const requiredFeatures = [
            'localStorage' in window,
            'addEventListener' in document,
            'querySelector' in document,
            'classList' in document.createElement('div'),
            'JSON' in window,
            'Date' in window,
            'Array.from' in window || Array.from
        ];

        return requiredFeatures.every(feature => feature);
    }

    /**
     * 显示兼容性错误
     */
    showCompatibilityError() {
        const errorHtml = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: white;
                padding: 30px;
                border-radius: 10px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                text-align: center;
                z-index: 9999;
                max-width: 400px;
            ">
                <h2 style="color: #f44336; margin-bottom: 15px;">⚠️ 浏览器不兼容</h2>
                <p style="margin-bottom: 20px; line-height: 1.6;">
                    您的浏览器版本过旧，无法运行此数独游戏。<br>
                    请升级到以下浏览器的最新版本：
                </p>
                <ul style="text-align: left; margin-bottom: 20px;">
                    <li>Chrome 70+</li>
                    <li>Firefox 65+</li>
                    <li>Safari 12+</li>
                    <li>Edge 79+</li>
                </ul>
                <button onclick="window.location.reload()" style="
                    background: #2196F3;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                ">重新加载</button>
            </div>
        `;
        
        document.body.innerHTML = errorHtml;
    }

    /**
     * 显示初始化错误
     */
    showInitializationError(error) {
        const errorHtml = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: white;
                padding: 30px;
                border-radius: 10px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                text-align: center;
                z-index: 9999;
                max-width: 400px;
            ">
                <h2 style="color: #f44336; margin-bottom: 15px;">❌ 初始化失败</h2>
                <p style="margin-bottom: 20px; line-height: 1.6;">
                    游戏初始化时发生错误，请刷新页面重试。<br>
                    如果问题持续存在，请检查网络连接。
                </p>
                <details style="margin-bottom: 20px; text-align: left;">
                    <summary style="cursor: pointer; color: #666;">错误详情</summary>
                    <pre style="
                        background: #f5f5f5;
                        padding: 10px;
                        border-radius: 5px;
                        font-size: 12px;
                        overflow: auto;
                        margin-top: 10px;
                    ">${error.message}</pre>
                </details>
                <button onclick="window.location.reload()" style="
                    background: #2196F3;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                ">刷新页面</button>
            </div>
        `;
        
        document.body.innerHTML = errorHtml;
    }

    /**
     * 设置全局错误处理
     */
    setupErrorHandling() {
        // 捕获未处理的JavaScript错误
        window.addEventListener('error', (event) => {
            console.error('全局错误:', event.error);
            this.handleGlobalError(event.error);
        });

        // 捕获未处理的Promise拒绝
        window.addEventListener('unhandledrejection', (event) => {
            console.error('未处理的Promise拒绝:', event.reason);
            this.handleGlobalError(event.reason);
        });
    }

    /**
     * 处理全局错误
     */
    handleGlobalError(error) {
        // 如果应用未初始化，不显示错误提示
        if (!this.isInitialized) {
            return;
        }

        // 显示用户友好的错误信息
        const errorMessage = this.getErrorMessage(error);
        
        if (this.uiController) {
            this.uiController.showStatus(errorMessage, 'error');
        } else {
            alert(errorMessage);
        }

        // 记录错误到本地存储（用于调试）
        this.logError(error);
    }

    /**
     * 获取用户友好的错误信息
     */
    getErrorMessage(error) {
        if (error.message && error.message.includes('localStorage')) {
            return '存储功能不可用，游戏进度可能无法保存';
        }
        
        if (error.message && error.message.includes('network')) {
            return '网络连接异常，请检查网络设置';
        }
        
        return '发生了一个错误，但游戏可以继续进行';
    }

    /**
     * 记录错误日志
     */
    logError(error) {
        try {
            const errorLog = {
                timestamp: new Date().toISOString(),
                message: error.message,
                stack: error.stack,
                userAgent: navigator.userAgent,
                url: window.location.href
            };

            const logs = JSON.parse(localStorage.getItem('sudoku_error_logs') || '[]');
            logs.push(errorLog);
            
            // 只保留最近10条错误日志
            if (logs.length > 10) {
                logs.splice(0, logs.length - 10);
            }
            
            localStorage.setItem('sudoku_error_logs', JSON.stringify(logs));
        } catch (e) {
            console.warn('无法保存错误日志:', e);
        }
    }

    /**
     * 设置性能监控
     */
    setupPerformanceMonitoring() {
        // 监控页面加载性能
        if ('performance' in window && 'timing' in performance) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const timing = performance.timing;
                    const loadTime = timing.loadEventEnd - timing.navigationStart;
                    
                    console.log(`📊 页面加载时间: ${loadTime}ms`);
                    
                    if (loadTime > 3000) {
                        console.warn('⚠️ 页面加载时间较长，可能影响用户体验');
                    }
                }, 0);
            });
        }

        // 监控内存使用（如果支持）
        if ('memory' in performance) {
            setInterval(() => {
                const memory = performance.memory;
                const usedMB = Math.round(memory.usedJSHeapSize / 1048576);
                const limitMB = Math.round(memory.jsHeapSizeLimit / 1048576);
                
                if (usedMB > limitMB * 0.8) {
                    console.warn(`⚠️ 内存使用率较高: ${usedMB}MB / ${limitMB}MB`);
                }
            }, 30000); // 每30秒检查一次
        }
    }

    /**
     * 显示欢迎信息
     */
    showWelcomeMessage() {
        // 检查是否是首次访问
        const isFirstVisit = !localStorage.getItem('sudoku_visited');
        
        if (isFirstVisit) {
            localStorage.setItem('sudoku_visited', 'true');
            
            setTimeout(() => {
                if (this.uiController) {
                    this.uiController.showStatus('欢迎来到数独游戏！选择难度开始游戏吧 🎮', 'info');
                }
            }, 1000);
        }
    }

    /**
     * 获取应用信息
     */
    getAppInfo() {
        return {
            name: '数独游戏',
            version: '1.0.0',
            author: 'CodeBuddy',
            description: '一个现代化的在线数独游戏，支持多难度级别和智能提示',
            features: [
                '4个难度级别',
                '智能提示系统',
                '响应式设计',
                '打印功能',
                '游戏统计',
                '自动保存'
            ]
        };
    }

    /**
     * 获取调试信息
     */
    getDebugInfo() {
        if (!this.isInitialized) {
            return { error: '应用未初始化' };
        }

        return {
            gameState: this.gameLogic.getGameState(),
            statistics: this.gameLogic.getStatistics(),
            performance: {
                memory: 'memory' in performance ? {
                    used: Math.round(performance.memory.usedJSHeapSize / 1048576) + 'MB',
                    total: Math.round(performance.memory.totalJSHeapSize / 1048576) + 'MB',
                    limit: Math.round(performance.memory.jsHeapSizeLimit / 1048576) + 'MB'
                } : 'Not supported',
                timing: 'timing' in performance ? performance.timing : 'Not supported'
            },
            browser: {
                userAgent: navigator.userAgent,
                language: navigator.language,
                platform: navigator.platform,
                cookieEnabled: navigator.cookieEnabled,
                onLine: navigator.onLine
            }
        };
    }

    /**
     * 清理应用数据
     */
    clearAppData() {
        const keys = [
            'sudoku_gamestate',
            'sudoku_statistics',
            'sudoku_visited',
            'sudoku_error_logs'
        ];

        keys.forEach(key => {
            try {
                localStorage.removeItem(key);
            } catch (e) {
                console.warn(`无法清除 ${key}:`, e);
            }
        });

        console.log('✅ 应用数据已清除');
        
        if (confirm('数据已清除，是否刷新页面？')) {
            window.location.reload();
        }
    }

    /**
     * 销毁应用实例
     */
    destroy() {
        if (this.gameLogic) {
            this.gameLogic.destroy();
        }
        
        this.isInitialized = false;
        console.log('🗑️ 应用实例已销毁');
    }
}

// 全局应用实例
let sudokuApp = null;

// DOM加载完成后初始化应用
document.addEventListener('DOMContentLoaded', async () => {
    console.log('📄 DOM加载完成，开始初始化应用...');
    
    sudokuApp = new SudokuApp();
    await sudokuApp.initialize();
});

// 页面卸载前清理
window.addEventListener('beforeunload', () => {
    if (sudokuApp) {
        sudokuApp.destroy();
    }
});

// 开发者工具（仅在开发环境中可用）
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.sudokuDebug = {
        app: () => sudokuApp,
        info: () => sudokuApp?.getAppInfo(),
        debug: () => sudokuApp?.getDebugInfo(),
        clear: () => sudokuApp?.clearAppData(),
        logs: () => {
            try {
                return JSON.parse(localStorage.getItem('sudoku_error_logs') || '[]');
            } catch (e) {
                return [];
            }
        }
    };
    
    console.log('🔧 开发者工具已加载，使用 window.sudokuDebug 访问调试功能');
}