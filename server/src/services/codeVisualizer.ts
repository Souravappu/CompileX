import { exec } from 'child_process';
import { promisify } from 'util';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import os from 'os';

const execAsync = promisify(exec);

export interface ExecutionStep {
  lineNumber: number;
  code: string;
  variables: Record<string, any>;
  callStack: string[];
  output?: string;
  error?: string;
  timestamp: number;
}

export interface VisualizationResult {
  steps: ExecutionStep[];
  totalSteps: number;
  executionTime: number;
  finalOutput?: string;
  error?: string;
}

/**
 * Instrument JavaScript code for step-by-step execution with proper variable capture
 * Uses a variable store to track values as they're assigned
 */
function instrumentJavaScript(code: string): string {
  const lines = code.split('\n');
  const instrumented: string[] = [];
  
  // Extract all variable names from the code
  const allVars = new Set<string>();
  const varPatterns = [
    /\b(let|const|var)\s+([a-zA-Z_$][\w$]*)/g,
    /\bfunction\s+([a-zA-Z_$][\w$]*)/g,
    /\b([a-zA-Z_$][\w$]*)\s*=/g,
  ];
  
  varPatterns.forEach(pattern => {
    let match;
    while ((match = pattern.exec(code)) !== null) {
      const varName = match[2] || match[1];
      if (varName && !['function', 'return', 'if', 'else', 'for', 'while', 'const', 'let', 'var'].includes(varName)) {
        allVars.add(varName);
      }
    }
  });
  
  const varNames = Array.from(allVars);
  
  // Add visualization helper with variable store
  instrumented.push(`
const __visualizer = {
  steps: [],
  callStack: [],
  varStore: {},
  
  logStep(lineNum, code, vars, output) {
    const step = {
      lineNumber: lineNum,
      code: code.trim(),
      variables: this.serializeVars(vars),
      callStack: [...this.callStack],
      output: output || '',
      timestamp: Date.now()
    };
    this.steps.push(step);
  },
  
  serializeVars(vars) {
    const result = {};
    for (const key in vars) {
      if (key.startsWith('__')) continue;
      try {
        const value = vars[key];
        if (value === undefined) continue;
        if (typeof value === 'function') {
          result[key] = '[Function]';
        } else if (typeof value === 'object' && value !== null) {
          try {
            result[key] = JSON.parse(JSON.stringify(value, (k, v) => {
              if (typeof v === 'function') return '[Function]';
              if (typeof v === 'undefined') return '[undefined]';
              return v;
            }));
          } catch (e) {
            result[key] = '[Complex Object]';
          }
        } else {
          result[key] = value;
        }
      } catch (e) {
        result[key] = '[Error reading]';
      }
    }
    return result;
  },
  
  pushCall(name) {
    this.callStack.push(name);
  },
  
  popCall() {
    if (this.callStack.length > 0) {
      this.callStack.pop();
    }
  },
  
  setVar(name, value) {
    this.varStore[name] = value;
  },
  
  getVars() {
    return {...this.varStore};
  }
};

// Capture console output
const __capturedOutput = [];
const __originalLog = console.log;
console.log = function(...args) {
  const output = args.map(a => {
    if (typeof a === 'object') {
      try {
        return JSON.stringify(a);
      } catch (e) {
        return String(a);
      }
    }
    return String(a);
  }).join(' ');
  __capturedOutput.push(output);
  __originalLog.apply(console, args);
};
`);

  // Track function depth
  let functionDepth = 0;
  let inFunction = false;
  let currentFunctionName = '';
  
  // Instrument each line
  lines.forEach((line, index) => {
    const lineNum = index + 1;
    const trimmed = line.trim();
    const indent = line.match(/^(\s*)/)?.[1] || '';
    
    // Skip empty lines and comments
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      instrumented.push(line);
      return;
    }
    
    // Function declaration
    if (trimmed.startsWith('function ')) {
      const funcMatch = trimmed.match(/function\s+(\w+)/);
      if (funcMatch) {
        currentFunctionName = funcMatch[1];
        inFunction = true;
        functionDepth++;
        instrumented.push(`${indent}__visualizer.pushCall('${currentFunctionName}');`);
        instrumented.push(`${indent}__visualizer.logStep(${lineNum}, ${JSON.stringify(trimmed)}, {}, '');`);
        instrumented.push(line);
        return;
      }
    }
    
    // Variable declaration with assignment: let/const/var x = ...
    const varDeclMatch = trimmed.match(/^\s*(let|const|var)\s+([a-zA-Z_$][\w$]*)\s*=\s*(.+)/);
    if (varDeclMatch) {
      const varName = varDeclMatch[2];
      instrumented.push(line);
      // Store variable after assignment
      instrumented.push(`${indent}__visualizer.setVar('${varName}', ${varName});`);
      instrumented.push(`${indent}__visualizer.logStep(${lineNum}, ${JSON.stringify(trimmed)}, __visualizer.getVars(), '');`);
      return;
    }
    
    // Variable assignment: x = ... (not declaration)
    const assignMatch = trimmed.match(/^\s*([a-zA-Z_$][\w$]*)\s*=\s*(.+)/);
    if (assignMatch && !trimmed.includes('function') && !trimmed.includes('=>') && !trimmed.startsWith('if') && !trimmed.startsWith('for') && !trimmed.startsWith('while')) {
      const varName = assignMatch[1];
      instrumented.push(line);
      instrumented.push(`${indent}__visualizer.setVar('${varName}', ${varName});`);
      instrumented.push(`${indent}__visualizer.logStep(${lineNum}, ${JSON.stringify(trimmed)}, __visualizer.getVars(), '');`);
      return;
    }
    
    // For loop: for(let i = 0; ...)
    if (trimmed.startsWith('for')) {
      const forVarMatch = trimmed.match(/for\s*\(\s*(let|const|var)?\s*([a-zA-Z_$][\w$]*)/);
      instrumented.push(line);
      if (forVarMatch && forVarMatch[2]) {
        // Capture loop variable after initialization
        instrumented.push(`${indent}__visualizer.setVar('${forVarMatch[2]}', ${forVarMatch[2]});`);
      }
      instrumented.push(`${indent}__visualizer.logStep(${lineNum}, ${JSON.stringify(trimmed)}, __visualizer.getVars(), '');`);
      return;
    }
    
    // Return statement
    if (trimmed.startsWith('return ')) {
      instrumented.push(`${indent}__visualizer.logStep(${lineNum}, ${JSON.stringify(trimmed)}, __visualizer.getVars(), '');`);
      instrumented.push(line);
      if (inFunction) {
        instrumented.push(`${indent}__visualizer.popCall();`);
        inFunction = false;
        functionDepth--;
      }
      return;
    }
    
    // Closing brace
    if (trimmed === '}') {
      instrumented.push(line);
      if (inFunction && functionDepth > 0) {
        instrumented.push(`${indent}__visualizer.logStep(${lineNum}, 'End of function', __visualizer.getVars(), '');`);
        instrumented.push(`${indent}__visualizer.popCall();`);
        inFunction = false;
        functionDepth--;
        currentFunctionName = '';
      }
      return;
    }
    
    // Other executable lines
    instrumented.push(line);
    instrumented.push(`${indent}__visualizer.logStep(${lineNum}, ${JSON.stringify(trimmed)}, __visualizer.getVars(), '');`);
  });

  // Add final step and output
  instrumented.push(`
__visualizer.logStep(${lines.length}, 'End of execution', __visualizer.getVars(), '');

// Restore console
console.log = __originalLog;

// Output results
console.log(JSON.stringify({ 
  steps: __visualizer.steps, 
  success: true,
  output: __capturedOutput.join('\\n')
}));
`);

  return instrumented.join('\n');
}

