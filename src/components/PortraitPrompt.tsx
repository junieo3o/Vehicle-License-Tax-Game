/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { RotateCw } from 'lucide-react';

export function PortraitPrompt() {
  const [isLandscapeMobile, setIsLandscapeMobile] = useState(false);

  useEffect(() => {
    const checkOrientation = () => {
      const isLandscape = window.innerWidth > window.innerHeight;
      // 當寬度大於高度，且寬度小於 1024px（常見的平板與手機尺寸），提示旋轉
      const isMobileSize = window.innerWidth < 1024;
      setIsLandscapeMobile(isLandscape && isMobileSize);
    };

    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

  if (!isLandscapeMobile) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900 text-white p-6 text-center animate-fade-in">
      <div className="bg-slate-800 rounded-3xl p-8 max-w-sm border border-emerald-500/20 shadow-2xl flex flex-col items-center">
        <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6 border border-emerald-500/20">
          <RotateCw className="w-10 h-10 text-emerald-400 animate-spin" style={{ animationDuration: '4s' }} />
        </div>
        <h3 className="text-xl font-bold font-sans tracking-tight mb-3 text-emerald-400">
          請旋轉裝置
        </h3>
        <p className="text-sm text-slate-300 leading-relaxed font-sans">
          「牌照稅交通消消樂」專為<span className="text-emerald-300 font-semibold">直式 (Portrait)</span> 螢幕設計。
          請將您的手機或平板旋轉為直向，以獲得最精美的視覺與流暢操作體驗！
        </p>
      </div>
    </div>
  );
}
