// 五子棋游戏主逻辑
class GomokuGame {
    constructor() {
        this.boardSize = 15;
        this.board = Array(this.boardSize).fill().map(() => Array(this.boardSize).fill(null));
        this.currentPlayer = 'black'; // 'black' 或 'white'
        this.gameOver = false;
        this.moveHistory = [];
        this.moveCount = 0;
        this.startTime = null;
        this.timerInterval = null;
        this.elapsedTime = 0;
        
        // 初始化DOM元素
        this.initElements();
        // 初始化棋盘
        this.initBoard();
        // 初始化事件监听
        this.initEventListeners();
        // 开始游戏计时
        this.startTimer();
        // 更新界面
        this.updateUI();
    }

    initElements() {
        this.boardElement = document.getElementById('game-board');
        this.moveCountElement = document.getElementById('move-count');
        this.gameTimeElement = document.getElementById('game-time');
        this.gameStatusElement = document.getElementById('game-status');
        this.historyListElement = document.getElementById('history-list');
        this.blackPlayerElement = document.querySelector('.black-player');
        this.whitePlayerElement = document.querySelector('.white-player');
        this.blackStatusElement = document.querySelector('.black-player .player-status');
        this.whiteStatusElement = document.querySelector('.white-player .player-status');
        
        // 按钮
        this.restartBtn = document.getElementById('restart-btn');
        this.hintBtn = document.getElementById('hint-btn');
        this.undoBtn = document.getElementById('undo-btn');
        
        // 模态框相关
        this.winModal = document.getElementById('win-modal');
        this.winnerInfoElement = document.getElementById('winner-info');
        this.closeModalBtn = document.getElementById('close-modal');
        this.playAgainBtn = document.getElementById('play-again-btn');
        this.closeWinBtn = document.getElementById('close-win-btn');
    }

