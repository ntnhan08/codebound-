import { LevelDefinition, Tile, Entity } from '../types';

const createGrid = (rows: string[]): Tile[][] => {
  return rows.map(row => 
    row.split('').map(char => {
      switch (char) {
        case '#': return { type: 'wall' };
        case '.': return { type: 'empty' };
        case 'S': return { type: 'start' };
        case 'T': return { type: 'target' };
        case 'W': return { type: 'switch' };
        case 'H': return { type: 'terminal' };
        default: return { type: 'empty' };
      }
    })
  );
};

const createEntity = (type: any, x: number, y: number, direction?: any): Entity => ({
  id: `${type}-${x}-${y}`,
  type,
  position: { x, y },
  direction: direction ?? 'east',
  health: type === 'enemy' ? 1 : undefined,
});

export const LEVEL_01: LevelDefinition = {
  id: 1,
  name: 'AWAKENING',
  description: 'UNIT-07 is lying on a charging platform. Move to the activation terminal.',
  environment: 'An abandoned underground laboratory.',
  story: 'Year 2189. AEGIS controls everything. You are operating from an underground resistance facility. UNIT-07 awaits your command.',
  objectives: [
    { type: 'reach_target', description: 'Reach the activation terminal' }
  ],
  grid: createGrid([
    '######',
    '#S...T#',
    '######',
  ]),
  entities: [
    createEntity('robot', 1, 1, 'east'),
  ],
  availableCommands: ['MOVE'],
  limits: { instructions: 10 },
  hints: [
    { title: 'Basic Movement', text: 'Use MOVE() to move UNIT-07 forward by one tile.' },
    { title: 'Goal', text: 'The target (T) is 4 tiles ahead. Write MOVE() four times.' },
    { title: 'Solution', text: 'Write:\nMOVE()\nMOVE()\nMOVE()\nMOVE()' },
  ],
  starterCode: '// Your program starts here\n\n',
};

export const LEVEL_02: LevelDefinition = {
  id: 2,
  name: 'FIRST STEPS',
  description: 'Navigate the maintenance corridor to reach the extraction point.',
  environment: 'Maintenance corridor.',
  objectives: [
    { type: 'reach_target', description: 'Reach the green extraction tile' }
  ],
  grid: createGrid([
    '#####',
    '#S..#',
    '###.#',
    '#T..#',
    '#####',
  ]),
  entities: [
    createEntity('robot', 1, 1, 'east'),
  ],
  availableCommands: ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'],
  limits: { instructions: 15 },
  hints: [
    { title: 'Turning', text: 'Use TURN_LEFT() or TURN_RIGHT() to change direction.' },
    { title: 'Path', text: 'Move forward, then turn to face the target below.' },
  ],
  starterCode: '// Navigate to the target\n\n',
};

export const LEVEL_03: LevelDefinition = {
  id: 3,
  name: 'THE GRID',
  description: 'Navigate around walls in the laboratory grid.',
  environment: 'Large laboratory grid.',
  objectives: [
    { type: 'reach_target', description: 'Reach the target tile' }
  ],
  grid: createGrid([
    '#######',
    '#S....#',
    '###.###',
    '#...T.#',
    '#######',
  ]),
  entities: [
    createEntity('robot', 1, 1, 'east'),
  ],
  availableCommands: ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'],
  limits: { instructions: 20 },
  hints: [
    { title: 'Multiple Steps', text: 'MOVE(3) moves forward 3 tiles in one command.' },
    { title: 'Optimization', text: 'Complete using fewer than 20 instructions.' },
  ],
  starterCode: '// Navigate the grid\n\n',
};

export const LEVEL_04: LevelDefinition = {
  id: 4,
  name: 'CLOSED DOOR',
  description: 'Find the floor switch and activate it to open the door.',
  environment: 'Security hallway.',
  objectives: [
    { type: 'reach_target', description: 'Activate the switch and reach the target' }
  ],
  grid: createGrid([
    '#######',
    '#S.W.T#',
    '#######',
  ]),
  entities: [
    createEntity('robot', 1, 1, 'east'),
  ],
  availableCommands: ['MOVE', 'TURN_LEFT', 'TURN_RIGHT', 'PUSH'],
  limits: { instructions: 15 },
  hints: [
    { title: 'Switch', text: 'The W tile is a floor switch. Use PUSH() to activate it.' },
    { title: 'Approach', text: 'Move to the switch, then push it.' },
  ],
  starterCode: '// Activate the switch\n\n',
};

export const LEVEL_05: LevelDefinition = {
  id: 5,
  name: 'LOOP',
  description: 'Travel around the circular maintenance tunnel.',
  environment: 'Circular maintenance tunnel.',
  objectives: [
    { type: 'reach_target', description: 'Complete the circle and reach the target' }
  ],
  grid: createGrid([
    '#######',
    '#.....#',
    '#.###.#',
    '#.T.S.#',
    '#######',
  ]),
  entities: [
    createEntity('robot', 4, 3, 'north'),
  ],
  availableCommands: ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'],
  limits: { instructions: 25 },
  hints: [
    { title: 'Repetition', text: 'You need to repeat the same pattern multiple times.' },
    { title: 'REPEAT', text: 'Use REPEAT 4: to repeat a block of code 4 times.' },
    { title: 'Pattern', text: 'Move forward and turn left, repeated 4 times completes a square.' },
  ],
  starterCode: '// Complete the circuit\n\n',
};

