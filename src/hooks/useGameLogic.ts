/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { TileType, TileInfo, BoardState, Position, GameStatus, LevelConfig } from '../types';
import { LEVEL_CONFIGS } from '../data/taxFacts';
import { soundManager } from '../utils/soundManager';

const GRID_SIZE = 8;
const TILE_TYPES = Object.values(TileType);

// 產生隨機 ID
const generateId = () => Math.random().toString(36).substring(2, 9);

// 隨機獲取一種方塊類型
const getRandomType = (): TileType => {
  return TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)];
};

const getTileNameWithEmoji = (type: TileType): string => {
  switch (type) {
    case TileType.CAR: return '汽車 🚗';
    case TileType.MOTORCYCLE: return '機車 🛵';
    case TileType.EV: return '電動車 ⚡';
    case TileType.TAX_BILL: return '稅單 🧾';
    case TileType.PAYMENT: return '繳稅 💰';
    case TileType.PENALTY: return '罰單 🚨';
    default: return '';
  }
};

const generateRandomConfig = (lvl: number): LevelConfig => {
  const allTypes = Object.values(TileType);
  
  let targetTypesCount = 1;
  let moves = 18;
  let targetScore = 1000;
  
  if (lvl === 1) {
    targetTypesCount = 1;
    moves = 18;
    targetScore = 1000;
  } else if (lvl === 2) {
    targetTypesCount = 2;
    moves = 22;
    targetScore = 1800;
  } else if (lvl === 3) {
    targetTypesCount = 3;
    moves = 24;
    targetScore = 2500;
  } else {
    targetTypesCount = 4;
    moves = 25;
    targetScore = 3500;
  }
  
  const shuffledTypes = [...allTypes].sort(() => Math.random() - 0.5);
  const selectedTypes = shuffledTypes.slice(0, targetTypesCount);
  
  const targets: { [key in TileType]?: number } = {};
  selectedTypes.forEach((type) => {
    let reqCount = 10;
    if (lvl === 1) {
      reqCount = 8 + Math.floor(Math.random() * 5); // 8 ~ 12
    } else if (lvl === 2) {
      reqCount = 10 + Math.floor(Math.random() * 6); // 10 ~ 15
    } else if (lvl === 3) {
      reqCount = 12 + Math.floor(Math.random() * 7); // 12 ~ 18
    } else {
      reqCount = 15 + Math.floor(Math.random() * 8); // 15 ~ 22
    }
    targets[type] = reqCount;
  });
  
  let description = '';
  if (lvl === 1) {
    const mainType = selectedTypes[0];
    description = `第一關挑戰開始！請在 ${moves} 步內消除收集 ${targets[mainType]} 個「${getTileNameWithEmoji(mainType)}」，開啟我們的牌照稅智慧學習之旅吧！`;
  } else if (lvl === 2) {
    const names = selectedTypes.map((t) => `${targets[t]}個「${getTileNameWithEmoji(t)}」`).join(' 與 ');
    description = `綠色環保與租稅教育！請在 ${moves} 步內收集 ${names}，宣導低碳節能綠生活！`;
  } else if (lvl === 3) {
    const names = selectedTypes.map((t) => `${targets[t]}個「${getTileNameWithEmoji(t)}」`).join('、');
    description = `難度升級！請在 ${moves} 步內收集 ${names}，考驗你的快速反應與眼力！`;
  } else {
    const names = selectedTypes.map((t) => `${targets[t]}個「${getTileNameWithEmoji(t)}」`).join('、');
    description = `終極大挑戰！全方位考驗你的眼界。請在 ${moves} 步內成功收集 ${names}，證明你已是熟知使用牌照稅規範與繳納流程的稅務專家！`;
  }
  
  return {
    level: lvl,
    targetScore,
    moves,
    targets,
    description,
  };
};

