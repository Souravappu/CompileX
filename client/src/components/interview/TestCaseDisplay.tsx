import { CheckCircle, XCircle, Clock, HardDrive } from 'lucide-react';
import { motion } from 'framer-motion';

export interface TestCaseResult {
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  executionTime: number;
  memoryUsed: number;
  error?: string;
  description?: string;
}

export interface TestCaseDisplayProps {
  testResults?: TestCaseResult[];
  testSummary?: {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    averageExecutionTime: number;
    maxMemoryUsed: number;
  };
  complexity?: {
    timeComplexity: string;
    spaceComplexity: string;
  };
}

export default function TestCaseDisplay({
  testResults = [],
  testSummary,
  complexity,
}: TestCaseDisplayProps) {
  // Debug log
  console.log('TestCaseDisplay render - testResults:', testResults?.length || 0, 'testSummary:', testSummary);
  
  // Check if we have data to display
  const hasResults = testResults && testResults.length > 0;
  const hasSummary = testSummary && testSummary.totalTests > 0;
  
  if (!hasResults && !hasSummary) {
    console.log('TestCaseDisplay: No data to display');
    return (
      <div className="text-center py-4 text-gray-500 dark:text-gray-400 text-sm">
        <p>No test case results available.</p>
        <p className="mt-1">Please log in and click "Submit" to run test cases.</p>
      </div>
    );
  }

  const formatTime = (ms: number): string => {
    if (ms < 1) return '< 1ms';
    if (ms < 1000) return `${Math.round(ms)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const formatMemory = (bytes: number): string => {
    if (bytes === 0) return 'N/A';
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)}MB`;
  };

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      {testSummary && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Test Results:
                </span>
                <span
                  className={`text-lg font-bold ${
                    testSummary.passedTests === testSummary.totalTests
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {testSummary.passedTests}/{testSummary.totalTests}
                </span>
              </div>
              {complexity && (
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-600 dark:text-gray-400">Time:</span>
                    <span className="font-mono font-semibold text-gray-900 dark:text-white">
                      {complexity.timeComplexity}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <HardDrive className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-600 dark:text-gray-400">Space:</span>
                    <span className="font-mono font-semibold text-gray-900 dark:text-white">
                      {complexity.spaceComplexity}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>Avg: {formatTime(testSummary.averageExecutionTime)}</span>
              </div>
              <div className="flex items-center gap-1">
                <HardDrive className="h-4 w-4" />
                <span>Max: {formatMemory(testSummary.maxMemoryUsed)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Individual Test Cases */}
      {testResults.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Test Cases:
          </h3>
          {testResults.map((result, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-white dark:bg-gray-800 rounded-lg border-2 p-4 ${
                result.passed
                  ? 'border-green-500 dark:border-green-600 bg-green-50/50 dark:bg-green-900/10'
                  : 'border-red-500 dark:border-red-600 bg-red-50/50 dark:bg-red-900/10'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {result.passed ? (
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                  )}
                  <div>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      Test Case {index + 1}
                    </span>
                    {result.description && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {result.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{formatTime(result.executionTime)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <HardDrive className="h-3 w-3" />
                    <span>{formatMemory(result.memoryUsed)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Input:</span>
                  <pre className="mt-1 p-2 bg-gray-100 dark:bg-gray-900 rounded text-xs font-mono overflow-x-auto">
                    {result.input}
                  </pre>
                </div>
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Expected:</span>
                  <pre className="mt-1 p-2 bg-gray-100 dark:bg-gray-900 rounded text-xs font-mono overflow-x-auto">
                    {result.expectedOutput}
                  </pre>
                </div>
                <div>
                  <span
                    className={`font-medium ${
                      result.passed
                        ? 'text-green-700 dark:text-green-300'
                        : 'text-red-700 dark:text-red-300'
                    }`}
                  >
                    {result.passed ? 'Output:' : 'Your Output:'}
                  </span>
                  <pre className="mt-1 p-2 bg-gray-100 dark:bg-gray-900 rounded text-xs font-mono overflow-x-auto">
                    {result.actualOutput || '(empty)'}
                  </pre>
                </div>
                {result.error && (
                  <div>
                    <span className="font-medium text-red-700 dark:text-red-300">Error:</span>
                    <pre className="mt-1 p-2 bg-red-100 dark:bg-red-900/30 rounded text-xs font-mono overflow-x-auto text-red-800 dark:text-red-200">
                      {result.error}
                    </pre>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

