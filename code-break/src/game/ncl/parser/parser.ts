import { Token, TokenType } from '../lexer/types';
import { LexerError } from '../lexer/lexer';
import { ASTNode, ProgramNode } from './types';

export class ParserError extends Error {
  constructor(
    message: string,
    public line: number,
    public column: number
  ) {
    super(`Line ${line}, Column ${column}: ${message}`);
    this.name = 'ParserError';
  }
}

export class Parser {
  private tokens: Token[];
  private pos: number = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  parse(): ProgramNode {
    const body: ASTNode[] = [];

    while (!this.isAtEnd()) {
      const node = this.parseStatement();
      if (node) {
        body.push(node);
      }
    }

    return { type: 'Program', body };
  }

  private isAtEnd(): boolean {
    return this.current().type === TokenType.EOF;
  }

  private current(): Token {
    return this.tokens[this.pos];
  }

  private peek(offset: number = 0): Token {
    return this.tokens[this.pos + offset];
  }

  private advance(): Token {
    const token = this.current();
    this.pos++;
    return token;
  }

  private match(...types: TokenType[]): boolean {
    for (const type of types) {
      if (this.current().type === type) {
        return true;
      }
    }
    return false;
  }

  private expect(type: TokenType, message: string): Token {
    if (this.current().type !== type) {
      throw new ParserError(message, this.current().line, this.current().column);
    }
    return this.advance();
  }

  private skipNewlines(): void {
    while (this.match(TokenType.NEWLINE)) {
      this.advance();
    }
  }

  private parseStatement(): ASTNode | null {
    this.skipNewlines();

    if (this.isAtEnd()) return null;
    if (this.match(TokenType.DEDENT)) return null;

    const token = this.current();

    switch (token.type) {
      case TokenType.MOVE:
        return this.parseMove();
      case TokenType.TURN_LEFT:
        return this.parseTurnLeft();
      case TokenType.TURN_RIGHT:
        return this.parseTurnRight();
      case TokenType.WAIT:
        return this.parseWait();
      case TokenType.PICKUP:
        return this.parsePickup();
      case TokenType.DROP:
        return this.parseDrop();
      case TokenType.PUSH:
        return this.parsePush();
      case TokenType.PULL:
        return this.parsePull();
      case TokenType.SCAN:
        return this.parseScan();
      case TokenType.ATTACK:
        return this.parseAttack();
      case TokenType.SHIELD:
        return this.parseShield();
      case TokenType.HACK:
        return this.parseHack();
      case TokenType.DEPLOY_DRONE:
        return this.parseDeployDrone();
      case TokenType.IF:
        return this.parseIf();
      case TokenType.WHILE:
        return this.parseWhile();
      case TokenType.REPEAT:
        return this.parseRepeat();
      case TokenType.FUNCTION:
        return this.parseFunctionDef();
      case TokenType.IDENTIFIER:
        return this.parseAssignmentOrCall();
      default:
        throw new ParserError(`Unexpected token: ${token.value}`, token.line, token.column);
    }
  }

  private parseMove(): ASTNode {
    const token = this.advance();
    let steps: ASTNode | undefined;

    if (this.match(TokenType.LPAREN)) {
      this.advance(); // consume '('
      if (!this.match(TokenType.RPAREN)) {
        steps = this.parseExpression();
      }
      this.expect(TokenType.RPAREN, 'Expected closing parenthesis');
    }

    return { type: 'Move', steps, line: token.line };
  }

  private parseTurnLeft(): ASTNode {
    const token = this.advance();
    this.consumeOptionalParentheses();
    return { type: 'TurnLeft', line: token.line };
  }

  private parseTurnRight(): ASTNode {
    const token = this.advance();
    this.consumeOptionalParentheses();
    return { type: 'TurnRight', line: token.line };
  }

  private parseWait(): ASTNode {
    const token = this.advance();
    this.consumeOptionalParentheses();
    return { type: 'Wait', line: token.line };
  }

  private parsePickup(): ASTNode {
    const token = this.advance();
    this.consumeOptionalParentheses();
    return { type: 'Pickup', line: token.line };
  }

