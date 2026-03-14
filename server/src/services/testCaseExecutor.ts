import { executeCodeInDocker } from './dockerService';
import { QUESTIONS, InterviewQuestion } from '../data/interviewQuestions';

export interface TestCaseResult {
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  executionTime: number;
  memoryUsed: number;
  error?: string;
  description?: string;
}

export interface TestCaseExecutionSummary {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  totalExecutionTime: number;
  averageExecutionTime: number;
  maxMemoryUsed: number;
  results: TestCaseResult[];
}

/**
 * Execute a single test case
 */
export async function executeTestCase(
  language: string,
  code: string,
  question: InterviewQuestion,
  testCase: { input: string; expectedOutput: string; description?: string }
): Promise<TestCaseResult> {
  const startTime = Date.now();
  
  try {
    // Create test code that uses the test case input
    const testCode = wrapCodeWithTestCase(language, code, question, testCase.input);
    console.log('Executing test case:', testCase.input);
    
    const result = await executeCodeInDocker(language, testCode);
    const executionTime = result.executionTime || (Date.now() - startTime);
    const memoryUsed = result.memoryUsed || 0;
    
    const actualOutput = result.output?.trim() || '';
    const expectedOutput = testCase.expectedOutput.trim();
    
    console.log('Test case result - Expected:', expectedOutput, 'Actual:', actualOutput);
    
    // Normalize outputs for comparison (handle array/object formatting)
    const normalizedActual = normalizeOutput(actualOutput);
    const normalizedExpected = normalizeOutput(expectedOutput);
    
    const passed = normalizedActual === normalizedExpected || 
                   checkOutputMatch(normalizedActual, normalizedExpected);
    
    console.log('Test case passed:', passed);
    
    return {
      input: testCase.input,
      expectedOutput: testCase.expectedOutput,
      actualOutput: result.output || '',
      passed,
      executionTime,
      memoryUsed,
      error: result.error,
      description: testCase.description,
    };
  } catch (error: any) {
    console.error('Test case execution error:', error);
    return {
      input: testCase.input,
      expectedOutput: testCase.expectedOutput,
      actualOutput: '',
      passed: false,
      executionTime: Date.now() - startTime,
      memoryUsed: 0,
      error: error.message || 'Execution failed',
      description: testCase.description,
    };
  }
}

/**
 * Execute all test cases for a question
 */
export async function executeAllTestCases(
  language: string,
  code: string,
  questionId: string
): Promise<TestCaseExecutionSummary> {
  const question = QUESTIONS.find((q) => q.id === questionId);
  if (!question || !question.testCases || question.testCases.length === 0) {
    console.log(`No test cases found for question ${questionId}`);
    return {
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      totalExecutionTime: 0,
      averageExecutionTime: 0,
      maxMemoryUsed: 0,
      results: [],
    };
  }

  console.log(`Executing ${question.testCases.length} test cases for question ${questionId}`);
  const results: TestCaseResult[] = [];
  
  // Execute test cases sequentially
  for (let i = 0; i < question.testCases.length; i++) {
    const testCase = question.testCases[i];
    console.log(`Executing test case ${i + 1}/${question.testCases.length}: ${testCase.input}`);
    const result = await executeTestCase(language, code, question, {
      input: testCase.input,
      expectedOutput: testCase.expectedOutput,
      description: testCase.description,
    });
    results.push(result);
    console.log(`Test case ${i + 1} result: ${result.passed ? 'PASSED' : 'FAILED'}`);
  }

  const passedTests = results.filter((r) => r.passed).length;
  const totalExecutionTime = results.reduce((sum, r) => sum + r.executionTime, 0);
  const averageExecutionTime = results.length > 0 ? totalExecutionTime / results.length : 0;
  const maxMemoryUsed = Math.max(...results.map((r) => r.memoryUsed), 0);

  return {
    totalTests: results.length,
    passedTests,
    failedTests: results.length - passedTests,
    totalExecutionTime,
    averageExecutionTime,
    maxMemoryUsed,
    results,
  };
}

/**
 * Wrap user code with test case input
 */
function wrapCodeWithTestCase(
  language: string,
  userCode: string,
  question: InterviewQuestion,
  testInput: string
): string {
  // Extract function name from question (assume it's the main function)
  const functionName = extractFunctionName(userCode, language);
  
  switch (language.toLowerCase()) {
    case 'javascript':
    case 'typescript':
      return wrapJavaScriptTestCase(userCode, functionName, testInput);
    case 'python':
      return wrapPythonTestCase(userCode, functionName, testInput);
    case 'c':
    case 'cpp':
      return wrapCppTestCase(userCode, functionName, testInput);
    default:
      return userCode;
  }
}

