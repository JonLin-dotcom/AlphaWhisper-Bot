/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GoalCategory = 'Career' | 'Academic' | 'Health' | 'Creation' | 'Personal';

export type TimeHorizon = '1-month' | '3-month' | '6-month' | '1-year' | '3-year' | '5-year';

export interface Goal {
  id: string;
  title: string;
  description: string;
  timeHorizon: TimeHorizon;
  parentId: string | null; // ID of the parent goal in the next higher horizon
  category: GoalCategory;
  progress: number; // 0 to 100
  createdAt: string;
  color: string;
}

export interface CheckIn {
  id: string;
  date: string; // YYYY-MM-DD
  goalId: string; // Links to a 1-month goal
  notes: string;
  completed: boolean;
  impact: number; // percentage progress contribution (e.g., 0.5)
  recharged: boolean; // true if streak protection was used for this day
}

export interface FutureLetter {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  unlockDate: string; // YYYY-MM-DD
  isEncrypted: boolean;
}

export interface JournalEntry {
  id: string;
  goalId: string; // ID of the goal, or "general"
  title: string;
  content: string;
  createdAt: string; // ISO timestamp
  moodRating: number; // 1 to 5
}

export type AlphaMood = 'cheerful' | 'balanced' | 'recovery';

export type AlphaPersonality = 'classic' | 'healer' | 'drill' | 'quirky';

export type AlphaBotStance = 'work' | 'focus' | 'observe' | 'telescope' | 'cheer' | 'recharge';

export interface WhisperRequest {
  action: string; // "Finish studying for exam", "Drank 8 glasses of water"
  monthlyGoalTitle: string;
  yearlyGoalTitle: string;
  fiveYearGoalTitle: string;
  personality: AlphaPersonality;
  progressPercent: number; // current progress increment
}

export interface WhisperResponse {
  bubbleText: string;
  stance: AlphaBotStance;
}
