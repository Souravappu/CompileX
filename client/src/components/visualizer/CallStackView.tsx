import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

interface CallStackViewProps {
  callStack: string[];
}

export default function CallStackView({ callStack }: CallStackViewProps) {
  return (
    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
      <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">
        Call Stack ({callStack.length})
      </div>
      <div className="space-y-1">
        {callStack.length === 0 ? (
          <div className="text-xs text-gray-500 dark:text-gray-400 italic">No active calls</div>
        ) : (
          callStack.map((funcName, index) => (
            <motion.div
              key={`${funcName}-${index}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-2 p-2 rounded bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
            >
              <ChevronDown className="h-3 w-3 text-gray-400" />
              <span className="text-xs font-mono text-gray-900 dark:text-gray-100">
                {funcName}()
              </span>
              {index === callStack.length - 1 && (
                <span className="ml-auto text-xs text-primary font-semibold">Current</span>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}








