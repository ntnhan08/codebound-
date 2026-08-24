// NCL Token Types
export enum TokenType {
  // Literals
  NUMBER = 'NUMBER',
  STRING = 'STRING',
  IDENTIFIER = 'IDENTIFIER',
  
  // Keywords
  MOVE = 'MOVE',
  TURN_LEFT = 'TURN_LEFT',
  TURN_RIGHT = 'TURN_RIGHT',
  WAIT = 'WAIT',
  PICKUP = 'PICKUP',
  DROP = 'DROP',
  PUSH = 'PUSH',
  PULL = 'PULL',
  SCAN = 'SCAN',
  ATTACK = 'ATTACK',
  SHIELD = 'SHIELD',
  HACK = 'HACK',
  DEPLOY_DRONE = 'DEPLOY_DRONE',
  
  // Control flow
  IF = 'IF',
  ELSE = 'ELSE',
  WHILE = 'WHILE',
  REPEAT = 'REPEAT',
  FUNCTION = 'FUNCTION',
  RETURN = 'RETURN',
  
  // Conditions
  WALL_AHEAD = 'WALL_AHEAD',
  ENEMY_AHEAD = 'ENEMY_AHEAD',
  TARGET_VISIBLE = 'TARGET_VISIBLE',
  TRUE = 'TRUE',
  FALSE = 'FALSE',
  
  // Sensors
  DISTANCE_TO_TARGET = 'DISTANCE_TO_TARGET',
  ENERGY = 'ENERGY',
  HEALTH = 'HEALTH',
  ENEMY_DISTANCE = 'ENEMY_DISTANCE',
  
  // Operators
  EQUALS = 'EQUALS',
  PLUS = 'PLUS',
  MINUS = 'MINUS',
  MULTIPLY = 'MULTIPLY',
  DIVIDE = 'DIVIDE',
  LESS_THAN = 'LESS_THAN',
  GREATER_THAN = 'GREATER_THAN',
  EQUALS_EQUALS = 'EQUALS_EQUALS',
  NOT_EQUALS = 'NOT_EQUALS',
  
  // Delimiters
  LPAREN = 'LPAREN',
  RPAREN = 'RPAREN',
  COLON = 'COLON',
  COMMA = 'COMMA',
  NEWLINE = 'NEWLINE',
  INDENT = 'INDENT',
  DEDENT = 'DEDENT',
  
  // Special
  EOF = 'EOF',
  COMMENT = 'COMMENT',
}

export interface Token {
  type: TokenType;
  value: string | number;
  line: number;
  column: number;
}

export class LexerError extends Error {
  constructor(
    message: string,
    public line: number,
    public column: number
  ) {
    super(`Line ${line}, Column ${column}: ${message}`);
    this.name = 'LexerError';
  }
}
