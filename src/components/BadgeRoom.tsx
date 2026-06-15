/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { BADGES } from '../utils';
import { UserProgress } from '../types';
import { Award, Zap, CheckCircle2, Star, Flame } from 'lucide-react';

interface BadgeRoomProps {
  progress: UserProgress;
  onClose: () => void;
}

export default function BadgeRoom({ progress, onClose }: BadgeRoomProps) {
  const accuracy = progress.stats.totalAttempted > 0
    ? Math.round((progress.stats.totalCorrect / progress.stats.totalAttempted) * 100)
    : 0;

  return (
    <div className="w-full bg-white rounded-3xl p-6 shadow-xl border border-rose-100">
      {/* Header and Stats */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-extrabold text-rose-950 flex items-center justify-center gap-2">
          <Award className="w-6 h-6 text-rose-500 animate-bounce" />
          <span>我的口算荣誉馆</span>
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          算得越准，拿到的勋章就越多哦！你真棒！
        </p>

        {/* Mini stats cards */}
        <div className="grid grid-cols-4 gap-3 mt-5">
          <div className="bg-rose-50/50 p-2 text-center rounded-xl border border-rose-100">
            <span className="text-gray-400 text-xs block font-medium select-none">做对题数</span>
            <span className="text-lg font-extrabold text-rose-700 font-mono">{progress.stats.totalCorrect}</span>
          </div>
          <div className="bg-amber-50/50 p-2 text-center rounded-xl border border-amber-100">
            <span className="text-gray-400 text-xs block font-medium select-none">累积星星</span>
            <span className="text-lg font-extrabold text-amber-600 font-mono flex items-center justify-center gap-0.5">
              ⭐{progress.stars}
            </span>
          </div>
          <div className="bg-emerald-50/50 p-2 text-center rounded-xl border border-emerald-100">
            <span className="text-gray-400 text-xs block font-medium select-none">正确率</span>
            <span className="text-lg font-extrabold text-emerald-700 font-mono">{accuracy}%</span>
          </div>
          <div className="bg-orange-50/50 p-2 text-center rounded-xl border border-orange-100">
            <span className="text-gray-400 text-xs block font-medium select-none">最高连对</span>
            <span className="text-lg font-extrabold text-orange-700 font-mono flex items-center justify-center gap-0.5">
              <Flame className="w-4 h-4 fill-orange-500 stroke-none" />
              {progress.stats.bestStreak}
            </span>
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {BADGES.map((badge) => {
          const isUnlocked = progress.earnedBadges.includes(badge.id);

          return (
            <motion.div
              key={badge.id}
              whileHover={{ scale: isUnlocked ? 1.03 : 1 }}
              className={`p-4 rounded-2xl border flex flex-col items-center text-center transition-all duration-300 relative ${
                isUnlocked
                  ? `${badge.color} border-current/30 shadow-md`
                  : 'bg-gray-50 text-gray-400 border-gray-200 opacity-60'
              }`}
            >
              {/* Giant Badge Emoji */}
              <div className={`text-4xl select-none mb-2 filter drop-shadow ${isUnlocked ? 'animate-wiggle' : 'grayscale'}`}>
                {badge.icon}
              </div>

              <h4 className={`font-extrabold text-sm ${isUnlocked ? 'text-gray-900' : 'text-gray-400'}`}>
                {badge.title}
              </h4>
              <p className="text-[10.5px] mt-1 text-gray-500 leading-tight">
                {badge.description}
              </p>

              {/* Requirement Helper or Solved check */}
              <div className="mt-2.5 w-full pt-2 border-t border-gray-100/10 text-[9.5px]">
                {isUnlocked ? (
                  <span className="text-emerald-600 font-bold flex items-center justify-center gap-0.5">
                    <CheckCircle2 className="w-3 h-3 fill-emerald-100" /> 已解锁
                  </span>
                ) : (
                  <span className="text-gray-400">
                    解锁：{badge.requirement}
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Close button inside panel */}
      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={onClose}
          className="bg-gray-100 active:bg-gray-200 text-gray-600 font-bold px-6 py-2.5 rounded-xl text-sm border border-gray-200 cursor-pointer transition-colors"
        >
          返回口算主页 (Go Back)
        </button>
      </div>
    </div>
  );
}
