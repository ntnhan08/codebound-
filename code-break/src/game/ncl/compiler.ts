import { Lexer } from '../lexer/lexer';
import { Parser } from '../parser/parser';
import { Interpreter } from '../interpreter/interpreter';
import { RuntimeEnvironment } from '../runtime/environment';
import { CompilerError } from '../errors/errors';
import { ProgramNode } from '../ast/types';
import { ExecutionResult } from '../interpreter/interpreter';

export interface CompileResult {
  success: boolean;
  ast?: ProgramNode;
  error?: string;
}

export class NCLCompiler {
  private env: RuntimeEnvironment;
  private interpreter: Interpreter | null = null;

  constructor(env: RuntimeEnvironment) {
    this.env = env;
  }

  compile(code: string): CompileResult {
    try {
      // Lexical analysis
      const lexer = new Lexer(code);
      const tokens = lexer.tokenize();

      // Parsing
      const parser = new Parser(tokens);
      const ast = parser.parse();

      return {
        success: true,
        ast,
      };
    } catch (error) {
      if (error instanceof Error) {
        return {
          success: false,
          error: error.message,
        };
      }
      return {
        success: false,
        error: 'Unknown compilation error',
      };
    }
  }

  async execute(code: string, maxInstructions: number = 1000, maxLoopIterations: number = 10000): Promise<ExecutionResult> {
    const compileResult = this.compile(code);

    if (!compileResult.success || !compileResult.ast) {
      return {
        success: false,
        error: compileResult.error,
        instructionsExecuted: 0,
      };
    }

    this.interpreter = new Interpreter(this.env);
    this.interpreter.setLimits(maxInstructions, maxLoopIterations);

    return await this.interpreter.execute(compileResult.ast);
  }

  setOnInstructionExecute(callback: (node: any) => void): void {
    if (this.interpreter) {
      this.interpreter.setOnInstructionExecute(callback);
    }
  }

  stop(): void {
    if (this.interpreter) {
      this.interpreter.stop();
    }
  }
}
