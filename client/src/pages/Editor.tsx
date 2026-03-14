import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { Bot, Eye } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import CodeEditor from '../components/editor/CodeEditor';
import LanguageSelector from '../components/editor/LanguageSelector';
import RunButton from '../components/editor/RunButton';
import OutputPanel from '../components/editor/OutputPanel';
import AIAssistant from '../components/editor/AIAssistant';
import CodeVisualizer from '../components/visualizer/CodeVisualizer';
import LoginPrompt from '../components/auth/LoginPrompt';
import { codeService, Language, ExecutionStep, VisualizationResponse } from '../services/codeService';
import { useAuthStore } from '../store/authStore';

export default function Editor() {
  const { isAuthenticated } = useAuthStore();
  const [language, setLanguage] = useState<Language>('javascript');
  const [code, setCode] = useState<string>(() => {
    // Load saved code from localStorage
    const saved = localStorage.getItem(`code_javascript`);
    return saved || '';
  });
  const [output, setOutput] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const [panelMode, setPanelMode] = useState<'output' | 'review' | 'visualize'>('output');
  const [aiFullScreen, setAiFullScreen] = useState(false);
  const [visualizationData, setVisualizationData] = useState<VisualizationResponse | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [loginPromptFeature, setLoginPromptFeature] = useState<string>('');
  const playIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const titleByLanguage: Record<Language, string> = {
    javascript: 'JavaScript Online Compiler',
    typescript: 'TypeScript Online Compiler',
    python: 'Python Online Compiler',
    c: 'C Online Compiler',
    cpp: 'C++ Online Compiler',
  };

  const fileByLanguage: Record<Language, string> = {
    javascript: 'main.js',
    typescript: 'main.ts',
    python: 'main.py',
    c: 'main.c',
    cpp: 'main.cpp',
  };

  // Update code when language changes
  const handleLanguageChange = (newLanguage: Language) => {
    // Save current code
    localStorage.setItem(`code_${language}`, code);
    // Load new language code
    const saved = localStorage.getItem(`code_${newLanguage}`);
    setCode(saved || '');
    setLanguage(newLanguage);
  };

  const handleRun = async () => {
    // Ensure Output panel is visible when running
    setPanelMode('output');
    setAiFullScreen(false);
    if (!code.trim()) {
      toast.error('Please write some code first');
      return;
    }

    setIsRunning(true);
    setOutput('');
    setError('');
    
    try {
      const result = await codeService.executeCode({ language, code });
      if (result.error) {
        setError(result.error);
      } else {
        setOutput(result.output);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to execute code';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsRunning(false);
    }
  };

  const handleVisualize = async () => {
    // Check authentication first
    if (!isAuthenticated) {
      setLoginPromptFeature('Code Visualization');
      setShowLoginPrompt(true);
      return;
    }

    if (!code.trim()) {
      toast.error('Please write some code first');
      return;
    }

    setIsRunning(true);
    setPanelMode('visualize');
    setAiFullScreen(false);
    setVisualizationData(null);
    setCurrentStepIndex(0);
    setIsPlaying(false);

    try {
      const result = await codeService.visualizeCode({ language, code });
      if (result.error) {
        toast.error(result.error);
        setError(result.error);
        setPanelMode('output');
      } else {
        setVisualizationData(result);
        setCurrentStepIndex(0);
        toast.success(`Visualization ready: ${result.totalSteps} steps`);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to visualize code';
      if (err.response?.status === 401) {
        setLoginPromptFeature('Code Visualization');
        setShowLoginPrompt(true);
        setPanelMode('output');
      } else {
      setError(errorMessage);
      toast.error(errorMessage);
      setPanelMode('output');
      }
    } finally {
      setIsRunning(false);
    }
  };

  // Auto-play visualization
  useEffect(() => {
    if (isPlaying && visualizationData && currentStepIndex < visualizationData.steps.length - 1) {
      playIntervalRef.current = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= visualizationData.steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000); // 1 second per step
    } else {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
        playIntervalRef.current = null;
      }
    }

    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, [isPlaying, visualizationData, currentStepIndex]);

  const handlePlayPause = () => {
    if (!visualizationData) return;
    if (currentStepIndex >= visualizationData.steps.length - 1) {
      setCurrentStepIndex(0);
    }
    setIsPlaying(!isPlaying);
  };

  const handleStep = () => {
    if (!visualizationData) return;
    if (currentStepIndex < visualizationData.steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
      setIsPlaying(false);
    }
  };

  const handleReset = () => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Title and actions bar */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="text-sm text-gray-500 dark:text-gray-400">{titleByLanguage[language]}</div>
          <div className="hidden sm:block px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-xs text-gray-600 dark:text-gray-300">{fileByLanguage[language]}</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700">
            <button
              onClick={() => setPanelMode('output')}
              className={`px-3 py-2 text-sm font-semibold transition-colors ${
                panelMode === 'output'
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
              title="Show Output"
            >
              Output
            </button>
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  setLoginPromptFeature('Code Visualization');
                  setShowLoginPrompt(true);
                  return;
                }
                setPanelMode('visualize');
              }}
              className={`px-3 py-2 text-sm font-semibold transition-colors flex items-center gap-2 ${
                panelMode === 'visualize'
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
              title="Visualize Execution (Login Required)"
            >
              <Eye className="h-4 w-4" />
              Visualize
            </button>
            <button
              onClick={() => setPanelMode('review')}
              className={`px-3 py-2 text-sm font-semibold transition-colors flex items-center gap-2 ${
                panelMode === 'review'
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
              title="AI Assistant"
            >
              <Bot className="h-4 w-4" />
              AI
            </button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleVisualize}
              disabled={isRunning || language === 'c' || language === 'cpp'}
              className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 text-sm font-semibold"
              title={language === 'c' || language === 'cpp' ? 'Visualization not yet supported for C/C++' : 'Visualize Code Execution (Login Required)'}
            >
              <Eye className="h-4 w-4" />
              Visualize
            </button>
            <RunButton onRun={handleRun} isRunning={isRunning} />
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex gap-4">
        {/* Language vertical sidebar */}
        <div className="hidden md:flex md:flex-col w-14 gap-3 items-center py-3 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          {([
            { v: 'c', label: 'C' },
            { v: 'cpp', label: 'C++' },
            { v: 'javascript', label: 'JS' },
            { v: 'python', label: 'PY' },
            { v: 'typescript', label: 'TS' },
          ] as Array<{ v: Language; label: string }>).map(({ v, label }) => (
            <button
              key={v}
              onClick={() => handleLanguageChange(v)}
              className={`w-9 h-9 rounded-md text-xs font-bold tracking-wider transition-colors ${
                language === v
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
              title={label}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Main panes */}
        <div className="grid gap-4 flex-1 min-h-0 grid-cols-1 lg:grid-cols-[1.2fr_1fr]">
          <div className="flex flex-col min-h-0 h-full">
            {/* Inline language selector for small screens */}
            <div className="mb-3 md:hidden">
              <LanguageSelector selectedLanguage={language} onLanguageChange={handleLanguageChange} />
            </div>
            <CodeEditor language={language} value={code} onChange={setCode} />
          </div>
          <div className="flex flex-col min-h-0 h-full">
            <div className={panelMode === 'output' ? 'block h-full' : 'hidden h-full'}>
              <OutputPanel output={output} error={error} />
            </div>
            {/* Visualizer panel */}
            <div className={panelMode === 'visualize' ? 'block h-full' : 'hidden h-full'}>
              {visualizationData ? (
                <CodeVisualizer
                  steps={visualizationData.steps}
                  code={code}
                  isPlaying={isPlaying}
                  onPlayPause={handlePlayPause}
                  onStep={handleStep}
                  onReset={handleReset}
                  currentStepIndex={currentStepIndex}
                />
              ) : (
                <div className="h-full flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-300 dark:border-gray-700">
                  <div className="text-center">
                    <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      Click "Visualize" to see step-by-step code execution
                    </p>
                    {(language === 'c' || language === 'cpp') && (
                      <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                        Visualization is currently supported for JavaScript, TypeScript, and Python
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
            {/* Review panel: single persistent AIAssistant instance. We toggle wrapper positioning/styles to avoid remounts. */}
            <div className={panelMode === 'review' ? 'block min-h-0 overflow-visible h-full' : 'hidden'}>
              <div
                className={
                  aiFullScreen
                    ? 'fixed inset-0 z-50 flex items-center justify-center p-4'
                    : 'relative h-full'
                }
              >
                {/* Backdrop for fullscreen */}
                {aiFullScreen && (
                  <motion.div
                    className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  />
                )}
                <motion.div
                  className={
                    aiFullScreen
                      ? 'relative w-full max-w-6xl h-[85vh] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-white dark:bg-gray-900'
                      : 'h-full'
                  }
                  initial={false}
                  animate={aiFullScreen ? { scale: 1, opacity: 1, y: 0 } : { scale: 1, opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                >
                  <AIAssistant
                    code={code}
                    language={language}
                    isFullScreen={aiFullScreen}
                    onToggleFullScreen={() => setAiFullScreen((v) => !v)}
                    onCloseSession={() => setPanelMode('output')}
                  />
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Note: no separate overlay tree; fullscreen is handled by toggling the persistent wrapper above */}
      
      {/* Login Prompt Modal */}
      <LoginPrompt
        isOpen={showLoginPrompt}
        onClose={() => setShowLoginPrompt(false)}
        featureName={loginPromptFeature}
        redirectTo="/editor"
      />
    </div>
  );
}

