import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Clock, Play, CheckCircle, XCircle, RotateCcw, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CodeEditor from '../components/editor/CodeEditor';
import LanguageSelector from '../components/editor/LanguageSelector';
import OutputPanel from '../components/editor/OutputPanel';
import TestCaseDisplay, { TestCaseResult } from '../components/interview/TestCaseDisplay';
import LoginPrompt from '../components/auth/LoginPrompt';
import {
  interviewService,
  InterviewQuestion,
  InterviewSession,
  Language,
} from '../services/interviewService';
import { useAuthStore } from '../store/authStore';

type SessionStatus = 'idle' | 'loading' | 'active' | 'saving';

const PRACTICE_MODES = [
  {
    id: 'quick-5',
    name: 'Quick Warm-up',
    description: 'Single question, 5-minute timer',
    duration: 5 * 60,
    questions: 1,
  },
  {
    id: 'standard-15',
    name: 'Standard Mock',
    description: 'Single question, 15-minute timer',
    duration: 15 * 60,
    questions: 1,
  },
  {
    id: 'deep-30',
    name: 'Deep Dive',
    description: 'Extended session, 30-minute timer',
    duration: 30 * 60,
    questions: 1,
  },
];

export default function Interview() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<InterviewQuestion | null>(null);
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [language, setLanguage] = useState<Language>('javascript');
  const [code, setCode] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<TestCaseResult[]>([]);
  const [testSummary, setTestSummary] = useState<{
    totalTests: number;
    passedTests: number;
    failedTests: number;
    averageExecutionTime: number;
    maxMemoryUsed: number;
  } | null>(null);
  const [complexity, setComplexity] = useState<{ timeComplexity: string; spaceComplexity: string } | null>(null);
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>('idle');
  const defaultMode = PRACTICE_MODES[0];
  const [selectedModeId, setSelectedModeId] = useState<string>(defaultMode.id);
  const [timerDuration, setTimerDuration] = useState<number>(defaultMode.duration);
  const [timeRemaining, setTimeRemaining] = useState<number>(defaultMode.duration);
  const [showQuestionList, setShowQuestionList] = useState(true);
  const [timerExpired, setTimerExpired] = useState(false);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showReferenceSolution, setShowReferenceSolution] = useState(false);
  const selectedMode =
    PRACTICE_MODES.find((mode) => mode.id === selectedModeId) ?? PRACTICE_MODES[0];

  const getElapsedTime = () => Math.max(0, timerDuration - timeRemaining);
  const isModeLocked = sessionStatus === 'active' && !!session;

  const autoSaveIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastSaveTimeRef = useRef<Date>(new Date());

  // Check authentication on mount
  useEffect(() => {
    if (!isAuthenticated) {
      // Allow browsing questions but show login prompt when trying to start
      return;
    }
  }, [isAuthenticated]);

  // Load questions on mount
  useEffect(() => {
    const loadQuestions = async () => {
      try {
        const qs = await interviewService.getQuestions();
        setQuestions(qs);
      } catch (err: any) {
        toast.error('Failed to load questions');
      }
    };
    loadQuestions();
  }, []);

  // Reset timer when mode changes and no active session
  useEffect(() => {
    if (!session || sessionStatus === 'idle') {
      setTimerDuration(selectedMode.duration);
      setTimeRemaining(selectedMode.duration);
      setTimerExpired(false);
      setRevealedHints(0);
      setShowReferenceSolution(false);
    }
  }, [selectedModeId, selectedMode.duration, session, sessionStatus]);

  useEffect(() => {
    setRevealedHints(0);
    setShowReferenceSolution(false);
  }, [selectedQuestion?.id]);

  // Auto-save session every 10 seconds
  const autoSaveSession = useCallback(async () => {
    if (!session || !code || sessionStatus !== 'active') return;

    try {
      // Only save if code has changed or 10 seconds have passed
      const now = new Date();
      if (now.getTime() - lastSaveTimeRef.current.getTime() < 10000) return;

      // Calculate time spent from remaining time
      const elapsed = getElapsedTime();
      
      // For local sessions, just update localStorage
      if (session._id.startsWith('local_')) {
        const updatedSession: InterviewSession = {
          ...session,
          code,
          timeSpent: elapsed,
          lastUpdated: new Date().toISOString(),
        };
        interviewService.saveSessionToLocal(updatedSession);
        setSession(updatedSession);
        lastSaveTimeRef.current = now;
        return;
      }

      // For backend sessions, save to server
      const updated = await interviewService.updateSession(session._id, {
        code,
        timeSpent: elapsed,
      });
      setSession(updated);
      lastSaveTimeRef.current = now;
    } catch (err: any) {
      // Silently fail for auto-save - don't disturb the user
      console.error('Auto-save failed:', err);
    }
  }, [session, code, sessionStatus, timeRemaining, timerDuration]);

  // Set up auto-save interval
  useEffect(() => {
    if (sessionStatus === 'active' && session) {
      autoSaveIntervalRef.current = setInterval(() => {
        autoSaveSession();
      }, 10000); // Auto-save every 10 seconds

      return () => {
        if (autoSaveIntervalRef.current) {
          clearInterval(autoSaveIntervalRef.current);
        }
      };
    }
  }, [sessionStatus, session, autoSaveSession, timeRemaining]);

  // Countdown timer
  useEffect(() => {
    if (sessionStatus === 'active' && session && !timerExpired) {
      timerIntervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setTimerExpired(true);
            toast.error('Time is up! Your session has ended.');
            if (timerIntervalRef.current) {
              clearInterval(timerIntervalRef.current);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
        }
      };
    }
  }, [sessionStatus, session, timerExpired]);

  // Load or restore session
  const loadOrCreateSession = useCallback(
    async (question: InterviewQuestion, lang: Language) => {
      if (!question) return;

      const modePayload = {
        id: selectedMode.id,
        name: selectedMode.name,
        duration: selectedMode.duration,
        questions: selectedMode.questions,
      };

      setSessionStatus('loading');

      try {
        // Try to get active session from API or localStorage (with language filter)
        let activeSession = await interviewService.getActiveSession(
          question.id,
          modePayload.id,
          lang
        );

        // If no active session, create a new one
        if (!activeSession) {
          try {
            activeSession = await interviewService.createSession({
              questionId: question.id,
              language: lang,
              mode: modePayload,
            });
          } catch (err: any) {
            // If API call fails (e.g., user not logged in), create local session
            const localSession: InterviewSession = {
              _id: `local_${Date.now()}`,
              userId: 'local',
              questionId: question.id,
              questionTitle: question.title,
              questionDescription: question.description,
              difficulty: question.difficulty,
              language: lang,
              code: question.starterCode?.[lang] || '',
              status: 'in-progress',
              startTime: new Date().toISOString(),
              lastUpdated: new Date().toISOString(),
              submissions: [],
              timeSpent: 0,
              modeId: modePayload.id,
              modeName: modePayload.name,
              modeDuration: modePayload.duration,
            };
            interviewService.saveSessionToLocal(localSession);
            activeSession = localSession;
          }
        }

        // Initialize session state
        if (activeSession && activeSession.questionId === question.id) {
          setSession(activeSession);
          setCode(activeSession.code || question.starterCode?.[lang] || '');
          setLanguage(activeSession.language as Language);
          setSelectedModeId(activeSession.modeId || modePayload.id);
          const sessionDuration = activeSession.modeDuration || modePayload.duration;
          setTimerDuration(sessionDuration);
          const elapsed = activeSession.timeSpent || 0;
          const remaining = Math.max(0, sessionDuration - elapsed);
          setTimeRemaining(remaining);
          setTimerExpired(remaining === 0);
          setSessionStatus('active');
          setShowQuestionList(false);
          lastSaveTimeRef.current = new Date();
        } else {
          // Create fresh local session if mismatch
          const newSession: InterviewSession = {
            _id: `local_${Date.now()}`,
            userId: 'local',
            questionId: question.id,
            questionTitle: question.title,
            questionDescription: question.description,
            difficulty: question.difficulty,
            language: lang,
            code: question.starterCode?.[lang] || '',
            status: 'in-progress',
            startTime: new Date().toISOString(),
            lastUpdated: new Date().toISOString(),
            submissions: [],
            timeSpent: 0,
            modeId: modePayload.id,
            modeName: modePayload.name,
            modeDuration: modePayload.duration,
          };
          interviewService.saveSessionToLocal(newSession);
          setSession(newSession);
          setCode(question.starterCode?.[lang] || '');
          setLanguage(lang);
          setSelectedModeId(modePayload.id);
          setTimerDuration(modePayload.duration);
          setTimeRemaining(modePayload.duration);
          setTimerExpired(false);
          setSessionStatus('active');
          setShowQuestionList(false);
        }
      } catch (err: any) {
        toast.error('Failed to load session');
        setSessionStatus('idle');
      }
    },
    [selectedMode.id, selectedMode.name, selectedMode.duration, selectedMode.questions]
  );

  // Handle question selection
  const handleSelectQuestion = (question: InterviewQuestion) => {
    // Check authentication first
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }
    
    setSelectedQuestion(question);
    setOutput('');
    setError('');
    setTestResults([]);
    setTestSummary(null);
    setComplexity(null);
    loadOrCreateSession(question, language);
  };

  // Handle language change
  const handleLanguageChange = async (newLanguage: Language) => {
    if (!selectedQuestion) return;

    // Save current session if exists
    if (session) {
      try {
        const elapsed = getElapsedTime();
        if (!session._id.startsWith('local_')) {
          // Update session with new language
          try {
            const updated = await interviewService.updateSession(session._id, { 
              code, 
              timeSpent: elapsed,
              language: newLanguage 
            });
            setSession(updated);
            setCode(updated.code);
            setLanguage(newLanguage);
            return;
          } catch (err) {
            // If update fails, create new session
          }
        } else {
          interviewService.saveSessionToLocal({ ...session, code, timeSpent: elapsed });
        }
      } catch (err) {
        // Ignore errors
      }
    }

    // Load or create session with new language
    loadOrCreateSession(selectedQuestion, newLanguage);
  };

  // Handle code change with debounced auto-save
  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    if (session) {
      const updatedSession = { ...session, code: newCode, lastUpdated: new Date().toISOString() };
      setSession(updatedSession);
      interviewService.saveSessionToLocal(updatedSession);
    }
  };

  // Run code (quick execution without test cases)
  const handleRunCode = async () => {
    if (!session || !code.trim()) {
      toast.error('Please write some code first');
      return;
    }

    setIsRunning(true);
    setOutput('');
    setError('');
    setTestResults([]);
    setTestSummary(null);
    setComplexity(null);

    try {
      const result = await interviewService.runCode(session._id, { code });
      setOutput(result.output || '');
      if (result.error) {
        setError(result.error);
        toast.error('Code execution failed');
      } else {
        toast.success('Code executed successfully!');
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to run code';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsRunning(false);
    }
  };

  // Submit solution (with test cases)
  const handleSubmit = async () => {
    // Check authentication first
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }

    if (!session || !code.trim()) {
      toast.error('Please write some code first');
      return;
    }

    setIsSubmitting(true);
    setOutput('');
    setError('');

    try {
      const result = await interviewService.submitSolution(session._id, { code });
      console.log('📦 Submit result:', result); // Debug log
      console.log('📦 Test results:', result.testResults?.length || 0);
      console.log('📦 Test summary:', result.testSummary);
      console.log('📦 Complexity:', result.complexity);
      
      setOutput(result.output || '');
      
      // Always set test results and complexity (even if empty/null to clear previous)
      setTestResults(result.testResults || []);
      setTestSummary(result.testSummary || null);
      setComplexity(result.complexity || null);
      
      console.log('✅ State updated - testResults:', result.testResults?.length || 0, 'testSummary:', !!result.testSummary);
      
      if (result.error) {
        setError(result.error);
        toast.error('Code execution failed');
      } else {
        // Show success message with test results
        if (result.testResults && result.testResults.length > 0) {
          const passedCount = result.testResults.filter(t => t.passed).length;
          const totalCount = result.testResults.length;
          if (passedCount === totalCount) {
            toast.success(`✅ All tests passed! (${passedCount}/${totalCount})`, { duration: 4000 });
          } else {
            toast.error(`❌ Tests: ${passedCount}/${totalCount} passed`, { duration: 4000 });
          }
        } else if (result.testSummary) {
          // We have summary but no individual results
          const passedCount = result.testSummary.passedTests;
          const totalCount = result.testSummary.totalTests;
          if (passedCount === totalCount) {
            toast.success(`✅ All tests passed! (${passedCount}/${totalCount})`, { duration: 4000 });
          } else {
            toast.error(`❌ Tests: ${passedCount}/${totalCount} passed`, { duration: 4000 });
          }
        } else {
          toast.success('Code executed successfully!');
        }
        
        // Show gamification feedback
        if (result.gamification) {
          if (result.gamification.leveledUp) {
            toast.success(`🎉 Level Up! You're now level ${result.gamification.newLevel}!`, { duration: 5000 });
          } else if (result.gamification.xpGained > 0) {
            toast.success(`+${result.gamification.xpGained} XP earned!`, { duration: 3000 });
          }
        }
      }
      setSession(result.session);
    } catch (err: any) {
      console.error('Submit error:', err); // Debug log
      const errorMsg = err.response?.data?.error || err.message || 'Failed to submit solution';
      setError(errorMsg);
      
        // If it's a 401, show login prompt
      if (err.response?.status === 401) {
          setShowLoginPrompt(true);
          toast.error('Please log in to submit solutions and run test cases', { duration: 5000 });
        } else {
          toast.error(errorMsg);
      }
      
      setTestResults([]);
      setTestSummary(null);
      setComplexity(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset session
  const handleReset = () => {
    if (!selectedQuestion) return;

    if (confirm('Are you sure you want to reset? This will clear your current code.')) {
      interviewService.clearActiveSession();
      const newCode = selectedQuestion.starterCode?.[language] || '';
      setCode(newCode);
      setOutput('');
      setError('');
      const resetDuration = session?.modeDuration || selectedMode.duration || timerDuration;
      setTimerDuration(resetDuration);
      setTimeRemaining(resetDuration);
      setTimerExpired(false);
      setRevealedHints(0);
      setShowReferenceSolution(false);

      if (session) {
        const resetSession: InterviewSession = {
          ...session,
          code: newCode,
          timeSpent: 0,
          startTime: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
        };
        setSession(resetSession);
        interviewService.saveSessionToLocal(resetSession);
      }
    }
  };

  // Format time (countdown timer)
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const availableHints = selectedQuestion?.hints ?? [];
  const revealedHintsList = availableHints.slice(0, revealedHints);
  const canRevealMoreHints = revealedHints < availableHints.length;
  const referenceSolution =
    selectedQuestion?.referenceSolutions?.[language] ??
    selectedQuestion?.referenceSolutions?.javascript ??
    '';

  const handleRevealHint = () => {
    if (canRevealMoreHints) {
      setRevealedHints((prev) => Math.min(prev + 1, availableHints.length));
    }
  };

  // Show login prompt if not authenticated and trying to access
  if (!isAuthenticated && (session || selectedQuestion)) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <LoginPrompt
          isOpen={true}
          onClose={() => navigate('/')}
          featureName="Interview Practice"
          redirectTo="/interview"
        />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          {!showQuestionList && (
            <button
              onClick={() => {
                setShowQuestionList(true);
                setOutput('');
                setError('');
              }}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              title="Back to questions"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Interview Practice</h1>
          {session && sessionStatus === 'active' && (
            <div className={`flex items-center gap-2 px-3 py-1 rounded-lg ${
              timeRemaining <= 60 && !timerExpired
                ? 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300'
                : timerExpired
                  ? 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                  : 'bg-gray-100 dark:bg-gray-800'
            }`}>
              <Clock className="h-4 w-4" />
              <span className={`text-sm font-medium ${timeRemaining <= 60 && !timerExpired ? 'text-red-600 dark:text-red-300' : ''}`}>
                {timerExpired ? '00:00' : formatTime(timeRemaining)}
              </span>
              {timeRemaining <= 60 && !timerExpired && (
                <span className="text-xs">(Hurry!)</span>
              )}
            </div>
          )}
        </div>
        {session && sessionStatus === 'active' && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            <LanguageSelector selectedLanguage={language} onLanguageChange={handleLanguageChange} />
            <button
              onClick={handleRunCode}
              disabled={isRunning || isSubmitting}
              className="px-4 py-2 rounded-lg bg-gray-600 text-white hover:bg-gray-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isRunning ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Run Code
                </>
              )}
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || isRunning}
              className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                  Testing...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Submit
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 flex gap-4">
        {/* Question List or Details */}
        <AnimatePresence mode="wait">
          {showQuestionList ? (
            <motion.div
              key="question-list"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-full md:w-1/3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-4 overflow-y-auto"
            >
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Practice Mode
                  </h2>
                  {isModeLocked && (
                    <span className="text-xs text-gray-500">Session active</span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Choose a structured mock interview preset. Modes control timer length and
                  expectations.
                </p>
                <div className="space-y-2">
                  {PRACTICE_MODES.map((mode) => {
                    const isActive =
                      selectedModeId === mode.id || session?.modeId === mode.id;
                    const lockedForOther = isModeLocked && session?.modeId !== mode.id;
                    return (
                      <button
                        key={mode.id}
                        onClick={() => {
                          if (!lockedForOther) {
                            setSelectedModeId(mode.id);
                          }
                        }}
                        disabled={lockedForOther}
                        className={`w-full text-left p-3 rounded-lg border transition-colors ${
                          isActive
                            ? 'border-primary/70 bg-primary/5 dark:bg-primary/10'
                            : 'border-gray-200 dark:border-gray-700 hover:border-primary/40'
                        } ${lockedForOther ? 'opacity-60 cursor-not-allowed' : ''}`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {mode.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {mode.description}
                            </p>
                          </div>
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                            {Math.round(mode.duration / 60)}m
                          </span>
                        </div>
                        {lockedForOther && (
                          <p className="text-xs text-gray-500 mt-2">
                            End or reset the current session to switch modes.
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                Select a Problem
              </h2>
              <div className="space-y-2">
                {questions.map((q) => {
                  const difficultyColors = {
                    easy: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
                    medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
                    hard: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
                  };

                  return (
                    <button
                      key={q.id}
                      onClick={() => handleSelectQuestion(q)}
                      className="w-full text-left p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{q.title}</h3>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${difficultyColors[q.difficulty]}`}
                        >
                          {q.difficulty}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {q.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            selectedQuestion && (
              <motion.div
                key="question-detail"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="w-full md:w-1/3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-4 overflow-y-auto"
              >
                <div className="flex items-start justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {selectedQuestion.title}
                  </h2>
                  <span
                    className={`px-3 py-1 rounded text-sm font-medium ${
                      selectedQuestion.difficulty === 'easy'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : selectedQuestion.difficulty === 'medium'
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}
                  >
                    {selectedQuestion.difficulty}
                  </span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Mode:{' '}
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {session?.modeName || selectedMode.name}
                  </span>{' '}
                  • {Math.round((session?.modeDuration || timerDuration) / 60)} min timer
                </div>
                <div className="prose prose-sm dark:prose-invert max-w-none mb-4">
                  <p className="whitespace-pre-line text-gray-700 dark:text-gray-300">
                    {selectedQuestion.description}
                  </p>
                </div>
                {availableHints.length > 0 && (
                  <div className="mb-4 rounded-lg border border-gray-200 dark:border-gray-800 p-3 bg-gray-50/80 dark:bg-white/5">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">Hints</h3>
                      <button
                        onClick={handleRevealHint}
                        disabled={!canRevealMoreHints}
                        className={`text-xs px-2 py-1 rounded-md border ${
                          canRevealMoreHints
                            ? 'border-primary text-primary hover:bg-primary/10'
                            : 'border-gray-300 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        {canRevealMoreHints ? 'Reveal next hint' : 'All hints shown'}
                      </button>
                    </div>
                    {revealedHintsList.length === 0 ? (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Click "Reveal next hint" to uncover guidance. Each hint reveals progressively more detail.
                      </p>
                    ) : (
                      <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700 dark:text-gray-300">
                        {revealedHintsList.map((hint, idx) => (
                          <li key={idx}>{hint}</li>
                        ))}
                      </ol>
                    )}
                  </div>
                )}
                {selectedQuestion.examples && selectedQuestion.examples.length > 0 && (
                  <div className="mb-4">
                    <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Examples:</h3>
                    {selectedQuestion.examples.map((example, idx) => (
                      <div key={idx} className="mb-3 p-3 bg-gray-50 dark:bg-gray-800 rounded">
                        <div className="mb-1">
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            Input:
                          </span>
                          <pre className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                            {example.input}
                          </pre>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            Output:
                          </span>
                          <pre className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                            {example.output}
                          </pre>
                        </div>
                        {example.explanation && (
                          <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                            <span className="font-medium">Explanation: </span>
                            {example.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {selectedQuestion.constraints && selectedQuestion.constraints.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">
                      Constraints:
                    </h3>
                    <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      {selectedQuestion.constraints.map((constraint, idx) => (
                        <li key={idx}>{constraint}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {referenceSolution && (
                  <div className="mt-4 border border-gray-200 dark:border-gray-800 rounded-lg">
                    <div className="flex items-center justify-between px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-t-lg">
                      <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                        Reference Solution ({language.toUpperCase()})
                      </h3>
                      <button
                        onClick={() => setShowReferenceSolution((prev) => !prev)}
                        className="text-xs px-2 py-1 rounded-md border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        {showReferenceSolution ? 'Hide' : 'Show'}
                      </button>
                    </div>
                    {showReferenceSolution && (
                      <pre className="text-xs overflow-auto p-3 bg-gray-900 text-green-200 rounded-b-lg">
                        {referenceSolution}
                      </pre>
                    )}
                  </div>
                )}
              </motion.div>
            )
          )}
        </AnimatePresence>

        {/* Editor and Output */}
        {session && sessionStatus === 'active' && (
          <div className="flex-1 min-h-0 flex flex-col gap-4">
            <div className="flex-1 min-h-0">
              <CodeEditor language={language} value={code} onChange={handleCodeChange} />
            </div>
            <div className="flex-shrink-0 space-y-4">
              {/* Test Case Display - Always render, component handles empty state */}
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 shadow-lg">
                <div className="max-h-96 overflow-y-auto p-4">
                  <TestCaseDisplay
                    testResults={testResults}
                    testSummary={testSummary}
                    complexity={complexity}
                  />
                </div>
              </div>
              {/* Output Panel - Always visible */}
              <div className="h-64">
                <OutputPanel output={output} error={error} />
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Login Prompt Modal */}
      <LoginPrompt
        isOpen={showLoginPrompt}
        onClose={() => setShowLoginPrompt(false)}
        featureName="Interview Practice"
        redirectTo="/interview"
      />
    </div>
  );
}

