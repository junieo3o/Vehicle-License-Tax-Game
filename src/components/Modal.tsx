/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  XCircle, 
  BookOpen, 
  Play, 
  RotateCcw, 
  ArrowRight, 
  FileText, 
  Lightbulb, 
  AlertTriangle, 
  ShieldCheck 
} from 'lucide-react';
import { GameStatus, LevelConfig, TaxFact } from '../types';

interface ModalProps {
  isOpen: boolean;
  type: 'LEVEL_START' | 'GAME_OVER' | 'TAX_FACT_ONLY';
  gameStatus?: GameStatus;
  levelConfig: LevelConfig;
  score?: number;
  fact: TaxFact;
  onClose: () => void;
  onAction: () => void; // WIN -> 下一關, LOSE -> 重玩, START -> 開始玩
}

const getFactImage = (id: number) => {
  switch (id) {
    case 1:
    case 2:
    case 3:
      return '/image/photo5.png'; // 車籍與稅額說明
    case 4:
      return '/image/photo2.png'; // 環保純電免稅中
    case 7:
      return '/image/photo1.png'; // 多元管道輕鬆繳
    case 8:
      return '/image/photo6.png'; // 誠實納稅幸福安康
    case 5:
    case 6:
    case 9:
      return '/image/photo3.png'; // 宣導
    default:
      return null;
  }
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  type,
  gameStatus,
  levelConfig,
  score = 0,
  fact,
  onClose,
  onAction,
}) => {
  if (!isOpen) return null;

  // 取得稅務知識標籤對應的 icon
  const getTagIcon = (tag: string) => {
    switch (tag) {
      case '牌照稅基礎':
        return <FileText className="w-4 h-4 text-sky-500" />;
      case '環保與電動車':
        return <Lightbulb className="w-4 h-4 text-emerald-500" />;
      case '逾期與罰則':
        return <AlertTriangle className="w-4 h-4 text-rose-500" />;
      case '便捷繳稅':
        return <ShieldCheck className="w-4 h-4 text-teal-500" />;
      default:
        return <BookOpen className="w-4 h-4 text-indigo-500" />;
    }
  };

  const getTagColor = (tag: string) => {
    switch (tag) {
      case '牌照稅基礎':
        return 'bg-sky-50 text-sky-700 border-sky-150';
      case '環保與電動車':
        return 'bg-emerald-50 text-emerald-700 border-emerald-150';
      case '逾期與罰則':
        return 'bg-rose-50 text-rose-700 border-rose-150';
      case '便捷繳稅':
        return 'bg-teal-50 text-teal-700 border-teal-150';
      default:
        return 'bg-indigo-50 text-indigo-700 border-indigo-150';
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
        {/* 背景遮罩 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={type === 'TAX_FACT_ONLY' ? onClose : undefined} // 知識卡點擊背景可關閉
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        />

        {/* 視窗主體 */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="bg-white rounded-3xl w-full max-w-md p-6 md:p-8 shadow-2xl border border-slate-100 relative z-50 overflow-hidden"
        >
          {/* 彩色漸層頂部裝飾條 */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-400 via-teal-500 to-indigo-500" />

          {/* CLOSE 按鈕 (僅限純知識卡片) */}
          {type === 'TAX_FACT_ONLY' && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors p-1 bg-slate-50 hover:bg-slate-100 rounded-full"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}

          {/* 1. 關卡開始 */}
          {type === 'LEVEL_START' && (
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-indigo-50 border border-indigo-100 text-indigo-500 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
                <BookOpen className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black text-slate-800 font-sans tracking-tight mb-2">
                第 {levelConfig.level} 關：任務挑戰
              </h2>
              <p className="text-sm text-slate-600 font-sans leading-relaxed mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                {levelConfig.description}
              </p>

              {/* 稅務知識小熱身 */}
              <div className="w-full text-left bg-emerald-50/50 border border-emerald-100/50 rounded-2xl p-4 mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getTagColor(fact.tag)}`}>
                    {fact.tag}
                  </span>
                  <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                    <Lightbulb className="w-3.5 h-3.5 text-emerald-500" />
                    稅務小叮嚀
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  {getTagIcon(fact.tag)} {fact.title}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  {fact.content}
                </p>
              </div>

              <button
                onClick={onAction}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold rounded-2xl shadow-lg shadow-teal-100/50 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <Play className="w-5 h-5 fill-white" />
                接受挑戰，開始遊戲
              </button>
            </div>
          )}

          {/* 2. 遊戲勝負結算 */}
          {type === 'GAME_OVER' && (
            <div className="flex flex-col items-center text-center">
              {gameStatus === GameStatus.WIN ? (
                <>
                  <div className="w-16 h-16 bg-yellow-50 border border-yellow-100 text-yellow-500 rounded-full flex items-center justify-center mb-4 shadow-md animate-bounce">
                    <Trophy className="w-8 h-8 fill-yellow-500/20" />
                  </div>
                  <h2 className="text-2xl font-black text-slate-800 font-sans tracking-tight mb-1">
                    {levelConfig.level === 4 ? "🎉 恭喜完成全部闖關！" : "恭喜通關！"}
                  </h2>
                  <div className="text-xs text-slate-400 font-sans font-bold uppercase tracking-wider mb-4">
                    {levelConfig.level === 4 ? "🏆 榮獲「使用牌照稅大師」稱號！" : "成功解鎖全新稅務技能"}
                  </div>

                  <div className="bg-slate-50 w-full rounded-2xl p-3.5 border border-slate-100 flex justify-center mb-6">
                    <div className="text-center">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">通過關卡</div>
                      <div className="text-lg font-extrabold text-emerald-600">Level {levelConfig.level} / 4</div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 bg-rose-50 border border-rose-100 text-rose-500 rounded-full flex items-center justify-center mb-4 shadow-md">
                    <XCircle className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl font-black text-slate-800 font-sans tracking-tight mb-1">
                    步數用盡！
                  </h2>
                  <div className="text-xs text-rose-400 font-sans font-bold uppercase tracking-wider mb-4">
                    差一點點就過關了，再接再厲！
                  </div>
                </>
              )}

              {/* 稅務教育大補帖 */}
              <div className="w-full text-left bg-gradient-to-b from-indigo-50/40 to-white border border-indigo-100/50 rounded-2xl p-4.5 mb-6 shadow-sm">
                <div className="flex items-center gap-2 mb-2.5">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getTagColor(fact.tag)}`}>
                    {fact.tag}
                  </span>
                  <span className="text-xs font-bold text-indigo-500 flex items-center gap-1 font-sans">
                    <BookOpen className="w-3.5 h-3.5" />
                    本次收穫的稅務知識：
                  </span>
                </div>
                <h4 className="text-base font-extrabold text-slate-800 mb-1.5 flex items-center gap-1.5 leading-snug">
                  {getTagIcon(fact.tag)} {fact.title}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-sans bg-white/70 p-2.5 rounded-xl border border-slate-100">
                  {fact.content}
                </p>
              </div>

              {/* 操作按鈕 */}
              {gameStatus === GameStatus.WIN ? (
                <button
                  onClick={onAction}
                  className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold rounded-2xl shadow-lg shadow-teal-100/50 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <span>{levelConfig.level === 4 ? "完成闖關，回到主畫面" : "挑戰下一關"}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={onAction}
                  className="w-full py-3.5 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100/50 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>重新挑戰本關</span>
                </button>
              )}
            </div>
          )}

          {/* 3. 純稅務知識詳細查閱 */}
          {type === 'TAX_FACT_ONLY' && (
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mb-4 shadow-inner">
                <Lightbulb className="w-7 h-7" />
              </div>
              
              <div className="mb-2">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getTagColor(fact.tag)}`}>
                  {fact.tag}
                </span>
              </div>

              <h3 className="text-xl font-black text-slate-800 font-sans tracking-tight mb-4 text-center leading-snug">
                {fact.title}
              </h3>

              {getFactImage(fact.id) && (
                <div className="w-full aspect-video rounded-2xl overflow-hidden mb-4 border border-slate-200 shadow-sm bg-slate-50">
                  <img
                    src={getFactImage(fact.id)!}
                    alt={fact.title}
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              <div className="bg-slate-50/70 border border-slate-100 rounded-2xl p-5 w-full text-slate-600 text-sm leading-relaxed mb-6 font-sans">
                {fact.content}
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all active:scale-[0.98] text-sm"
              >
                我知道了，繼續遊戲
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
