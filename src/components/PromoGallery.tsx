/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Image as ImageIcon, ZoomIn, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface PhotoItem {
  id: string;
  src: string;
  title: string;
  description: string;
  tag: string;
}

export const GALLERY_PHOTOS: PhotoItem[] = [
  {
    id: 'photo1',
    src: '/image/photo1.png',
    title: '多元管道輕鬆繳',
    description: '推廣超商、行動支付、信用卡及 QR Code 快速繳納使用牌照稅，省時又便利。',
    tag: '便捷繳稅',
  },
  {
    id: 'photo2',
    src: '/image/photo2.png',
    title: '環保純電免稅中',
    description: '響應政府綠能減碳政策，純電動車輛（EV）免徵使用牌照稅優惠專案推展。',
    tag: '綠能免稅',
  },
  {
    id: 'photo3',
    src: '/image/photo3.png',
    title: '行動服務巡迴車',
    description: '深入偏鄉與社區提供車輛牌照稅諮詢、免稅申請及監理聯合便民服務。',
    tag: '便民服務',
  },
  {
    id: 'photo4',
    src: '/image/photo4.png',
    title: '牌照稅宣導挑戰',
    description: '結合益智消除遊戲與問答，讓市民在寓教於樂中掌握使用牌照稅徵收與優惠規範。',
    tag: '租稅教育',
  },
  {
    id: 'photo5',
    src: '/image/photo5.png',
    title: '車籍與稅額說明',
    description: '針對不同汽缸排氣量級距與繳納稅額進行詳細解析，幫助民眾做好財務規劃。',
    tag: '稅額級距',
  },
  {
    id: 'photo6',
    src: '/image/photo6.png',
    title: '誠實納稅幸福安康',
    description: '牌照稅收全數用於地方建設、道路修繕與交通安全維護，共同打造美好家園。',
    tag: '社會回饋',
  },
];

export const PromoGallery: React.FC = () => {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  const handleOpenLightbox = (index: number) => {
    setSelectedPhotoIndex(index);
  };

  const handleCloseLightbox = () => {
    setSelectedPhotoIndex(null);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedPhotoIndex === null) return;
    setSelectedPhotoIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : GALLERY_PHOTOS.length - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedPhotoIndex === null) return;
    setSelectedPhotoIndex((prev) => (prev !== null && prev < GALLERY_PHOTOS.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="bg-white rounded-3xl p-5 border border-slate-200/60 shadow-sm flex flex-col gap-4">
      <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2 font-sans">
        <ImageIcon className="w-4 h-4 text-blue-500" />
        牌照稅租稅宣導藝廊
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {GALLERY_PHOTOS.map((photo, index) => (
          <div
            key={photo.id}
            onClick={() => handleOpenLightbox(index)}
            className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 aspect-[4/3] cursor-pointer hover:shadow-md hover:border-blue-300 transition-all"
          >
            {/* 宣導圖片 */}
            <img
              src={photo.src}
              alt={photo.title}
              className="w-full h-full object-contain p-1.5 group-hover:scale-105 transition-transform duration-300"
              referrerPolicy="no-referrer"
              onError={(e) => {
                // Fallback style in case the actual file is still empty or fails to load
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            
            {/* Fallback overlay block when image is empty/blank */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-600/10 flex flex-col justify-between p-2.5 z-0">
              <span className="self-start text-[9px] font-black bg-blue-600 text-white px-2 py-0.5 rounded-full uppercase tracking-wider scale-90 origin-left">
                {photo.tag}
              </span>
              <div>
                <h4 className="text-[11px] font-bold text-slate-800 leading-tight truncate">
                  {photo.title}
                </h4>
                <p className="text-[9px] text-slate-500 line-clamp-1 mt-0.5 leading-none">
                  {photo.description}
                </p>
              </div>
            </div>

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
              <span className="p-2 bg-white/95 rounded-full text-blue-600 shadow-md transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                <ZoomIn className="w-4 h-4" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox / 燈箱彈窗 */}
      {selectedPhotoIndex !== null && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4">
          {/* 關閉按鈕 */}
          <button
            onClick={handleCloseLightbox}
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/25 rounded-full p-2.5 transition-all z-55 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          {/* 左右導覽 */}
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

          {/* 圖片展示主體 */}
          <div
            className="max-w-xl w-full flex flex-col gap-4 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video sm:aspect-[4/3] rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl flex items-center justify-center">
              <img
                src={GALLERY_PHOTOS[selectedPhotoIndex].src}
                alt={GALLERY_PHOTOS[selectedPhotoIndex].title}
                className="max-w-full max-h-full object-contain"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 bg-blue-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
                {GALLERY_PHOTOS[selectedPhotoIndex].tag}
              </div>
            </div>

            {/* 文字說明卡 */}
            <div className="bg-white/95 backdrop-blur-md p-6 rounded-3xl shadow-xl flex flex-col gap-2 border border-slate-200">
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <span>宣導圖卡展示</span>
                <span>{selectedPhotoIndex + 1} / {GALLERY_PHOTOS.length}</span>
              </div>
              <h4 className="text-lg font-black text-slate-800 font-sans tracking-tight leading-tight">
                {GALLERY_PHOTOS[selectedPhotoIndex].title}
              </h4>
              <p className="text-sm text-slate-600 font-sans leading-relaxed">
                {GALLERY_PHOTOS[selectedPhotoIndex].description}
              </p>
              
              {/* 行動端左右滑動/切換指示 */}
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
    </div>
  );
};
