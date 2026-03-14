import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import os from 'os';

const execAsync = promisify(exec);

interface ExecutionResult {
  output: string;
  error?: string;
  memoryUsed?: number;
}

const TIMEOUT_MS = 10000; // 10 seconds

// Execute JavaScript code directly in Node.js
export async function executeJavaScript(code: string): Promise<ExecutionResult> {
  // Wrap code in a VM context for security (basic sandboxing)
  const wrappedCode = `
    const { VM } = require('vm2');
    const vm = new VM({
      timeout: ${TIMEOUT_MS},
      sandbox: {}
    });
    try {
      const result = vm.run(\`
        ${code}
      \`);
      if (result !== undefined) {
        console.log(result);
      }
    } catch (error) {
      console.error(error.message || error);
      process.exit(1);
    }
  `;

  const tempFile = path.join(os.tmpdir(), `${uuidv4()}.js`);
  
  try {
    fs.writeFileSync(tempFile, wrappedCode);
    
    const { stdout, stderr } = await execAsync(`node "${tempFile}"`, {
      timeout: TIMEOUT_MS,
      maxBuffer: 1024 * 1024, // 1MB
    });

    return {
      output: stdout.trim(),
      error: stderr ? stderr.trim() : undefined,
    };
  } catch (error: any) {
    const errorMsg = error?.stderr || error?.message || 'Execution failed';
    return {
      output: '',
      error: errorMsg.trim(),
    };
  } finally {
    // Cleanup
    try {
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    } catch (e) {
      // Ignore cleanup errors
    }
  }
}

// Simple JavaScript execution without VM2 (fallback)
export async function executeJavaScriptSimple(code: string): Promise<ExecutionResult> {
  // For development: use eval with basic safety checks
  // WARNING: This is less secure but works without vm2 package
  const tempFile = path.join(os.tmpdir(), `${uuidv4()}.js`);
  
  try {
    fs.writeFileSync(tempFile, code);
    
    const { stdout, stderr } = await execAsync(`node "${tempFile}"`, {
      timeout: TIMEOUT_MS,
      maxBuffer: 1024 * 1024,
    });

    return {
      output: stdout.trim(),
      error: stderr ? stderr.trim() : undefined,
    };
  } catch (error: any) {
    const errorMsg = error?.stderr || error?.message || 'Execution failed';
    return {
      output: '',
      error: errorMsg.trim(),
    };
  } finally {
    try {
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    } catch (e) {
      // Ignore cleanup errors
    }
  }
}

// Execute TypeScript code using tsx (TypeScript executor)
export async function executeTypeScript(code: string): Promise<ExecutionResult> {
  const tempFile = path.join(os.tmpdir(), `${uuidv4()}.ts`);
  
  try {
    fs.writeFileSync(tempFile, code);
    
    // Use tsx to execute TypeScript directly (already installed in devDependencies)
    // Try multiple methods: local tsx, npx tsx, or system tsx
    let command = '';
    const nodeModulesBin = path.join(process.cwd(), 'node_modules', '.bin');
    const tsxCmd = path.join(nodeModulesBin, process.platform === 'win32' ? 'tsx.cmd' : 'tsx');
    
    if (fs.existsSync(tsxCmd)) {
      // Use local tsx from node_modules
      command = `"${tsxCmd}" "${tempFile}"`;
    } else {
      // Fallback to npx tsx (works on all platforms)
      command = `npx --yes tsx "${tempFile}"`;
    }
    
    const { stdout, stderr } = await execAsync(command, {
      timeout: TIMEOUT_MS,
      maxBuffer: 1024 * 1024,
      cwd: process.cwd(),
    });

    return {
      output: stdout.trim(),
      error: stderr ? stderr.trim() : undefined,
    };
  } catch (error: any) {
    const errorMsg = error?.stderr || error?.message || 'TypeScript execution failed';
    
    // If tsx is not available, provide helpful error message
    if (errorMsg.includes('tsx') || errorMsg.includes('not found') || errorMsg.includes('ENOENT')) {
      return {
        output: '',
        error: 'TypeScript execution requires tsx. Please install it: npm install tsx --save-dev',
      };
    }
    
    return {
      output: '',
      error: errorMsg.trim(),
    };
  } finally {
    // Cleanup
    try {
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    } catch (e) {
      // Ignore cleanup errors
    }
  }
}

// Execute Python code using local Python installation
export async function executePython(code: string): Promise<ExecutionResult> {
  const tempFile = path.join(os.tmpdir(), `${uuidv4()}.py`);
  
  try {
    fs.writeFileSync(tempFile, code);
    
    // Try different Python commands (python3, python, py on Windows)
    const pythonCommands = process.platform === 'win32' 
      ? ['py', 'python', 'python3']
      : ['python3', 'python'];
    
    let lastError: any = null;
    
    for (const pythonCmd of pythonCommands) {
      try {
        const { stdout, stderr } = await execAsync(`"${pythonCmd}" "${tempFile}"`, {
          timeout: TIMEOUT_MS,
          maxBuffer: 1024 * 1024,
        });

        return {
          output: stdout.trim(),
          error: stderr ? stderr.trim() : undefined,
        };
      } catch (error: any) {
        lastError = error;
        // If command exists but failed, return the error
        if (error?.code !== 'ENOENT') {
          const errorMsg = error?.stderr || error?.message || 'Python execution failed';
          return {
            output: '',
            error: errorMsg.trim(),
          };
        }
      }
    }
    
    // If we get here, Python is not installed
    return {
      output: '',
      error: 'Python is not installed. Please install Python 3.x from https://www.python.org/downloads/',
    };
  } catch (error: any) {
    return {
      output: '',
      error: error?.message || 'Python execution failed',
    };
  } finally {
    try {
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    } catch (e) {
      // Ignore cleanup errors
    }
  }
}

