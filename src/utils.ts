/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Question, LevelConfig, Badge, UserProgress, Category, Difficulty } from './types';

// Voice reader powered by Web Speech API
export class VoiceSynth {
  private static synth: SpeechSynthesis | null = typeof window !== 'undefined' ? window.speechSynthesis : null;
  private static enabled: boolean = true;

  static toggle(status: boolean) {
    this.enabled = status;
    if (!status && this.synth) {
      this.synth.cancel();
    }
  }

  static isEnabled() {
    return this.enabled;
  }

  static speak(text: string) {
    if (!this.synth || !this.enabled) return;
    try {
      this.synth.cancel(); // limit queues
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = 1.0;
      utterance.pitch = 1.1; // Slights high pitch sounds cute to kids
      this.synth.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis failed:', e);
    }
  }

  static speakQuestion(q: Question) {
    let text = '';
    const nameMap = {
      'x': '乘以',
      '÷': '除以'
    };

    const opStr = nameMap[q.op];

    if (q.missingPosition === 'answer') {
      text = `${q.num1} ${opStr} ${q.num2} 等于多少呢？`;
    } else if (q.missingPosition === 'num1') {
      text = `括号 ${opStr} ${q.num2} 等于 ${q.answer}，括号里填多少呢？`;
    } else if (q.missingPosition === 'num2') {
      text = `${q.num1} ${opStr} 括号 等于 ${q.answer}，括号里填多少呢？`;
    }

    this.speak(text);
  }

  static speakCorrect() {
    const praises = [
      '太棒了，你答对啦！',
      '真聪明！继续保持！',
      '太厉害了！算得真准！',
      '超级棒！你是口算小能手！',
      '好样的！太精彩了！'
    ];
    const phrase = praises[Math.floor(Math.random() * praises.length)];
    this.speak(phrase);
  }

  static speakIncorrect() {
    const encouragement = [
      '没关系，再想一想哦！',
      '差点就对啦，我们来看看图示吧。',
      '加油，下一题一定会做对！',
      '不要紧，多试一次，你一定行！'
    ];
    const phrase = encouragement[Math.floor(Math.random() * encouragement.length)];
    this.speak(phrase);
  }
}

// Generate unique ID
function uuid(): string {
  return Math.random().toString(36).substring(2, 9);
}

// Generate single question according to parameters
export function generateQuestion(category: Category, difficulty: Difficulty): Question {
  const finalOp: 'x' | '÷' = 
    category === 'multiplication' ? 'x' : 
    category === 'division' ? '÷' : 
    Math.random() < 0.5 ? 'x' : '÷';

  let num1 = 1;
  let num2 = 1;
  let answer = 1;

  if (finalOp === 'x') {
    if (difficulty === 'easy') {
      // 2, 3, 5, 10 multiplication table
      const easyBases = [1, 2, 3, 5, 10];
      num1 = easyBases[Math.floor(Math.random() * easyBases.length)];
      num2 = Math.floor(Math.random() * 9) + 1; // 1 to 9
      // Randomly swap order
      if (Math.random() < 0.5) {
        const temp = num1;
        num1 = num2;
        num2 = temp;
      }
    } else {
      // standard 99 table (1 to 9)
      num1 = Math.floor(Math.random() * 9) + 1;
      num2 = Math.floor(Math.random() * 9) + 1;
    }
    answer = num1 * num2;
  } else {
    // Division
    if (difficulty === 'easy') {
      // Easy divisor: usually 2, 3, 5, 10
      const easyDivisors = [1, 2, 3, 5, 10];
      const div = easyDivisors[Math.floor(Math.random() * easyDivisors.length)];
      const quotient = Math.floor(Math.random() * 9) + 1; // quotient 1 to 9
      num1 = div * quotient; // dividend
      num2 = div; // divisor
      answer = quotient; // quotient is the answer
    } else {
      // standard divisor: 1 to 9, quotient 1 to 9
      const div = Math.floor(Math.random() * 9) + 1;
      const quotient = Math.floor(Math.random() * 9) + 1;
      num1 = div * quotient;
      num2 = div;
      answer = quotient;
    }
  }

  // Set missing positions
  // In hard mode, we can have missing terms like  _ x 3 = 12 or 4 x _ = 12
  // Easy/Medium mode always tests the answer position
  let missingPosition: 'num1' | 'num2' | 'answer' = 'answer';
  if (difficulty === 'hard') {
    const rand = Math.random();
    if (rand < 0.33) {
      missingPosition = 'num1';
    } else if (rand < 0.66) {
      missingPosition = 'num2';
    } else {
      missingPosition = 'answer';
    }
  }

  return {
    id: uuid(),
    num1,
    num2,
    op: finalOp,
    answer,
    displayNum1: missingPosition === 'num1' ? '?' : String(num1),
    displayNum2: missingPosition === 'num2' ? '?' : String(num2),
    displayAnswer: missingPosition === 'answer' ? '?' : String(answer),
    missingPosition,
    userAnswer: '',
    isCorrect: null
  };
}

