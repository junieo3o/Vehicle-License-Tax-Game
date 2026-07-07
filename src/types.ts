/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum TileType {
  CAR = 'CAR',
  MOTORCYCLE = 'MOTORCYCLE',
  EV = 'EV',
  TAX_BILL = 'TAX_BILL',
  PAYMENT = 'PAYMENT',
  PENALTY = 'PENALTY',
}

export interface TileInfo {
  id: string; // 唯一識別碼，確保 React key 與 animation 維持正確
  type: TileType;
  row: number;
  col: number;
  isMatched?: boolean;
  isNew?: boolean; // 是否為新掉落的方塊（用於入格動畫）
}

export type BoardState = TileInfo[][];

export interface Position {
  row: number;
  col: number;
}

export interface LevelConfig {
  level: number;
  targetScore: number;
  moves: number;
  targets: {
    [key in TileType]?: number; // 該關卡需要收集的數量
  };
  description: string;
}

export enum GameStatus {
  PLAYING = 'PLAYING',
  WIN = 'WIN',
  LOSE = 'LOSE',
}

export interface TaxFact {
  id: number;
  title: string;
  content: string;
  tag: '牌照稅基礎' | '環保與電動車' | '逾期與罰則' | '便捷繳稅';
}