  private parseDrop(): ASTNode {
    const token = this.advance();
    this.consumeOptionalParentheses();
    return { type: 'Drop', line: token.line };
  }

  private parsePush(): ASTNode {
    const token = this.advance();
    this.consumeOptionalParentheses();
    return { type: 'Push', line: token.line };
  }

  private parsePull(): ASTNode {
    const token = this.advance();
    this.consumeOptionalParentheses();
    return { type: 'Pull', line: token.line };
  }

  private parseScan(): ASTNode {
    const token = this.advance();
    this.consumeOptionalParentheses();
    return { type: 'Scan', line: token.line };
  }

  private parseAttack(): ASTNode {
    const token = this.advance();
    this.consumeOptionalParentheses();
    return { type: 'Attack', line: token.line };
  }

  private parseShield(): ASTNode {
    const token = this.advance();
    this.consumeOptionalParentheses();
    return { type: 'Shield', line: token.line };
  }

  private parseHack(): ASTNode {
    const token = this.advance();
    this.consumeOptionalParentheses();
    return { type: 'Hack', line: token.line };
  }

  private parseDeployDrone(): ASTNode {
    const token = this.advance();
    this.consumeOptionalParentheses();
    return { type: 'DeployDrone', line: token.line };
  }

  private consumeOptionalParentheses(): void {
    if (this.match(TokenType.LPAREN)) {
      this.advance();
      this.expect(TokenType.RPAREN, 'Expected closing parenthesis');
    }
  }

  private parseIf(): ASTNode {
    const token = this.advance();
    this.expect(TokenType.LPAREN, 'Expected opening parenthesis');
    const condition = this.parseExpression();
    this.expect(TokenType.RPAREN, 'Expected closing parenthesis');
    this.expect(TokenType.COLON, 'Expected colon after condition');

    this.skipNewlines();
    this.expect(TokenType.INDENT, 'Expected indentation after IF');

    const thenBlock: ASTNode[] = [];
    while (!this.match(TokenType.DEDENT, TokenType.ELSE, TokenType.EOF)) {
      const stmt = this.parseStatement();
      if (stmt) thenBlock.push(stmt);
    }

    let elseBlock: ASTNode[] | undefined;
    if (this.match(TokenType.ELSE)) {
      this.advance();
      this.expect(TokenType.COLON, 'Expected colon after ELSE');
      this.skipNewlines();
      this.expect(TokenType.INDENT, 'Expected indentation after ELSE');

      elseBlock = [];
      while (!this.match(TokenType.DEDENT, TokenType.EOF)) {
        const stmt = this.parseStatement();
        if (stmt) elseBlock.push(stmt);
      }
    }

    this.expect(TokenType.DEDENT, 'Expected DEDENT after IF block');

    return { type: 'If', condition, thenBlock, elseBlock, line: token.line };
  }

  private parseWhile(): ASTNode {
    const token = this.advance();
    this.expect(TokenType.LPAREN, 'Expected opening parenthesis');
    const condition = this.parseExpression();
    this.expect(TokenType.RPAREN, 'Expected closing parenthesis');
    this.expect(TokenType.COLON, 'Expected colon after WHILE');

    this.skipNewlines();
    this.expect(TokenType.INDENT, 'Expected indentation after WHILE');

    const body: ASTNode[] = [];
    while (!this.match(TokenType.DEDENT, TokenType.EOF)) {
      const stmt = this.parseStatement();
      if (stmt) body.push(stmt);
    }

    this.expect(TokenType.DEDENT, 'Expected DEDENT after WHILE block');

    return { type: 'While', condition, body, line: token.line };
  }

  private parseRepeat(): ASTNode {
    const token = this.advance();
    const count = this.parseExpression();
    this.expect(TokenType.COLON, 'Expected colon after REPEAT');

    this.skipNewlines();
    this.expect(TokenType.INDENT, 'Expected indentation after REPEAT');

    const body: ASTNode[] = [];
    while (!this.match(TokenType.DEDENT, TokenType.EOF)) {
      const stmt = this.parseStatement();
      if (stmt) body.push(stmt);
    }

    this.expect(TokenType.DEDENT, 'Expected DEDENT after REPEAT block');

    return { type: 'Repeat', count, body, line: token.line };
  }

