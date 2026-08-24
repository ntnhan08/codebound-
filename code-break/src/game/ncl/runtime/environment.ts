export interface RuntimeEnvironment {
  // Movement
  move(steps: number): Promise<void>;
  turnLeft(): Promise<void>;
  turnRight(): Promise<void>;
  wait(): Promise<void>;

  // Interaction
  pickup(): Promise<void>;
  drop(): Promise<void>;
  push(): Promise<void>;
  pull(): Promise<void>;

  // Sensors & Combat
  scan(): Promise<void>;
  attack(): Promise<void>;
  shield(): Promise<void>;
  hack(): Promise<void>;
  deployDrone(): Promise<void>;

  // Conditions
  wallAhead(): Promise<boolean>;
  enemyAhead(): Promise<boolean>;
  targetVisible(): Promise<boolean>;

  // Variables & Functions
  setVariable(name: string, value: any): void;
  getVariable(name: string): any;
  setFunction(name: string, body: any[]): void;
  getFunction(name: string): any[] | null;
}

export class DefaultRuntimeEnvironment implements RuntimeEnvironment {
  private variables: Map<string, any> = new Map();
  private functions: Map<string, any[]> = new Map();

  async move(steps: number): Promise<void> {}
  async turnLeft(): Promise<void> {}
  async turnRight(): Promise<void> {}
  async wait(): Promise<void> {}
  async pickup(): Promise<void> {}
  async drop(): Promise<void> {}
  async push(): Promise<void> {}
  async pull(): Promise<void> {}
  async scan(): Promise<void> {}
  async attack(): Promise<void> {}
  async shield(): Promise<void> {}
  async hack(): Promise<void> {}
  async deployDrone(): Promise<void> {}
  async wallAhead(): Promise<boolean> { return false; }
  async enemyAhead(): Promise<boolean> { return false; }
  async targetVisible(): Promise<boolean> { return false; }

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
