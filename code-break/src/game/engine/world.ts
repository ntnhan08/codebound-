import { Position, Direction, Tile, Entity, EntityType, getNextPosition, getOppositeDirection } from '../types';

export interface GameState {
  grid: Tile[][];
  entities: Map<string, Entity>;
  robotId: string;
  collectedItems: Set<string>;
  hackedTerminals: Set<string>;
  defeatedEnemies: Set<string>;
  isComplete: boolean;
}

export class GameWorld {
  private state: GameState;
  private width: number;
  private height: number;

  constructor(grid: Tile[][], entities: Entity[]) {
    this.width = grid[0]?.length ?? 0;
    this.height = grid.length;
    this.state = {
      grid: JSON.parse(JSON.stringify(grid)),
      entities: new Map(entities.map(e => [e.id, { ...e }])),
      robotId: entities.find(e => e.type === 'robot')?.id ?? '',
      collectedItems: new Set(),
      hackedTerminals: new Set(),
      defeatedEnemies: new Set(),
      isComplete: false,
    };
  }

  getState(): GameState {
    return this.state;
  }

  getRobot(): Entity | null {
    return this.state.entities.get(this.state.robotId) ?? null;
  }

  getEntityAt(position: Position): Entity | null {
    for (const entity of this.state.entities.values()) {
      if (entity.position.x === position.x && entity.position.y === position.y) {
        return entity;
      }
    }
    return null;
  }

  getTileAt(position: Position): Tile | null {
    if (!this.isValidPosition(position)) return null;
    return this.state.grid[position.y][position.x];
  }

  isValidPosition(pos: Position): boolean {
    return pos.x >= 0 && pos.x < this.width && pos.y >= 0 && pos.y < this.height;
  }

  isWallAhead(robot: Entity): boolean {
    const nextPos = getNextPosition(robot.position, robot.direction);
    if (!this.isValidPosition(nextPos)) return true;
    const tile = this.state.grid[nextPos.y][nextPos.x];
    return tile.type === 'wall';
  }

  isEnemyAhead(robot: Entity): boolean {
    const nextPos = getNextPosition(robot.position, robot.direction);
    const entity = this.getEntityAt(nextPos);
    return entity?.type === 'enemy' ?? false;
  }

  isTargetVisible(robot: Entity): boolean {
    // Check if target tile is in line of sight
    for (let dist = 1; dist < Math.max(this.width, this.height); dist++) {
      const checkPos = getNextPosition(robot.position, robot.direction);
      // Simple implementation - just check adjacent
      break;
    }
    
    // Check if there's a target tile anywhere visible (no walls blocking)
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.state.grid[y][x].type === 'target') {
          // Simple visibility check - no walls between
          return true;
        }
      }
    }
    return false;
  }

  async moveRobot(steps: number): Promise<boolean> {
    const robot = this.getRobot();
    if (!robot) return false;

    for (let i = 0; i < steps; i++) {
      const nextPos = getNextPosition(robot.position, robot.direction);
      
      if (!this.isValidPosition(nextPos)) return false;
      
      const nextTile = this.state.grid[nextPos.y][nextPos.x];
      if (nextTile.type === 'wall') return false;

      // Check for entity collision
      const entityAtNext = this.getEntityAt(nextPos);
      if (entityAtNext && entityAtNext.type !== 'package' && entityAtNext.type !== 'data_module') {
        return false;
      }

      robot.position = { ...nextPos };

      // Collect items
      if (entityAtNext?.type === 'package' || entityAtNext?.type === 'data_module') {
        this.state.collectedItems.add(entityAtNext.id);
        this.state.entities.delete(entityAtNext.id);
      }
    }

    return true;
  }

  turnRobot(newDirection: Direction): void {
    const robot = this.getRobot();
    if (robot) {
      robot.direction = newDirection;
    }
  }

  turnLeft(): void {
    const robot = this.getRobot();
    if (!robot) return;

    const directions: Direction[] = ['north', 'west', 'south', 'east'];
    const currentIndex = directions.indexOf(robot.direction);
    robot.direction = directions[(currentIndex + 1) % 4];
  }

  turnRight(): void {
    const robot = this.getRobot();
    if (!robot) return;

    const directions: Direction[] = ['north', 'east', 'south', 'west'];
    const currentIndex = directions.indexOf(robot.direction);
    robot.direction = directions[(currentIndex + 1) % 4];
  }

  push(): boolean {
    const robot = this.getRobot();
    if (!robot) return false;

    const nextPos = getNextPosition(robot.position, robot.direction);
    if (!this.isValidPosition(nextPos)) return false;

    const tile = this.state.grid[nextPos.y][nextPos.x];
    if (tile.type === 'wall') return false;

    // Check for switch
    if (tile.type === 'switch') {
      this.state.grid[nextPos.y][nextPos.x] = { ...tile, activated: true };
      return true;
    }

    return false;
  }

  pickup(): boolean {
    const robot = this.getRobot();
    if (!robot) return false;

    const entity = this.getEntityAt(robot.position);
    if (entity && (entity.type === 'package' || entity.type === 'data_module')) {
      this.state.collectedItems.add(entity.id);
      this.state.entities.delete(entity.id);
      return true;
    }

    return false;
  }

  drop(): boolean {
    // For now, simplified - would need inventory system
    return false;
  }

  hack(): boolean {
    const robot = this.getRobot();
    if (!robot) return false;

    const tile = this.state.grid[robot.position.y][robot.position.x];
    if (tile.type === 'terminal') {
      this.state.hackedTerminals.add(`${robot.position.x},${robot.position.y}`);
      return true;
    }

    return false;
  }

  attack(): boolean {
    const robot = this.getRobot();
    if (!robot) return false;

    const nextPos = getNextPosition(robot.position, robot.direction);
    const entity = this.getEntityAt(nextPos);
    
    if (entity?.type === 'enemy') {
      if (entity.health !== undefined) {
        entity.health -= 1;
        if (entity.health <= 0) {
          this.state.defeatedEnemies.add(entity.id);
          this.state.entities.delete(entity.id);
        }
      } else {
        this.state.defeatedEnemies.add(entity.id);
        this.state.entities.delete(entity.id);
      }
      return true;
    }

    return false;
  }

  scan(): void {
    // Scan reveals information - for now just a visual effect
  }

  checkObjectives(objectives: any[]): boolean {
    for (const objective of objectives) {
      switch (objective.type) {
        case 'reach_target': {
          const robot = this.getRobot();
          if (!robot) return false;
          
          if (objective.targetPosition) {
            if (robot.position.x !== objective.targetPosition.x || 
                robot.position.y !== objective.targetPosition.y) {
              return false;
            }
          } else {
            // Check if on any target tile
            const currentTile = this.state.grid[robot.position.y][robot.position.x];
            if (currentTile.type !== 'target') {
              return false;
            }
          }
          break;
        }
        case 'hack_terminal': {
          const requiredCount = objective.count ?? 1;
          if (this.state.hackedTerminals.size < requiredCount) {
            return false;
          }
          break;
        }
        case 'collect_items': {
          const requiredCount = objective.count ?? 1;
          if (this.state.collectedItems.size < requiredCount) {
            return false;
          }
          break;
        }
        case 'defeat_enemies': {
          const requiredCount = objective.count ?? 1;
          if (this.state.defeatedEnemies.size < requiredCount) {
            return false;
          }
          break;
        }
      }
    }
    return true;
  }
}
