import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Users, Share2, Settings, Play, Copy, ArrowLeft } from 'lucide-react';
import CollaborativeEditor from '../components/collaboration/CollaborativeEditor';
import { collaborationService, CollaborationSession, Collaborator } from '../services/collaborationService';
import { useAuthStore } from '../store/authStore';
import LanguageSelector from '../components/editor/LanguageSelector';
import RunButton from '../components/editor/RunButton';
import OutputPanel from '../components/editor/OutputPanel';
import { codeService, Language } from '../services/codeService';

export default function Collaboration() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [session, setSession] = useState<CollaborationSession | null>(null);
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId || !user) {
      navigate('/dashboard');
      return;
    }

    loadSession();
  }, [sessionId, user]);

  const loadSession = async () => {
    try {
      setLoading(true);
      const sessionData = await collaborationService.getSession(sessionId!);
      setSession(sessionData);
      setCode(sessionData.code);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to load session');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleCodeChange = async (newCode: string) => {
    setCode(newCode);
  };

  const handleRunCode = async () => {
    if (!session) return;

    setIsRunning(true);
    setOutput('');
    setError('');

    try {
      const result = await codeService.executeCode(session.language as Language, code);
      setOutput(result.output || '');
      if (result.error) {
        setError(result.error);
      }
    } catch (error: any) {
      setError(error.message || 'Execution failed');
      toast.error('Code execution failed');
    } finally {
      setIsRunning(false);
    }
  };

  const handleShare = async () => {
    if (!session) return;

    const url = `${window.location.origin}/collaboration/${session.sessionId}`;
    await navigator.clipboard.writeText(url);
    toast.success('Session link copied to clipboard!');
  };

  const handleCopySessionId = async () => {
    if (!session) return;
    await navigator.clipboard.writeText(session.sessionId);
    toast.success('Session ID copied!');
  };

  const currentUserPermission = session?.collaborators.find(
    c => c.userId === (user?._id || user?.id)
  )?.permission || 'viewer';

  const isReadOnly = currentUserPermission === 'viewer';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading collaboration session...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-4">Session not found</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
              {session.title}
            </h1>
            {session.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400">{session.description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Collaborators */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg">
            <Users className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {session.collaborators.length}
            </span>
          </div>

          {/* Language Selector */}
          <LanguageSelector
            selectedLanguage={session.language as Language}
            onLanguageChange={(lang) => {
              // TODO: Update session language
              toast.info('Language change coming soon');
            }}
          />

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span className="text-sm">Share</span>
          </button>

          {/* Settings (Owner only) */}
          {currentUserPermission === 'owner' && (
            <button
              onClick={() => toast.info('Settings coming soon')}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-4 p-4 min-h-0">
        {/* Editor */}
        <div className="flex flex-col min-h-0 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex-1 min-h-0">
            <CollaborativeEditor
              sessionId={session.sessionId}
              userId={user?._id || user?.id || ''}
              language={session.language}
              initialCode={code}
              collaborators={session.collaborators}
              onCodeChange={handleCodeChange}
              readOnly={isReadOnly}
            />
          </div>
          {!isReadOnly && (
            <div className="p-3 border-t border-gray-200 dark:border-gray-700">
              <RunButton
                onClick={handleRunCode}
                isRunning={isRunning}
                disabled={isRunning}
              />
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4 min-h-0">
          {/* Output Panel */}
          <div className="flex-1 min-h-0 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
            <OutputPanel output={output} error={error} />
          </div>

          {/* Collaborators List */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Collaborators ({session.collaborators.length})
            </h3>
            <div className="space-y-2">
              {session.collaborators.map((collaborator) => (
                <div
                  key={collaborator.userId}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: collaborator.color || '#FF6B6B' }}
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {collaborator.username}
                    </span>
                    {collaborator.userId === (user?._id || user?.id) && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">(You)</span>
                    )}
                  </div>
                  <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
                    {collaborator.permission}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Session Info */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
              Session Info
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Session ID:</span>
                <button
                  onClick={handleCopySessionId}
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                >
                  <span className="font-mono text-xs">{session.sessionId.slice(0, 8)}...</span>
                  <Copy className="w-3 h-3" />
                </button>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Status:</span>
                <span className="text-green-600 dark:text-green-400">Active</span>
              </div>
              {session.isRecording && (
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                  <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                  <span>Recording</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

