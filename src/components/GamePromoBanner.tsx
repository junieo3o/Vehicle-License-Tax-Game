/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Megaphone, ZoomIn, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { GALLERY_PHOTOS } from './PromoGallery';

export const GamePromoBanner: React.FC = () => {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Automatically cycle through publicity photos every 15 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setPhotoIndex((prev) => (prev + 1) % GALLERY_PHOTOS.length);
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const currentPhoto = GALLERY_PHOTOS[photoIndex];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev > 0 ? prev - 1 : GALLERY_PHOTOS.length - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev < GALLERY_PHOTOS.length - 1 ? prev + 1 : 0));
  };

  return (
    <>
      {/* 遊戲中精美旋轉宣導看板 */}
      <div 
        onClick={() => setIsLightboxOpen(true)}
        className="bg-white hover:bg-slate-50 cursor-pointer transition-all border border-slate-200/60 rounded-3xl p-4 flex items-center justify-between gap-4 shadow-sm group hover:border-blue-300 hover:shadow-md"
      >
        <div className="flex gap-3 items-center min-w-0 flex-1">
          {/* 小縮圖與放大提示 */}
          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0 relative">
            <img 
              src={currentPhoto.src} 
              alt={currentPhoto.title} 
              className="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-300"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-slate-900/10 opacity-100 group-hover:bg-slate-900/30 transition-colors flex items-center justify-center">
              <ZoomIn className="w-3.5 h-3.5 text-white drop-shadow-md opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-[9px] font-black bg-blue-50 text-blue-600 border border-blue-150 px-2 py-0.5 rounded-full uppercase tracking-wider">
                租稅宣導: {currentPhoto.tag}
              </span>
            </div>
            <h4 className="text-xs font-extrabold text-slate-800 truncate group-hover:text-blue-600 transition-colors">
              {currentPhoto.title}
            </h4>
            <p className="text-[10px] text-slate-500 truncate leading-relaxed">
              {currentPhoto.description}
            </p>
          </div>
        </div>

        <div className="flex-shrink-0 p-1.5 rounded-xl bg-blue-50 group-hover:bg-blue-100 text-blue-600 transition-colors">
          <Megaphone className="w-4 h-4 animate-bounce" />
        </div>
      </div>

      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4">
          <button
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/25 rounded-full p-2.5 transition-all z-55 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white bg-white/10 hover:bg-white/25 rounded-full p-3 transition-all z-55 cursor-pointer hidden sm:block"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white bg-white/10 hover:bg-white/25 rounded-full p-3 transition-all z-55 cursor-pointer hidden sm:block"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div
            className="max-w-xl w-full flex flex-col gap-4 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video sm:aspect-[4/3] rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl flex items-center justify-center">
              <img
                src={currentPhoto.src}
                alt={currentPhoto.title}
                className="max-w-full max-h-full object-contain"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 bg-blue-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
                {currentPhoto.tag}
              </div>
            </div>

            <div className="bg-white/95 backdrop-blur-md p-6 rounded-3xl shadow-xl flex flex-col gap-2 border border-slate-200">
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <span>宣導圖卡展示</span>
                <span>{photoIndex + 1} / {GALLERY_PHOTOS.length}</span>
              </div>
              <h4 className="text-lg font-black text-slate-800 font-sans tracking-tight leading-tight">
                {currentPhoto.title}
              </h4>
              <p className="text-sm text-slate-600 font-sans leading-relaxed">
                {currentPhoto.description}
              </p>
              
              <div className="flex justify-between gap-2 mt-2 sm:hidden border-t border-slate-100 pt-3">
                <button
                  onClick={handlePrev}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> 上一張
                </button>
                <button
                  onClick={handleNext}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1"
                >
                  下一張 <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
