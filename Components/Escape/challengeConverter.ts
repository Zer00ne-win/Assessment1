import { Challenge } from './Stages/types';

export interface CustomChallenge {
  id: string;
  title: string;
  description: string;
  hint: string;
  solution: string;
  validationType: 'exact' | 'contains' | 'custom';
  icon: string;
  name: string;
  color: string;
}

/**
 * Safely executes code and returns the output
 * @param code - The JavaScript code to execute
 * @returns Object with success flag, output, and error message
 */
export function executeCode(code: string): { success: boolean; output: string; error?: string } {
  try {
    let capturedOutput: string[] = [];
    const sandboxConsole = {
      log: (...args: any[]) => {
        capturedOutput.push(args.map(arg => String(arg)).join(' '));
      }
    };

    // The IIFE (Immediately Invoked Function Expression) will execute the code
    // and its return value will be the value of the last evaluated expression.
    const sandboxedFunction = new Function('console', `return (function(){ ${code} })()`);
    const result = sandboxedFunction(sandboxConsole);
    
    // Prioritise a direct return value (from the last expression) over console.log output
    const output = result !== undefined ? String(result) : capturedOutput.join('\n');

    return {
      success: true,
      output: output.trim()
    };
  } catch (error) {
    return {
      success: false,
      output: '',
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

/**
 * Normalises strings for comparison by removing extra whitespace and converting to lowercase
 */
function normaliseString(str: string): string {
  // Also removes quotes that might be around string outputs
  return str.trim().toLowerCase().replace(/\s+/g, ' ').replace(/['"`]/g, '');
}

export function convertCustomChallenges(customChallenges: CustomChallenge[]): Challenge[] {
  return customChallenges.map((custom) => {
    let validator: (input: string) => boolean;

    // A helper to compare the output with the solution based on the validation type
    const checkSolution = (output: string): boolean => {
      const normalisedOutput = normaliseString(output);
      const normalisedSolution = normaliseString(custom.solution);
      if (custom.validationType === 'contains') {
        return normalisedOutput.includes(normalisedSolution);
      }
      // Default to 'exact' match
      return normalisedOutput === normalisedSolution;
    };

    // --- NEW SMARTER VALIDATOR ---
    validator = (input: string) => {
      // Step 1: Try executing the code as a simple script/expression
      let execution = executeCode(input);
      if (execution.success && checkSolution(execution.output)) {
        return true;
      }
      
      // Step 2: If that fails, check if the user defined a named function
      // and try executing the code again by appending a function call.
      const functionMatch = input.match(/function\s+([a-zA-Z0-9_]+)\s*\(/);
      if (functionMatch && functionMatch[1]) {
        const functionName = functionMatch[1];
        const modifiedInput = `${input}\n;${functionName}();`; // Append the call
        
        const secondExecution = executeCode(modifiedInput);
        if (secondExecution.success && checkSolution(secondExecution.output)) {
          return true;
        }
      }

      // Step 3 (Fallback): If all else fails, do a direct, non-executing string comparison.
      // This allows users to type literal answers if they can't get the code right.
      if (checkSolution(input)) {
        return true;
      }

      return false;
    };

    return {
      id: custom.id,
      title: custom.title,
      description: custom.description,
      hint: custom.hint,
      solution: custom.solution,
      validator,
    };
  });
}