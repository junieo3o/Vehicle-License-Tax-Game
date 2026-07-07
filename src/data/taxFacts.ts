/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LevelConfig, TaxFact, TileType } from '../types';

export const TAX_FACTS: TaxFact[] = [
  {
    id: 1,
    title: '誰要繳使用牌照稅？',
    content: '在台灣，凡是使用公共道路的交通工具，無論是汽車、機車（151 c.c.以上），其所有人或使用人都必須繳納「使用牌照稅」。每年 4 月 1 日至 4 月 30 日為繳納期間喔！',
    tag: '牌照稅基礎',
  },
  {
    id: 2,
    title: '排氣量（c.c.數）越高，稅額越貴',
    content: '牌照稅的課徵標準主要是依照車輛的「種類」（客車、貨車、機車）及「汽缸排氣量（c.c.數）」來決定。排氣量級距越高，要繳納的稅額就越多！',
    tag: '牌照稅基礎',
  },
  {
    id: 3,
    title: '機車也要繳牌照稅嗎？',
    content: '排氣量在 150 c.c.（含）以下的機車，是「免徵」使用牌照稅的！只有 151 c.c. 以上的重型機車（黃牌、紅牌等）才需要依照級距每年繳納牌照稅喔。',
    tag: '牌照稅基礎',
  },
  {
    id: 4,
    title: '電動車（EV）有免稅優惠！',
    content: '為了鼓勵綠色運輸與節能減碳，政府針對「純電動車（EV）」提供免徵使用牌照稅的優惠。駕駛電動車除了環保省油之外，還能幫你省下一大筆稅金呢！',
    tag: '環保與電動車',
  },
  {
    id: 5,
    title: '遲到就要罰！滯納金計算方式',
    content: '若收到牌照稅單卻逾期未繳，每超過 3 天會被加徵 1% 的滯納金，最高會加徵到 10%！如果超過 30 天仍不繳納，案件就會被移送強制執行，千萬要注意時間。',
    tag: '逾期與罰則',
  },
  {
    id: 6,
    title: '不繳稅開上路，小心加倍重罰',
    content: '逾期未完稅的車輛，如果繼續在公共道路行駛（或停放在路邊公有車位），一經路口監視器或稽查員查獲，除了必須補繳稅款外，還會被處以應納稅額 1 倍以下的罰鍰！',
    tag: '逾期與罰則',
  },
  {
    id: 7,
    title: '多元繳稅管道，不出門也能繳',
    content: '現在繳納牌照稅極其方便！除了持稅單到四大超商繳納（3萬元以下），還可以刷信用卡、使用 ATM 轉帳、或用手機掃描稅單上的 QR Code，透過行動支付（如台灣Pay）在幾秒鐘內完成繳納！',
    tag: '便捷繳稅',
  },
  {
    id: 8,
    title: '身心障礙者免稅保障',
    content: '為了照顧身心障礙朋友，身心障礙者所有人持有的車輛（每人以一輛為限），且符合免稅規定者，可以向稅捐稽徵機關申請免徵使用牌照稅，落實社會福利關懷。',
    tag: '牌照稅基礎',
  },
  {
    id: 9,
    title: '定期檢驗與稅牌關聯',
    content: '如果車輛因為沒有定期檢驗而被監理機關「註銷牌照」，這時如果還將車輛開上路，會被視為「使用未完稅車輛」，同樣會被依法補稅及重罰喔！',
    tag: '逾期與罰則',
  }
];

export const LEVEL_CONFIGS: LevelConfig[] = [
  {
    level: 1,
    targetScore: 1000,
    moves: 18,
    targets: {
      [TileType.TAX_BILL]: 12,
    },
    description: '四月份到了！請收集 12 張「稅單 🧾」以了解繳稅通知，開啟我們的稅務學習之旅吧！',
  },
  {
    level: 2,
    targetScore: 1800,
    moves: 22,
    targets: {
      [TileType.EV]: 15,
      [TileType.PAYMENT]: 15,
    },
    description: '綠色交通正流行！收集 15 台「電動車 ⚡」與 15 次「繳稅 💰」宣導低碳環保，節能又能免牌照稅！',
  },
  {
    level: 3,
    targetScore: 2500,
    moves: 20,
    targets: {
      [TileType.PENALTY]: 15,
    },
    description: '注意逾期危機！消除 15 個「罰單 🚨」代表導正逾期未繳行為，避免荷包失血！',
  },
  {
    level: 4,
    targetScore: 3500,
    moves: 25,
    targets: {
      [TileType.TAX_BILL]: 15,
      [TileType.PAYMENT]: 15,
      [TileType.PENALTY]: 10,
    },
    description: '終極挑戰！收集 15 🧾、15 💰，並清除 10 🚨，證明你已是熟知牌照稅規範與繳納流程的稅務大師！',
  },
];