/**
 * Instrument Python code for step-by-step execution
 */
function instrumentPython(code: string): string {
  const lines = code.split('\n');
  const instrumented: string[] = [];
  
  instrumented.push(`import json
import sys
import time

class Visualizer:
    def __init__(self):
        self.steps = []
        self.call_stack = []
    
    def log_step(self, line_num, code, output=''):
        vars_dict = {}
        # Capture local variables from caller's frame
        try:
            frame = sys._getframe(1)
            for key, value in frame.f_locals.items():
                if not key.startswith('_') and key != 'self':
                    try:
                        if isinstance(value, (dict, list)):
                            vars_dict[key] = value
                        else:
                            vars_dict[key] = str(value)
                    except:
                        vars_dict[key] = '[Error reading]'
        except:
            pass
        
        step = {
            'lineNumber': line_num,
            'code': code.strip(),
            'variables': vars_dict,
            'callStack': list(self.call_stack),
            'output': output,
            'timestamp': int(time.time() * 1000)
        }
        self.steps.append(step)
    
    def push_call(self, name):
        self.call_stack.append(name)
    
    def pop_call(self):
        if self.call_stack:
            self.call_stack.pop()

__viz = Visualizer()
`);

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    const trimmed = line.trim();
    
    if (!trimmed || trimmed.startsWith('#')) {
      instrumented.push(line);
      return;
    }
    
    const indent = line.match(/^(\s*)/)?.[1] || '';
    
    // Function definition
    if (trimmed.startsWith('def ')) {
      const funcName = trimmed.split('(')[0].replace('def ', '').trim();
      instrumented.push(`${indent}__viz.push_call('${funcName}')`);
      instrumented.push(`${indent}__viz.log_step(${lineNum}, ${JSON.stringify(trimmed)})`);
      instrumented.push(line);
      return;
    }
    
    // Return statement
    if (trimmed.startsWith('return ')) {
      instrumented.push(`${indent}__viz.log_step(${lineNum}, ${JSON.stringify(trimmed)})`);
      instrumented.push(line);
      instrumented.push(`${indent}__viz.pop_call()`);
      return;
    }
    
    // Regular line
    instrumented.push(`${indent}__viz.log_step(${lineNum}, ${JSON.stringify(trimmed)})`);
    instrumented.push(line);
  });

  instrumented.push(`
__viz.log_step(${lines.length}, 'End of execution')
print(json.dumps({'steps': __viz.steps, 'success': True}))
`);

  return instrumented.join('\n');
}

