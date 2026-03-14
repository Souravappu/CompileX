import Docker from 'dockerode';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import os from 'os';

// Initialize Docker client with error handling
let docker: Docker | null = null;
try {
  docker = new Docker();
} catch (error) {
  console.warn('Docker not available:', error);
}

interface ExecutionResult {
  output: string;
  error?: string;
  memoryUsed?: number;
  executionTime?: number;
}

const languageConfigs: Record<string, {
  image: string;
  compileCommand?: string;
  runCommand: string;
  extension: string;
}> = {
  javascript: {
    image: 'node:18',
    runCommand: 'node /app/code.js',
    extension: 'js',
  },
  typescript: {
    image: 'node:18',
    compileCommand: 'npx tsc /app/code.ts',
    runCommand: 'node /app/code.js',
    extension: 'ts',
  },
  python: {
    image: 'python:3.11',
    runCommand: 'python /app/code.py',
    extension: 'py',
  },
  c: {
    image: 'gcc:latest',
    compileCommand: 'gcc -o /app/output /app/code.c',
    runCommand: '/app/output',
    extension: 'c',
  },
  cpp: {
    image: 'gcc:latest',
    compileCommand: 'g++ -o /app/output /app/code.cpp',
    runCommand: '/app/output',
    extension: 'cpp',
  },
};

export async function executeCodeInDocker(
  language: string,
  code: string
): Promise<ExecutionResult> {
  const lang = language.toLowerCase();
  
  // Check if Docker is available
  if (!docker) {
    // Fallback: Try to reconnect
    try {
      docker = new Docker();
    } catch (error) {
      // Use local execution for all languages when Docker is not available
      const { 
        executeJavaScriptSimple, 
        executeTypeScript, 
        executePython,
        executeC,
        executeCpp
      } = await import('./localExecutor');
      
      switch (lang) {
        case 'javascript':
          return executeJavaScriptSimple(code);
        case 'typescript':
          return executeTypeScript(code);
        case 'python':
          return executePython(code);
        case 'c':
          return executeC(code);
        case 'cpp':
          return executeCpp(code);
        default:
          return {
            output: '',
            error: `Unsupported language: ${language}. Docker is required for this language.`,
          };
      }
    }
  }

  const config = languageConfigs[language.toLowerCase()];
  if (!config) {
    throw new Error(`Unsupported language: ${language}`);
  }

  const tempDir = path.join(os.tmpdir(), uuidv4());
  fs.mkdirSync(tempDir, { recursive: true });
  const startTime = Date.now();

  try {
    // Test Docker connection by listing containers (works on all platforms)
    try {
      await docker.listContainers();
    } catch (error: any) {
      const errorMsg = error?.message || 'Unknown error';
      if (errorMsg.includes('ENOENT') || errorMsg.includes('docker_engine')) {
        // Fallback to local execution for all supported languages
        const { 
          executeJavaScriptSimple, 
          executeTypeScript, 
          executePython,
          executeC,
          executeCpp
        } = await import('./localExecutor');
        
        switch (lang) {
          case 'javascript':
            return executeJavaScriptSimple(code);
          case 'typescript':
            return executeTypeScript(code);
          case 'python':
            return executePython(code);
          case 'c':
            return executeC(code);
          case 'cpp':
            return executeCpp(code);
          default:
            return {
              output: '',
              error: 'Docker is not running and local execution is not available for this language.',
            };
        }
      }
      throw error;
    }

    const fileName = `code.${config.extension}`;
    const filePath = path.join(tempDir, fileName);
    fs.writeFileSync(filePath, code);

    // Create Docker container
    const container = await docker.createContainer({
      Image: config.image,
      Cmd: ['sh', '-c', config.compileCommand 
        ? `${config.compileCommand} && ${config.runCommand}`
        : config.runCommand],
      AttachStdout: true,
      AttachStderr: true,
      HostConfig: {
        Binds: [`${tempDir}:/app`],
        Memory: 128 * 1024 * 1024, // 128MB limit
        MemorySwap: 128 * 1024 * 1024,
        NetworkMode: 'none', // No network access
      },
      StopTimeout: 5, // 5 seconds timeout
    });

    const startTime = Date.now();
    await container.start();

    // Wait for container to finish (with timeout)
    const timeout = setTimeout(async () => {
      try {
        await container.stop();
        await container.remove();
      } catch (e) {
        // Container may have already stopped
      }
    }, 10000); // 10 second timeout

    const stream = await container.logs({
      follow: true,
      stdout: true,
      stderr: true,
    });

    let output = '';
    stream.on('data', (chunk: Buffer) => {
      output += chunk.toString();
    });

    await new Promise((resolve, reject) => {
      stream.on('end', resolve);
      stream.on('error', reject);
      setTimeout(() => {
        clearTimeout(timeout);
        resolve(null);
      }, 10000);
    });

    clearTimeout(timeout);

    const containerInfo = await container.inspect();
    const executionTime = Date.now() - startTime;
    
    // Get memory usage from container stats
    let memoryUsed = 0;
    try {
      const stats = await container.stats({ stream: false });
      memoryUsed = stats.memory_stats?.usage || 0;
    } catch (e) {
      // Memory stats not available
    }
    
    await container.remove();

    if (containerInfo.State.ExitCode !== 0) {
      return {
        output: '',
        error: output || 'Execution failed',
        executionTime,
        memoryUsed,
      };
    }

    return {
      output: output.trim(),
      executionTime,
      memoryUsed,
    };
  } catch (error: any) {
    return {
      output: '',
      error: error.message || 'Execution failed',
    };
  } finally {
    // Cleanup
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  }
}

