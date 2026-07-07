/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { TileType, TileInfo } from '../types';

interface TileProps {
  tile: TileInfo;
  isSelected: boolean;
  isHint: boolean;
  isAnimating: boolean;
  onClick: () => void;
  onSwipe: (direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => void;
}

export const Tile: React.FC<TileProps> = ({
  tile,
  isSelected,
  isHint,
  isAnimating,
  onClick,
  onSwipe,
}) => {
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipeTriggeredRef = useRef<boolean>(false);

  // 滑動偵測門檻值（只要拖曳超過這個像素寬度，立即在滑動中觸發交換，不用等滑鼠放開）
  const SWIPE_ACTIVE_THRESHOLD = 25;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return; // 僅支援滑鼠左鍵與觸控
    
    // 捕獲指針，讓滑鼠即使移出方塊範圍，事件也能正確監聽
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (err) {
      // 忽略部分瀏覽器不支援
    }
    
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    swipeTriggeredRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current || swipeTriggeredRef.current) return;

    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (Math.max(absDx, absDy) >= SWIPE_ACTIVE_THRESHOLD) {
      swipeTriggeredRef.current = true;
      
      // 判定滑動方向並立刻觸發 onSwipe
      if (absDx > absDy) {
        if (dx > 0) {
          onSwipe('RIGHT');
        } else {
          onSwipe('LEFT');
        }
      } else {
        if (dy > 0) {
          onSwipe('DOWN');
        } else {
          onSwipe('UP');
        }
      }

      // 觸發後立刻釋放指針捕獲，防止影響後續手勢
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch (err) {}
      pointerStartRef.current = null;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current) return;

    // 若未曾觸發過拖曳滑動，且放開時位移很小，則判定為「點擊選取」
    if (!swipeTriggeredRef.current) {
      const dx = e.clientX - pointerStartRef.current.x;
      const dy = e.clientY - pointerStartRef.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 15) {
        onClick();
      }
    }

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (err) {}
    pointerStartRef.current = null;
    swipeTriggeredRef.current = false;
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (err) {}
    pointerStartRef.current = null;
    swipeTriggeredRef.current = false;
  };

  // 精美向量 SVG 與顏色漸層定義
  const renderTileIcon = () => {
    switch (tile.type) {
      case TileType.CAR:
        return (
          <div className="text-xl sm:text-2xl filter drop-shadow-sm select-none transform hover:scale-110 transition-transform duration-150">
            🚗
          </div>
        );
      case TileType.MOTORCYCLE:
        return (
          <div className="text-xl sm:text-2xl filter drop-shadow-sm select-none transform hover:scale-110 transition-transform duration-150">
            🛵
          </div>
        );
      case TileType.EV:
        return (
          <div className="text-xl sm:text-2xl filter drop-shadow-sm select-none transform hover:scale-110 transition-transform duration-150 relative">
            ⚡️
          </div>
        );
      case TileType.TAX_BILL:
        return (
          <div className="text-xl sm:text-2xl filter drop-shadow-sm select-none transform hover:scale-110 transition-transform duration-150">
            🧾
          </div>
        );
      case TileType.PAYMENT:
        return (
          <div className="text-xl sm:text-2xl filter drop-shadow-sm select-none transform hover:scale-110 transition-transform duration-150">
            💰
          </div>
        );
      case TileType.PENALTY:
        return (
          <div className="text-xl sm:text-2xl filter drop-shadow-sm select-none transform hover:scale-110 transition-transform duration-150">
            🚨
          </div>
        );
      default:
        return null;
    }
  };

  // 根據方塊種類決定外觀與柔和背景 (極致可愛、高識別度的粉嫩馬卡龍色系)
  const getTileStyles = () => {
    switch (tile.type) {
      case TileType.CAR:
        return 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-600 shadow-[inset_0_-3px_0_rgba(14,165,233,0.15)]';
      case TileType.MOTORCYCLE:
        return 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-600 shadow-[inset_0_-3px_0_rgba(245,158,11,0.15)]';
      case TileType.EV:
        return 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-600 shadow-[inset_0_-3px_0_rgba(16,185,129,0.15)]';
      case TileType.TAX_BILL:
        return 'bg-violet-50 hover:bg-violet-100 border-violet-200 text-violet-600 shadow-[inset_0_-3px_0_rgba(139,92,246,0.15)]';
      case TileType.PAYMENT:
        return 'bg-teal-50 hover:bg-teal-100 border-teal-200 text-teal-600 shadow-[inset_0_-3px_0_rgba(20,184,166,0.15)]';
      case TileType.PENALTY:
        return 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600 shadow-[inset_0_-3px_0_rgba(244,63,94,0.15)]';
    }
  };

  return (
    <motion.div
      layoutId={tile.id}
      id={`tile-${tile.row}-${tile.col}`}
      className={`
        w-full aspect-square rounded-xl border flex flex-col items-center justify-center cursor-pointer select-none touch-none
        relative transition-all duration-150 p-1
        ${getTileStyles()}
        ${isSelected ? 'border-4 border-amber-400 bg-white scale-110 z-20 shadow-xl ring-4 ring-amber-200/50' : (isHint ? 'ring-4 ring-indigo-400 border-indigo-400 z-10 shadow-[0_0_12px_rgba(129,140,248,0.8)]' : 'hover:scale-[1.02]')}
        ${tile.isMatched ? 'opacity-0 scale-50 transition-all duration-300' : ''}
      `}
      initial={tile.isNew ? { y: -50, opacity: 0 } : { scale: 0.9, opacity: 1 }}
      animate={{
        scale: isSelected ? 1.08 : (isHint ? [1, 1.05, 1] : 1),
        opacity: tile.isMatched ? 0 : 1,
        y: 0,
      }}
      transition={isHint && !isSelected ? {
        scale: {
          repeat: Infinity,
          duration: 1.5,
          ease: "easeInOut"
        },
        default: {
          type: 'spring',
          stiffness: 400,
          damping: 24
        }
      } : {
        type: 'spring',
        stiffness: 400,
        damping: 24,
      }}
      // 指標事件 (統一支援滑鼠直接拖曳與觸控拖曳，具備指針捕獲功能)
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      // 避免瀏覽器預設的 HTML5 拖曳行為干擾滑動手勢
      onDragStart={(e) => e.preventDefault()}
    >
      {/* 消除特效 */}
      {tile.isMatched && (
        <span className="absolute inset-0 bg-white/40 rounded-2xl animate-ping" />
      )}

      {/* Emoji Icon Container */}
      <div className="flex flex-col items-center justify-center flex-1">
        {renderTileIcon()}
      </div>
    </motion.div>
  );
};