export const LEVEL_06: LevelDefinition = {
  id: 6,
  name: 'SENSOR',
  description: 'Navigate the dark room using sensors instead of memorizing the map.',
  environment: 'Dark industrial room.',
  objectives: [
    { type: 'reach_target', description: 'Use sensors to find the target' }
  ],
  grid: createGrid([
    '#######',
    '#S#...#',
    '###.###',
    '#...T.#',
    '#######',
  ]),
  entities: [
    createEntity('robot', 1, 1, 'east'),
  ],
  availableCommands: ['MOVE', 'TURN_LEFT', 'TURN_RIGHT', 'SCAN'],
  limits: { instructions: 30 },
  hints: [
    { title: 'Sensors', text: 'Use SCAN() to detect your surroundings.' },
    { title: 'WALL_AHEAD', text: 'WALL_AHEAD returns true if there is a wall in front of you.' },
  ],
  starterCode: '// Use sensors to navigate\n\n',
};

export const LEVEL_07: LevelDefinition = {
  id: 7,
  name: 'DECISION',
  description: 'Two branching corridors. Only one leads to the exit.',
  environment: 'Branching corridors.',
  objectives: [
    { type: 'reach_target', description: 'Choose the correct path' }
  ],
  grid: createGrid([
    '#######',
    '#S....#',
    '##.####',
    '#T#...#',
    '#######',
  ]),
  entities: [
    createEntity('robot', 1, 1, 'east'),
  ],
  availableCommands: ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'],
  limits: { instructions: 20 },
  hints: [
    { title: 'Conditions', text: 'Use IF WALL_AHEAD: to check for walls.' },
    { title: 'Decision', text: 'If there is a wall, turn. Otherwise, continue.' },
  ],
  starterCode: '// Choose the right path\n\n',
};

export const LEVEL_08: LevelDefinition = {
  id: 8,
  name: 'THE WATCHER',
  description: 'A surveillance drone scans the area. Avoid detection.',
  environment: 'Security checkpoint.',
  objectives: [
    { type: 'reach_target', description: 'Reach the target without being detected' }
  ],
  grid: createGrid([
    '#######',
    '#S.E..#',
    '#.###.#',
    '#...T.#',
    '#######',
  ]),
  entities: [
    createEntity('robot', 1, 1, 'east'),
    createEntity('enemy', 3, 1, 'west'),
  ],
  availableCommands: ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'],
  limits: { instructions: 25 },
  hints: [
    { title: 'Enemy Detection', text: 'ENEMY_AHEAD returns true if an enemy is in front of you.' },
    { title: 'Avoidance', text: 'Check for enemies before moving forward.' },
  ],
  starterCode: '// Avoid the watcher\n\n',
};

export const LEVEL_09: LevelDefinition = {
  id: 9,
  name: 'PATTERN',
  description: 'Navigate a repeating obstacle pattern in the warehouse.',
  environment: 'Large repeating warehouse.',
  objectives: [
    { type: 'reach_target', description: 'Navigate the pattern' }
  ],
  grid: createGrid([
    '#########',
    '#S.#.#.T#',
    '###.#.###',
    '#...#...#',
    '#########',
  ]),
  entities: [
    createEntity('robot', 1, 1, 'east'),
  ],
  availableCommands: ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'],
  limits: { instructions: 30 },
  hints: [
    { title: 'WHILE Loop', text: 'Use WHILE with a condition to repeat until done.' },
    { title: 'Pattern Recognition', text: 'The obstacles repeat. Find a pattern.' },
  ],
  starterCode: '// Navigate the pattern\n\n',
};

export const LEVEL_10: LevelDefinition = {
  id: 10,
  name: 'FIRST BREACH',
  description: 'Reach the terminal and execute a basic hack on the AEGIS security gate.',
  environment: 'AEGIS security gate.',
  story: 'UNIT-07 connects to the AEGIS network for the first time. A mysterious message appears: "WHO TAUGHT YOU TO CODE?"',
  objectives: [
    { type: 'hack_terminal', description: 'Hack the security terminal', count: 1 }
  ],
  grid: createGrid([
    '#######',
    '#S....#',
    '###.###',
    '#H..T.#',
    '#######',
  ]),
  entities: [
    createEntity('robot', 1, 1, 'east'),
  ],
  availableCommands: ['MOVE', 'TURN_LEFT', 'TURN_RIGHT', 'HACK'],
  limits: { instructions: 25 },
  hints: [
    { title: 'Hacking', text: 'Use HACK() when standing on a terminal (H).' },
    { title: 'Story', text: 'This is your first connection to AEGIS.' },
  ],
  starterCode: '// Breach the security gate\n\n',
};

export const LEVELS_ACT_I = [
  LEVEL_01,
  LEVEL_02,
  LEVEL_03,
  LEVEL_04,
  LEVEL_05,
  LEVEL_06,
  LEVEL_07,
  LEVEL_08,
  LEVEL_09,
  LEVEL_10,
];
