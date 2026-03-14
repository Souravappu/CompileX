import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { 
  Clock, 
  Code2, 
  CheckCircle, 
  XCircle, 
  Copy, 
  Eye, 
  Filter,
  ChevronLeft,
  ChevronRight,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { codeService, ExecutionItem, HistoryResponse, Language } from '../services/codeService';
import { useAuthStore } from '../store/authStore';

interface ExpandedItem {
  id: string;
  showCode: boolean;
  showOutput: boolean;
}

export default function History() {
  const { isAuthenticated } = useAuthStore();
  const [items, setItems] = useState<ExecutionItem[]>([]);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [expandedItems, setExpandedItems] = useState<Map<string, ExpandedItem>>(new Map());
  const [selectedItem, setSelectedItem] = useState<ExecutionItem | null>(null);

  const languages: (Language | 'all')[] = ['all', 'javascript', 'typescript', 'python', 'c', 'cpp'];

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    fetchHistory();
  }, [page, languageFilter, isAuthenticated]);

  const fetchHistory = async () => {
    if (!isAuthenticated) return;
    
    setLoading(true);
    setError('');
    try {
      const res: HistoryResponse = await codeService.getHistory(page, 20);
      setItems(res.items || []);
      setTotalPages(res.totalPages || 1);
      setTotal(res.total || 0);
    } catch (e: any) {
      const errorMsg = e?.response?.data?.error || 'Failed to load history';
      setError(errorMsg);
      if (e?.response?.status === 401) {
        toast.error('Please log in to view your execution history');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const formatRelativeTime = (iso: string) => {
    try {
      const d = new Date(iso);
      const now = new Date();
      const diffMs = now.getTime() - d.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return formatDateTime(iso);
    } catch {
      return iso;
    }
  };

  const toggleExpand = (itemId: string, type: 'code' | 'output') => {
    setExpandedItems((prev) => {
      const newMap = new Map(prev);
      const current = newMap.get(itemId) || { id: itemId, showCode: false, showOutput: false };
      if (type === 'code') {
        current.showCode = !current.showCode;
      } else {
        current.showOutput = !current.showOutput;
      }
      newMap.set(itemId, current);
      return newMap;
    });
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${type} copied to clipboard!`);
    } catch (err) {
      toast.error('Failed to copy');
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

  const filteredItems = languageFilter === 'all' 
    ? items 
    : items.filter(item => item.language.toLowerCase() === languageFilter.toLowerCase());

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
          <Code2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Login Required
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Please log in to view your code execution history
          </p>
          <a
            href="/login"
            className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            Go to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Code Execution History</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {total > 0 ? `${total} total execution${total !== 1 ? 's' : ''}` : 'No executions yet'}
          </p>
        </div>
        <button
          onClick={fetchHistory}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      {items.length > 0 && (
        <div className="mb-4 flex items-center gap-3 flex-wrap">
          <Filter className="h-4 w-4 text-gray-500 dark:text-gray-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filter by language:</span>
          <div className="flex gap-2 flex-wrap">
            {languages.map((lang) => (
              <button
                key={lang}
                onClick={() => {
                  setLanguageFilter(lang);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  languageFilter === lang
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {lang === 'all' ? 'All' : lang.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* History Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading history...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <Code2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">
              {languageFilter !== 'all' 
                ? `No ${languageFilter} executions found` 
                : 'No execution history yet'}
            </p>
            <p className="text-gray-500 dark:text-gray-500 text-sm mb-4">
              {languageFilter !== 'all' 
                ? 'Try selecting a different language or run some code first'
                : 'Run some code in the editor to see your execution history here'}
            </p>
            {languageFilter !== 'all' && (
              <button
                onClick={() => setLanguageFilter('all')}
                className="text-primary hover:underline"
              >
                Show all languages
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Language
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Result
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Code Preview
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                <AnimatePresence>
                  {filteredItems.map((item) => {
                    const isError = !!item.error && item.error.trim().length > 0;
                    const expanded = expandedItems.get(item._id);
                    const showCode = expanded?.showCode || false;
                    const showOutput = expanded?.showOutput || false;
                    const codePreview = item.code.length > 100 
                      ? item.code.substring(0, 100) + '...' 
                      : item.code;

                    return (
                      <motion.tr
                        key={item._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors"
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-gray-100">
                            {formatRelativeTime(item.createdAt)}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {formatDateTime(item.createdAt)}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${getLanguageColor(item.language)}`}>
                            {item.language.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1 text-sm text-gray-700 dark:text-gray-300">
                            <Clock className="h-3 w-3" />
                            {item.executionTime}ms
                          </div>
                          {item.memoryUsed > 0 && (
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              {(item.memoryUsed / 1024).toFixed(2)} KB
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {isError ? (
                              <XCircle className="h-4 w-4 text-red-500" />
                            ) : (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            )}
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              isError 
                                ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' 
                                : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                            }`}>
                              {isError ? 'Error' : 'Success'}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-xs text-gray-600 dark:text-gray-300 font-mono max-w-md">
                            {showCode ? (
                              <div className="space-y-2">
                                <pre className="bg-gray-900 text-gray-100 p-3 rounded overflow-x-auto text-xs">
                                  {item.code}
                                </pre>
                                <button
                                  onClick={() => toggleExpand(item._id, 'code')}
                                  className="text-primary hover:underline text-xs"
                                >
                                  Show less
                                </button>
                              </div>
                            ) : (
                              <div>
                                <code className="bg-gray-100 dark:bg-gray-900 px-2 py-1 rounded">
                                  {codePreview}
                                </code>
                                {item.code.length > 100 && (
                                  <button
                                    onClick={() => toggleExpand(item._id, 'code')}
                                    className="ml-2 text-primary hover:underline text-xs"
                                  >
                                    Show more
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedItem(item);
                              }}
                              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                              title="View details"
                            >
                              <Eye className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                            </button>
                            <button
                              onClick={() => copyToClipboard(item.code, 'Code')}
                              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                              title="Copy code"
                            >
                              <Copy className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filteredItems.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Showing {((page - 1) * 20) + 1} to {Math.min(page * 20, total)} of {total} executions
            </div>
            <div className="flex items-center gap-2">
              <button
                className="flex items-center gap-1 px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || loading}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300">
                Page {page} of {totalPages}
              </span>
              <button
                className="flex items-center gap-1 px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || loading}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Execution Details
                </h2>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  ✕
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Language</label>
                    <p className="mt-1 text-gray-900 dark:text-white">{selectedItem.language.toUpperCase()}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Execution Time</label>
                    <p className="mt-1 text-gray-900 dark:text-white">{selectedItem.executionTime}ms</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Memory Used</label>
                    <p className="mt-1 text-gray-900 dark:text-white">
                      {selectedItem.memoryUsed > 0 
                        ? `${(selectedItem.memoryUsed / 1024).toFixed(2)} KB`
                        : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Date</label>
                    <p className="mt-1 text-gray-900 dark:text-white">{formatDateTime(selectedItem.createdAt)}</p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Code</label>
                    <button
                      onClick={() => copyToClipboard(selectedItem.code, 'Code')}
                      className="flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      <Copy className="h-3 w-3" />
                      Copy
                    </button>
                  </div>
                  <pre className="bg-gray-900 text-gray-100 p-4 rounded overflow-x-auto text-sm">
                    {selectedItem.code}
                  </pre>
                </div>

                {selectedItem.output && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Output</label>
                      <button
                        onClick={() => copyToClipboard(selectedItem.output, 'Output')}
                        className="flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        <Copy className="h-3 w-3" />
                        Copy
                      </button>
                    </div>
                    <pre className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-900 dark:text-green-100 p-4 rounded overflow-x-auto text-sm">
                      {selectedItem.output}
                    </pre>
                  </div>
                )}

                {selectedItem.error && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Error</label>
                      <button
                        onClick={() => copyToClipboard(selectedItem.error || '', 'Error')}
                        className="flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        <Copy className="h-3 w-3" />
                        Copy
                      </button>
                    </div>
                    <pre className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-900 dark:text-red-100 p-4 rounded overflow-x-auto text-sm">
                      {selectedItem.error}
                    </pre>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

