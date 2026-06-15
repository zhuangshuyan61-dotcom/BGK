/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Difficulty = 'easy' | 'medium' | 'hard';
export type Category = 'multiplication' | 'division' | 'mixed';

export interface Question {
  id: string;
  num1: number;
  num2: number;
  op: 'x' | '÷';
  answer: number;
  displayNum1: string; // can be '?' if hidden
  displayNum2: string; // can be '?' if hidden
  displayAnswer: string; // can be '?' if hidden
  missingPosition: 'num1' | 'num2' | 'answer'; // where the '?' is
  userAnswer: string;
  isCorrect: boolean | null;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  description: string;
  difficulty: Difficulty;
  category: Category;
  questionsCount: number;
  icon: string; // emoji code or icon key
  color: string; // theme color class
}

export interface UserProgress {
  unlockedLevels: number[];
  levelScores: Record<number, number>; // levelId -> highest correct rate (e.g. 10/10)
  stars: number;
  earnedBadges: string[];
  stats: {
    totalCorrect: number;
    totalAttempted: number;
    currentStreak: number;
    bestStreak: number;
  };
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  requirement: string;
}
