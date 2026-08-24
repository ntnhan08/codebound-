import { Token, TokenType, LexerError } from './types';

export class Lexer {
  private code: string;
  private pos: number = 0;
  private line: number = 1;
  private column: number = 1;
  private tokens: Token[] = [];
  private indentStack: number[] = [0];

  constructor(code: string) {
    this.code = code;
  }

  tokenize(): Token[] {
    this.tokens = [];
    this.pos = 0;
    this.line = 1;
    this.column = 1;
    this.indentStack = [0];

    while (this.pos < this.code.length) {
      const char = this.currentChar();

      if (char === '\n') {
        this.addToken(TokenType.NEWLINE, '\\n');
        this.advance();
      } else if (char === ' ' || char === '\t') {
        this.handleWhitespace();
      } else if (char === '#') {
        this.skipComment();
      } else if (char === '/' && this.peek() === '/') {
        this.skipComment();
      } else if (this.isDigit(char)) {
        this.readNumber();
      } else if (this.isAlpha(char) || char === '_') {
        this.readIdentifier();
      } else if (char === '(') {
        this.addToken(TokenType.LPAREN, '(');
        this.advance();
      } else if (char === ')') {
        this.addToken(TokenType.RPAREN, ')');
        this.advance();
      } else if (char === ':') {
        this.addToken(TokenType.COLON, ':');
        this.advance();
      } else if (char === ',') {
        this.addToken(TokenType.COMMA, ',');
        this.advance();
      } else if (char === '=') {
        this.handleEquals();
      } else if (char === '+') {
        this.addToken(TokenType.PLUS, '+');
        this.advance();
      } else if (char === '-') {
        this.addToken(TokenType.MINUS, '-');
        this.advance();
      } else if (char === '*') {
        this.addToken(TokenType.MULTIPLY, '*');
        this.advance();
      } else if (char === '/') {
        this.addToken(TokenType.DIVIDE, '/');
        this.advance();
      } else if (char === '<') {
        this.addToken(TokenType.LESS_THAN, '<');
        this.advance();
      } else if (char === '>') {
        this.addToken(TokenType.GREATER_THAN, '>');
        this.advance();
      } else if (char === '!') {
        if (this.peek() === '=') {
          this.addToken(TokenType.NOT_EQUALS, '!=');
          this.advance();
          this.advance();
        } else {
          throw new LexerError('Unexpected character: !', this.line, this.column);
        }
      } else {
        throw new LexerError(`Unexpected character: ${char}`, this.line, this.column);
      }
    }

    // Pop remaining indents
    while (this.indentStack.length > 1) {
      this.addToken(TokenType.DEDENT, '');
      this.indentStack.pop();
    }

    this.addToken(TokenType.EOF, '');
    return this.tokens;
  }

  private currentChar(): string {
    return this.code[this.pos] || '';
  }

  private peek(offset: number = 1): string {
    return this.code[this.pos + offset] || '';
  }

  private advance(): void {
    this.pos++;
    this.column++;
  }

  private isDigit(char: string): boolean {
    return /[0-9]/.test(char);
  }

  private isAlpha(char: string): boolean {
    return /[a-zA-Z]/.test(char);
  }

  private isAlphanumeric(char: string): boolean {
    return /[a-zA-Z0-9_]/.test(char);
  }

  private handleWhitespace(): void {
    if (this.tokens.length === 0 || this.tokens[this.tokens.length - 1].type === TokenType.NEWLINE) {
      // Leading whitespace on a line - count indentation
      let spaces = 0;
      while (this.currentChar() === ' ' || this.currentChar() === '\t') {
        spaces += this.currentChar() === '\t' ? 4 : 1;
        this.advance();
      }

      // Skip if empty line
      if (this.currentChar() === '\n' || this.currentChar() === '') {
        return;
      }

      // Compare with last indent
      const lastIndent = this.indentStack[this.indentStack.length - 1];
      if (spaces > lastIndent) {
        this.indentStack.push(spaces);
        this.addToken(TokenType.INDENT, '');
      } else if (spaces < lastIndent) {
        while (this.indentStack.length > 1 && this.indentStack[this.indentStack.length - 1] > spaces) {
          this.indentStack.pop();
          this.addToken(TokenType.DEDENT, '');
        }
      }
    } else {
      // Skip inline whitespace
      while (this.currentChar() === ' ' || this.currentChar() === '\t') {
        this.advance();
      }
    }
  }

  private skipComment(): void {
    while (this.currentChar() !== '\n' && this.currentChar() !== '') {
      this.advance();
    }
  }

  private readNumber(): void {
    let value = '';
    while (this.isDigit(this.currentChar())) {
      value += this.currentChar();
      this.advance();
    }
    this.addToken(TokenType.NUMBER, parseInt(value, 10));
  }

  private readIdentifier(): void {
    let value = '';
    while (this.isAlphanumeric(this.currentChar())) {
      value += this.currentChar();
      this.advance();
    }

    // Check for keywords
    const keywordType = this.getKeywordType(value);
    if (keywordType) {
      this.addToken(keywordType, value);
    } else {
      this.addToken(TokenType.IDENTIFIER, value);
    }
  }

  private getKeywordType(value: string): TokenType | null {
    const upperValue = value.toUpperCase();
    const keywordMap: Record<string, TokenType> = {
      'MOVE': TokenType.MOVE,
      'TURN_LEFT': TokenType.TURN_LEFT,
      'TURN_RIGHT': TokenType.TURN_RIGHT,
      'WAIT': TokenType.WAIT,
      'PICKUP': TokenType.PICKUP,
      'DROP': TokenType.DROP,
      'PUSH': TokenType.PUSH,
      'PULL': TokenType.PULL,
      'SCAN': TokenType.SCAN,
      'ATTACK': TokenType.ATTACK,
      'SHIELD': TokenType.SHIELD,
      'HACK': TokenType.HACK,
      'DEPLOY_DRONE': TokenType.DEPLOY_DRONE,
      'IF': TokenType.IF,
      'ELSE': TokenType.ELSE,
      'WHILE': TokenType.WHILE,
      'REPEAT': TokenType.REPEAT,
      'FUNCTION': TokenType.FUNCTION,
      'RETURN': TokenType.RETURN,
      'WALL_AHEAD': TokenType.WALL_AHEAD,
      'ENEMY_AHEAD': TokenType.ENEMY_AHEAD,
      'TARGET_VISIBLE': TokenType.TARGET_VISIBLE,
      'TRUE': TokenType.TRUE,
      'FALSE': TokenType.FALSE,
      'DISTANCE_TO_TARGET': TokenType.DISTANCE_TO_TARGET,
      'ENERGY': TokenType.ENERGY,
      'HEALTH': TokenType.HEALTH,
      'ENEMY_DISTANCE': TokenType.ENEMY_DISTANCE,
    };
    return keywordMap[upperValue] || null;
  }

  private handleEquals(): void {
    if (this.peek() === '=') {
      this.addToken(TokenType.EQUALS_EQUALS, '==');
      this.advance();
      this.advance();
    } else {
      this.addToken(TokenType.EQUALS, '=');
      this.advance();
    }
  }

  private addToken(type: TokenType, value: string | number): void {
    this.tokens.push({
      type,
      value,
      line: this.line,
      column: this.column,
    });
  }
}
