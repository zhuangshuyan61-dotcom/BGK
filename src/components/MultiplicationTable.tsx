/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, PlayCircle, Star, Heart, Grid } from 'lucide-react';
import { VoiceSynth } from '../utils';

interface MultiplicationTableProps {
  onStartCustomPractice: (factor: number) => void;
}

export default function MultiplicationTable({ onStartCustomPractice }: MultiplicationTableProps) {
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number } | null>(null);

  const getChineseFormula = (r: number, c: number): string => {
    const numWords = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
    const x = Math.min(r, c);
    const y = Math.max(r, c);
    const prod = x * y;

    const charX = numWords[x];
    const charY = numWords[y];

    if (prod < 10) {
      return `${charX}${charY}得${numWords[prod]}`;
    }

    const ten = Math.floor(prod / 10);
    const single = prod % 10;

    let tenStr = '';
    if (ten === 1) {
      tenStr = '一十';
    } else {
      tenStr = `${numWords[ten]}十`;
    }

    const singleStr = single > 0 ? numWords[single] : '';
    return `${charX}${charY}${tenStr}${singleStr}`;
  };

  const handleCellClick = (r: number, c: number) => {
    setSelectedCell({ r, c });
    const formula = getChineseFormula(r, c);
    const textToSpeak = `${r} 乘以 ${c} 等于 ${r * c}。乘法口诀是：${formula}`;
    VoiceSynth.speak(textToSpeak);
  };

  return (
    <div className="w-full bg-white rounded-3xl p-6 shadow-xl border border-teal-100">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-teal-900 flex items-center gap-2">
            <Grid className="w-6 h-6 text-teal-500 animate-pulse" />
            <span>九九乘法口诀表</span>
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            点击任意格子，大声跟读神奇乘法口诀！还可以针对这行口诀进行专项练习哦。
          </p>
        </div>
      </div>

      {/* Grid container with responsive scroll */}
      <div className="overflow-x-auto pb-4 rounded-xl -mx-4 px-4 scrollbar-thin scrollbar-thumb-teal-100">
        <div className="min-w-[640px] max-w-4xl mx-auto border border-teal-100/80 rounded-2xl overflow-hidden shadow-sm bg-teal-50/20 p-4">
          <div className="grid grid-cols-10 gap-1.5 text-center">
            {/* Corner header */}
            <div className="aspect-square bg-teal-300/30 text-teal-800 font-bold rounded-lg flex items-center justify-center text-sm font-mono select-none">
              ×
            </div>

            {/* Column Headers */}
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className={`aspect-square font-extrabold rounded-lg flex items-center justify-center text-base transition-colors select-none ${
                  selectedCell?.c === i + 1
                    ? 'bg-orange-400 text-white shadow-sm'
                    : 'bg-teal-500/10 text-teal-900 border border-teal-100/60'
                }`}
              >
                {i + 1}
              </div>
            ))}

            {/* Grid rows */}
            {Array.from({ length: 9 }).map((_, rIdx) => {
              const r = rIdx + 1;
              return (
                <div key={rIdx} className="grid grid-cols-10 gap-1.5 col-span-10 items-center">
                  {/* Row Header */}
                  <div
                    className={`aspect-square font-extrabold rounded-lg flex flex-col items-center justify-center text-base transition-colors relative group select-none ${
                      selectedCell?.r === r
                        ? 'bg-orange-400 text-white shadow-sm'
                        : 'bg-teal-500/10 text-teal-900 border border-teal-100/60'
                    }`}
                  >
                    <span>{r}</span>
                    {/* Tiny Target Practice icon for row selection */}
                    <button
                      type="button"
                      id={`row-practice-${r}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartCustomPractice(r);
                      }}
                      className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 focus:opacity-100 text-[10px] bg-teal-600 active:bg-teal-800 text-white p-0.5 rounded cursor-pointer transition-opacity"
                      title={`做一做 [${r}] 的专项乘数题`}
                    >
                      练
                    </button>
                  </div>

                  {/* Cell items */}
                  {Array.from({ length: 9 }).map((_, cIdx) => {
                    const c = cIdx + 1;
                    const val = r * c;
                    const isSelected = selectedCell?.r === r && selectedCell?.c === c;
                    const isRowMatch = selectedCell?.r === r;
                    const isColMatch = selectedCell?.c === c;

                    return (
                      <motion.button
                        key={cIdx}
                        id={`cell-${r}-${c}`}
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleCellClick(r, c)}
                        className={`aspect-square rounded-lg flex flex-col items-center justify-center shadow-sm border text-sm font-extrabold transition-all duration-150 cursor-pointer ${
                          isSelected
                            ? 'bg-gradient-to-br from-orange-400 to-amber-500 text-white border-orange-500 ring-2 ring-orange-200'
                            : isRowMatch || isColMatch
                            ? 'bg-amber-50 text-amber-900 border-amber-200/60 font-bold'
                            : 'bg-white hover:bg-teal-50/50 text-gray-700 border-gray-100'
                        }`}
                      >
                        <span className="text-[10px] opacity-40 font-mono font-normal">
                          {r}×{c}
                        </span>
                        <span className="text-sm font-bold">{val}</span>
                      </motion.button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected cell detail breakdown with child-friendly animation */}
      <AnimatePresence mode="wait">
        {selectedCell && (
          <motion.div
            key={`${selectedCell.r}-${selectedCell.c}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="mt-6 p-4 bg-amber-50/60 border border-amber-200 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-orange-300 to-amber-400 text-white rounded-full flex items-center justify-center text-4xl shadow-md select-none">
                🍊
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-orange-100 text-orange-800 font-bold px-2 py-0.5 rounded-full select-none">
                    学一学口诀
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const formula = getChineseFormula(selectedCell.r, selectedCell.c);
                      VoiceSynth.speak(formula);
                    }}
                    className="p-1 text-teal-600 hover:text-teal-800 active:scale-95 transition-transform"
                    title="重新朗读"
                  >
                    <Volume2 className="w-4 h-4 cursor-pointer" />
                  </button>
                </div>
                <h3 className="text-xl font-extrabold text-amber-900 mt-1">
                  {selectedCell.r} × {selectedCell.c} = {selectedCell.r * selectedCell.c}
                </h3>
                <p className="text-sm font-bold text-teal-700 mt-0.5">
                  口诀：
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-teal-200/60 text-lg shadow-sm text-orange-600 tracking-wide font-sans">
                    「 {getChineseFormula(selectedCell.r, selectedCell.c)} 」
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                id="practice-suggest-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => onStartCustomPractice(selectedCell.r)}
                className="bg-teal-500 hover:bg-teal-600 text-white font-bold px-4 py-2 rounded-xl text-sm flex items-center gap-1.5 shadow border border-teal-600 cursor-pointer"
              >
                <PlayCircle className="w-4 h-4" />
                <span>做 [{selectedCell.r}] 的专项口算题</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Level-specific tips or small illustration */}
      <div className="mt-6 flex flex-col md:flex-row gap-4 items-center bg-teal-50/50 p-4 rounded-xl border border-teal-100 text-teal-900 text-sm">
        <div className="flex -space-x-2">
          <span className="text-2xl animate-bounce">🐰</span>
          <span className="text-2xl" style={{ animationDelay: '0.2s' }}>🐒</span>
          <span className="text-2xl" style={{ animationDelay: '0.4s' }}>🐿️</span>
        </div>
        <p className="text-left text-teal-800 leading-relaxed">
          <strong>小提示：</strong> 乘数可以代表小动物堆数，另一个乘数可以代表每堆的胡萝卜🥕或者香蕉🍌个数！
          比如上面的表格显示：两个数连线的交叉格，就是它们的总和答案哦！
        </p>
      </div>
    </div>
  );
}