// Execute C code using GCC
export async function executeC(code: string): Promise<ExecutionResult> {
  const tempDir = path.join(os.tmpdir(), uuidv4());
  fs.mkdirSync(tempDir, { recursive: true });
  
  const cFile = path.join(tempDir, 'code.c');
  const exeFile = path.join(tempDir, process.platform === 'win32' ? 'code.exe' : 'code');
  
  try {
    fs.writeFileSync(cFile, code);
    
    // Compile C code - try different compiler names on Windows
    const gccCommands = process.platform === 'win32'
      ? ['gcc', 'mingw32-gcc', 'x86_64-w64-mingw32-gcc']
      : ['gcc'];
    
    let compileSuccess = false;
    let lastError: any = null;
    
    for (const gccCmd of gccCommands) {
      try {
        // Use forward slashes or proper escaping for Windows paths
        const compileCommand = `"${gccCmd}" "${cFile}" -o "${exeFile}"`;
        
        await execAsync(compileCommand, {
          timeout: 5000,
          maxBuffer: 1024 * 1024,
        });
        
        compileSuccess = true;
        break;
      } catch (error: any) {
        lastError = error;
        // If command not found, try next
        if (error?.code === 'ENOENT') {
          continue;
        }
        // If compilation failed but command exists, return the error
        const errorMsg = error?.stderr || error?.message || '';
        return {
          output: '',
          error: errorMsg.trim() || 'Compilation failed',
        };
      }
    }
    
    // If no compiler worked
    if (!compileSuccess) {
      return {
        output: '',
        error: 'GCC compiler is not installed. Please install:\n- Windows: Install MinGW-w64 from https://www.mingw-w64.org/downloads/\n- macOS: Install Xcode Command Line Tools: xcode-select --install\n- Linux: Run: sudo apt-get install gcc',
      };
    }
    
    // Check if executable was created
    if (!fs.existsSync(exeFile)) {
      return {
        output: '',
        error: 'Compilation failed: Executable not created',
      };
    }
    
    // Run the executable
    try {
      const { stdout, stderr } = await execAsync(`"${exeFile}"`, {
        timeout: TIMEOUT_MS,
        maxBuffer: 1024 * 1024,
      });

      return {
        output: stdout.trim(),
        error: stderr ? stderr.trim() : undefined,
      };
    } catch (execError: any) {
      const errorMsg = execError?.stderr || execError?.message || 'Execution failed';
      return {
        output: '',
        error: errorMsg.trim(),
      };
    }
  } catch (error: any) {
    return {
      output: '',
      error: error?.message || 'C execution failed',
    };
  } finally {
    // Cleanup
    try {
      if (fs.existsSync(tempDir)) {
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
    } catch (e) {
      // Ignore cleanup errors
    }
  }
}

// Execute C++ code using G++
export async function executeCpp(code: string): Promise<ExecutionResult> {
  const tempDir = path.join(os.tmpdir(), uuidv4());
  fs.mkdirSync(tempDir, { recursive: true });
  
  const cppFile = path.join(tempDir, 'code.cpp');
  const exeFile = path.join(tempDir, process.platform === 'win32' ? 'code.exe' : 'code');
  
  try {
    fs.writeFileSync(cppFile, code);
    
    // Compile C++ code - try different compiler names on Windows
    const gppCommands = process.platform === 'win32'
      ? ['g++', 'mingw32-g++', 'x86_64-w64-mingw32-g++']
      : ['g++'];
    
    let compileSuccess = false;
    let lastError: any = null;
    
    for (const gppCmd of gppCommands) {
      try {
        const compileCommand = `"${gppCmd}" "${cppFile}" -o "${exeFile}"`;
        
        await execAsync(compileCommand, {
          timeout: 5000,
          maxBuffer: 1024 * 1024,
        });
        
        compileSuccess = true;
        break;
      } catch (error: any) {
        lastError = error;
        // If command not found, try next
        if (error?.code === 'ENOENT') {
          continue;
        }
        // If compilation failed but command exists, return the error
        const errorMsg = error?.stderr || error?.message || '';
        return {
          output: '',
          error: errorMsg.trim() || 'Compilation failed',
        };
      }
    }
    
    // If no compiler worked
    if (!compileSuccess) {
      return {
        output: '',
        error: 'G++ compiler is not installed. Please install:\n- Windows: Install MinGW-w64 from https://www.mingw-w64.org/downloads/\n- macOS: Install Xcode Command Line Tools: xcode-select --install\n- Linux: Run: sudo apt-get install g++',
      };
    }
    
    // Check if executable was created
    if (!fs.existsSync(exeFile)) {
      return {
        output: '',
        error: 'Compilation failed: Executable not created',
      };
    }
    
    // Run the executable
    try {
      const { stdout, stderr } = await execAsync(`"${exeFile}"`, {
        timeout: TIMEOUT_MS,
        maxBuffer: 1024 * 1024,
      });

      return {
        output: stdout.trim(),
        error: stderr ? stderr.trim() : undefined,
      };
    } catch (execError: any) {
      const errorMsg = execError?.stderr || execError?.message || 'Execution failed';
      return {
        output: '',
        error: errorMsg.trim(),
      };
    }
  } catch (error: any) {
    return {
      output: '',
      error: error?.message || 'C++ execution failed',
    };
  } finally {
    // Cleanup
    try {
      if (fs.existsSync(tempDir)) {
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
    } catch (e) {
      // Ignore cleanup errors
    }
  }
}
