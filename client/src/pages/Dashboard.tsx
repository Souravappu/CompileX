import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Users, 
  Plus, 
  Code2, 
  Play, 
  Brain, 
  TrendingUp,
  Clock,
  FileCode,
  ArrowRight,
  RefreshCw,
  History as HistoryIcon
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { codeService, StatsResponse, ExecutionItem } from '../services/codeService';
import { collaborationService, CollaborationSession } from '../services/collaborationService';
import { useAuthStore } from '../store/authStore';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [collaborationSessions, setCollaborationSessions] = useState<CollaborationSession[]>([]);
  const [loadingSessions, setLoadingSessions] = useState<boolean>(true);
  const [recentExecutions, setRecentExecutions] = useState<ExecutionItem[]>([]);
  const [loadingRecent, setLoadingRecent] = useState<boolean>(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      setLoadingSessions(false);
      setLoadingRecent(false);
      return;
    }

    fetchDashboardData();
  }, [user, isAuthenticated]);

  const fetchDashboardData = async () => {
    await Promise.all([
      fetchStats(),
      fetchSessions(),
      fetchRecentExecutions(),
    ]);
  };

    const fetchStats = async () => {
      setLoading(true);
      setError('');
      try {
        const serverStats = await codeService.getStats();

        // Augment with client-side metrics
        let codeSaved = 0;
        try {
          const keys = Object.keys(localStorage).filter((k) => k.startsWith('code_'));
          codeSaved = keys.reduce((acc, key) => {
            const val = localStorage.getItem(key) || '';
            return acc + (val.trim().length > 0 ? 1 : 0);
          }, 0);
        } catch {}

        let aiQueries = 0;
        try {
          aiQueries = parseInt(localStorage.getItem('aiQueries') || '0', 10) || 0;
        } catch {}

        setStats({
          totalExecutions: serverStats.totalExecutions,
          codeSaved,
          aiQueries,
        });
      } catch (e: any) {
      const errorMsg = e?.response?.data?.error || 'Failed to load stats';
      setError(errorMsg);
      if (e?.response?.status === 401) {
        toast.error('Please log in to view your dashboard');
      }
      } finally {
        setLoading(false);
      }
    };

    const fetchSessions = async () => {
      if (!user) {
        setLoadingSessions(false);
        return;
      }

      try {
        setLoadingSessions(true);
        const sessions = await collaborationService.getUserSessions();
        setCollaborationSessions(sessions);
      } catch (e: any) {
        console.error('Failed to load collaboration sessions:', e);
      } finally {
        setLoadingSessions(false);
      }
    };

  const fetchRecentExecutions = async () => {
    if (!user) {
      setLoadingRecent(false);
      return;
    }

    try {
      setLoadingRecent(true);
      const history = await codeService.getHistory(1, 5);
      setRecentExecutions(history.items || []);
    } catch (e: any) {
      console.error('Failed to load recent executions:', e);
    } finally {
      setLoadingRecent(false);
    }
  };

  const formatDateTime = (iso: string) => {
    try {
      const d = new Date(iso);
      const now = new Date();
      const diffMs = now.getTime() - d.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      return d.toLocaleDateString();
    } catch {
      return iso;
    }
  };

  const getLanguageColor = (lang: string) => {
    const colors: Record<string, string> = {
      javascript: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
      typescript: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      python: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      c: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
      cpp: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300',
    };
    return colors[lang.toLowerCase()] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
          <Code2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome to CompileX
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Log in to access your dashboard, view execution history, and track your progress
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/login"
              className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              Login
            </Link>
            <Link
              to="/editor"
              className="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              Start Coding
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Welcome back{user?.name ? `, ${user.name}` : ''}!
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        {user && (
          <button
            onClick={() => navigate('/collaboration/create')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Collaboration</span>
          </button>
        )}
      </div>
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Total Executions</h3>
            <div className="p-2 bg-primary/10 rounded-lg">
              <Play className="h-5 w-5 text-primary" />
            </div>
          </div>
          <p className="text-4xl font-bold text-primary mb-2">
            {loading ? '—' : stats?.totalExecutions ?? 0}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Code runs completed
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Code Saved</h3>
            <div className="p-2 bg-green-500/10 rounded-lg">
              <FileCode className="h-5 w-5 text-green-500" />
            </div>
          </div>
          <p className="text-4xl font-bold text-green-500 mb-2">
            {loading ? '—' : stats?.codeSaved ?? 0}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Snippets in local storage
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">AI Queries</h3>
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <Brain className="h-5 w-5 text-purple-500" />
            </div>
          </div>
          <p className="text-4xl font-bold text-purple-500 mb-2">
            {loading ? '—' : stats?.aiQueries ?? 0}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            AI assistant interactions
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Recent Executions */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Recent Executions
            </h2>
            <Link
              to="/history"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loadingRecent ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
              Loading...
            </div>
          ) : recentExecutions.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Code2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="mb-2">No recent executions</p>
              <Link
                to="/editor"
                className="text-primary hover:underline text-sm"
              >
                Start coding
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentExecutions.map((execution) => {
                const isError = !!execution.error && execution.error.trim().length > 0;
                return (
                  <motion.div
                    key={execution._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer"
                    onClick={() => navigate('/history')}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getLanguageColor(execution.language)}`}>
                          {execution.language.toUpperCase()}
                        </span>
                        {isError ? (
                          <span className="px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300">
                            Error
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                            Success
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDateTime(execution.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 font-mono truncate mb-1">
                      {execution.code.substring(0, 80)}
                      {execution.code.length > 80 ? '...' : ''}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {execution.executionTime}ms
                      </span>
                      {execution.memoryUsed > 0 && (
                        <span>{(execution.memoryUsed / 1024).toFixed(2)} KB</span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Link
              to="/editor"
              className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
                  <Code2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Code Editor</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Write and run code</p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-primary transition-colors" />
            </Link>

            <Link
              to="/history"
              className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg group-hover:bg-blue-500/20 transition-colors">
                  <HistoryIcon className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Execution History</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">View past code runs</p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
            </Link>

            <Link
              to="/interview"
              className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/10 rounded-lg group-hover:bg-purple-500/20 transition-colors">
                  <Brain className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Interview Practice</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Practice coding problems</p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-purple-500 transition-colors" />
            </Link>
        </div>
        </div>
      </div>

      {/* Collaboration Sessions */}
      {user && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5" />
              Collaboration Sessions
            </h2>
            {collaborationSessions.length > 0 && (
              <Link
                to="/dashboard"
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
          {loadingSessions ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
              Loading sessions...
            </div>
          ) : collaborationSessions.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="mb-2">No collaboration sessions yet</p>
              <button
                onClick={() => navigate('/collaboration/create')}
                className="text-primary hover:underline text-sm"
              >
                Create your first session
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {collaborationSessions.slice(0, 6).map((session) => (
                <motion.div
                  key={session.sessionId}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={() => navigate(`/collaboration/${session.sessionId}`)}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate flex-1">
                        {session.title}
                      </h3>
                    </div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getLanguageColor(session.language)}`}>
                      {session.language.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {session.collaborators.length} collaborator{session.collaborators.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDateTime(session.lastActivity)}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