export function useGameLogic() {
  const [level, setLevel] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [moves, setMoves] = useState<number>(18);
  const [board, setBoard] = useState<BoardState>([]);
  const [selectedTile, setSelectedTile] = useState<Position | null>(null);
  const [targets, setTargets] = useState<{ [key in TileType]?: number }>({});
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.PLAYING);
  const [combo, setCombo] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [showShuffleNotice, setShowShuffleNotice] = useState<boolean>(false);
  const [hintTiles, setHintTiles] = useState<[Position, Position] | null>(null);

  // 獲取當前關卡設定
  const [currentConfig, setCurrentConfig] = useState<LevelConfig>(() => generateRandomConfig(1));

  // 為了在非同步 callback 中能取得最新的 state，我們可以使用 ref 或精心控制狀態
  const boardRef = useRef<BoardState>([]);
  boardRef.current = board;

  const isAnimatingRef = useRef<boolean>(false);
  isAnimatingRef.current = isAnimating;

  // 1. 初始化與關卡載入
  const initLevel = useCallback((lvl: number) => {
    const config = generateRandomConfig(lvl);
    setCurrentConfig(config);
    setMoves(config.moves);
    setScore(0);
    setCombo(0);
    setGameStatus(GameStatus.PLAYING);
    setSelectedTile(null);
    setHintTiles(null);
    setIsAnimating(false);
    setShowShuffleNotice(false);

    // 初始化收集進度：將設定的 targets 初始化為 0
    const initialTargets: { [key in TileType]?: number } = {};
    if (config.targets) {
      Object.keys(config.targets).forEach((key) => {
        initialTargets[key as TileType] = 0;
      });
    }
    setTargets(initialTargets);

    // 建立無初始 Match-3 的棋盤
    let newBoard: BoardState = [];
    let hasValidMoves = false;

    // 重複嘗試，直到生成一個「無開局消除」且「有解（有可行移動）」的棋盤
    let attempts = 0;
    while (attempts < 100) {
      newBoard = createCleanBoard();
      if (checkHasMoves(newBoard)) {
        hasValidMoves = true;
        break;
      }
      attempts++;
    }

    setBoard(newBoard);
  }, []);

  // 建立沒有任何 Match-3 的乾淨棋盤
  const createCleanBoard = (): BoardState => {
    const newBoard: BoardState = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      newBoard[r] = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        let type = getRandomType();
        // 檢查是否會與左邊兩個或上面兩個形成 Match-3，如果是，則重新選擇直到不重複
        while (
          (c >= 2 && newBoard[r][c - 1].type === type && newBoard[r][c - 2].type === type) ||
          (r >= 2 && newBoard[r - 1][c].type === type && newBoard[r - 2][c].type === type)
        ) {
          type = getRandomType();
        }
        newBoard[r][c] = {
          id: generateId(),
          type,
          row: r,
          col: c,
        };
      }
    }
    return newBoard;
  };

  // 檢查棋盤中是否還有任何可行的移動（死局偵測）
  const checkHasMoves = (tempBoard: BoardState): boolean => {
    // 虛擬交換相鄰兩個方塊，檢查是否會產生 Match
    const directions = [
      { r: 0, c: 1 }, // 右
      { r: 1, c: 0 }, // 下
    ];

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        for (const dir of directions) {
          const nr = r + dir.r;
          const nc = c + dir.c;
          if (nr < GRID_SIZE && nc < GRID_SIZE) {
            // 複製一個小範圍或完整棋盤做模擬
            const simulatedBoard = tempBoard.map((row) => row.map((tile) => ({ ...tile })));
            // 模擬交換
            const temp = simulatedBoard[r][c].type;
            simulatedBoard[r][c].type = simulatedBoard[nr][nc].type;
            simulatedBoard[nr][nc].type = temp;

            // 檢查是否有 match
            if (findMatches(simulatedBoard).length > 0) {
              return true; // 只要有一種解就回傳 true
            }
          }
        }
      }
    }
    return false;
  };

  // 尋找一個可供消除的移動組合（提示用）
  const findHintMoves = (tempBoard: BoardState): [Position, Position] | null => {
    if (!tempBoard || tempBoard.length === 0) return null;
    const directions = [
      { r: 0, c: 1 }, // 右
      { r: 1, c: 0 }, // 下
    ];

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        for (const dir of directions) {
          const nr = r + dir.r;
          const nc = c + dir.c;
          if (nr < GRID_SIZE && nc < GRID_SIZE) {
            // 複製棋盤做模擬
            const simulatedBoard = tempBoard.map((row) => row.map((tile) => ({ ...tile })));
            // 模擬交換
            const temp = simulatedBoard[r][c].type;
            simulatedBoard[r][c].type = simulatedBoard[nr][nc].type;
            simulatedBoard[nr][nc].type = temp;

            // 檢查是否產生 Match
            if (findMatches(simulatedBoard).length > 0) {
              return [{ row: r, col: c }, { row: nr, col: nc }];
            }
          }
        }
      }
    }
    return null;
  };

  // 尋找棋盤上的所有 Match-3 或以上連線
  const findMatches = (tempBoard: BoardState): Position[] => {
    const matchedSet = new Set<string>();

    // 1. 橫向檢查
    for (let r = 0; r < GRID_SIZE; r++) {
      let matchCount = 1;
      let matchType: TileType | null = null;
      let startCol = 0;

      for (let c = 0; c < GRID_SIZE; c++) {
        const type = tempBoard[r][c]?.type;
        if (c === 0) {
          matchType = type;
          startCol = 0;
          matchCount = 1;
        } else {
          if (type && type === matchType) {
            matchCount++;
          } else {
            if (matchCount >= 3) {
              for (let i = startCol; i < c; i++) {
                matchedSet.add(`${r},${i}`);
              }
            }
            matchType = type;
            startCol = c;
            matchCount = 1;
          }
        }
      }
      // 處理到行末的情況
      if (matchCount >= 3) {
        for (let i = startCol; i < GRID_SIZE; i++) {
          matchedSet.add(`${r},${i}`);
        }
      }
    }

    // 2. 縱向檢查
    for (let c = 0; c < GRID_SIZE; c++) {
      let matchCount = 1;
      let matchType: TileType | null = null;
      let startRow = 0;

      for (let r = 0; r < GRID_SIZE; r++) {
        const type = tempBoard[r][c]?.type;
        if (r === 0) {
          matchType = type;
          startRow = 0;
          matchCount = 1;
        } else {
          if (type && type === matchType) {
            matchCount++;
          } else {
            if (matchCount >= 3) {
              for (let i = startRow; i < r; i++) {
                matchedSet.add(`${i},${c}`);
              }
            }
            matchType = type;
            startRow = r;
            matchCount = 1;
          }
        }
      }
      // 處理到列末的情況
      if (matchCount >= 3) {
        for (let i = startRow; i < GRID_SIZE; i++) {
          matchedSet.add(`${i},${c}`);
        }
      }
    }

    // 轉換成 Position 陣列
    const results: Position[] = [];
    matchedSet.forEach((key) => {
      const [r, c] = key.split(',').map(Number);
      results.push({ row: r, col: c });
    });

    return results;
  };

  // 當死局時重新洗牌，並確保有解且沒有開局即消除
  const shuffleBoard = () => {
    setIsAnimating(true);
    setShowShuffleNotice(true);
    setTimeout(() => {
      let newBoard: BoardState = [];
      let attempts = 0;
      while (attempts < 100) {
        newBoard = createCleanBoard();
        if (checkHasMoves(newBoard)) {
          break;
        }
        attempts++;
      }
      setBoard(newBoard);
      setIsAnimating(false);
      setTimeout(() => setShowShuffleNotice(false), 2000);
    }, 800);
  };

  // 2. 遊戲生命週期初始化
  useEffect(() => {
    initLevel(level);
  }, [level, initLevel]);

  // 播放關卡勝負音效
  useEffect(() => {
    if (gameStatus === GameStatus.WIN) {
      soundManager.stopBGM();
      if (level === 4) {
        soundManager.playGrandWin();
      } else {
        soundManager.playWin();
      }
    } else if (gameStatus === GameStatus.LOSE) {
      soundManager.stopBGM();
      soundManager.playGameOver();
    }
  }, [gameStatus, level]);

  // 檢查關卡勝負狀態
  useEffect(() => {
    if (gameStatus !== GameStatus.PLAYING) return;

    // 檢查是否達成所有收集目標
    let allTargetsMet = true;
    if (currentConfig.targets) {
      Object.keys(currentConfig.targets).forEach((key) => {
        const req = currentConfig.targets[key as TileType] || 0;
        const current = targets[key as TileType] || 0;
        if (current < req) {
          allTargetsMet = false;
        }
      });
    }

    if (allTargetsMet) {
      setGameStatus(GameStatus.WIN);
    } else if (moves <= 0 && !isAnimating) {
      // 在沒有動畫、沒步數、目標未達成時，判定為輸
      setGameStatus(GameStatus.LOSE);
    }
  }, [score, targets, moves, currentConfig, gameStatus, isAnimating]);

  // 3. 處理消除連鎖非同步流程
  const processMatches = async (currentBoard: BoardState, comboCount: number = 1): Promise<BoardState> => {
    const matches = findMatches(currentBoard);
    if (matches.length === 0) {
      // 沒有 Match，結束連鎖，重設 combo，並檢查是否陷入死局
      setCombo(0);
      if (!checkHasMoves(currentBoard)) {
        shuffleBoard();
      }
      return currentBoard;
    }

    setCombo(comboCount);

    // 播放消除成功音效
    soundManager.playMatch();

    // A. 標記 matched 狀態
    let nextBoard = currentBoard.map((row) =>
      row.map((tile) => {
        const isMatched = matches.some((m) => m.row === tile.row && m.col === tile.col);
        return isMatched ? { ...tile, isMatched: true } : tile;
      })
    );
    setBoard(nextBoard);

    // 撥放消除動畫延遲
    await new Promise((resolve) => setTimeout(resolve, 350));

    // B. 計算分數與收集目標
    const collectedTypes: { [key in TileType]?: number } = {};
    matches.forEach((m) => {
      const tile = nextBoard[m.row][m.col];
      collectedTypes[tile.type] = (collectedTypes[tile.type] || 0) + 1;
    });

    // 更新分數：基本消一個 50 分，乘以 combo 加乘，並根據連鎖給予爆發加分
    const matchedCount = matches.length;
    const basePointsPerTile = 50;
    const comboMultiplier = 1 + (comboCount - 1) * 0.5;
    const addedScore = Math.floor(matchedCount * basePointsPerTile * comboMultiplier);
    setScore((prev) => prev + addedScore);

    // 更新收集目標
    setTargets((prev) => {
      const nextTargets = { ...prev };
      Object.keys(collectedTypes).forEach((key) => {
        const type = key as TileType;
        if (nextTargets[type] !== undefined) {
          const req = currentConfig.targets[type] || 0;
          nextTargets[type] = Math.min(req, (nextTargets[type] || 0) + (collectedTypes[type] || 0));
        }
      });
      return nextTargets;
    });

    // C. 掉落補位 (Gravity & Refill)
    // 我們需要建立新的 BoardState，把 isMatched 的地方置空並往下掉落
    const columns: TileInfo[][] = Array.from({ length: GRID_SIZE }, () => []);

    // 從下往上掃描每一列，蒐集存活的方塊
    for (let c = 0; c < GRID_SIZE; c++) {
      for (let r = GRID_SIZE - 1; r >= 0; r--) {
        if (!nextBoard[r][c].isMatched) {
          columns[c].push(nextBoard[r][c]);
        }
      }
    }

    // 補足上方空缺的新方塊
    const finalBoard: BoardState = Array.from({ length: GRID_SIZE }, () => []);
    for (let c = 0; c < GRID_SIZE; c++) {
      const currentColumn = columns[c];
      const remainingCount = currentColumn.length;
      const neededCount = GRID_SIZE - remainingCount;

      // 新生成的放最上方
      for (let i = 0; i < neededCount; i++) {
        const newRow = neededCount - 1 - i;
        currentColumn.push({
          id: generateId(),
          type: getRandomType(),
          row: newRow,
          col: c,
          isNew: true, // 標記為新掉落
        });
      }

      // 由於我們是從下往上裝的，現在把它反轉排回 row 0~7
      currentColumn.reverse();
      currentColumn.forEach((tile, index) => {
        tile.row = index;
        finalBoard[index][c] = tile;
      });
    }

    setBoard(finalBoard);

    // 撥放掉落落入延遲
    await new Promise((resolve) => setTimeout(resolve, 300));

    // 清除 isNew 狀態，以便下次動畫正常
    const cleanedBoard = finalBoard.map((row) =>
      row.map((tile) => ({ ...tile, isNew: false, isMatched: false }))
    );
    setBoard(cleanedBoard);

    // D. 遞迴進行連鎖消除
    return await processMatches(cleanedBoard, comboCount + 1);
  };

  // 4. 交換方塊與驗證
  const swapTiles = async (pos1: Position, pos2: Position) => {
    if (isAnimatingRef.current) return;
    setIsAnimating(true);

    const currentBoard = boardRef.current;
    // 深拷貝
    const nextBoard = currentBoard.map((row) => row.map((tile) => ({ ...tile })));

    // 進行數值交換
    const tile1 = nextBoard[pos1.row][pos1.col];
    const tile2 = nextBoard[pos2.row][pos2.col];

    const typeTemp = tile1.type;
    const idTemp = tile1.id;

    tile1.type = tile2.type;
    tile1.id = tile2.id;

    tile2.type = typeTemp;
    tile2.id = idTemp;

    // 更新狀態
    setBoard(nextBoard);

    // 等待交換動畫結束
    await new Promise((resolve) => setTimeout(resolve, 250));

    // 檢查是否有 match
    const matches = findMatches(nextBoard);

    if (matches.length > 0) {
      // 交換成功，扣減步數
      setMoves((prev) => prev - 1);
      // 開始消除與連鎖程序
      await processMatches(nextBoard, 1);
    } else {
      // 無效交換，播回彈動畫，把資料換回來
      const revertBoard = nextBoard.map((row) => row.map((tile) => ({ ...tile })));
      const rTile1 = revertBoard[pos1.row][pos1.col];
      const rTile2 = revertBoard[pos2.row][pos2.col];

      const typeTemp2 = rTile1.type;
      const idTemp2 = rTile1.id;

      rTile1.type = rTile2.type;
      rTile1.id = rTile2.id;

      rTile2.type = typeTemp2;
      rTile2.id = idTemp2;

      setBoard(revertBoard);
      // 等待回彈動畫結束
      await new Promise((resolve) => setTimeout(resolve, 250));
    }

    setSelectedTile(null);
    setIsAnimating(false);
  };

  // 5. 點擊與選擇方塊
  const handleSelectTile = (row: number, col: number) => {
    if (isAnimating || gameStatus !== GameStatus.PLAYING) return;

    if (!selectedTile) {
      setSelectedTile({ row, col });
    } else {
      // 如果重複點選，則取消選取
      if (selectedTile.row === row && selectedTile.col === col) {
        setSelectedTile(null);
        return;
      }

      // 檢查是否相鄰
      const rowDiff = Math.abs(selectedTile.row - row);
      const colDiff = Math.abs(selectedTile.col - col);
      const isNeighbor = (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);

      if (isNeighbor) {
        swapTiles(selectedTile, { row, col });
      } else {
        // 如果點選不相鄰方塊，則更換選取目標
        setSelectedTile({ row, col });
      }
    }
  };

  // 6. 滑動（Swipe）手勢處理
  const handleSwipe = (fromRow: number, fromCol: number, direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    if (isAnimating || gameStatus !== GameStatus.PLAYING) return;

    let toRow = fromRow;
    let toCol = fromCol;

    if (direction === 'UP') toRow = fromRow - 1;
    else if (direction === 'DOWN') toRow = fromRow + 1;
    else if (direction === 'LEFT') toCol = fromCol - 1;
    else if (direction === 'RIGHT') toCol = fromCol + 1;

    // 檢查邊界
    if (toRow >= 0 && toRow < GRID_SIZE && toCol >= 0 && toCol < GRID_SIZE) {
      swapTiles({ row: fromRow, col: fromCol }, { row: toRow, col: toCol });
    }
  };

  // 重玩關卡
  const restartLevel = () => {
    initLevel(level);
  };

  // 下一關
  const startNextLevel = () => {
    const nextLvl = level + 1;
    if (LEVEL_CONFIGS.some((c) => c.level === nextLvl)) {
      setLevel(nextLvl);
      initLevel(nextLvl);
    } else {
      // 如果超過最高關卡，代表通關全部，可以回到第一關或維持
      setLevel(1);
      initLevel(1);
    }
  };

  // 完全重置遊戲
  const resetGame = () => {
    setLevel(1);
    initLevel(1);
  };

  // 7. 停留太久未操作的提示計時器
  useEffect(() => {
    // 如果正在播放動畫，或者非遊戲進行中，清除提示並停止計時
    if (isAnimating || gameStatus !== GameStatus.PLAYING) {
      setHintTiles(null);
      return;
    }

    // 當任何影響局面的因素改變（如選取、盤面變動）時，先清除提示
    setHintTiles(null);

    // 設定 7 秒未操作的計時器
    const timer = setTimeout(() => {
      const foundHint = findHintMoves(board);
      if (foundHint) {
        setHintTiles(foundHint);
      }
    }, 7000); // 7 秒未操作即觸發提示

    return () => clearTimeout(timer);
  }, [board, selectedTile, isAnimating, gameStatus]);

  return {
    board,
    selectedTile,
    hintTiles,
    moves,
    score,
    level,
    targets,
    gameStatus,
    combo,
    isAnimating,
    showShuffleNotice,
    currentConfig,
    handleSelectTile,
    handleSwipe,
    restartLevel,
    startNextLevel,
    resetGame,
    shuffleBoard,
  };
}
