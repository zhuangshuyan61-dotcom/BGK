/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Trophy,
  Play,
  RotateCcw,
  BookOpen,
  Award,
  Lock,
  Star,
  CheckCircle,
  TrendingUp,
  Volume2,
  VolumeX,
  Compass
} from 'lucide-react';
import { LEVELS, INITIAL_PROGRESS, VoiceSynth } from './utils';
import { UserProgress, LevelConfig, Category, Difficulty } from './types';
import PracticePanel from './components/PracticePanel';
import MultiplicationTable from './components/MultiplicationTable';
import BadgeRoom from './components/BadgeRoom';

export default function App() {
  // Load initial progress from localStorage
  const [progress, setProgress] = useState<UserProgress>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('grade1_math_progress_v1');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.warn('Failed to parse saved progress, resetting to default');
        }
      }
    }
    return INITIAL_PROGRESS;
  });

  // Persist progress to localStorage
  const handleUpdateProgress = (newProgress: UserProgress) => {
    setProgress(newProgress);
    if (typeof window !== 'undefined') {
      localStorage.setItem('grade1_math_progress_v1', JSON.stringify(newProgress));
    }
  };

  // State
  const [activeTab, setActiveTab] = useState<'levels' | 'custom' | 'table' | 'badges'>('levels');
  const [activeLevel, setActiveLevel] = useState<LevelConfig | null>(null);
  const [customMode, setCustomMode] = useState<{ category: Category; difficulty: Difficulty; count: number; specificFactor?: number } | null>(null);
  const [isUnderPractice, setIsUnderPractice] = useState<boolean>(false);
  const [soundOn, setSoundOn] = useState<boolean>(true);

  // Custom Settings for Free Practice Option
  const [selCategory, setSelCategory] = useState<Category>('multiplication');
  const [selDifficulty, setSelDifficulty] = useState<Difficulty>('easy');
  const [selCount, setSelCount] = useState<number>(10);

  // Reset progress option for parents
  const handleResetProgress = () => {
    if (confirm('亲爱的家长，确定要清空宝宝的闯关进度和勋章奖励，重新开始学习吗？')) {
      handleUpdateProgress(INITIAL_PROGRESS);
      setActiveTab('levels');
      setIsUnderPractice(false);
      setActiveLevel(null);
      setCustomMode(null);
      VoiceSynth.speak('进度已清空，我们重新开启快乐的学习探险吧！');
    }
  };

  // Welcome announcement voiceover (only once per load if allowed)
  useEffect(() => {
    VoiceSynth.toggle(soundOn);
    setTimeout(() => {
      VoiceSynth.speak('欢迎来到一年级乘除法口算乐园！和小动物们一起快乐口算吧！');
    }, 1000);
  }, []);

  const handleLevelSelect = (level: LevelConfig) => {
    // Check if level is unlocked
    if (progress.unlockedLevels.includes(level.id)) {
      setActiveLevel(level);
      setCustomMode(null);
      setIsUnderPractice(true);
      VoiceSynth.speak(`开启第${level.id}关：${level.name}。`);
    } else {
      VoiceSynth.speak(`这关现在还锁着哦，需要通过前面的关卡来解密！`);
    }
  };

  const handleStartCustomPractice = () => {
    setCustomMode({
      category: selCategory,
      difficulty: selDifficulty,
      count: selCount
    });
    setActiveLevel(null);
    setIsUnderPractice(true);
    VoiceSynth.speak(`开启自由口算练习！加油算，拿金牌！`);
  };

  const handleStartFactorPractice = (factor: number) => {
    setCustomMode({
      category: 'multiplication',
      difficulty: 'medium',
      count: 10,
      specificFactor: factor
    } as any);
    setActiveLevel(null);
    setIsUnderPractice(true);
    VoiceSynth.speak(`开启乘数 ${factor} 的专项口算练习，让我们攻克它！`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-amber-50 to-orange-100 text-gray-800 pb-16 font-sans antialiased">
      {/* Outer centered visual bounds card */}
      <div className="max-w-4xl mx-auto px-4 pt-6">
        
        {/* Top Navbar Brand & Stats */}
        <header className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/70 backdrop-blur-md px-6 py-4 rounded-3xl border border-white/60 shadow-sm mb-6 select-none">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center text-3xl shadow-md cursor-pointer animate-pulse">
              ☀️
            </div>
            <div className="text-left">
              <h1 className="text-xl font-extrabold text-amber-900 tracking-tight flex items-center gap-1.5">
                <span>乘除法口算乐园</span>
                <span className="text-xs bg-orange-100 text-orange-700 font-bold px-2 py-0.5 rounded-full">
                  一年级专用 🎒
                </span>
              </h1>
              <p className="text-xs text-amber-800/70 font-medium">每天十分钟，口算变成小神童！</p>
            </div>
          </div>

          {/* Stars, level count and settings */}
          <div className="flex items-center gap-4 bg-amber-50 px-4 py-2 rounded-2xl border border-amber-200/50">
            <div className="flex items-center gap-1">
              <span className="text-xl">⭐</span>
              <span className="text-sm font-black text-amber-700 font-mono tracking-tight">
                {progress.stars}
              </span>
              <span className="text-xs text-gray-400 ml-0.5">糖果星</span>
            </div>

            <div className="h-4 w-px bg-amber-200" />

            <div className="flex items-center gap-1">
              <span className="text-lg">🏅</span>
              <span className="text-sm font-black text-orange-700 font-mono">
                {progress.earnedBadges.length}
              </span>
              <span className="text-xs text-gray-400 ml-0.5">荣誉勋章</span>
            </div>

            <div className="h-4 w-px bg-amber-200" />

            <button
              id="global-voice-toggle"
              type="button"
              onClick={() => {
                const s = !soundOn;
                setSoundOn(s);
                VoiceSynth.toggle(s);
              }}
              className={`p-1.5 rounded-xl border cursor-pointer transition-colors ${
                soundOn ? 'bg-orange-100 text-orange-600 border-orange-200' : 'bg-gray-200 text-gray-400 border-gray-300'
              }`}
              title={soundOn ? '点击静音' : '点击开启声音'}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* MAIN DISPLAY PORTAL */}
        <main>
          {isUnderPractice ? (
            /* PRACTICE SCREEN - takes over when answering */
            <PracticePanel
              level={activeLevel}
              customMode={customMode}
              progress={progress}
              onUpdateProgress={handleUpdateProgress}
              onGoBack={() => {
                setIsUnderPractice(false);
                setActiveLevel(null);
                setCustomMode(null);
                VoiceSynth.speak('回到主页面，休息一下吧！');
              }}
            />
          ) : (
            /* HOME SCREEN PORTAL */
            <div className="space-y-6">
              
              {/* Giant Carousel Play / Banner slider for kid-friendly hello */}
              <div className="bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 rounded-3xl p-6 text-white shadow-lg border border-orange-300 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
                {/* Visual backdrops */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl pointer-events-none" />

                <div className="text-left space-y-2 md:max-w-md z-10">
                  <div className="inline-flex items-center gap-1 bg-white/20 px-2.5 py-0.5 rounded-full text-xs font-extrabold backdrop-blur-sm select-none">
                    <Sparkles className="w-3.5 h-3.5" /> 智能口算启蒙
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black tracking-tight leading-none drop-shadow-sm">
                    小松鼠与兔兔的口算大冒险！
                  </h2>
                  <p className="text-orange-950/80 text-xs md:text-sm font-semibold select-none leading-relaxed">
                     口算是一切数学的基础哦。通过闯荡 6 个不同的神秘岛屿，获取森林里的各种金牌勋章，帮助可爱的小松鼠分松果！
                  </p>
                </div>
                
                {/* Big cute play button */}
                <motion.button
                  id="action-quick-adventure"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    // Find first locked/uncompleted level
                    const nextToPlayIdx = progress.unlockedLevels.length;
                    const lev = LEVELS.find(x => x.id === nextToPlayIdx) || LEVELS[0];
                    handleLevelSelect(lev);
                  }}
                  className="bg-white hover:bg-amber-50 active:bg-orange-50 text-orange-600 font-extrabold px-6 py-3.5 rounded-2xl shadow-xl flex items-center gap-2 text-base transition-all cursor-pointer border border-white shrink-0 z-10 select-none"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>开始我的大闯关！</span>
                </motion.button>
              </div>

              {/* Bento Tab Controls (No persistent sidebar or menus) */}
              <div className="grid grid-cols-4 gap-2.5">
                <button
                  type="button"
                  id="tab-levels"
                  onClick={() => {
                    setActiveTab('levels');
                    VoiceSynth.speak('进入趣味冒险大闯关！');
                  }}
                  className={`py-3.5 rounded-2xl flex flex-col items-center justify-center font-bold text-sm transition-all shadow-sm border cursor-pointer ${
                    activeTab === 'levels'
                      ? 'bg-orange-500 text-white border-orange-600 ring-2 ring-orange-200'
                      : 'bg-white hover:bg-orange-50 text-gray-600 border-gray-200/80'
                  }`}
                >
                  <Compass className="w-5 h-5 mb-1 animate-bounce" />
                  <span>冒险闯关</span>
                </button>

                <button
                  type="button"
                  id="tab-table"
                  onClick={() => {
                    setActiveTab('table');
                    VoiceSynth.speak('查看九九乘法表！');
                  }}
                  className={`py-3.5 rounded-2xl flex flex-col items-center justify-center font-bold text-sm transition-all shadow-sm border cursor-pointer ${
                    activeTab === 'table'
                      ? 'bg-teal-500 text-white border-teal-600 ring-2 ring-teal-200'
                      : 'bg-white hover:bg-teal-50 text-gray-600 border-gray-200/80'
                  }`}
                >
                  <BookOpen className="w-5 h-5 mb-1" />
                  <span>乘法口诀表</span>
                </button>

                <button
                  type="button"
                  id="tab-custom"
                  onClick={() => {
                    setActiveTab('custom');
                    VoiceSynth.speak('进入自由练习大本营！');
                  }}
                  className={`py-3.5 rounded-2xl flex flex-col items-center justify-center font-bold text-sm transition-all shadow-sm border cursor-pointer ${
                    activeTab === 'custom'
                      ? 'bg-blue-500 text-white border-blue-600 ring-2 ring-blue-200'
                      : 'bg-white hover:bg-blue-50 text-gray-600 border-gray-200/80'
                  }`}
                >
                  <TrendingUp className="w-5 h-5 mb-1" />
                  <span>自由练习</span>
                </button>

                <button
                  type="button"
                  id="tab-badges"
                  onClick={() => {
                    setActiveTab('badges');
                    VoiceSynth.speak('欢迎来到口算荣誉馆！');
                  }}
                  className={`py-3.5 rounded-2xl flex flex-col items-center justify-center font-bold text-sm transition-all shadow-sm border cursor-pointer ${
                    activeTab === 'badges'
                      ? 'bg-rose-500 text-white border-rose-600 ring-2 ring-rose-200'
                      : 'bg-white hover:bg-rose-50 text-gray-600 border-gray-200/80'
                  }`}
                >
                  <Award className="w-5 h-5 mb-1 animate-wiggle" />
                  <span>荣誉勋章馆</span>
                </button>
              </div>

              {/* Dynamic Panel content render based on active tab state */}
              <div className="transition-all duration-300">
                <AnimatePresence mode="wait">
                  
                  {/* TAB 1: ADVENTURE LEVELS GRID */}
                  {activeTab === 'levels' && (
                    <motion.div
                      key="levels-panel"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                      {LEVELS.map((level) => {
                        const isUnlocked = progress.unlockedLevels.includes(level.id);
                        const highScore = progress.levelScores[level.id];
                        const isDone = highScore !== undefined;

                        return (
                          <motion.div
                            key={level.id}
                            id={`level-card-${level.id}`}
                            whileHover={isUnlocked ? { scale: 1.02, y: -2 } : {}}
                            onClick={() => handleLevelSelect(level)}
                            className={`rounded-3xl border p-5 flex flex-col justify-between h-48 transition-all relative ${
                              isUnlocked
                                ? `bg-gradient-to-br ${level.color} cursor-pointer shadow-md shadow-amber-100`
                                : 'bg-gray-100 border-gray-200 text-gray-400 shadow-none'
                            }`}
                          >
                            {/* Locked Badge Overlay */}
                            {!isUnlocked && (
                              <div className="absolute top-4 right-4 bg-gray-200 text-gray-500 p-1.5 rounded-full border border-gray-300 select-none">
                                <Lock className="w-4 h-4" />
                              </div>
                            )}

                            {/* Completed check badge */}
                            {isUnlocked && isDone && (
                              <div className="absolute top-4 right-4 bg-emerald-500 text-white p-1 px-2.5 rounded-full border border-emerald-400 text-[10px] font-black flex items-center gap-0.5 shadow-sm">
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>分：{highScore} / 10 </span>
                              </div>
                            )}

                            <div className="text-left space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-4xl filter drop-shadow select-none">
                                  {level.icon}
                                </span>
                                <div>
                                  <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">
                                    第 {level.id} 关冒险
                                  </span>
                                  <h3 className="text-lg font-black leading-tight flex items-center gap-1">
                                    {level.name}
                                  </h3>
                                </div>
                              </div>

                              <p className={`text-xs mt-2 line-clamp-2 leading-relaxed ${
                                isUnlocked ? 'text-gray-800 font-medium' : 'text-gray-400'
                              }`}>
                                {level.description}
                              </p>
                            </div>

                            {/* Unlocked detail star graphics or Lock helper */}
                            <div className="flex items-center justify-between border-t border-gray-200/10 pt-3 mt-3">
                              <span className="text-[11px] font-extrabold tracking-wide uppercase px-2.5 py-1 rounded-lg bg-white/40 ring-1 ring-black/5 select-none">
                                {level.difficulty === 'easy' ? '⭐️ 新手起步' : level.difficulty === 'medium' ? '⭐️⭐️ 进阶练习' : '⭐️⭐️⭐️ 英雄挑战'}
                              </span>

                              {isUnlocked ? (
                                <span className="text-xs font-black flex items-center gap-1 text-orange-600 animate-pulse">
                                  <span>立即开启大关</span>
                                  <span>➜</span>
                                </span>
                              ) : (
                                <span className="text-xs text-gray-400 font-medium select-none">
                                  完成前序关卡解锁
                                </span>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </motion.div>
                  )}

                  {/* TAB 2: INTERACTIVE CELL TABLE MULTIPLIER */}
                  {activeTab === 'table' && (
                    <motion.div
                      key="table-panel"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                    >
                      <MultiplicationTable onStartCustomPractice={handleStartFactorPractice} />
                    </motion.div>
                  )}

                  {/* TAB 3: CUSTOM PRACTICE ADJUSTER */}
                  {activeTab === 'custom' && (
                    <motion.div
                      key="custom-panel"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="bg-white rounded-3xl p-6 shadow-xl border border-blue-100 max-w-lg mx-auto"
                    >
                      <div className="text-center mb-6">
                        <h2 className="text-2xl font-extrabold text-blue-950 flex items-center justify-center gap-2">
                          <TrendingUp className="w-6 h-6 text-blue-500 animate-pulse" />
                          <span>自由口算练习大本营</span>
                        </h2>
                        <p className="text-gray-500 text-sm mt-1">
                          在这里，你可以和爸爸妈妈一起定制专属的乘法或者除法大难关哦！
                        </p>
                      </div>

                      <div className="space-y-5 text-left">
                        {/* Selector 1: Category */}
                        <div>
                          <label className="text-sm font-extrabold text-gray-700 block mb-2 select-none">
                            1. 选择运算类别
                          </label>
                          <div className="grid grid-cols-3 gap-2.5">
                            {(['multiplication', 'division', 'mixed'] as Category[]).map((cat) => (
                              <button
                                key={cat}
                                type="button"
                                id={`cus-cat-${cat}`}
                                onClick={() => setSelCategory(cat)}
                                className={`py-3 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                                  selCategory === cat
                                    ? 'bg-blue-100 text-blue-800 border-blue-400 font-black'
                                    : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                                }`}
                              >
                                {cat === 'multiplication' ? '➕ 乘法练习' : cat === 'division' ? '➗ 除法练习' : '🔀 乘除混合'}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Selector 2: Difficulty */}
                        <div>
                          <label className="text-sm font-extrabold text-gray-700 block mb-2 select-none">
                            2. 选择难度等级
                          </label>
                          <div className="grid grid-cols-3 gap-2.5">
                            {(['easy', 'medium', 'hard'] as Difficulty[]).map((diff) => (
                              <button
                                key={diff}
                                type="button"
                                id={`cus-diff-${diff}`}
                                onClick={() => {
                                  setSelDifficulty(diff);
                                  if (diff === 'hard') {
                                    VoiceSynth.speak('挑战模式会包含填空题和括号题哦，比较难，加油！');
                                  }
                                }}
                                className={`py-3 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                                  selDifficulty === diff
                                    ? 'bg-amber-100 text-amber-800 border-amber-400 font-black'
                                    : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                                }`}
                              >
                                {diff === 'easy' ? '🌱 简单基础' : diff === 'medium' ? '🍎 正常标准' : '⚡ 终极填空题'}
                              </button>
                            ))}
                          </div>
                          <div className="mt-1.5 p-2 bg-blue-50/50 rounded-lg text-[11px] text-blue-700/80 leading-relaxed font-semibold">
                            {selDifficulty === 'easy' && '提示：只测试更简单的数字，适合刚开始学的小朋友哦。'}
                            {selDifficulty === 'medium' && '提示：完整的九九乘法表测试，非常经典高效！'}
                            {selDifficulty === 'hard' && '提示：题目里的数字会消失并变成(？)哦！专门锻炼逻辑和逆向思维能力！'}
                          </div>
                        </div>

                        {/* Selector 3: Question counts */}
                        <div>
                          <label className="text-sm font-extrabold text-gray-700 block mb-2 select-none">
                            3. 选择答题卡数量
                          </label>
                          <div className="grid grid-cols-3 gap-2.5">
                            {([10, 20, 50] as number[]).map((count) => (
                              <button
                                key={count}
                                type="button"
                                id={`cus-count-${count}`}
                                onClick={() => setSelCount(count)}
                                className={`py-3 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                                  selCount === count
                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-400 font-black'
                                    : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                                }`}
                              >
                                {count} 道趣味题
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Big Start Practice Trigger */}
                        <motion.button
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          type="button"
                          id="cus-action-start"
                          onClick={handleStartCustomPractice}
                          className="w-full mt-6 bg-blue-500 hover:bg-blue-600 text-white font-extrabold py-4 rounded-2xl shadow-md border border-blue-600 text-lg cursor-pointer flex items-center justify-center gap-2"
                        >
                          <Play className="w-5 h-5 fill-current" />
                          <span>立刻开始口算 (Go!)</span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {/* TAB 4: MY HONOR REALM */}
                  {activeTab === 'badges' && (
                    <motion.div
                      key="badges-panel"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                    >
                      <BadgeRoom
                        progress={progress}
                        onClose={() => setActiveTab('levels')}
                      />
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>

              {/* Parents Utilities Panel & Reset progression controls */}
              <footer className="pt-8 border-t border-gray-200/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
                <p>© 乘除法口算乐园 • 专为小学一年级设计 • 无广告、保护宝宝双眼 🍎</p>
                <button
                  type="button"
                  id="action-hard-reset-progress"
                  onClick={handleResetProgress}
                  className="bg-white/40 active:bg-red-50 text-gray-400 hover:text-red-500 active:text-red-600 px-3 py-1.5 rounded-xl border border-gray-200/60 cursor-pointer flex items-center gap-1 transition-colors font-medium hover:border-red-200/50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>清空当前进度重新玩</span>
                </button>
              </footer>

            </div>
          )}
        </main>

      </div>
    </div>
  );
}
