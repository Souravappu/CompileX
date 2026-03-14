import { useState, useEffect, useRef } from 'react';
import { Play, Pause, StepForward, RotateCcw, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExecutionStep } from '../../services/codeService';
import VariableWatchPanel from './VariableWatchPanel';
import CallStackView from './CallStackView';

interface CodeVisualizerProps {
  steps: ExecutionStep[];
  code: string;
  onStepChange?: (stepIndex: number) => void;
  isPlaying: boolean;
  onPlayPause: () => void;
  onStep: () => void;
  onReset: () => void;
  currentStepIndex: number;
}

export default function CodeVisualizer({
  steps,
  code,
  onStepChange,
  isPlaying,
  onPlayPause,
  onStep,
  onReset,
  currentStepIndex,
}: CodeVisualizerProps) {
  const codeLines = code.split('\n');
  const currentStep = steps[currentStepIndex];
  const codeRef = useRef<HTMLDivElement>(null);

  // Scroll to current line
  useEffect(() => {
    if (codeRef.current && currentStep) {
      const lineElement = codeRef.current.querySelector(`[data-line="${currentStep.lineNumber}"]`);
      if (lineElement) {
        lineElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentStepIndex, currentStep]);

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden">
      {/* Controls */}
      <div className="flex items-center justify-between p-4 border-b border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <div className="flex items-center gap-2">
          <button
            onClick={onPlayPause}
            className="p-2 rounded-lg bg-primary text-white hover:bg-primary-dark transition-colors"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            onClick={onStep}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            title="Step Forward"
            disabled={currentStepIndex >= steps.length - 1}
          >
            <StepForward className="h-4 w-4" />
          </button>
          <button
            onClick={onReset}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            title="Reset"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <div className="ml-4 text-sm text-gray-600 dark:text-gray-400">
            Step {currentStepIndex + 1} of {steps.length}
          </div>
        </div>
        {currentStep && (
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Line {currentStep.lineNumber}
          </div>
        )}
      </div>

      <div className="flex-1 flex gap-4 p-4 overflow-hidden">
        {/* Code View */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
            Code Execution
          </div>
          <div
            ref={codeRef}
            className="flex-1 overflow-auto bg-gray-950 text-gray-100 p-4 rounded-lg font-mono text-sm"
          >
            {codeLines.map((line, index) => {
              const lineNum = index + 1;
              const isCurrentLine = currentStep?.lineNumber === lineNum;
              const isExecuted = steps.some((s) => s.lineNumber === lineNum && s.timestamp < (currentStep?.timestamp || 0));

              return (
                <div
                  key={index}
                  data-line={lineNum}
                  className={`flex items-start gap-2 py-1 px-2 rounded transition-colors ${
                    isCurrentLine
                      ? 'bg-yellow-500/20 border-l-2 border-yellow-500'
                      : isExecuted
                        ? 'bg-green-500/10'
                        : 'hover:bg-gray-800'
                  }`}
                >
                  <span className="text-gray-500 w-8 text-right select-none">{lineNum}</span>
                  {isCurrentLine && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-yellow-400 mt-1"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </motion.div>
                  )}
                  <pre className="flex-1 whitespace-pre-wrap">{line || ' '}</pre>
                </div>
              );
            })}
          </div>
        </div>

        {/* Side Panels */}
        <div className="w-80 flex flex-col gap-4">
          {/* Variables Panel */}
          <VariableWatchPanel variables={currentStep?.variables || {}} />

          {/* Call Stack Panel */}
          <CallStackView callStack={currentStep?.callStack || []} />

          {/* Output Panel */}
          {currentStep?.output && (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
              <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">
                Output
              </div>
              <pre className="text-xs text-gray-900 dark:text-gray-100 whitespace-pre-wrap">
                {currentStep.output}
              </pre>
            </div>
          )}

          {/* Error Panel */}
          {currentStep?.error && (
            <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3 border border-red-200 dark:border-red-800">
              <div className="text-xs font-semibold text-red-600 dark:text-red-400 mb-2">
                Error
              </div>
              <pre className="text-xs text-red-700 dark:text-red-300 whitespace-pre-wrap">
                {currentStep.error}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}








