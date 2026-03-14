import { useEffect, useRef, useState } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import { io, Socket } from 'socket.io-client';
import { WebsocketProvider } from 'y-websocket';
import * as Y from 'yjs';
import { MonacoBinding } from 'y-monaco';
import { Collaborator } from '../../services/collaborationService';
import { User } from 'lucide-react';

interface CollaborativeEditorProps {
  sessionId: string;
  userId: string;
  language: string;
  initialCode: string;
  collaborators: Collaborator[];
  onCodeChange?: (code: string) => void;
  readOnly?: boolean;
}

interface RemoteCursor {
  userId: string;
  username: string;
  color: string;
  position: { line: number; column: number };
  decorations: string[];
}

export default function CollaborativeEditor({
  sessionId,
  userId,
  language,
  initialCode,
  collaborators,
  onCodeChange,
  readOnly = false,
}: CollaborativeEditorProps) {
  const useCRDT = import.meta.env.VITE_COLLAB_MODE === 'crdt';
  const [code, setCode] = useState(initialCode);
  const [socket, setSocket] = useState<Socket | null>(null);
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const lastSentCodeRef = useRef<string>(initialCode);
  const ydocRef = useRef<Y.Doc | null>(null);
  const yProviderRef = useRef<WebsocketProvider | null>(null);
  const bindingRef = useRef<MonacoBinding | null>(null);

  // CRDT (Yjs) mode
  useEffect(() => {
    if (!useCRDT) return;
    if (!editorRef.current || !monacoRef.current) return;

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const wsUrl = socketUrl.replace(/^http/, 'ws');
    const ydoc = new Y.Doc();
    const provider = new WebsocketProvider(`${wsUrl}/collab-crdt`, sessionId, ydoc, {
      connect: true,
      params: { sessionId, userId },
    });

    const yText = ydoc.getText('monaco');
    if (yText.length === 0 && initialCode) {
      yText.insert(0, initialCode);
    }

    const self = collaborators.find(c => c.userId === userId);
    provider.awareness.setLocalStateField('user', {
      id: userId,
      name: self?.username || userId,
      color: self?.color || '#4ECDC4',
    });

    const editor = editorRef.current;
    const model = editor.getModel();
    bindingRef.current = new MonacoBinding(yText, model, new Set([editor]), provider.awareness);

    const syncListener = () => {
      const newCode = yText.toString();
      setCode(newCode);
      onCodeChange?.(newCode);
    };
    yText.observe(syncListener);

    ydocRef.current = ydoc;
    yProviderRef.current = provider;

    return () => {
      yText.unobserve(syncListener);
      bindingRef.current?.destroy();
      provider.destroy();
      ydoc.destroy();
      ydocRef.current = null;
      yProviderRef.current = null;
    };
  }, [useCRDT, sessionId, userId, initialCode, collaborators, onCodeChange]);

  // Socket.io mode (legacy OT)
  useEffect(() => {
    if (useCRDT) return;
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const newSocket = io(socketUrl, {
      transports: ['websocket'],
    });

    newSocket.on('connect', () => {
      newSocket.emit('collaboration:join', { sessionId, userId });
    });

    newSocket.on('collaboration:session-state', (data: {
      code: string;
      language: string;
      collaborators: Collaborator[];
    }) => {
      setCode(data.code);
      lastSentCodeRef.current = data.code;
      onCodeChange?.(data.code);
    });

    newSocket.on('collaboration:code-updated', (data: {
      code: string;
      userId: string;
    }) => {
      if (data.userId !== userId) {
        setCode(data.code);
        lastSentCodeRef.current = data.code;
        onCodeChange?.(data.code);
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [useCRDT, sessionId, userId, onCodeChange]);

  const handleEditorDidMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  // Attach change listener for legacy OT mode once editor and socket are ready
  useEffect(() => {
    if (useCRDT) return;
    if (!socket) return;
    if (!editorRef.current || readOnly) return;

    const editor = editorRef.current;
    const disposer = editor.onDidChangeModelContent(() => {
      const newCode = editor.getValue();
      setCode(newCode);
      lastSentCodeRef.current = newCode;
      onCodeChange?.(newCode);

      socket.emit('collaboration:code-change', {
        sessionId,
        userId,
        code: newCode,
      });
    });

    return () => {
      if (typeof disposer?.dispose === 'function') disposer.dispose();
    };
  }, [useCRDT, socket, readOnly, sessionId, userId, onCodeChange]);

  const [theme, setTheme] = useState<'vs-dark' | 'light'>('vs-dark');

  useEffect(() => {
    const checkTheme = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setTheme(isDark ? 'vs-dark' : 'light');
    };

    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, []);

  const languageMap: Record<string, string> = {
    javascript: 'javascript',
    typescript: 'typescript',
    python: 'python',
    c: 'c',
    cpp: 'cpp',
  };

  return (
    <div className="relative h-full w-full">
      <Editor
        height="100%"
        language={languageMap[language] || 'javascript'}
        value={code}
        onChange={(value) => {
          if (!readOnly) {
            setCode(value || '');
          }
        }}
        theme={theme}
        onMount={handleEditorDidMount}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          wordWrap: 'on',
          automaticLayout: true,
          scrollBeyondLastLine: false,
          lineNumbers: 'on',
          renderLineHighlight: 'all',
          padding: { top: 10, bottom: 10 },
          readOnly: readOnly,
        }}
        loading={
          <div className="flex items-center justify-center h-full text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900">
            Loading editor...
          </div>
        }
      />
      
      {/* Collaborators indicator */}
      {collaborators.length > 1 && (
        <div className="absolute top-2 right-2 flex gap-2 items-center bg-white dark:bg-gray-800 px-3 py-1.5 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
          <User className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {collaborators.length} {collaborators.length === 1 ? 'user' : 'users'}
          </span>
        </div>
      )}
    </div>
  );
}

