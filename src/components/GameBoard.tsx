/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BoardState, Position } from '../types';
import { Tile } from './Tile';
import { RefreshCw } from 'lucide-react';

interface GameBoardProps {
  board: BoardState;
  selectedTile: Position | null;
  hintTiles: [Position, Position] | null;
  isAnimating: boolean;
  showShuffleNotice: boolean;
  onSelectTile: (row: number, col: number) => void;
  onSwipe: (row: number, col: number, direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  selectedTile,
  hintTiles,
  isAnimating,
  showShuffleNotice,
  onSelectTile,
  onSwipe,
}) => {
  if (!board || board.length === 0) {
    return (
      <div className="w-full aspect-square max-w-[480px] mx-auto bg-slate-100 rounded-3xl flex items-center justify-center border border-slate-200">
        <div className="text-slate-400 font-sans text-sm animate-pulse flex items-center gap-2">
          <RefreshCw className="w-5 h-5 animate-spin" />
          正在初始化棋盤...
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[480px] mx-auto relative select-none">
      {/* 棋盤底座卡片：Sleek Interface 設計主題，白色背景、厚灰邊，優化內距與圓角防止方塊在手機上被遮擋 */}
      <div className="w-full aspect-square bg-white p-4 sm:p-5 rounded-[24px] sm:rounded-[32px] shadow-2xl border-4 border-slate-200 relative overflow-hidden flex flex-col justify-between">
        {/* 背景網格浮雕裝飾 (讓遊戲盤看起來有顆粒感、有質感) */}
        <div className="absolute inset-0 grid grid-cols-8 grid-rows-8 p-4 sm:p-5 gap-1 sm:gap-1.5 pointer-events-none opacity-5">
          {Array.from({ length: 64 }).map((_, i) => (
            <div key={i} className="bg-slate-700 rounded-xl border border-slate-900/10" />
          ))}
        </div>

        {/* 實際方塊渲染 (Grid) - 採用絕對定位與內距，確保與背景網格100%對齊且絕不超出棋盤邊界 */}
        <div className="absolute inset-0 grid grid-cols-8 grid-rows-8 p-4 sm:p-5 gap-1 sm:gap-1.5 z-10">
          {board.map((rowArr, r) =>
            rowArr.map((tile, c) => {
              const isSelected = selectedTile !== null && selectedTile.row === r && selectedTile.col === c;
              const isHint = hintTiles ? hintTiles.some((h) => h.row === r && h.col === c) : false;
              return (
                <Tile
                  key={tile.id}
                  tile={tile}
                  isSelected={isSelected}
                  isHint={isHint}
                  isAnimating={isAnimating}
                  onClick={() => onSelectTile(r, c)}
                  onSwipe={(direction) => onSwipe(r, c, direction)}
                />
              );
            })
          )}
        </div>

        {/* 洗牌 (Shuffle) 覆蓋動畫 */}
        {showShuffleNotice && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-white animate-fade-in p-6 text-center">
            <div className="p-4 bg-purple-600/20 border border-purple-500/30 rounded-2xl flex flex-col items-center">
              <RefreshCw className="w-12 h-12 text-purple-400 animate-spin mb-4" />
              <h4 className="text-lg font-bold text-purple-300 font-sans mb-1">
                無解自動重組
              </h4>
              <p className="text-xs text-slate-300 max-w-xs font-sans leading-relaxed">
                盤面已無任何可供消除的移動組合，
                正在為您重新洗牌，請稍候！
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 底部拖曳滑動操作指南提示 */}
      <div className="text-center text-[11px] text-slate-400 mt-2 font-medium flex items-center justify-center gap-1.5">
        <span>💡 提示：點擊或拖曳滑動相鄰兩個方塊，即可交換位置！</span>
      </div>
    </div>
  );
};
