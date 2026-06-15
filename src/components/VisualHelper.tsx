/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { HelpCircle } from 'lucide-react';

interface VisualHelperProps {
  num1: number;
  num2: number;
  op: 'x' | '÷';
  answer: number;
  levelIcon?: string;
}

export default function VisualHelper({
  num1,
  num2,
  op,
  answer,
  levelIcon = '🐰'
}: VisualHelperProps) {
  // Determine matching item emoji based on level icon
  const getEmoji = (icon: string) => {
    switch (icon) {
      case '🐰': return { name: '胡萝卜', emoji: '🥕' };
      case '🐒': return { name: '香蕉', emoji: '🍌' };
      case '🐿️': return { name: '坚果', emoji: '🌰' };
      case '🐈': return { name: '小鱼', emoji: '🐟' };
      case '🐼': return { name: '翠竹', emoji: '🎋' };
      case '🦁': return { name: '星星', emoji: '⭐' };
      default: return { name: '苹果', emoji: '🍎' };
    }
  };

  const { name: itemName, emoji: itemEmoji } = getEmoji(levelIcon);

  // For multiplication A x B = C: A groups, B items per group
  // For division A ÷ B = C: B groups, C items per group. The total is A.
  const isMult = op === 'x';
  const groupCount = isMult ? num1 : num2; // A groups for mult, B groups for div
  const itemsPerGroup = isMult ? num2 : answer; // B items for mult, C items for div

  // Safe limits to prevent layout-bashing for huge numbers (like standard max 9x9)
  const renderedGroups = Math.min(groupCount, 12);
  const renderedItems = Math.min(itemsPerGroup, 12);

  return (
    <div className="w-full bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-5 shadow-inner">
      <div className="flex items-center gap-2 text-emerald-800 font-bold mb-3">
        <div className="p-1 px-1.5 bg-emerald-500 text-white rounded-lg">
          <HelpCircle className="w-4 h-4" />
        </div>
        <span>看图数一数，你就会算啦！</span>
      </div>

      <div className="space-y-4">
        {/* Concept Description */}
        <p className="text-gray-700 text-sm leading-relaxed">
          {isMult ? (
            <span>
              <strong className="text-orange-600 text-base">{num1} × {num2}</strong> 表示有{' '}
              <strong className="text-emerald-700 font-bold">{num1} 堆</strong>，每堆有{' '}
              <strong className="text-emerald-700 font-bold">{num2} 个</strong>{itemName}：
            </span>
          ) : (
            <span>
              <strong className="text-orange-600 text-base">{num1} ÷ {num2}</strong> 表示有{' '}
              <strong className="text-emerald-700 font-bold">{num1} 个</strong>{itemName}，平均分成{' '}
              <strong className="text-emerald-700 font-bold">{num2} 堆</strong>，求每堆有几个：
            </span>
          )}
        </p>

        {/* Visual Drawing */}
        <div className="bg-white/80 p-4 rounded-xl border border-teal-100 flex flex-col gap-3">
          {Array.from({ length: renderedGroups }).map((_, gIdx) => (
            <motion.div
              key={gIdx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: gIdx * 0.1 }}
              className="flex items-center gap-2 border-b border-gray-100 last:border-0 pb-2 last:pb-0"
            >
              <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full inline-block min-w-16 text-center select-none">
                第 {gIdx + 1} 堆
              </span>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: renderedItems }).map((_, iIdx) => (
                  <motion.span
                    key={iIdx}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 15,
                      delay: gIdx * 0.1 + iIdx * 0.05
                    }}
                    className="text-2xl select-none filter drop-shadow-sm"
                    title={itemName}
                  >
                    {itemEmoji}
                  </motion.span>
                ))}
              </div>
              <span className="text-xs text-gray-500 font-medium ml-auto select-none">
                (共 {itemsPerGroup} 个)
              </span>
            </motion.div>
          ))}
        </div>

        {/* Summary result explanation */}
        <div className="text-center bg-emerald-100/50 p-2.5 rounded-xl border border-emerald-200/50">
          <p className="text-emerald-900 text-sm font-semibold flex items-center justify-center gap-1">
            <span>💡 算式结果：</span>
            {isMult ? (
              <span>
                把上面所有的 {itemEmoji} 加起来，一共有{' '}
                <strong className="text-lg text-emerald-700 font-extrabold underline decoration-wavy">
                  {answer}
                </strong>{' '}
                个！ 所以 <span className="font-mono">{num1} × {num2} = {answer}</span>。
              </span>
            ) : (
              <span>
                把 {num1} 个 {itemEmoji} 平均分完后，我们看到每堆刚好是{' '}
                <strong className="text-lg text-emerald-700 font-extrabold underline decoration-wavy">
                  {answer}
                </strong>{' '}
                个！ 所以 <span className="font-mono">{num1} ÷ {num2} = {answer}</span>。
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
