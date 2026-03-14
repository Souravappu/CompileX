import { motion } from 'framer-motion';

interface VariableWatchPanelProps {
  variables: Record<string, any>;
}

export default function VariableWatchPanel({ variables }: VariableWatchPanelProps) {
  const variableEntries = Object.entries(variables).filter(([key]) => !key.startsWith('__'));

  return (
    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
      <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">
        Variables ({variableEntries.length})
      </div>
      <div className="space-y-1 max-h-64 overflow-y-auto">
        {variableEntries.length === 0 ? (
          <div className="text-xs text-gray-500 dark:text-gray-400 italic">No variables</div>
        ) : (
          variableEntries.map(([key, value]) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-start gap-2 p-2 rounded bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
            >
              <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400 min-w-[80px]">
                {key}:
              </span>
              <span className="text-xs font-mono text-gray-900 dark:text-gray-100 break-all">
                {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
              </span>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}