// Levels configurations
export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: '萌兔乘法岛',
    subtitle: '2和5的乘法魔法',
    description: '和可爱的小兔子一起学习 2 和 5 的乘法口诀吧！这是最棒的口算第一步哦。',
    difficulty: 'easy',
    category: 'multiplication',
    questionsCount: 10,
    icon: '🐰',
    color: 'from-amber-200 to-orange-400 bg-orange-100 hover:bg-orange-200 text-orange-800'
  },
  {
    id: 2,
    name: '猴子分香蕉',
    subtitle: '2和5的均分魔法',
    description: '小猴子摘了好多香蕉，要把它们平分给小伙伴。快来用 2 和 5 的除法帮帮它吧！',
    difficulty: 'easy',
    category: 'division',
    questionsCount: 10,
    icon: '🐒',
    color: 'from-yellow-200 to-yellow-400 bg-yellow-100 hover:bg-yellow-200 text-yellow-800'
  },
  {
    id: 3,
    name: '松鼠运松果',
    subtitle: '1至5的乘法大满贯',
    description: '秋天到啦，小松鼠要运送 1 到 5 的乘法松果。算得越快，小松鼠的仓库就越满！',
    difficulty: 'medium',
    category: 'multiplication',
    questionsCount: 10,
    icon: '🐿️',
    color: 'from-emerald-200 to-emerald-400 bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
  },
  {
    id: 4,
    name: '小猫钓大鱼',
    subtitle: '1至5的除法探险',
    description: '小花猫去池塘钓鱼啦，每条大鱼身上都有一个小除法算式，只有算对才能钓上来哦！',
    difficulty: 'medium',
    category: 'division',
    questionsCount: 10,
    icon: '🐈',
    color: 'from-sky-200 to-sky-400 bg-sky-100 hover:bg-sky-200 text-sky-800'
  },
  {
    id: 5,
    name: '熊猫竹林宴',
    subtitle: '6至9的高级乘法',
    description: '熊猫宝宝想吃最嫩的竹笋！一起来挑战 6 到 9 的高级乘法，帮熊猫宝宝拿到竹笋吧！',
    difficulty: 'medium',
    category: 'multiplication',
    questionsCount: 10,
    icon: '🐼',
    color: 'from-teal-200 to-teal-400 bg-teal-100 hover:bg-teal-200 text-teal-800'
  },
  {
    id: 6,
    name: '狮子大冒险',
    subtitle: '终极乘除混合挑战',
    description: '狮子大王的终极试炼！乘除法混合，连题目中的数字都会玩捉迷藏消失哦，快来闯关！',
    difficulty: 'hard',
    category: 'mixed',
    questionsCount: 10,
    icon: '🦁',
    color: 'from-purple-200 to-indigo-400 bg-purple-100 hover:bg-purple-200 text-purple-800'
  }
];

