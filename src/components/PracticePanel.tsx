/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Lightbulb, ArrowRight, Home, RefreshCw, Trophy, Star, ArrowLeft } from 'lucide-react';
import { Question, LevelConfig, UserProgress, Category, Difficulty } from '../types';
import { generateQuestion, VoiceSynth, checkNewBadges } from '../utils';
import MathKeypad from './MathKeypad';
import VisualHelper from './VisualHelper';

interface PracticePanelProps {
  level?: LevelConfig | null; // null if custom free practice
  customMode?: { category: Category; difficulty: Difficulty; count: number } | null;
  progress: UserProgress;
  onUpdateProgress: (newProgress: UserProgress) => void;
  onGoBack: () => void;
}

export default function PracticePanel({
  level,
  customMode,
  progress,
  onUpdateProgress,
  onGoBack
}: PracticePanelProps) {
  // Configs
  const isLevelAdventure = !!level;
  const levelTitle = level ? level.name : '自由口算练习';
  const levelSubtitle = level ? level.subtitle : '加深记忆，提高口算速度';
  const totalQuestionsCount = level ? level.questionsCount : (customMode?.count || 10);
  const modeCategory = level ? level.category : (customMode?.category || 'mixed');
  const modeDifficulty = level ? level.difficulty : (customMode?.difficulty || 'medium');
  const animalIcon = level ? level.icon : '🐾';

  // Game States
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [typedAnswer, setTypedAnswer] = useState<string>('');
  const [showHelper, setShowHelper] = useState<boolean>(false);
  const [isAnswering, setIsAnswering] = useState<boolean>(true); // true before submit, false after checking
  const [scores, setScores] = useState<boolean[]>([]); // list of whether correct
  const [sessionStreak, setSessionStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  
  // Confetti / Particle State
  const [particles, setParticles] = useState<{ id: number; color: string; size: number; x: number; y: number }[]>([]);
  
  // End of game flags
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [newlyEarnedBadges, setNewlyEarnedBadges] = useState<any[]>([]);

  // Sound Synth Mute Synchronizer
  useEffect(() => {
    VoiceSynth.toggle(voiceEnabled);
  }, [voiceEnabled]);

  // Generate Questions at start
  useEffect(() => {
    const qList: Question[] = [];
    for (let i = 0; i < totalQuestionsCount; i++) {
      const q = generateQuestion(modeCategory, modeDifficulty);
      if (customMode && (customMode as any).specificFactor) {
        const factor = (customMode as any).specificFactor;
        q.num1 = factor;
        q.num2 = Math.floor(Math.random() * 9) + 1;
        q.answer = q.num1 * q.num2;
        // Re-calculate positions and values
        if (q.missingPosition === 'num1') q.displayNum1 = '?'; else q.displayNum1 = String(q.num1);
        if (q.missingPosition === 'num2') q.displayNum2 = '?'; else q.displayNum2 = String(q.num2);
        if (q.missingPosition === 'answer') q.displayAnswer = '?'; else q.displayAnswer = String(q.answer);
      }
      qList.push(q);
    }
    setQuestions(qList);
    setCurrentIdx(0);
    setScores([]);
    setSessionStreak(0);
    setMaxStreak(0);
    setTypedAnswer('');
    setShowHelper(false);
    setIsAnswering(true);
    setIsFinished(false);
    setNewlyEarnedBadges([]);
    
    // Play initial voice prompt
    if (qList[0]) {
      setTimeout(() => {
        VoiceSynth.speakQuestion(qList[0]);
      }, 500);
    }
  }, [level, customMode]);

  const currentQuestion = questions[currentIdx];

  // Particle burst generator for correct answers
  const generatePopParticles = () => {
    const arr = [];
    const colors = ['#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6', '#ef4444'];
    for (let i = 0; i < 30; i++) {
      arr.push({
        id: Math.random(),
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.floor(Math.random() * 12) + 8,
        x: Math.floor(Math.random() * 200) - 100, // random distance from center
        y: Math.floor(Math.random() * 200) - 100
      });
    }
    setParticles(arr);
    setTimeout(() => {
      setParticles([]);
    }, 1500);
  };

  // Keyboard support for PC users / parents
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFinished || !currentQuestion) return;
      
      const key = e.key;
      if (/^[0-9]$/.test(key)) {
        if (isAnswering) {
          setTypedAnswer((prev) => (prev.length < 3 ? prev + key : prev));
        }
      } else if (key === 'Backspace') {
        if (isAnswering) {
          setTypedAnswer((prev) => prev.slice(0, -1));
        }
      } else if (key === 'Enter') {
        if (isAnswering) {
          handleSubmitAnswer();
        } else {
          handleNextQuestion();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIdx, typedAnswer, isAnswering, isFinished, questions]);

  const handleDigitPress = (digit: string) => {
    if (!isAnswering) return;
    setTypedAnswer((prev) => (prev.length < 3 ? prev + digit : prev));
  };

  const handleDeletePress = () => {
    if (!isAnswering) return;
    setTypedAnswer((prev) => prev.slice(0, -1));
  };

  const onClearPress = () => {
    if (!isAnswering) return;
    setTypedAnswer('');
  };

  const handleSubmitAnswer = () => {
    if (!typedAnswer || !isAnswering) return;
    
    const ansNum = parseInt(typedAnswer, 10);
    const correct = ansNum === currentQuestion.answer;
    
    currentQuestion.userAnswer = typedAnswer;
    currentQuestion.isCorrect = correct;
    
    const newScores = [...scores, correct];
    setScores(newScores);
    setIsAnswering(false);

    let nextStreak = 0;
    if (correct) {
      nextStreak = sessionStreak + 1;
      setSessionStreak(nextStreak);
      setMaxStreak(Math.max(maxStreak, nextStreak));
      VoiceSynth.speakCorrect();
      generatePopParticles();
    } else {
      setSessionStreak(0);
      setShowHelper(true); // Auto reveal helper diagram on incorrect answer to teach!
      VoiceSynth.speakIncorrect();
    }
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(currentIdx + 1);
      setTypedAnswer('');
      setShowHelper(false);
      setIsAnswering(true);
      
      // Auto voice of next question
      const nextQ = questions[currentIdx + 1];
      if (nextQ) {
        VoiceSynth.speakQuestion(nextQ);
      }
    } else {
      // Practice End! Calculate and update progress
      handleFinishGame();
    }
  };

  const handleFinishGame = () => {
    const totalCorrectInSession = scores.filter(Boolean).length;
    const finalAccuracy = Math.round((totalCorrectInSession / totalQuestionsCount) * 100);
    
    // Stars earned
    let earnedStarsInSession = 0;
    if (totalCorrectInSession === totalQuestionsCount) {
      earnedStarsInSession = 3;
    } else if (totalCorrectInSession >= totalQuestionsCount * 0.8) {
      earnedStarsInSession = 2;
    } else if (totalCorrectInSession >= totalQuestionsCount * 0.5) {
      earnedStarsInSession = 1;
    }

    // 1. Update unlocked levels or score
    const updatedUnlockedLevels = [...progress.unlockedLevels];
    if (isLevelAdventure && totalCorrectInSession >= totalQuestionsCount * 0.6) {
      // Level unlocked next!
      const nextLevelId = level.id + 1;
      if (nextLevelId <= 6 && !updatedUnlockedLevels.includes(nextLevelId)) {
        updatedUnlockedLevels.push(nextLevelId);
      }
    }

    const currentLevelScores = { ...progress.levelScores };
    if (isLevelAdventure) {
      currentLevelScores[level.id] = Math.max(currentLevelScores[level.id] || 0, totalCorrectInSession);
    }

    const updatedStats = {
      totalAttempted: progress.stats.totalAttempted + totalQuestionsCount,
      totalCorrect: progress.stats.totalCorrect + totalCorrectInSession,
      currentStreak: sessionStreak,
      bestStreak: Math.max(progress.stats.bestStreak, maxStreak)
    };

    const nextProgressObj: UserProgress = {
      unlockedLevels: updatedUnlockedLevels,
      levelScores: currentLevelScores,
      stars: progress.stars + earnedStarsInSession,
      earnedBadges: progress.earnedBadges,
      stats: updatedStats
    };

    // 2. Check and unlock badges
    const { updatedProgress, newBadges } = checkNewBadges(
      nextProgressObj,
      updatedStats.bestStreak,
      isLevelAdventure && totalCorrectInSession >= 6,
      totalCorrectInSession
    );

    // Save of stats
    onUpdateProgress(updatedProgress);
    
    // Set End States
    setNewlyEarnedBadges(newBadges);
    setIsFinished(true);

    // Voice celebrate
    if (totalCorrectInSession === totalQuestionsCount) {
      VoiceSynth.speak(`太好啦！满分通关！恭喜你获得新成绩，共答对全部 ${totalCorrectInSession} 道题，获得 ${earnedStarsInSession} 颗糖果大星星！`);
    } else {
      VoiceSynth.speak(`练习完成啦，答对了 ${totalCorrectInSession} 道题，获得 ${earnedStarsInSession} 颗星星。非常棒，继续加油哦！`);
    }
  };

  const handleRestart = () => {
    // Regenerate questions
    const qList: Question[] = [];
    for (let i = 0; i < totalQuestionsCount; i++) {
      qList.push(generateQuestion(modeCategory, modeDifficulty));
    }
    setQuestions(qList);
    setCurrentIdx(0);
    setScores([]);
    setSessionStreak(0);
    setMaxStreak(0);
    setTypedAnswer('');
    setShowHelper(false);
    setIsAnswering(true);
    setIsFinished(false);
    setNewlyEarnedBadges([]);
    if (qList[0]) {
      VoiceSynth.speakQuestion(qList[0]);
    }
  };

  // Generate equation text display blocks
  const renderEquationBlock = () => {
    if (!currentQuestion) return null;

    const opSign = currentQuestion.op === 'x' ? '×' : '÷';
    const isNum1Hidden = currentQuestion.missingPosition === 'num1';
    const isNum2Hidden = currentQuestion.missingPosition === 'num2';
    const isAnswerHidden = currentQuestion.missingPosition === 'answer';

    return (
      <div className="flex items-center justify-center gap-3 text-4xl md:text-5xl font-extrabold text-blue-950 font-mono tracking-wider select-none bg-blue-50/55 p-6 rounded-3xl border border-blue-100 shadow-inner w-full max-w-sm mx-auto">
        {/* Num1 Block */}
        {isNum1Hidden ? (
          <motion.div
            animate={isAnswering && typedAnswer === '' ? { scale: [1, 1.05, 1] } : {}}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className={`w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-2xl border-3 text-2xl md:text-3xl font-black shadow-sm ${
              isAnswering 
                ? 'bg-amber-100 border-amber-400 text-amber-900 ring-4 ring-amber-100'
                : currentQuestion.isCorrect
                ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                : 'bg-red-100 border-red-500 text-red-800'
            }`}
          >
            {typedAnswer || (isAnswering ? '?' : currentQuestion.num1)}
          </motion.div>
        ) : (
          <span className="text-gray-800">{currentQuestion.num1}</span>
        )}

        {/* Operator Sign */}
        <span className="text-orange-500 text-3xl font-extrabold select-none">{opSign}</span>

        {/* Num2 Block */}
        {isNum2Hidden ? (
          <motion.div
            animate={isAnswering && typedAnswer === '' ? { scale: [1, 1.05, 1] } : {}}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className={`w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-2xl border-3 text-2xl md:text-3xl font-black shadow-sm ${
              isAnswering 
                ? 'bg-amber-100 border-amber-400 text-amber-900 ring-4 ring-amber-100'
                : currentQuestion.isCorrect
                ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                : 'bg-red-100 border-red-500 text-red-800'
            }`}
          >
            {typedAnswer || (isAnswering ? '?' : currentQuestion.num2)}
          </motion.div>
        ) : (
          <span className="text-gray-800">{currentQuestion.num2}</span>
        )}

        {/* Equal Sign */}
        <span className="text-gray-600 font-bold select-none">=</span>

        {/* Answer Block */}
        {isAnswerHidden ? (
          <motion.div
            animate={isAnswering && typedAnswer === '' ? { scale: [1, 1.05, 1] } : {}}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className={`w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-2xl border-3 text-2xl md:text-3xl font-black shadow-sm ${
              isAnswering 
                ? 'bg-blue-100 border-blue-400 text-blue-950 ring-4 ring-blue-100'
                : currentQuestion.isCorrect
                ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                : 'bg-red-100 border-red-500 text-red-800'
            }`}
          >
            {typedAnswer || (isAnswering ? '?' : currentQuestion.answer)}
          </motion.div>
        ) : (
          <span className="text-gray-800">{currentQuestion.answer}</span>
        )}
      </div>
    );
  };

  if (!currentQuestion && !isFinished) {
    return (
      <div className="w-full text-center py-12">
        <div className="animate-spin duration-1000 border-4 border-teal-500 border-t-transparent w-10 h-10 rounded-full mx-auto" />
        <p className="text-teal-800 font-bold mt-4">趣味题目正在赶来，请稍等哦...</p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[500px]">
      {/* Burst Correct Answer Particles */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-50">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 1, scale: 0.1, x: 0, y: 0 }}
            animate={{ opacity: 0, scale: 1.5, x: p.x, y: p.y }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute rounded-full"
            style={{
              backgroundColor: p.color,
              width: p.size,
              height: p.size
            }}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {!isFinished ? (
          <motion.div
            key="practice-board"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-3xl p-6 shadow-xl border border-blue-100 flex flex-col gap-5 relative overflow-hidden"
          >
            {/* Header panel */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="action-abort-practice"
                  onClick={onGoBack}
                  className="bg-gray-50 hover:bg-gray-100 text-gray-500 p-2 rounded-xl border border-gray-200 cursor-pointer"
                  title="放弃返回"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="text-left">
                  <span className="text-xs font-bold text-blue-500 bg-blue-100 px-2 py-0.5 rounded-full select-none">
                    主线冒险大闯关
                  </span>
                  <h3 className="text-base font-extrabold text-gray-900 mt-0.5 flex items-center gap-1">
                    <span>{animalIcon}</span>
                    <span>{levelTitle}</span>
                  </h3>
                </div>
              </div>

              {/* Speech Voice toggle controller & current score indicator */}
              <div className="flex items-center gap-2.5 bg-gray-50 p-1.5 px-3 rounded-2xl border border-gray-200">
                <button
                  id="voice-toggle-btn"
                  type="button"
                  onClick={() => setVoiceEnabled(!voiceEnabled)}
                  className={`p-1.5 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                    voiceEnabled ? 'bg-orange-100 text-orange-600' : 'bg-gray-200 text-gray-400'
                  }`}
                  title={voiceEnabled ? '已开启语音朗读' : '已静音'}
                >
                  {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <div className="text-right select-none leading-none">
                  <span className="text-[10px] text-gray-400 block font-bold">连对</span>
                  <span className="text-sm font-black text-orange-600 font-mono flex items-center gap-0.5">
                    🔥 {sessionStreak}
                  </span>
                </div>
              </div>
            </div>

            {/* Step progress meter */}
            <div>
              <div className="flex justify-between text-xs text-gray-400 font-bold mb-1 select-none">
                <span>题目进度: {currentIdx + 1} / {totalQuestionsCount}</span>
                <span className="text-teal-600">答对: {scores.filter(Boolean).length} 题</span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden flex gap-0.5">
                {questions.map((_, i) => {
                  let color = 'bg-gray-200';
                  if (i < scores.length) {
                    color = scores[i] ? 'bg-emerald-500' : 'bg-red-500';
                  } else if (i === currentIdx) {
                    color = 'bg-blue-400 animate-pulse';
                  }
                  return (
                    <div
                      key={i}
                      className={`h-full flex-1 transition-all duration-300 ${color}`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Custom Interactive Avatar Voice Bubble */}
            <div className="flex gap-3 items-center bg-amber-50/55 p-3 rounded-2xl border border-amber-200/50">
              <span className="text-4xl select-none animate-bounce">{animalIcon}</span>
              <div className="text-left flex-1">
                <p className="text-[13px] text-amber-900 font-bold leading-snug">
                  {isAnswering ? (
                    `“第一关！快来帮我算出括号里的数字吧！”`
                  ) : currentQuestion.isCorrect ? (
                    <span className="text-emerald-700">“哇！你真是口算小天才会算！简直太聪明啦！”</span>
                  ) : (
                    <span className="text-rose-700">“没关系，小松鼠给你画了下面的苹果堆堆，看一看就明白喽！”</span>
                  )}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <button
                    id="speak-question-trigger"
                    type="button"
                    onClick={() => VoiceSynth.speakQuestion(currentQuestion)}
                    className="text-xs text-orange-600 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> 重新读题
                  </button>
                  {isAnswering && (
                    <button
                      id="visual-helper-trigger"
                      type="button"
                      onClick={() => setShowHelper(!showHelper)}
                      className="text-xs text-emerald-600 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5" /> {showHelper ? '收起提示' : '我想看图示帮助'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Equation board */}
            <div className="py-4">
              {renderEquationBlock()}

              {/* Reveal exact feedback overlay if answered */}
              {!isAnswering && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mt-4 p-3 rounded-2xl text-center border font-bold text-sm ${
                    currentQuestion.isCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}
                >
                  {currentQuestion.isCorrect ? (
                    <div className="flex items-center justify-center gap-2">
                      <span>🎉 太棒好啦！算得真准确！一分不少拿！</span>
                    </div>
                  ) : (
                    <div>
                      <span>❌ 粗心啦，其实正确答案是：</span>
                      <strong className="text-lg bg-white px-2 py-0.5 rounded-lg text-red-600 font-mono border border-red-200 ml-1 select-all">
                        {currentQuestion.answer}
                      </strong>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            {/* Big friendly numeric keypad, and helper window */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div className="mx-auto w-full max-w-sm">
                <MathKeypad
                  onDigitPress={handleDigitPress}
                  onDeletePress={handleDeletePress}
                  onClearPress={onClearPress}
                  onSubmitPress={handleSubmitAnswer}
                  disabled={!isAnswering}
                />
              </div>

              <div className="w-full flex-col h-full flex justify-between gap-4">
                {/* Visual helper display block when toggle or on error */}
                <div className="flex-1 overflow-visible">
                  {showHelper ? (
                    <VisualHelper
                      num1={currentQuestion.num1}
                      num2={currentQuestion.num2}
                      op={currentQuestion.op}
                      answer={currentQuestion.answer}
                      levelIcon={level?.icon}
                    />
                  ) : (
                    <div className="h-full border border-dashed border-gray-200 rounded-3xl p-6 flex flex-col items-center justify-center bg-gray-50/40 text-gray-400 text-center select-none min-h-[160px]">
                      <Lightbulb className="w-10 h-10 text-gray-300 animate-bounce mb-2" />
                      <p className="text-sm">如果做不出来，可以点击</p>
                      <button
                        type="button"
                        id="empty-state-helper-btn"
                        onClick={() => setShowHelper(true)}
                        className="text-xs text-orange-500 font-bold hover:underline mt-1 cursor-pointer"
                      >
                        「我想看图示帮助」 💡
                      </button>
                    </div>
                  )}
                </div>

                {/* Next button */}
                {!isAnswering && (
                  <motion.button
                    id="action-next-question"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleNextQuestion}
                    className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-extrabold h-14 rounded-2xl shadow-lg border border-teal-600 flex items-center justify-center gap-2 text-lg cursor-pointer"
                  >
                    <span>下一题</span>
                    <ArrowRight className="w-5 h-5 animate-pulse" />
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          /* SECTION: SESSION SUMMARY SCREEN */
          <motion.div
            key="practice-summary"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-8 shadow-xl border border-rose-100 text-center max-w-lg mx-auto relative overflow-hidden"
          >
            {/* Background floating celebratory emojis */}
            <div className="absolute top-4 left-4 text-4xl select-none animate-bounce">🎈</div>
            <div className="absolute top-4 right-4 text-4xl select-none animate-bounce" style={{ animationDelay: '0.4s' }}>🍬</div>

            {/* Giant Gold medal or stars */}
            <div className="mb-6">
              <div className="relative inline-block select-none">
                <Trophy className="w-24 h-24 text-amber-400 mx-auto filter drop-shadow animate-pulse" />
                <span className="text-5xl absolute -bottom-1 -right-1">{animalIcon}</span>
              </div>
            </div>

            <h2 className="text-3xl font-extrabold text-amber-950">冒险练习大成功！</h2>
            <p className="text-gray-500 text-sm mt-1.5">{levelTitle} 已经顺利完成答题！</p>

            {/* Multi-stars grading animation */}
            <div className="flex justify-center gap-2 my-6">
              {[1, 2, 3].map((starIdx) => {
                const earned = scores.filter(Boolean).length === totalQuestionsCount 
                  ? starIdx <= 3 
                  : scores.filter(Boolean).length >= totalQuestionsCount * 0.8
                  ? starIdx <= 2
                  : scores.filter(Boolean).length >= totalQuestionsCount * 0.5
                  ? starIdx <= 1
                  : false;

                return (
                  <motion.div
                    key={starIdx}
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: earned ? 1.2 : 0.8, rotate: 0 }}
                    transition={{ type: 'spring', delay: starIdx * 0.2 }}
                  >
                    <Star
                      className={`w-12 h-12 ${
                        earned 
                          ? 'text-yellow-400 fill-yellow-400 filter drop-shadow' 
                          : 'text-gray-200 fill-none'
                      }`}
                    />
                  </motion.div>
                );
              })}
            </div>

            {/* Main Score Board */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-200/50 mb-6 max-w-xs mx-auto">
              <span className="text-gray-400 text-xs font-bold block select-none">本次关卡口算分数</span>
              <span className="text-4xl font-extrabold text-orange-600 font-mono">
                {scores.filter(Boolean).length}
                <span className="text-gray-400 text-lg font-normal"> / {totalQuestionsCount} 分</span>
              </span>
              <p className="text-[11.5px] text-gray-500 mt-1 font-semibold">
                答对一题得一分，答错看提示不扣分哦！
              </p>
            </div>

            {/* Streak records */}
            <div className="text-sm text-gray-600 flex justify-center gap-6 mb-6">
              <div>
                <span className="text-[10.5px] text-gray-400 block">连续答对</span>
                <strong className="text-lg text-orange-600 font-mono">🔥 {maxStreak}</strong>
              </div>
              <div>
                <span className="text-[10.5px] text-gray-400 block">获取星星数量</span>
                <strong className="text-lg text-yellow-500 font-mono">⭐ {
                  scores.filter(Boolean).length === totalQuestionsCount ? '3' : scores.filter(Boolean).length >= totalQuestionsCount * 0.8 ? '2' : scores.filter(Boolean).length >= totalQuestionsCount * 0.5 ? '1' : '0'
                }</strong>
              </div>
            </div>

            {/* Badges unlocked section if any */}
            {newlyEarnedBadges.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-6 max-w-sm mx-auto text-left"
              >
                <div className="text-emerald-800 font-extrabold text-sm mb-2 flex items-center gap-1.5 select-none">
                  <Trophy className="w-4 h-4 text-emerald-600 animate-pulse" />
                  <span>🏅 恭喜解锁新勋章荣耀！</span>
                </div>
                <div className="space-y-2">
                  {newlyEarnedBadges.map((badge) => (
                    <div key={badge.id} className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-emerald-100 shadow-sm">
                      <span className="text-3xl select-none">{badge.icon}</span>
                      <div>
                        <strong className="text-gray-900 text-sm block">{badge.title}</strong>
                        <span className="text-gray-400 text-[10.5px] block leading-tight">{badge.description}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Level success/encouragement banner */}
            <div className="mb-6 text-sm text-gray-700 leading-relaxed font-semibold">
              {scores.filter(Boolean).length === totalQuestionsCount ? (
                <span className="text-emerald-700">“太厉害了！全宇宙最强口算小皇帝，完美通关！”👑</span>
              ) : scores.filter(Boolean).length >= totalQuestionsCount * 0.6 ? (
                <span className="text-teal-700">“你表现得超级棒！成功解锁下一个动物关卡的探险门票啦！”🎉</span>
              ) : (
                <span className="text-rose-600">“别灰心！小动物觉得你聪明的很，再练练下回一定通关！”💪</span>
              )}
            </div>

            {/* Button Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                id="sum-restart-btn"
                onClick={handleRestart}
                className="bg-orange-500 hover:bg-orange-600 text-white font-extrabold px-6 py-3 rounded-xl shadow-md border border-orange-600 text-sm flex items-center justify-center gap-1.5 cursor-pointer flex-1"
              >
                <RefreshCw className="w-4 h-4 cursor-pointer" />
                <span>再玩一次 (Play Again)</span>
              </button>
              <button
                type="button"
                id="sum-gohome-btn"
                onClick={onGoBack}
                className="bg-gray-100 active:bg-gray-200 text-gray-700 font-bold px-6 py-3 rounded-xl border border-gray-200 text-sm flex items-center justify-center gap-1.5 cursor-pointer flex-1"
              >
                <Home className="w-4 h-4 cursor-pointer" />
                <span>返回主页 (Go Home)</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
