import { Play, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface RunButtonProps {
  onRun: () => void;
  isRunning: boolean;
}

export default function RunButton({ onRun, isRunning }: RunButtonProps) {
  return (
    <motion.button
      onClick={onRun}
      disabled={isRunning}
      className="relative overflow-hidden flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-green-600 text-white px-6 py-2 rounded-lg font-semibold shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
      whileTap={{ scale: 0.98 }}
      whileHover={{ y: -1 }}
    >
      <span className="absolute inset-0 opacity-0 hover:opacity-10 transition-opacity bg-white" />
      {isRunning ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Running...</span>
        </>
      ) : (
        <>
          <Play className="h-5 w-5" />
          <span>Run Code</span>
        </>
      )}
    </motion.button>
  );
}