// Badge list
export const BADGES: Badge[] = [
  {
    id: 'first_try',
    title: '探险启航',
    description: '完成第一次口算练习，开启数学神童之旅！',
    icon: '⛵',
    color: 'bg-blue-100 text-blue-600 border-blue-300',
    requirement: '完成任意一次练习（无论对错）'
  },
  {
    id: 'streak_5',
    title: '连对闪耀星',
    description: '在练习中连续答对 5 道题目，思维敏捷！',
    icon: '⭐',
    color: 'bg-yellow-100 text-yellow-600 border-yellow-300',
    requirement: '达到 5 连对'
  },
  {
    id: 'streak_10',
    title: '不败口算王',
    description: '超级大脑！连续答对 10 道题目，无人能挡！',
    icon: '👑',
    color: 'bg-amber-100 text-amber-600 border-amber-300',
    requirement: '达到 10 连对'
  },
  {
    id: 'level_3_unlock',
    title: '乘除小达人',
    description: '成功解锁了前 3 个冒险关卡，进步神速！',
    icon: '🏆',
    color: 'bg-green-100 text-green-600 border-green-300',
    requirement: '解锁关卡 3'
  },
  {
    id: 'all_levels_clear',
    title: '王国执政官',
    description: '完成全部 6 个关卡的冒险，所有的动物都会感谢你！',
    icon: '🏰',
    color: 'bg-purple-100 text-purple-600 border-purple-300',
    requirement: '通关所有关卡'
  },
  {
    id: 'perfect_crown',
    title: '金冠满分王',
    description: '在一个关卡冒险中拿到 10分 满分！',
    icon: '🥇',
    color: 'bg-rose-100 text-rose-600 border-rose-300',
    requirement: '在一关中获得 10 分满分'
  }
];

// Initial user progress
export const INITIAL_PROGRESS: UserProgress = {
  unlockedLevels: [1], // Level 1 is unlocked by default
  levelScores: {},
  stars: 0,
  earnedBadges: [],
  stats: {
    totalCorrect: 0,
    totalAttempted: 0,
    currentStreak: 0,
    bestStreak: 0
  }
};

// Check and unlock new badges based on progress
export function checkNewBadges(currentProgress: UserProgress, currentStreak: number, isLevelClear: boolean, levelScore: number): { updatedProgress: UserProgress, newBadges: Badge[] } {
  const earned = new Set<string>(currentProgress.earnedBadges);
  const newlyEarned: Badge[] = [];

  const addBadge = (id: string) => {
    if (!earned.has(id)) {
      earned.add(id);
      const b = BADGES.find(x => x.id === id);
      if (b) newlyEarned.push(b);
    }
  };

  // 1. first_try
  if (currentProgress.stats.totalAttempted >= 1) {
    addBadge('first_try');
  }

  // 2. streak_5
  if (currentStreak >= 5 || currentProgress.stats.bestStreak >= 5) {
    addBadge('streak_5');
  }

  // 3. streak_10
  if (currentStreak >= 10 || currentProgress.stats.bestStreak >= 10) {
    addBadge('streak_10');
  }

  // 4. level_3_unlock
  if (currentProgress.unlockedLevels.includes(3)) {
    addBadge('level_3_unlock');
  }

  // 5. all_levels_clear
  // Has completed level 6 (e.g., recorded a score in levelScores for level 6)
  if (currentProgress.levelScores[6] !== undefined) {
    addBadge('all_levels_clear');
  }

  // 6. perfect_crown
  if (levelScore === 10 || Object.values(currentProgress.levelScores).some(x => x === 10)) {
    addBadge('perfect_crown');
  }

  const updatedProgress: UserProgress = {
    ...currentProgress,
    earnedBadges: Array.from(earned)
  };

  return {
    updatedProgress,
    newBadges: newlyEarned
  };
}
