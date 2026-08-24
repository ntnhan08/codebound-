import { GameWorld } from './world';
import { RuntimeEnvironment } from '../ncl/runtime/environment';
import { Position, Direction, Entity } from '../types';

export class GameEnvironment implements RuntimeEnvironment {
  private world: GameWorld;
  private variables: Map<string, any> = new Map();
  private functions: Map<string, any[]> = new Map();
  private onActionCallback?: (action: string, data?: any) => void;

  constructor(world: GameWorld) {
    this.world = world;
  }

  setOnAction(callback: (action: string, data?: any) => void): void {
    this.onActionCallback = callback;
  }

  private notify(action: string, data?: any): void {
    if (this.onActionCallback) {
      this.onActionCallback(action, data);
    }
  }

  async move(steps: number): Promise<void> {
    await this.world.moveRobot(steps);
    this.notify('move', { steps });
  }

  async turnLeft(): Promise<void> {
    this.world.turnLeft();
    this.notify('turnLeft');
  }

  async turnRight(): Promise<void> {
    this.world.turnRight();
    this.notify('turnRight');
  }

  async wait(): Promise<void> {
    this.notify('wait');
  }

  async pickup(): Promise<void> {
    const success = this.world.pickup();
    this.notify('pickup', { success });
  }

  async drop(): Promise<void> {
    const success = this.world.drop();
    this.notify('drop', { success });
  }

  async push(): Promise<void> {
    const success = this.world.push();
    this.notify('push', { success });
  }

  async pull(): Promise<void> {
    this.notify('pull');
  }

  async scan(): Promise<void> {
    this.world.scan();
    this.notify('scan');
  }

  async attack(): Promise<void> {
    const success = this.world.attack();
    this.notify('attack', { success });
  }

  async shield(): Promise<void> {
    this.notify('shield');
  }

  async hack(): Promise<void> {
    const success = this.world.hack();
    this.notify('hack', { success });
  }

  async deployDrone(): Promise<void> {
    this.notify('deployDrone');
  }

  async wallAhead(): Promise<boolean> {
    const robot = this.world.getRobot();
    if (!robot) return false;
    return this.world.isWallAhead(robot);
  }

  async enemyAhead(): Promise<boolean> {
    const robot = this.world.getRobot();
    if (!robot) return false;
    return this.world.isEnemyAhead(robot);
  }

  async targetVisible(): Promise<boolean> {
    const robot = this.world.getRobot();
    if (!robot) return false;
    return this.world.isTargetVisible(robot);
  }

  setVariable(name: string, value: any): void {
    this.variables.set(name, value);
  }

  getVariable(name: string): any {
    return this.variables.get(name) ?? 0;
  }

  setFunction(name: string, body: any[]): void {
    this.functions.set(name, body);
  }

  getFunction(name: string): any[] | null {
    return this.functions.get(name) ?? null;
  }
}
