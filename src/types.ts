/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GameMode = 'solo' | 'multiplayer';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'nightmare';

export type Category = 
  | 'Airline' 
  | 'Restaurant' 
  | 'Telecom' 
  | 'Banking' 
  | 'Ecommerce' 
  | 'Healthcare' 
  | 'Hotel' 
  | 'Retail';

export interface CustomerArchetype {
  id: string;
  name: string;
  role: string;
  emoji: string;
  avatarBg: string;
  description: string;
}

export interface Complaint {
  id: string;
  text: string;
  category: Category;
  difficulty: Difficulty;
  archetypeId: string; // references archetype
  archetypeName: string;
  avatarEmoji: string;
}

export interface Player {
  id: string;
  name: string;
  avatarEmoji: string;
  score: number;
  ready: boolean;
  isHost: boolean;
  powerup?: string;
  lastScoreBreakdown?: ScoreBreakdown | null;
}

export interface ScoreBreakdown {
  score: number;
  empathy: number;
  clarity: number;
  professionalism: number;
  resolution: number;
  retention: number;
  feedback: string;
  roast?: string;
  judgeBadge: string; // e.g. "🔥 You saved that customer.", "💀 Customer has posted on Twitter."
  originalScore?: number;
  difficultyMultiplier?: number;
  difficultyApplied?: string;
}

export interface GameRoom {
  id: string; // 4-letter join code (uppercase)
  hostId: string;
  status: 'lobby' | 'reveal' | 'recording' | 'results' | 'podium';
  currentRound: number;
  totalRounds: number;
  complaint: Complaint | null;
  players: { [id: string]: Player };
  responses: { [playerId: string]: PlayerResponse };
  timerStartedAt?: number;
  roundDuration: number; // in seconds
  resultsShownAt?: number;
}

export interface PlayerResponse {
  playerId: string;
  playerName: string;
  transcript: string;
  submitted: boolean;
  scoreBreakdown: ScoreBreakdown | null;
  loading: boolean;
  error?: string;
}

export interface Powerup {
  id: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
}

export const MOODS_COLORS = {
  easy: 'from-emerald-500 to-green-600',
  medium: 'from-amber-500 to-orange-500',
  hard: 'from-orange-500 to-red-600',
  nightmare: 'from-red-600 to-purple-800 animate-pulse',
};
