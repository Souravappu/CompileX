import { useEffect, useRef, useState } from 'react';
import { Send, Bot, Loader2, Copy, Check, Sparkles, Maximize2, Minimize2, PlusCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { aiService } from '../../services/aiService';
import { Language } from '../../services/codeService';

interface AIAssistantProps {
  code: string;
  language: Language;
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
  onCloseSession?: () => void;
}

export default function AIAssistant({ code, language, isFullScreen = false, onToggleFullScreen, onCloseSession }: AIAssistantProps) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'ai'; content: string }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    try {
      if (listRef.current) {
        listRef.current.scrollTop = listRef.current.scrollHeight;
      }
    } catch {}
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!message.trim()) return;

    const userMessage = message;
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setMessage('');
    setIsLoading(true);

    try {
      const response = await aiService.chat({
        message: userMessage,
        code,
        language,
      });
      // Typing animation for AI response
      setMessages((prev) => [...prev, { role: 'ai', content: '' }]);
      await new Promise<void>((resolve) => {
        const total = response.length;
        let index = 0;
        const step = () => {
          // Add a few characters per frame for smoother, faster typing
          const chunkSize = 3;
          index = Math.min(total, index + chunkSize);
          const partial = response.slice(0, index);
          setMessages((prev) => {
            const copy = [...prev];
            const lastIdx = copy.length - 1;
            if (lastIdx >= 0 && copy[lastIdx].role === 'ai') {
              copy[lastIdx] = { role: 'ai', content: partial };
            }
            return copy;
          });
          scrollToBottom();
          if (index < total) {
            // Use rAF for smoothness; falls back to setTimeout if not available
            if (typeof requestAnimationFrame !== 'undefined') {
              requestAnimationFrame(step);
            } else {
              setTimeout(step, 16);
            }
          } else {
            resolve();
          }
        };
        step();
      });
    } catch (error: any) {
      if (error.response?.status === 401) {
        toast.error('Please log in to use the AI Assistant');
        setMessages((prev) => [
          ...prev,
          {
            role: 'ai',
            content: 'Authentication required. Please log in to use the AI Assistant.',
          },
        ]);
      } else {
        toast.error('Failed to get AI response');
        setMessages((prev) => [
          ...prev,
          {
            role: 'ai',
            content: 'Sorry, I encountered an error. Please try again.',
          },
        ]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const renderInline = (text: string) => {
    // Inline code: `code`
    const codeSplit = text.split(/`([^`]+)`/g);
    const renderEmphasisAndLinks = (segment: string, keyBase: string) => {
      // Bold (**text**) and italic (*text*)
      const emphasize = (s: string) => {
        const parts: Array<string | { type: 'b' | 'i'; text: string }> = [];
        let remaining = s;
        const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
        let match: RegExpExecArray | null;
        let lastIndex = 0;
        while ((match = regex.exec(s))) {
          if (match.index > lastIndex) {
            parts.push(s.slice(lastIndex, match.index));
          }
          const m = match[0];
          if (m.startsWith('**')) {
            parts.push({ type: 'b', text: m.slice(2, -2) });
          } else if (m.startsWith('*')) {
            parts.push({ type: 'i', text: m.slice(1, -1) });
          }
          lastIndex = match.index + m.length;
        }
        if (lastIndex < s.length) parts.push(s.slice(lastIndex));
        return parts;
      };

      const linkify = (nodes: Array<string | { type: 'b' | 'i'; text: string }>) => {
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const out: JSX.Element[] = [];
        nodes.forEach((node, idx) => {
          if (typeof node === 'string') {
            const pieces = node.split(urlRegex);
            pieces.forEach((p, j) => {
              if (urlRegex.test(p)) {
                out.push(
                  <a key={`${keyBase}-u-${idx}-${j}`} href={p} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2 break-all">{p}</a>
                );
              } else if (p) {
                out.push(<span key={`${keyBase}-t-${idx}-${j}`}>{p}</span>);
              }
            });
          } else if (node.type === 'b') {
            out.push(<strong key={`${keyBase}-b-${idx}`} className="font-semibold">{node.text}</strong>);
          } else if (node.type === 'i') {
            out.push(<em key={`${keyBase}-i-${idx}`} className="italic">{node.text}</em>);
          }
        });
        return out;
      };

      return linkify(emphasize(segment));
    };

    return codeSplit.map((seg, i) => {
      if (i % 2 === 1) {
        return (
          <code key={`c-${i}`} className="px-1 py-0.5 rounded bg-gray-200 dark:bg-gray-600 font-mono text-[0.85em]">
            {seg}
          </code>
        );
      }
      return <span key={`s-${i}`}>{renderEmphasisAndLinks(seg, `seg-${i}`)}</span>;
    });
  };

  const renderTextBlock = (text: string) => {
    const lines = text.split(/\r?\n/);
    const elements: JSX.Element[] = [];
    let listBuffer: string[] = [];

    const flushList = () => {
      if (listBuffer.length > 0) {
        elements.push(
          <ul key={`ul-${elements.length}`} className="list-disc pl-5 space-y-1">
            {listBuffer.map((li, idx) => (
              <li key={idx} className="text-sm md:text-base leading-relaxed">{renderInline(li)}</li>
            ))}
          </ul>
        );
        listBuffer = [];
      }
    };

    for (const raw of lines) {
      const line = raw.trimEnd();
      if (line.startsWith('### ')) {
        flushList();
        elements.push(
          <h3 key={`h3-${elements.length}`} className="font-semibold text-base md:text-lg mt-2">{renderInline(line.slice(4))}</h3>
        );
        continue;
      }
      if (line.startsWith('- ')) {
        listBuffer.push(line.slice(2));
        continue;
      }
      if (line === '---') {
        flushList();
        elements.push(<hr key={`hr-${elements.length}`} className="my-2 border-gray-300 dark:border-gray-600" />);
        continue;
      }
      if (line.length === 0) {
        flushList();
        elements.push(<div key={`sp-${elements.length}`} className="h-2" />);
        continue;
      }
      flushList();
      elements.push(
        <p key={`p-${elements.length}`} className="whitespace-pre-wrap break-words leading-relaxed text-sm md:text-base">
          {renderInline(line)}
        </p>
      );
    }
    flushList();
    return <div className="space-y-1.5">{elements}</div>;
  };

  const CodeBlock = ({ content }: { content: string }) => {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      } catch {}
    };
    return (
      <div className="relative group">
        <pre className="rounded-md bg-gray-900 text-gray-100 p-3 text-xs overflow-x-auto shadow-inner ring-1 ring-gray-800">
          <code className="font-mono whitespace-pre">{content}</code>
        </pre>
        <button
          onClick={copy}
          className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-gray-800/80 text-gray-200 text-[11px] opacity-0 group-hover:opacity-100 transition"
          aria-label="Copy code"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    );
  };

  const renderMessageContent = (content: string) => {
    // Handle fenced code blocks first
    const parts = content.split(/```[a-zA-Z0-9]*\n?|```/g);
    const blocks: JSX.Element[] = [];
    for (let i = 0; i < parts.length; i++) {
      const isCode = content.includes('```') && i % 2 === 1;
      const part = parts[i];
      if (isCode) {
        blocks.push(<CodeBlock key={`code-${i}`} content={part} />);
      } else {
        blocks.push(
          <div key={`text-${i}`}>{renderTextBlock(part)}</div>
        );
      }
    }
    return <div className="space-y-3">{blocks}</div>;
  };

  return (
    <div className="h-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg flex flex-col shadow-sm overflow-hidden">
      <div className="p-4 border-b border-gray-300 dark:border-gray-700 flex items-center justify-between bg-gradient-to-r from-white to-gray-50 dark:from-gray-800 dark:to-gray-900">
        <div className="flex items-center space-x-2">
          <Bot className="h-5 w-5 text-primary" />
          <span className="font-semibold text-gray-900 dark:text-gray-100">AI Assistant</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <Sparkles className="h-4 w-4 text-primary" />
            <span>Tips, Debugging, Explanations</span>
          </div>
          <button
            type="button"
            onClick={() => setMessages([])}
            className="inline-flex items-center gap-1 justify-center rounded-md border border-gray-300 dark:border-gray-700 px-2.5 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            aria-label="New Chat"
            title="New Chat"
          >
            <PlusCircle className="h-4 w-4" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              onCloseSession && onCloseSession();
            }}
            className="inline-flex items-center gap-1 justify-center rounded-md border border-gray-300 dark:border-gray-700 px-2.5 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            aria-label="Close AI"
            title="Close AI"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Close</span>
          </button>
          <button
            type="button"
            onClick={onToggleFullScreen}
            className="inline-flex items-center justify-center rounded-md border border-gray-300 dark:border-gray-700 px-2.5 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            aria-label={isFullScreen ? 'Exit full screen' : 'Enter full screen'}
            title={isFullScreen ? 'Exit full screen' : 'Enter full screen'}
          >
            {isFullScreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-white dark:bg-gray-800">
        {messages.length === 0 && (
          <div className="text-gray-600 dark:text-gray-400 text-sm">
            <p>Ask me anything about your code, debugging, or programming concepts!</p>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                'Explain this code',
                'Why am I getting this error?',
                'Optimize my function',
                'Write tests for this',
              ].map((s, i) => (
                <button
                  key={i}
                  onClick={() => setMessage(s)}
                  className="text-left px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700/60 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] p-3 rounded-xl shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-primary text-white ring-1 ring-primary/40'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 ring-1 ring-gray-300/60 dark:ring-gray-600/60'
                }`}
              >
                {renderMessageContent(msg.content)}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
              <Loader2 className="h-4 w-4 animate-spin text-gray-600 dark:text-gray-400" />
            </div>
          </div>
        )}
      </div>
      <div className="p-4 border-t border-gray-300 dark:border-gray-700 flex space-x-2 bg-gray-50 dark:bg-gray-800">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask a question..."
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        />
        <button
          onClick={handleSend}
          className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm active:scale-[.98]"
          disabled={isLoading}
        >
          <Send className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