  private parseFunctionDef(): ASTNode {
    const token = this.advance();
    const nameToken = this.expect(TokenType.IDENTIFIER, 'Expected function name');
    this.expect(TokenType.COLON, 'Expected colon after FUNCTION definition');

    this.skipNewlines();
    this.expect(TokenType.INDENT, 'Expected indentation after FUNCTION');

    const body: ASTNode[] = [];
    while (!this.match(TokenType.DEDENT, TokenType.EOF)) {
      const stmt = this.parseStatement();
      if (stmt) body.push(stmt);
    }

    this.expect(TokenType.DEDENT, 'Expected DEDENT after FUNCTION block');

    return { type: 'FunctionDef', name: nameToken.value as string, body, line: token.line };
  }

  private parseAssignmentOrCall(): ASTNode {
    const token = this.advance();
    const name = token.value as string;

    if (this.match(TokenType.EQUALS)) {
      this.advance();
      const value = this.parseExpression();
      return { type: 'Assignment', name, value, line: token.line };
    }

    // Function call
    const args: ASTNode[] = [];
    if (this.match(TokenType.LPAREN)) {
      this.advance();
      if (!this.match(TokenType.RPAREN)) {
        args.push(this.parseExpression());
        while (this.match(TokenType.COMMA)) {
          this.advance();
          args.push(this.parseExpression());
        }
      }
      this.expect(TokenType.RPAREN, 'Expected closing parenthesis');
    }

    return { type: 'FunctionCall', name, args, line: token.line };
  }

  private parseExpression(): ASTNode {
    return this.parseComparison();
  }

  private parseComparison(): ASTNode {
    let left = this.parseAdditive();

    while (
      this.match(
        TokenType.EQUALS_EQUALS,
        TokenType.NOT_EQUALS,
        TokenType.LESS_THAN,
        TokenType.GREATER_THAN
      )
    ) {
      const opToken = this.advance();
      const right = this.parseAdditive();
      left = {
        type: 'BinaryOp',
        operator: opToken.value as string,
        left,
        right,
        line: opToken.line,
      };
    }

    return left;
  }

  private parseAdditive(): ASTNode {
    let left = this.parseMultiplicative();

    while (this.match(TokenType.PLUS, TokenType.MINUS)) {
      const opToken = this.advance();
      const right = this.parseMultiplicative();
      left = {
        type: 'BinaryOp',
        operator: opToken.value as string,
        left,
        right,
        line: opToken.line,
      };
    }

    return left;
  }

  private parseMultiplicative(): ASTNode {
    let left = this.parsePrimary();

    while (this.match(TokenType.MULTIPLY, TokenType.DIVIDE)) {
      const opToken = this.advance();
      const right = this.parsePrimary();
      left = {
        type: 'BinaryOp',
        operator: opToken.value as string,
        left,
        right,
        line: opToken.line,
      };
    }

    return left;
  }

  private parsePrimary(): ASTNode {
    const token = this.current();

    if (this.match(TokenType.NUMBER)) {
      this.advance();
      return { type: 'Number', value: token.value as number, line: token.line };
    }

    if (this.match(TokenType.IDENTIFIER)) {
      this.advance();
      return { type: 'Variable', name: token.value as string, line: token.line };
    }

    if (
      this.match(
        TokenType.WALL_AHEAD,
        TokenType.ENEMY_AHEAD,
        TokenType.TARGET_VISIBLE,
        TokenType.TRUE,
        TokenType.FALSE
      )
    ) {
      this.advance();
      return { type: 'Condition', conditionType: token.value as string, line: token.line };
    }

    if (this.match(TokenType.LPAREN)) {
      this.advance();
      const expr = this.parseExpression();
      this.expect(TokenType.RPAREN, 'Expected closing parenthesis');
      return expr;
    }

    throw new ParserError(`Unexpected token in expression: ${token.value}`, token.line, token.column);
  }
}
