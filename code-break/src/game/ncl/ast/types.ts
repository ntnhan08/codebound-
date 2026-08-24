import { TokenType } from '../lexer/types';

export type ASTNode =
  | ProgramNode
  | MoveNode
  | TurnLeftNode
  | TurnRightNode
  | WaitNode
  | PickupNode
  | DropNode
  | PushNode
  | PullNode
  | ScanNode
  | AttackNode
  | ShieldNode
  | HackNode
  | DeployDroneNode
  | IfNode
  | WhileNode
  | RepeatNode
  | FunctionDefNode
  | FunctionCallNode
  | AssignmentNode
  | VariableNode
  | NumberNode
  | BinaryOpNode
  | ConditionNode;

export interface ProgramNode {
  type: 'Program';
  body: ASTNode[];
}

export interface MoveNode {
  type: 'Move';
  steps?: ASTNode;
  line: number;
}

export interface TurnLeftNode {
  type: 'TurnLeft';
  line: number;
}

export interface TurnRightNode {
  type: 'TurnRight';
  line: number;
}

export interface WaitNode {
  type: 'Wait';
  line: number;
}

export interface PickupNode {
  type: 'Pickup';
  line: number;
}

export interface DropNode {
  type: 'Drop';
  line: number;
}

export interface PushNode {
  type: 'Push';
  line: number;
}

export interface PullNode {
  type: 'Pull';
  line: number;
}

export interface ScanNode {
  type: 'Scan';
  line: number;
}

export interface AttackNode {
  type: 'Attack';
  line: number;
}

export interface ShieldNode {
  type: 'Shield';
  line: number;
}

export interface HackNode {
  type: 'Hack';
  line: number;
}

export interface DeployDroneNode {
  type: 'DeployDrone';
  line: number;
}

export interface IfNode {
  type: 'If';
  condition: ASTNode;
  thenBlock: ASTNode[];
  elseBlock?: ASTNode[];
  line: number;
}

export interface WhileNode {
  type: 'While';
  condition: ASTNode;
  body: ASTNode[];
  line: number;
}

export interface RepeatNode {
  type: 'Repeat';
  count: ASTNode;
  body: ASTNode[];
  line: number;
}

export interface FunctionDefNode {
  type: 'FunctionDef';
  name: string;
  body: ASTNode[];
  line: number;
}

export interface FunctionCallNode {
  type: 'FunctionCall';
  name: string;
  args?: ASTNode[];
  line: number;
}

export interface AssignmentNode {
  type: 'Assignment';
  name: string;
  value: ASTNode;
  line: number;
}

export interface VariableNode {
  type: 'Variable';
  name: string;
  line: number;
}

export interface NumberNode {
  type: 'Number';
  value: number;
  line: number;
}

export interface BinaryOpNode {
  type: 'BinaryOp';
  operator: string;
  left: ASTNode;
  right: ASTNode;
  line: number;
}

export interface ConditionNode {
  type: 'Condition';
  conditionType: string;
  line: number;
}
