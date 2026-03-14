import { Terminal, AlertCircle } from 'lucide-react';

interface OutputPanelProps {
  output: string;
  error?: string;
}

export default function OutputPanel({ output, error }: OutputPanelProps) {
  return (
    <div className="h-full bg-white dark:bg-gray-950 border-2 border-gray-300 dark:border-gray-800 rounded-lg font-mono overflow-hidden flex flex-col shadow-sm">
      <div className="flex items-center space-x-2 px-5 py-4 border-b-2 border-gray-200 dark:border-gray-800 flex-shrink-0 bg-gray-50 dark:bg-gray-900">
        {error ? (
          <>
            <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
            <span className="font-bold text-red-600 dark:text-red-400 text-lg">Error</span>
          </>
        ) : (
          <>
            <Terminal className="h-6 w-6 text-green-600 dark:text-green-400" />
            <span className="font-bold text-green-600 dark:text-green-400 text-lg">Output</span>
          </>
        )}
      </div>
      <div className="flex-1 overflow-auto p-6 min-h-0 bg-white dark:bg-gray-950">
        <pre className={`whitespace-pre-wrap text-lg leading-relaxed font-medium ${
          error 
            ? 'text-red-700 dark:text-red-300' 
            : output 
              ? 'text-gray-900 dark:text-green-300' 
              : 'text-gray-500 dark:text-gray-500'
        }`}>
          {error || output || 'No output yet. Run your code to see results here.'}
        </pre>
      </div>
    </div>
  );
}