function extractFunctionName(code: string, language: string): string {
  // Try to extract function name from common patterns
  const patterns = [
    /function\s+(\w+)\s*\(/,
    /const\s+(\w+)\s*=\s*(?:async\s+)?\(/,
    /def\s+(\w+)\s*\(/,
    /(\w+)\s*\([^)]*\)\s*\{/,
  ];
  
  for (const pattern of patterns) {
    const match = code.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  
  return 'solution';
}

function wrapJavaScriptTestCase(code: string, functionName: string, testInput: string): string {
  // Parse test input (could be array, object, etc.)
  // For now, assume it's a simple format like "nums = [1,2,3], target = 5"
  const inputVars = parseTestInput(testInput);
  
  // If no variables parsed, try to extract from the input string directly
  if (inputVars.length === 0) {
    // Try to parse as direct function call: "twoSum([2,7,11,15], 9)"
    const directCallMatch = testInput.match(/(\w+)\((.+)\)/);
    if (directCallMatch) {
      const args = directCallMatch[2];
      let testCode = code + '\n\n';
      testCode += '// Test case execution\n';
      testCode += `const result = ${functionName}(${args});\n`;
      testCode += 'console.log(JSON.stringify(result));\n';
      return testCode;
    }
  }
  
  let testCode = code + '\n\n';
  testCode += '// Test case execution\n';
  
  // If we have parsed variables, use them
  if (inputVars.length > 0) {
    // Create variable assignments
    inputVars.forEach(v => {
      testCode += `const ${v.name} = ${v.value};\n`;
    });
    testCode += `const result = ${functionName}(${inputVars.map(v => v.name).join(', ')});\n`;
  } else {
    // Fallback: try to extract arguments from input string
    // For "nums = [2,7,11,15], target = 9", extract the values
    const valueMatch = testInput.match(/=\s*(\[[^\]]+\]|\d+)/g);
    if (valueMatch) {
      const values = valueMatch.map(m => m.replace(/=\s*/, ''));
      testCode += `const result = ${functionName}(${values.join(', ')});\n`;
    } else {
      // Last resort: just call with the input as-is
      testCode += `const result = ${functionName}(${testInput});\n`;
    }
  }
  
  testCode += 'console.log(JSON.stringify(result));\n';
  
  return testCode;
}

function wrapPythonTestCase(code: string, functionName: string, testInput: string): string {
  const inputVars = parseTestInput(testInput);
  
  let testCode = code + '\n\n';
  testCode += '# Test case execution\n';
  
  // If we have parsed variables, use them
  if (inputVars.length > 0) {
    // Create variable assignments
    inputVars.forEach(v => {
      testCode += `${v.name} = ${v.value}\n`;
    });
    testCode += `result = ${functionName}(${inputVars.map(v => v.name).join(', ')})\n`;
  } else {
    // Fallback: try to extract arguments
    const valueMatch = testInput.match(/=\s*(\[[^\]]+\]|\d+)/g);
    if (valueMatch) {
      const values = valueMatch.map(m => m.replace(/=\s*/, ''));
      testCode += `result = ${functionName}(${values.join(', ')})\n`;
    } else {
      testCode += `result = ${functionName}(${testInput})\n`;
    }
  }
  
  testCode += 'print(result)\n';
  
  return testCode;
}

function wrapCppTestCase(code: string, functionName: string, testInput: string): string {
  // C++ is more complex, return original code for now
  return code;
}

function parseTestInput(input: string): Array<{ name: string; value: string }> {
  // Simple parser for test inputs like "nums = [1,2,3], target = 5"
  const vars: Array<{ name: string; value: string }> = [];
  const parts = input.split(',').map((p) => p.trim());
  
  for (const part of parts) {
    const match = part.match(/(\w+)\s*=\s*(.+)/);
    if (match) {
      vars.push({ name: match[1], value: match[2] });
    }
  }
  
  return vars;
}

function normalizeOutput(output: string): string {
  // Remove whitespace and normalize
  return output.replace(/\s+/g, ' ').trim();
}

function checkOutputMatch(actual: string, expected: string): boolean {
  // Try JSON parsing for arrays/objects
  try {
    const actualParsed = JSON.parse(actual);
    const expectedParsed = JSON.parse(expected);
    return JSON.stringify(actualParsed) === JSON.stringify(expectedParsed);
  } catch {
    // Not JSON, do string comparison
    return actual === expected;
  }
}

/**
 * Estimate time and space complexity from code
 */
export function estimateComplexity(code: string, language: string): {
  timeComplexity: string;
  spaceComplexity: string;
} {
  // Simple heuristics for complexity estimation
  let timeComplexity = 'O(n)';
  let spaceComplexity = 'O(1)';
  
  // Check for nested loops
  const nestedLoops = (code.match(/for\s*\([^)]*\)\s*\{[\s\S]*for\s*\([^)]*\)/g) || []).length;
  if (nestedLoops > 0) {
    timeComplexity = nestedLoops === 1 ? 'O(n²)' : 'O(n³)';
  }
  
  // Check for recursion
  if (code.match(/\w+\s*\([^)]*\)\s*\{[\s\S]*\w+\s*\(/)) {
    timeComplexity = 'O(2^n)'; // Conservative estimate
  }
  
  // Check for data structures
  if (code.match(/Map|Set|Dictionary|HashMap/)) {
    spaceComplexity = 'O(n)';
  }
  
  // Check for arrays/lists
  const arrayUsage = (code.match(/\[\]|Array|List|vector/gi) || []).length;
  if (arrayUsage > 2) {
    spaceComplexity = 'O(n)';
  }
  
  return { timeComplexity, spaceComplexity };
}

