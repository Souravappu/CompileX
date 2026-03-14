import Editor from '@monaco-editor/react';
import { useEffect, useState } from 'react';
import { Language } from '../../services/codeService';

interface CodeEditorProps {
  language: Language;
  value: string;
  onChange: (value: string) => void;
}

const languageMap: Record<Language, string> = {
  javascript: 'javascript',
  typescript: 'typescript',
  python: 'python',
  c: 'c',
  cpp: 'cpp',
};

const defaultCode: Record<Language, string> = {
  javascript: `// Welcome to CompileX!
console.log("Hello, World!");`,
  typescript: `// TypeScript Example
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

console.log(greet("World"));`,
  python: `# Welcome to CompileX!
print("Hello, World!")`,
  c: `// Welcome to CompileX!
#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    return 0;
}`,
  cpp: `// Welcome to CompileX!
#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`,
};

export default function CodeEditor({ language, value, onChange }: CodeEditorProps) {
  const editorLanguage = languageMap[language];
  const codeValue = value || defaultCode[language];
  const [theme, setTheme] = useState<'vs-dark' | 'light'>('vs-dark');

  useEffect(() => {
    // Check if dark mode is active
    const checkTheme = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setTheme(isDark ? 'vs-dark' : 'light');
    };

    checkTheme();

    // Watch for theme changes
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, []);

  const handleChange = (val: string | undefined) => {
    const newValue = val || '';
    onChange(newValue);
    // Auto-save to localStorage
    localStorage.setItem(`code_${language}`, newValue);
  };

  return (
    <div className="border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden h-full w-full flex flex-col shadow-sm">
      <Editor
        height="100%"
        language={editorLanguage}
        value={codeValue}
        onChange={handleChange}
        theme={theme}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          wordWrap: 'on',
          automaticLayout: true,
          scrollBeyondLastLine: false,
          lineNumbers: 'on',
          renderLineHighlight: 'all',
          padding: { top: 10, bottom: 10 },
        }}
        loading={
          <div className="flex items-center justify-center h-full text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900">
            Loading editor...
          </div>
        }
      />
    </div>
  );
}