    initBoard() {
        this.boardElement.innerHTML = '';
        
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const cell = document.createElement('div');
                cell.className = 'board-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                // 添加点击事件
                cell.addEventListener('click', () => this.handleCellClick(row, col));
                
                this.boardElement.appendChild(cell);
            }
        }
    }

    initEventListeners() {
        // 重新开始按钮
        this.restartBtn.addEventListener('click', () => this.restartGame());
        
        // 提示按钮
        this.hintBtn.addEventListener('click', () => this.showHint());
        
        // 悔棋按钮
        this.undoBtn.addEventListener('click', () => this.undoMove());
        
        // 模态框按钮
        this.closeModalBtn.addEventListener('click', () => this.hideWinModal());
        this.playAgainBtn.addEventListener('click', () => {
            this.hideWinModal();
            this.restartGame();
        });
        this.closeWinBtn.addEventListener('click', () => this.hideWinModal());
        
        // 点击模态框外部关闭
        this.winModal.addEventListener('click', (e) => {
            if (e.target === this.winModal) {
                this.hideWinModal();
            }
        });
    }

    handleCellClick(row, col) {
        if (this.gameOver || this.board[row][col] !== null) {
            return;
        }

        // 放置棋子
        this.placePiece(row, col, this.currentPlayer);
        
        // 检查是否获胜
        if (this.checkWin(row, col)) {
            this.gameOver = true;
            this.showWinModal(this.currentPlayer);
            this.gameStatusElement.textContent = '游戏结束';
            return;
        }
        
        // 切换玩家
        this.switchPlayer();
        
        // 更新界面
        this.updateUI();
    }

    placePiece(row, col, player) {
        // 更新棋盘数据
        this.board[row][col] = player;
        
        // 创建棋子元素
        const cell = this.getCellElement(row, col);
        const piece = document.createElement('div');
        piece.className = `piece ${player} placed`;
        
        cell.appendChild(piece);
        
        // 记录移动历史
        this.moveHistory.push({ row, col, player });
        this.moveCount++;
        
        // 更新历史记录
        this.updateHistory();
    }

    getCellElement(row, col) {
        const index = row * this.boardSize + col;
        return this.boardElement.children[index];
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 'black' ? 'white' : 'black';
    }

    checkWin(row, col) {
        const player = this.board[row][col];
        const directions = [
            [0, 1],   // 水平
            [1, 0],   // 垂直
            [1, 1],   // 对角线（右下）
            [1, -1]   // 对角线（左下）
        ];

        for (const [dx, dy] of directions) {
            let count = 1; // 当前位置已经有一个棋子
            
            // 正向检查
            for (let i = 1; i < 5; i++) {
                const newRow = row + dx * i;
                const newCol = col + dy * i;
                
                if (this.isValidPosition(newRow, newCol) && this.board[newRow][newCol] === player) {
                    count++;
                } else {
                    break;
                }
            }
            
            // 反向检查
            for (let i = 1; i < 5; i++) {
                const newRow = row - dx * i;
                const newCol = col - dy * i;
                
                if (this.isValidPosition(newRow, newCol) && this.board[newRow][newCol] === player) {
                    count++;
                } else {
                    break;
                }
            }
            
            if (count >= 5) {
                return true;
            }
        }
        
        return false;
    }

    isValidPosition(row, col) {
        return row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize;
    }

    updateUI() {
        // 更新移动计数
        this.moveCountElement.textContent = this.moveCount;
        
        // 更新玩家状态
        if (this.currentPlayer === 'black') {
            this.blackPlayerElement.classList.add('active');
            this.whitePlayerElement.classList.remove('active');
            this.blackStatusElement.textContent = '当前回合';
            this.whiteStatusElement.textContent = '等待中';
        } else {
            this.blackPlayerElement.classList.remove('active');
            this.whitePlayerElement.classList.add('active');
            this.blackStatusElement.textContent = '等待中';
            this.whiteStatusElement.textContent = '当前回合';
        }
        
        // 更新游戏状态
        if (!this.gameOver) {
            this.gameStatusElement.textContent = '游戏中';
        }
    }

    updateHistory() {
        this.historyListElement.innerHTML = '';
        
        if (this.moveHistory.length === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'history-empty';
            emptyDiv.innerHTML = `
                <i class="fas fa-chess"></i>
                <p>游戏开始，请黑棋先行</p>
            `;
            this.historyListElement.appendChild(emptyDiv);
            return;
        }
        
        // 显示最近20步
        const startIndex = Math.max(0, this.moveHistory.length - 20);
        
        for (let i = startIndex; i < this.moveHistory.length; i++) {
            const move = this.moveHistory[i];
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            
            const playerName = move.player === 'black' ? '黑棋' : '白棋';
            const rowChar = String.fromCharCode(65 + move.row); // A-O
            const colNum = move.col + 1;
            
            historyItem.innerHTML = `
                <div class="history-piece ${move.player}">${i + 1}</div>
                <div class="history-details">
                    <p class="history-move">${playerName} 第${i + 1}步</p>
                    <p class="history-coords">位置: ${rowChar}${colNum}</p>
                </div>
            `;
            
            this.historyListElement.appendChild(historyItem);
        }
        
        // 滚动到底部
        this.historyListElement.scrollTop = this.historyListElement.scrollHeight;
    }

    startTimer() {
        this.startTime = Date.now();
        this.elapsedTime = 0;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        this.timerInterval = setInterval(() => {
            if (!this.gameOver) {
                this.elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
                this.updateTimer();
            }
        }, 1000);
    }

    updateTimer() {
        const minutes = Math.floor(this.elapsedTime / 60).toString().padStart(2, '0');
        const seconds = (this.elapsedTime % 60).toString().padStart(2, '0');
        this.gameTimeElement.textContent = `${minutes}:${seconds}`;
    }

    showHint() {
        if (this.gameOver) return;
        
        // 简单的提示：找到第一个空位
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] === null) {
                    const cell = this.getCellElement(row, col);
                    cell.style.boxShadow = '0 0 0 3px #4CAF50';
                    
                    // 3秒后移除提示
                    setTimeout(() => {
                        cell.style.boxShadow = '';
                    }, 3000);
                    
                    return;
                }
            }
        }
    }

    undoMove() {
        if (this.moveHistory.length === 0 || this.gameOver) return;
        
        const lastMove = this.moveHistory.pop();
        this.board[lastMove.row][lastMove.col] = null;
        
        // 移除棋子元素
        const cell = this.getCellElement(lastMove.row, lastMove.col);
        const piece = cell.querySelector('.piece');
        if (piece) {
            piece.remove();
        }
        
        // 切换回上一个玩家
        this.switchPlayer();
        
        // 更新计数
        this.moveCount--;
        
        // 更新界面
        this.updateUI();
        this.updateHistory();
    }

    showWinModal(winner) {
        const winnerName = winner === 'black' ? '黑棋玩家' : '白棋玩家';
        const winnerColor = winner === 'black' ? 'black' : 'white';
        const winnerIcon = winner === 'black' ? '<i class="fas fa-crown"></i>' : '<i class="fas fa-trophy"></i>';
        
        this.winnerInfoElement.innerHTML = `
            <div class="winner-icon ${winnerColor}">
                ${winnerIcon}
            </div>
            <h3 class="winner-text">${winnerName} 获胜!</h3>
            <p class="winner-details">
                共 ${this.moveCount} 步，用时 ${this.formatTime(this.elapsedTime)}
            </p>
        `;
        
        this.winModal.style.display = 'flex';
    }

    hideWinModal() {
        this.winModal.style.display = 'none';
    }

    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}分${remainingSeconds}秒`;
    }

    restartGame() {
        // 重置游戏状态
        this.board = Array(this.boardSize).fill().map(() => Array(this.boardSize).fill(null));
        this.currentPlayer = 'black';
        this.gameOver = false;
        this.moveHistory = [];
        this.moveCount = 0;
        
        // 清除计时器
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        // 重新初始化棋盘
        this.initBoard();
        
        // 重新开始计时
        this.startTimer();
        
        // 更新界面
        this.updateUI();
        this.updateHistory();
        
        // 更新游戏状态
        this.gameStatusElement.textContent = '游戏中';
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    const game = new GomokuGame();
    
    // 将游戏实例暴露给全局，方便调试
    window.gomokuGame = game;
    
    console.log('五子棋游戏已初始化！');
    console.log('游戏控制台命令:');
    console.log('- gomokuGame.restartGame() - 重新开始游戏');
    console.log('- gomokuGame.showHint() - 显示提示');
    console.log('- gomokuGame.undoMove() - 悔棋');
});