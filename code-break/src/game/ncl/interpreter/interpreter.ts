import { ASTNode, ProgramNode } from './types';
import { RuntimeEnvironment } from '../runtime/environment';
import { RuntimeError } from '../errors/errors';

export interface ExecutionResult {
  success: boolean;
  error?: string;
  instructionsExecuted: number;
}

export class Interpreter {
  private env: RuntimeEnvironment;
  private currentNode: ASTNode | null = null;
  private instructionsExecuted: number = 0;
  private maxInstructions: number = 1000;
  private maxLoopIterations: number = 10000;
  private loopIterations: number = 0;
  private isRunning: boolean = false;
  private onInstructionExecute?: (node: ASTNode) => void;
  private shouldStop: boolean = false;

  constructor(env: RuntimeEnvironment) {
    this.env = env;
  }

  setOnInstructionExecute(callback: (node: ASTNode) => void): void {
    this.onInstructionExecute = callback;
  }

  setLimits(maxInstructions: number, maxLoopIterations: number): void {
    this.maxInstructions = maxInstructions;
    this.maxLoopIterations = maxLoopIterations;
  }

  async execute(program: ProgramNode): Promise<ExecutionResult> {
    this.isRunning = true;
    this.shouldStop = false;
    this.instructionsExecuted = 0;
    this.loopIterations = 0;

    try {
      // First, register all function definitions
      this.registerFunctions(program);

      // Then execute the main body
      for (const node of program.body) {
        if (this.shouldStop) break;
        if (node.type !== 'FunctionDef') {
          await this.executeNode(node);
        }
      }

      return {
        success: true,
        instructionsExecuted: this.instructionsExecuted,
      };
    } catch (error) {
      if (error instanceof RuntimeError) {
        return {
          success: false,
          error: error.message,
          instructionsExecuted: this.instructionsExecuted,
        };
      }
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        instructionsExecuted: this.instructionsExecuted,
      };
    } finally {
      this.isRunning = false;
    }
  }

  stop(): void {
    this.shouldStop = true;
  }

  private registerFunctions(program: ProgramNode): void {
    for (const node of program.body) {
      if (node.type === 'FunctionDef') {
        this.env.setFunction(node.name, node.body);
      }
    }
  }

  private async executeNode(node: ASTNode): Promise<void> {
    if (this.shouldStop) return;
    if (this.instructionsExecuted >= this.maxInstructions) {
      throw new RuntimeError('E008', 'Instruction limit exceeded', node.line || 0);
    }
    if (this.loopIterations >= this.maxLoopIterations) {
      throw new RuntimeError('E007', 'Possible infinite loop detected', node.line || 0);
    }

    this.currentNode = node;
    if (this.onInstructionExecute) {
      this.onInstructionExecute(node);
    }

    switch (node.type) {
      case 'Move':
        await this.executeMove(node);
        break;
      case 'TurnLeft':
        await this.executeTurnLeft(node);
        break;
      case 'TurnRight':
        await this.executeTurnRight(node);
        break;
      case 'Wait':
        await this.executeWait(node);
        break;
      case 'Pickup':
        await this.executePickup(node);
        break;
      case 'Drop':
        await this.executeDrop(node);
        break;
      case 'Push':
        await this.executePush(node);
        break;
      case 'Pull':
        await this.executePull(node);
        break;
      case 'Scan':
        await this.executeScan(node);
        break;
      case 'Attack':
        await this.executeAttack(node);
        break;
      case 'Shield':
        await this.executeShield(node);
        break;
      case 'Hack':
        await this.executeHack(node);
        break;
      case 'DeployDrone':
        await this.executeDeployDrone(node);
        break;
      case 'If':
        await this.executeIf(node);
        break;
      case 'While':
        await this.executeWhile(node);
        break;
      case 'Repeat':
        await this.executeRepeat(node);
        break;
      case 'Assignment':
        await this.executeAssignment(node);
        break;
      case 'FunctionCall':
        await this.executeFunctionCall(node);
        break;
    }

    this.instructionsExecuted++;
  }

  private async executeMove(node: ASTNode & { steps?: ASTNode }): Promise<void> {
    let steps = 1;
    if (node.steps) {
      const value = await this.evaluateExpression(node.steps);
      steps = typeof value === 'number' ? Math.floor(value) : 1;
    }
    await this.env.move(steps);
  }

  private async executeTurnLeft(node: ASTNode): Promise<void> {
    await this.env.turnLeft();
  }

  private async executeTurnRight(node: ASTNode): Promise<void> {
    await this.env.turnRight();
  }

  private async executeWait(node: ASTNode): Promise<void> {
    await this.env.wait();
  }

  private async executePickup(node: ASTNode): Promise<void> {
    await this.env.pickup();
  }

  private async executeDrop(node: ASTNode): Promise<void> {
    await this.env.drop();
  }

  private async executePush(node: ASTNode): Promise<void> {
    await this.env.push();
  }

  private async executePull(node: ASTNode): Promise<void> {
    await this.env.pull();
  }

  private async executeScan(node: ASTNode): Promise<void> {
    await this.env.scan();
  }

  private async executeAttack(node: ASTNode): Promise<void> {
    await this.env.attack();
  }

  private async executeShield(node: ASTNode): Promise<void> {
    await this.env.shield();
  }

  private async executeHack(node: ASTNode): Promise<void> {
    await this.env.hack();
  }

  private async executeDeployDrone(node: ASTNode): Promise<void> {
    await this.env.deployDrone();
  }

  private async executeIf(node: ASTNode & { condition: ASTNode; thenBlock: ASTNode[]; elseBlock?: ASTNode[] }): Promise<void> {
    const conditionValue = await this.evaluateExpression(node.condition);
    
    if (conditionValue) {
      for (const stmt of node.thenBlock) {
        await this.executeNode(stmt);
      }
    } else if (node.elseBlock) {
      for (const stmt of node.elseBlock) {
        await this.executeNode(stmt);
      }
    }
  }

  private async executeWhile(node: ASTNode & { condition: ASTNode; body: ASTNode[] }): Promise<void> {
    while (!this.shouldStop) {
      this.loopIterations++;
      const conditionValue = await this.evaluateExpression(node.condition);
      if (!conditionValue) break;
      
      for (const stmt of node.body) {
        await this.executeNode(stmt);
      }
    }
  }

  private async executeRepeat(node: ASTNode & { count: ASTNode; body: ASTNode[] }): Promise<void> {
    const countValue = await this.evaluateExpression(node.count);
    const count = typeof countValue === 'number' ? Math.floor(countValue) : 0;
    
    for (let i = 0; i < count && !this.shouldStop; i++) {
      this.loopIterations++;
      for (const stmt of node.body) {
        await this.executeNode(stmt);
      }
    }
  }

  private async executeAssignment(node: ASTNode & { name: string; value: ASTNode }): Promise<void> {
    const value = await this.evaluateExpression(node.value);
    this.env.setVariable(node.name, value);
  }

  private async executeFunctionCall(node: ASTNode & { name: string; args?: ASTNode[] }): Promise<void> {
    const funcBody = this.env.getFunction(node.name);
    if (!funcBody) {
      throw new RuntimeError('E010', `Unknown function: ${node.name}`, node.line);
    }
    
    for (const stmt of funcBody) {
      await this.executeNode(stmt);
    }
  }

  private async evaluateExpression(expr: ASTNode): Promise<any> {
    switch (expr.type) {
      case 'Number':
        return expr.value;
      case 'Variable':
        return this.env.getVariable(expr.name);
      case 'Condition':
        return await this.evaluateCondition(expr.conditionType);
      case 'BinaryOp':
        return await this.evaluateBinaryOp(expr);
      default:
        return false;
    }
  }

  private async evaluateCondition(conditionType: string): Promise<boolean> {
    switch (conditionType) {
      case 'WALL_AHEAD':
        return await this.env.wallAhead();
      case 'ENEMY_AHEAD':
        return await this.env.enemyAhead();
      case 'TARGET_VISIBLE':
        return await this.env.targetVisible();
      case 'TRUE':
        return true;
      case 'FALSE':
        return false;
      default:
        return false;
    }
  }

  private async evaluateBinaryOp(node: ASTNode & { operator: string; left: ASTNode; right: ASTNode }): Promise<any> {
    const left = await this.evaluateExpression(node.left);
    const right = await this.evaluateExpression(node.right);

    switch (node.operator) {
      case '+': return left + right;
      case '-': return left - right;
      case '*': return left * right;
      case '/': return left / right;
      case '==': return left === right;
      case '!=': return left !== right;
      case '<': return left < right;
      case '>': return left > right;
      default: return false;
    }
  }
}
