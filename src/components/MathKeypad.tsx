/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Delete, Trash2, CheckCircle2 } from 'lucide-react';

interface MathKeypadProps {
  onDigitPress: (digit: string) => void;
  onDeletePress: () => void;
  onClearPress: () => void;
  onSubmitPress: () => void;
  disabled?: boolean;
}

export default function MathKeypad({
  onDigitPress,
  onDeletePress,
  onClearPress,
  onSubmitPress,
  disabled = false
}: MathKeypadProps) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

  return (
    <div className="w-full max-w-sm mx-auto bg-amber-50/80 backdrop-blur-md rounded-2xl p-4 shadow-lg border border-amber-200/50">
      <div className="grid grid-cols-3 gap-3">
        {/* Digits 1-9 */}
        {keys.slice(0, 9).map((digit) => (
          <motion.button
            key={digit}
            id={`keypad-${digit}`}
            type="button"
            disabled={disabled}
            whileTap={{ scale: 0.9 }}
            onClick={() => onDigitPress(digit)}
            className="h-14 bg-white hover:bg-amber-100/50 active:bg-amber-100 text-amber-900 font-bold text-2xl rounded-xl shadow-sm border border-amber-200 flex items-center justify-center transition-colors cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {digit}
          </motion.button>
        ))}

        {/* Clear Button */}
        <motion.button
          id="keypad-clear"
          type="button"
          disabled={disabled}
          whileTap={{ scale: 0.9 }}
          onClick={onClearPress}
          className="h-14 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl shadow-sm border border-red-200 flex items-center justify-center flex-col text-xs font-medium cursor-pointer select-none disabled:opacity-50"
        >
          <Trash2 className="w-5 h-5 mb-0.5" />
          <span>清空</span>
        </motion.button>

        {/* Digit 0 */}
        <motion.button
          id="keypad-0"
          type="button"
          disabled={disabled}
          whileTap={{ scale: 0.9 }}
          onClick={() => onDigitPress('0')}
          className="h-14 bg-white hover:bg-amber-100/50 active:bg-amber-100 text-amber-900 font-bold text-2xl rounded-xl shadow-sm border border-amber-200 flex items-center justify-center transition-colors cursor-pointer select-none disabled:opacity-50"
        >
          0
        </motion.button>

        {/* Delete Button */}
        <motion.button
          id="keypad-delete"
          type="button"
          disabled={disabled}
          whileTap={{ scale: 0.9 }}
          onClick={onDeletePress}
          className="h-14 bg-orange-50 hover:bg-orange-100 text-orange-600 rounded-xl shadow-sm border border-orange-200 flex items-center justify-center flex-col text-xs font-medium cursor-pointer select-none disabled:opacity-50"
        >
          <Delete className="w-5 h-5 mb-0.5" />
          <span>退格</span>
        </motion.button>
      </div>

      {/* Big OK Submit Button */}
      <motion.button
        id="keypad-submit"
        type="button"
        disabled={disabled}
        whileTap={{ scale: 0.95 }}
        onClick={onSubmitPress}
        className="w-full mt-4 h-14 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-bold text-lg rounded-xl shadow-md border border-emerald-600 flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <CheckCircle2 className="w-6 h-6" />
        <span>确认答案 (OK)</span>
      </motion.button>
    </div>
  );
}