/**
 * Execute code with visualization
 */
export async function visualizeCodeExecution(
  language: string,
  code: string
): Promise<VisualizationResult> {
  const startTime = Date.now();
  
  try {
    let instrumentedCode: string;
    let command: string;
    const tempFile = path.join(os.tmpdir(), `${uuidv4()}.${getExtension(language)}`);
    
    switch (language.toLowerCase()) {
      case 'javascript':
        instrumentedCode = instrumentJavaScript(code);
        fs.writeFileSync(tempFile, instrumentedCode);
        command = `node "${tempFile}"`;
        break;
        
      case 'python':
        instrumentedCode = instrumentPython(code);
        fs.writeFileSync(tempFile, instrumentedCode);
        const pythonCmd = process.platform === 'win32' ? 'py' : 'python3';
        command = `"${pythonCmd}" "${tempFile}"`;
        break;
        
      default:
        throw new Error(`Visualization not yet supported for ${language}`);
    }
    
    const { stdout, stderr } = await execAsync(command, {
      timeout: 30000,
      maxBuffer: 10 * 1024 * 1024, // 10MB
    });
    
    // Clean up temp file
    try {
      fs.unlinkSync(tempFile);
    } catch (e) {
      // Ignore cleanup errors
    }
    
    if (stderr && !stdout.includes('"steps"')) {
      return {
        steps: [],
        totalSteps: 0,
        executionTime: Date.now() - startTime,
        error: stderr,
      };
    }
    
    // Parse visualization output
    try {
      // Extract JSON from output (might have other output before/after)
      const jsonMatch = stdout.match(/\{[\s\S]*"steps"[\s\S]*\}/);
      if (jsonMatch) {
        const result = JSON.parse(jsonMatch[0]);
        return {
          steps: result.steps || [],
          totalSteps: result.steps?.length || 0,
          executionTime: Date.now() - startTime,
          finalOutput: result.output || stdout.replace(jsonMatch[0], '').trim(),
        };
      }
    } catch (parseError) {
      console.error('Failed to parse visualization output:', parseError);
    }
    
    // Fallback: create basic steps from original code
    return createBasicSteps(code, language, stdout, stderr);
    
  } catch (error: any) {
    return {
      steps: [],
      totalSteps: 0,
      executionTime: Date.now() - startTime,
      error: error.message || 'Visualization failed',
    };
  }
}

/**
 * Create basic steps when instrumentation fails
 */
function createBasicSteps(
  code: string,
  language: string,
  output: string,
  error?: string
): VisualizationResult {
  const lines = code.split('\n');
  const steps: ExecutionStep[] = lines
    .map((line, index) => ({
      lineNumber: index + 1,
      code: line,
      variables: {},
      callStack: [],
      timestamp: Date.now() + index,
    }))
    .filter((step) => step.code.trim() && !step.code.trim().startsWith('//'));
  
  if (steps.length > 0) {
    steps[steps.length - 1].output = output;
    if (error) {
      steps[steps.length - 1].error = error;
    }
  }
  
  return {
    steps,
    totalSteps: steps.length,
    executionTime: 0,
    finalOutput: output,
    error,
  };
}

function getExtension(language: string): string {
  const extMap: Record<string, string> = {
    javascript: 'js',
    python: 'py',
    typescript: 'ts',
    c: 'c',
    cpp: 'cpp',
  };
  return extMap[language.toLowerCase()] || 'txt';
}
