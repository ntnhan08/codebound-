export type TileType = 'empty' | 'wall' | 'start' | 'target' | 'switch' | 'terminal' | 'conveyor';

export interface Position {
  x: number;
  y: number;
}

export interface Tile {
  type: TileType;
  activated?: boolean;
  conveyorDirection?: Position;
}

export interface Entity {
  id: string;
  type: EntityType;
  position: Position;
  direction: Direction;
  health?: number;
  energy?: number;
  active?: boolean;
}

export type EntityType = 'robot' | 'enemy' | 'drone' | 'package' | 'data_module';
export type Direction = 'north' | 'east' | 'south' | 'west';

export interface LevelDefinition {
  id: number;
  name: string;
  description: string;
  environment: string;
  story?: string;
  objectives: Objective[];
  grid: Tile[][];
  entities: EntityDefinition[];
  availableCommands: string[];
  limits: ResourceLimits;
  hints: Hint[];
  starterCode?: string;
}

export interface Objective {
  type: ObjectiveType;
  description: string;
  targetId?: string;
  targetPosition?: Position;
  count?: number;
}

export type ObjectiveType = 'reach_target' | 'collect_items' | 'deliver_package' | 'hack_terminal' | 'defeat_enemies' | 'survive_time';

export interface EntityDefinition {
  id: string;
  type: EntityType;
  x: number;
  y: number;
  direction?: Direction;
  health?: number;
  energy?: number;
  pattern?: MovementPattern;
}

export interface MovementPattern {
  type: 'patrol' | 'chase' | 'stationary';
  waypoints?: Position[];
}

export interface ResourceLimits {
  cpu?: number;
  memory?: number;
  instructions?: number;
  time?: number;
  energy?: number;
}

export interface Hint {
  title: string;
  text: string;
}

export const DIRECTION_OFFSETS: Record<Direction, Position> = {
  north: { x: 0, y: -1 },
  east: { x: 1, y: 0 },
  south: { x: 0, y: 1 },
  west: { x: -1, y: 0 },
};

export function getOppositeDirection(dir: Direction): Direction {
  switch (dir) {
    case 'north': return 'south';
    case 'east': return 'west';
    case 'south': return 'north';
    case 'west': return 'east';
  }
}

export function getNextPosition(pos: Position, dir: Direction): Position {
  const offset = DIRECTION_OFFSETS[dir];
  return {
    x: pos.x + offset.x,
    y: pos.y + offset.y,
  };
}
