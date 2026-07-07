/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { useGameLogic } from './hooks/useGameLogic';
import { Header } from './components/Header';
import { GameBoard } from './components/GameBoard';
import { Modal } from './components/Modal';
import { PortraitPrompt } from './components/PortraitPrompt';
import { TAX_FACTS, LEVEL_CONFIGS } from './data/taxFacts';
import { GameStatus, TileType, TaxFact } from './types';
import { soundManager } from './utils/soundManager';
import { 
  Play, 
  BookOpen, 
  HelpCircle, 
  Info, 
  Home as HomeIcon, 
  RotateCcw, 
  Sparkles,
  Award,
  ArrowLeft,
  ChevronRight,
  ShieldAlert,
  Volume2,
  VolumeX,
  Volume1
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'HOME' | 'GAME' | 'WIKI'>('HOME');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'LEVEL_START' | 'GAME_OVER' | 'TAX_FACT_ONLY'>('LEVEL_START');
  const [selectedFact, setSelectedFact] = useState<TaxFact>(TAX_FACTS[0]);

  const {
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
  } = useGameLogic();

  const [isMuted, setIsMuted] = useState(soundManager.getMuted());
  const [volume, setVolume] = useState(soundManager.getVolume());

  // 處理 BGM 播放與暫停
  useEffect(() => {
    if (activeTab === 'GAME' && gameStatus === GameStatus.PLAYING) {
      soundManager.playBGM();
    } else {
      soundManager.stopBGM();
    }
  }, [activeTab, gameStatus]);

  const handleToggleMute = () => {
    const nextMute = !isMuted;
    soundManager.setMute(nextMute);
    setIsMuted(nextMute);
  };

  const handleVolumeChange = (newVolume: number) => {
    soundManager.setVolume(newVolume);
    setVolume(newVolume);
    if (newVolume > 0 && isMuted) {
      soundManager.setMute(false);
      setIsMuted(false);
    }
  };

  // 隨機抽選一條稅務常識
  const getRandomFact = (): TaxFact => {
    return TAX_FACTS[Math.floor(Math.random() * TAX_FACTS.length)];
  };

  // 當關卡變更或遊戲狀態變更時，觸開 modal
  useEffect(() => {
    if (activeTab !== 'GAME') return;

    if (gameStatus === GameStatus.PLAYING) {
      // 剛進入遊戲，且剛載入關卡時，顯示 LEVEL_START Modal
      if (score === 0 && moves === currentConfig.moves && !isAnimating) {
        setSelectedFact(getRandomFact());
        setModalType('LEVEL_START');
        setIsModalOpen(true);
      }
    } else if (gameStatus === GameStatus.WIN || gameStatus === GameStatus.LOSE) {
      // 贏了或輸了，顯示結算
      setSelectedFact(getRandomFact());
      setModalType('GAME_OVER');
      setIsModalOpen(true);
    }
  }, [level, gameStatus, activeTab]);

  // 關卡開始點擊確認，關閉 Modal
  const handleStartLevel = () => {
    setIsModalOpen(false);
  };

  // 關卡結算點擊
  const handleSettlementAction = () => {
    setIsModalOpen(false);
    if (gameStatus === GameStatus.WIN) {
      if (level === 4) {
        resetGame();
        setActiveTab('HOME');
      } else {
        startNextLevel();
      }
    } else {
      restartLevel();
    }
  };

  // 點擊右下角隨機科普按鈕
  const triggerRandomFactPopup = () => {
    setSelectedFact(getRandomFact());
    setModalType('TAX_FACT_ONLY');
    setIsModalOpen(true);
  };

  // 點擊特定科普卡片
  const viewFactDetails = (fact: TaxFact) => {
    setSelectedFact(fact);
    setModalType('TAX_FACT_ONLY');
    setIsModalOpen(true);
  };

  // 點擊開始玩
  const handleStartNewGame = () => {
    resetGame();
    setActiveTab('GAME');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col relative pb-2">
      {/* 限制螢幕橫向顯示（行動端提示） */}
      <PortraitPrompt />

      {/* 頂部導覽列 */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-200/60 z-30 shadow-sm px-4 py-3 flex items-center gap-3 justify-start">
        <div 
          onClick={() => setActiveTab('HOME')}
          className="flex items-center cursor-pointer select-none shrink-0"
        >
          <img 
            src="/image/tax.png" 
            alt="Logo" 
            className="w-9 h-9 object-contain"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* 頁籤切換與音量控制 - 往左邊靠攏 */}
        <div className="flex items-center gap-2 flex-1 justify-start">
          {/* 頁籤切換 */}
          <div className="flex gap-0.5 bg-slate-100 p-1 rounded-xl text-xs font-bold font-sans border border-slate-200/40">
            <button
              onClick={() => setActiveTab('HOME')}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'HOME' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              主頁
            </button>
            <button
              onClick={() => {
                if (activeTab !== 'GAME') handleStartNewGame();
              }}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'GAME' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              遊戲
            </button>
            <button
              onClick={() => setActiveTab('WIKI')}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'WIKI' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              知識庫
            </button>
          </div>

          {/* 音量控制微調面版 */}
          <div className="flex items-center gap-1.5 bg-slate-100/90 hover:bg-slate-100 p-1 rounded-xl border border-slate-200/40 select-none">
            <button
              onClick={handleToggleMute}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-white transition-all cursor-pointer flex items-center justify-center"
              title={isMuted ? "取消靜音" : "靜音"}
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-rose-500" />
              ) : volume > 0.4 ? (
                <Volume2 className="w-4 h-4 text-blue-600" />
              ) : (
                <Volume1 className="w-4 h-4 text-blue-500" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={isMuted ? 0 : Math.round(volume * 100)}
              onChange={(e) => {
                const vol = parseInt(e.target.value) / 100;
                handleVolumeChange(vol);
              }}
              className="w-10 h-1 accent-blue-600 cursor-pointer bg-slate-300 rounded-lg appearance-none mr-1 sm:w-16"
              title={`音量: ${Math.round(volume * 100)}%`}
            />
          </div>
        </div>
      </header>

      {/* 主體內容 */}
      <main className="flex-1 max-w-lg w-full mx-auto px-4 pt-2 flex flex-col justify-start">
        {/* ==================== 1. 遊戲首頁 (HOME) ==================== */}
        {activeTab === 'HOME' && (
          <div className="flex flex-col gap-4 animate-fade-in py-1">
            {/* 英雄卡片 */}
            <div className="bg-gradient-to-br from-blue-50/90 to-indigo-50/80 text-slate-800 rounded-[32px] p-6 shadow-xl shadow-blue-100/40 relative overflow-hidden border border-blue-100/50">
              {/* 裝飾背景 */}
              <div className="absolute right-[-20px] bottom-[-20px] w-48 h-48 rounded-full bg-blue-400/10 blur-2xl" />
              <div className="absolute left-[-20px] top-[-20px] w-32 h-32 rounded-full bg-indigo-400/10 blur-xl" />

              <div className="relative z-10 flex flex-row gap-4 sm:gap-5 items-center">
                {/* 遊戲 LOGO 圖片 */}
                <div className="w-20 h-20 sm:w-28 sm:h-28 flex-shrink-0 flex items-center justify-center">
                  <img 
                    src="/image/tax.png" 
                    alt="Game Logo" 
                    className="w-full h-full object-contain filter drop-shadow-md"
                    referrerPolicy="no-referrer"
                  />
                </div>
                
                <div className="flex-1 flex flex-col gap-1.5 sm:gap-2.5 text-left">
                  <span className="bg-blue-100/80 text-blue-700 font-bold font-sans text-[10px] tracking-widest uppercase py-0.5 px-2.5 sm:py-1 sm:px-3.5 rounded-full w-fit border border-blue-200/40 mx-0">
                    租稅教育創新益智
                  </span>
                  <h2 className="text-[18px] sm:text-2xl w-[185px] sm:w-auto font-black font-sans text-slate-800 leading-tight">
                    使用牌照稅 <span className="text-blue-600">益智消消樂</span>
                  </h2>
                  <p className="text-[10px] sm:text-xs text-slate-600 font-sans font-medium leading-relaxed">
                    這是一款寓教於樂的消消樂遊戲。透過滑動消除方塊，輕鬆學習使用牌照稅相關小知識！
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex gap-3 mt-5">
                <button
                  onClick={handleStartNewGame}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black rounded-2xl text-xs transition-all shadow-md shadow-blue-100 flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  開始挑戰關卡
                </button>
                <button
                  onClick={() => setActiveTab('WIKI')}
                  className="py-3 px-4 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-2xl text-xs transition-all flex items-center justify-center gap-1.5 border border-slate-200/80 shadow-sm cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 animate-pulse text-blue-600" />
                  稅務知識庫
                </button>
              </div>
            </div>

            {/* 圖案與代表意義（玩法介紹） */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/60 shadow-sm flex flex-col gap-4">
              <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2 font-sans">
                <Info className="w-4 h-4 text-blue-500" />
                消除物件與稅務含意
              </h3>

              <div className="grid grid-cols-2 gap-3.5 text-xs font-sans">
                {/* 汽車 */}
                <div className="flex gap-2.5 items-start p-2.5 pl-[10px] pt-[10px] sm:pl-2.5 sm:pt-2.5 -ml-[10px] sm:ml-0 w-[145px] sm:w-auto bg-slate-50 rounded-xl hover:bg-slate-100/70 transition-colors">
                  <span className="text-xl">🚗</span>
                  <div>
                    <h4 className="font-bold text-slate-800">CAR 汽車</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">汽柴油客貨車，每年依排氣量級距繳納牌照稅。</p>
                  </div>
                </div>

                {/* 機車 */}
                <div className="flex gap-2.5 items-start p-2.5 w-[145px] sm:w-auto bg-slate-50 rounded-xl hover:bg-slate-100/70 transition-colors">
                  <span className="text-xl">🛵</span>
                  <div>
                    <h4 className="font-bold text-slate-800">MOTORCYCLE 機車</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">150c.c.以下免稅，151c.c.以上需每年繳納牌照稅。</p>
                  </div>
                </div>

                {/* 電動車 */}
                <div className="flex gap-2.5 items-start p-2.5 pl-[10px] sm:pl-2.5 -ml-[10px] sm:ml-0 w-[145px] sm:w-auto bg-slate-50 rounded-xl hover:bg-slate-100/70 transition-colors">
                  <span className="text-xl">⚡️</span>
                  <div>
                    <h4 className="font-bold text-blue-600">EV 電動車</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">響應環保，純電動車享有政府免徵牌照稅優惠！</p>
                  </div>
                </div>

                {/* 稅單 */}
                <div className="flex gap-2.5 items-start p-2.5 w-[145px] sm:w-auto bg-slate-50 rounded-xl hover:bg-slate-100/70 transition-colors">
                  <span className="text-xl">🧾</span>
                  <div>
                    <h4 className="font-bold text-amber-600">TAX BILL 稅單</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">每年四月寄發通知，須於 4/30 截止前完成申報繳納。</p>
                  </div>
                </div>

                {/* 繳稅 */}
                <div className="flex gap-2.5 items-start p-2.5 pl-[10px] sm:pl-2.5 -ml-[10px] sm:ml-0 w-[145px] sm:w-auto bg-slate-50 rounded-xl hover:bg-slate-100/70 transition-colors">
                  <span className="text-xl">💰</span>
                  <div>
                    <h4 className="font-bold text-teal-600">PAYMENT 繳稅</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">使用超商、ATM、信用卡、QR Code 等多元管道繳稅。</p>
                  </div>
                </div>

                {/* 罰單 */}
                <div className="flex gap-2.5 items-start p-2.5 w-[145px] sm:w-auto bg-slate-50 rounded-xl hover:bg-slate-100/70 transition-colors">
                  <span className="text-xl">🚨</span>
                  <div>
                    <h4 className="font-bold text-rose-600">PENALTY 罰單</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">逾期不繳，每超 3 天加罰 1% 滯納金，最高可罰 10%。</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ==================== 2. 核心遊戲畫面 (GAME) ==================== */}
        {activeTab === 'GAME' && (
          <div className="flex flex-col gap-4 animate-fade-in pb-2">
            {/* 得分與關卡 */}
            <Header
              level={level}
              score={score}
              moves={moves}
              targets={targets}
              combo={combo}
              targetsConfig={currentConfig.targets}
            />

            {/* 主遊戲棋盤 */}
            <GameBoard
              board={board}
              selectedTile={selectedTile}
              hintTiles={hintTiles}
              isAnimating={isAnimating}
              showShuffleNotice={showShuffleNotice}
              onSelectTile={handleSelectTile}
              onSwipe={handleSwipe}
            />

            {/* 底部的動作按鈕：科普小叮嚀、重置、返回 */}
            <div className="flex gap-3 mt-1 text-xs font-bold font-sans">
              <button
                onClick={() => {
                  setActiveTab('HOME');
                }}
                className="flex-1 py-3 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/80 rounded-2xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <HomeIcon className="w-4 h-4" />
                回主頁
              </button>

              <button
                onClick={() => {
                  restartLevel();
                }}
                className="flex-1 py-3 bg-white hover:bg-slate-100 text-blue-600 border border-slate-200/80 rounded-2xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                重新挑戰
              </button>

              <button
                onClick={triggerRandomFactPopup}
                className="flex-1 py-3 bg-blue-50 hover:bg-blue-100/80 text-blue-700 border border-blue-200 rounded-2xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <HelpCircle className="w-4 h-4 text-blue-600" />
                稅務小叮嚀
              </button>
            </div>
          </div>
        )}

        {/* ==================== 3. 知識庫 (WIKI) ==================== */}
        {activeTab === 'WIKI' && (
          <div className="flex flex-col gap-4 animate-fade-in py-2">
            <div className="bg-white rounded-3xl p-5 border border-slate-200/60 shadow-sm">
              <h2 className="text-lg font-black text-slate-800 font-sans tracking-tight mb-1 flex items-center gap-1.5">
                <BookOpen className="w-5 h-5 text-blue-500" />
                使用牌照稅與交通知識百科
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                想要不被罰款、甚至省下高昂稅金嗎？這裡統整了政府規定的牌照稅實用知識。點擊下方知識卡，深入閱讀解析！
              </p>
            </div>

            {/* 條列所有稅務常識 */}
            <div className="flex flex-col gap-3">
              {TAX_FACTS.map((fact) => {
                const getTagStyle = (tag: string) => {
                  switch (tag) {
                    case '牌照稅基礎':
                      return 'bg-blue-50 text-blue-700 border-blue-100';
                    case '環保與電動車':
                      return 'bg-emerald-50 text-emerald-700 border-emerald-100';
                    case '逾期與罰則':
                      return 'bg-rose-50 text-rose-700 border-rose-100';
                    case '便捷繳稅':
                      return 'bg-teal-50 text-teal-700 border-teal-100';
                    default:
                      return 'bg-slate-50 text-slate-700 border-slate-100';
                  }
                };

                return (
                  <div
                    key={fact.id}
                    onClick={() => viewFactDetails(fact)}
                    className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-sm hover:border-blue-200 hover:shadow-md cursor-pointer transition-all flex flex-col gap-2 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${getTagStyle(fact.tag)}`}>
                        {fact.tag}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-800 leading-snug group-hover:text-blue-600 transition-colors">
                      {fact.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-sans line-clamp-2">
                      {fact.content}
                    </p>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setActiveTab('HOME')}
              className="mt-2 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              返回首頁
            </button>
          </div>
        )}
      </main>

      {/* 底部智慧財產權與小標示 */}
      <footer className="text-center text-[10px] text-slate-400 mt-4 px-4 select-none flex flex-col items-center gap-2">
        {/* photo10.png 租稅宣導看板 */}
        <div className="w-full max-w-[200px] mx-auto overflow-hidden">
          <img
            src="/image/photo10.png"
            alt="租稅教育宣導"
            className="w-full h-auto object-contain max-h-16 mx-auto"
            referrerPolicy="no-referrer"
          />
        </div>
        <div>
          <p>© 2026 新北市政府稅捐稽徵處. All rights reserved.</p>
          <p className="mt-1 flex items-center justify-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
            本專案為稅務基礎教育學習目的製作，具備合法牌照稅資訊科普意義。
          </p>
        </div>
      </footer>

      {/* 互動彈窗 Modal */}
      <Modal
        isOpen={isModalOpen}
        type={modalType}
        gameStatus={gameStatus}
        levelConfig={currentConfig}
        score={score}
        fact={selectedFact}
        onClose={() => setIsModalOpen(false)}
        onAction={modalType === 'LEVEL_START' ? handleStartLevel : handleSettlementAction}
      />
    </div>
  );
}
