export class CompilerError extends Error {
  constructor(
    public code: string,
    message: string,
    public line?: number,
    public column?: number
  ) {
    super(`ERROR ${code}\n\n${message}${line ? `\n\nLine: ${line}` : ''}${column ? `\nColumn: ${column}` : ''}`);
    this.name = 'CompilerError';
  }
}

export class RuntimeError extends Error {
  constructor(
    public code: string,
    message: string,
    public line?: number
  ) {
    super(`RUNTIME ERROR ${code}\n\n${message}${line ? `\n\nLine ${line}:` : ''}`);
    this.name = 'RuntimeError';
  }
}

export const ERROR_MESSAGES: Record<string, string> = {
  E001: 'Unexpected token',
  E002: 'Missing parenthesis',
  E003: 'Unknown command',
  E004: 'Invalid condition',
  E005: 'Missing indentation',
  E006: 'Undefined variable',
  E007: 'Possible infinite loop detected',
  E008: 'Instruction limit exceeded',
  E009: 'Memory limit exceeded',
  E010: 'Invalid function',
};
