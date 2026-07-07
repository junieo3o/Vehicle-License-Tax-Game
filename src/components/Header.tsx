/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Target, Compass, Zap } from 'lucide-react';
import { TileType } from '../types';
import { LEVEL_CONFIGS } from '../data/taxFacts';

interface HeaderProps {
  level: number;
  score: number;
  moves: number;
  targets: { [key in TileType]?: number };
  combo: number;
  targetsConfig: { [key in TileType]?: number };
}

export const Header: React.FC<HeaderProps> = ({
  level,
  moves,
  targets,
  combo,
  targetsConfig,
}) => {

  // 將 TileType 對應到 Emoji 或中文
  const getTargetName = (type: TileType) => {
    switch (type) {
      case TileType.CAR:
        return '🚗 汽車';
      case TileType.MOTORCYCLE:
        return '🛵 機車';
      case TileType.EV:
        return '⚡️ 電動車';
      case TileType.TAX_BILL:
        return '🧾 稅單';
      case TileType.PAYMENT:
        return '💰 繳稅';
      case TileType.PENALTY:
        return '🚨 罰單';
    }
  };

  return (
    <div className="w-full flex flex-col gap-2 relative">
      <div className="grid grid-cols-5 gap-2.5">
        {/* 左側欄位：佔 2 格，垂直排列關卡與剩餘步數 */}
        <div className="col-span-2 flex flex-col gap-2">
          {/* 關卡資訊 */}
          <div className="bg-slate-50 p-2 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center flex-1">
            <div className="text-[9px] text-slate-400 font-sans font-bold uppercase tracking-wider flex items-center gap-1">
              <Compass className="w-3 h-3 text-slate-400" />
              關卡
            </div>
            <div className="text-xs font-extrabold text-slate-700 font-sans mt-0.5">
              第 {level} 關
            </div>
          </div>

          {/* 剩餘步數（Moves） */}
          <div className={`
            p-2 rounded-2xl border flex flex-col items-center justify-center shadow-sm transition-colors duration-300 flex-1
            ${moves <= 5 
              ? 'bg-rose-50 border-rose-200 text-rose-600 animate-pulse' 
              : 'bg-orange-50 border-orange-100 text-orange-600'
            }
          `}>
            <div className="text-[9px] font-sans font-bold uppercase tracking-wider">剩餘步數</div>
            <div className="text-lg font-black font-sans mt-0.5">
              {moves}
            </div>
          </div>
        </div>

        {/* 右側欄位：佔 3 格，裝目標任務 */}
        <div className="col-span-3 bg-white p-2.5 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col justify-center gap-1.5">
          <div className="text-[10px] text-slate-500 font-sans font-bold flex items-center gap-1 border-b border-slate-100 pb-1">
            <Target className="w-3.5 h-3.5 text-blue-600" />
            <span>消除目標：</span>
          </div>
          
          <div className="flex flex-col gap-1 max-h-[85px] overflow-y-auto">
            {Object.keys(targetsConfig || {}).map((key) => {
              const type = key as TileType;
              const req = (targetsConfig || {})[type] || 0;
              const current = targets[type] || 0;
              const isCompleted = current >= req;

              return (
                <div
                  key={type}
                  className={`
                    flex items-center justify-between p-1 px-2 rounded-lg border text-[11px] font-semibold transition-all duration-300
                    ${isCompleted 
                      ? 'bg-slate-50 border-slate-200/50 opacity-55 line-through' 
                      : 'bg-slate-50 border-slate-100'
                    }
                  `}
                >
                  <div className="flex items-center gap-1">
                    <span className="text-xs">{getTargetName(type).split(' ')[0]}</span>
                    <span className="text-slate-700 font-medium text-[10px]">{getTargetName(type).split(' ')[1]}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-slate-700">{current}/{req}</span>
                    {isCompleted && (
                      <span className="text-emerald-600 font-bold ml-0.5">✓</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 連鎖 (Combo) 提示 */}
      {combo > 1 && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 z-30 pointer-events-none w-full max-w-xs flex justify-center">
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white py-1 px-3.5 rounded-full text-center text-[10px] font-black tracking-wider animate-bounce shadow-lg flex items-center justify-center gap-1 border border-purple-300">
            <Zap className="w-3.5 h-3.5 fill-white animate-pulse" />
            COMBO x{combo} 連鎖消除中！
          </div>
        </div>
      )}
    </div>
  );
};
