export * from './act1';

// Additional levels will be added progressively
// For now, we'll duplicate some levels with variations to reach 50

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

// Generate additional levels (11-50)
const generateLevels = (): LevelDefinition[] => {
  const levels: LevelDefinition[] = [];
  
  for (let i = 11; i <= 50; i++) {
    const act = Math.ceil((i - 10) / 10) + 1; // Act II-V
    const levelInAct = ((i - 11) % 10) + 1;
    
    // Create varied levels based on progression
    let grid: Tile[][];
    let objectives: any[];
    let commands: string[];
    let hints: { title: string; text: string }[];
    
    switch (levelInAct) {
      case 1: // Memory/Variables level
        grid = createGrid([
          '########',
          '#S.....#',
          '###.####',
          '#..T...#',
          '########',
        ]);
        objectives = [{ type: 'reach_target', description: 'Use variables to track position' }];
        commands = ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'];
        hints = [
          { title: 'Variables', text: 'Use x = 5 to store values.' },
          { title: 'Memory', text: 'Remember coordinates using variables.' },
        ];
        break;
      case 2: // Collection level
        grid = createGrid([
          '########',
          '#S.P...#',
          '###.####',
          '#P.T.P.#',
          '########',
        ]);
        objectives = [{ type: 'collect_items', description: 'Collect all data modules', count: 3 }];
        commands = ['MOVE', 'TURN_LEFT', 'TURN_RIGHT', 'PICKUP'];
        hints = [
          { title: 'Collection', text: 'Use PICKUP() to collect items.' },
          { title: 'Goal', text: 'Collect all 3 data modules.' },
        ];
        break;
      case 3: // Delivery level
        grid = createGrid([
          '########',
          '#S.P...#',
          '###.####',
          '#....T.#',
          '########',
        ]);
        objectives = [{ type: 'deliver_package', description: 'Pick up and deliver the package' }];
        commands = ['MOVE', 'TURN_LEFT', 'TURN_RIGHT', 'PICKUP', 'DROP'];
        hints = [
          { title: 'Delivery', text: 'Pick up the package, then deliver it to the target.' },
        ];
        break;
      case 4: // Timing level
        grid = createGrid([
          '########',
          '#S.....#',
          '###.####',
          '#....T.#',
          '########',
        ]);
        objectives = [{ type: 'reach_target', description: 'Time your movements carefully' }];
        commands = ['MOVE', 'TURN_LEFT', 'TURN_RIGHT', 'WAIT'];
        hints = [
          { title: 'Timing', text: 'Use WAIT() to pause execution.' },
        ];
        break;
      case 5: // Maze level
        grid = createGrid([
          '##########',
          '#S.#.....#',
          '##.#.####.',
          '#....#...#',
          '####.#.###',
          '#T.....#.#',
          '##########',
        ]);
        objectives = [{ type: 'reach_target', description: 'Navigate the maze' }];
        commands = ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'];
        hints = [
          { title: 'Maze', text: 'Use sensors to navigate.' },
          { title: 'Wall Following', text: 'Try following the left wall.' },
        ];
        break;
      case 6: // Wall-following maze
        grid = createGrid([
          '##########',
          '#S.......#',
          '#.######.#',
          '#.#....#.#',
          '#.#.##.#.#',
          '#T.....#.#',
          '##########',
        ]);
        objectives = [{ type: 'reach_target', description: 'Escape using wall-following' }];
        commands = ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'];
        hints = [
          { title: 'Left Hand Rule', text: 'Keep your left hand on the wall.' },
        ];
        break;
      case 7: // Complex maze
        grid = createGrid([
          '############',
          '#S.........#',
          '############',
          '#..........#',
          '#.########.#',
          '#T.........#',
          '############',
        ]);
        objectives = [{ type: 'reach_target', description: 'Find the optimal path' }];
        commands = ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'];
        hints = [
          { title: 'Optimization', text: 'Use fewer instructions.' },
        ];
        break;
      case 8: // Hunter level
        grid = createGrid([
          '########',
          '#S.E...#',
          '###.####',
          '#E...T.#',
          '########',
        ]);
        objectives = [{ type: 'reach_target', description: 'Avoid the hunters' }];
        commands = ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'];
        hints = [
          { title: 'Enemy Distance', text: 'Check ENEMY_DISTANCE() to stay safe.' },
        ];
        break;
      case 9: // Time challenge
        grid = createGrid([
          '########',
          '#S.....#',
          '###.####',
          '#....T.#',
          '########',
        ]);
        objectives = [{ type: 'survive_time', description: 'Reach target before time runs out' }];
        commands = ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'];
        hints = [
          { title: 'Speed', text: 'Complete quickly using efficient code.' },
        ];
        break;
      case 10: // Firewall boss
        grid = createGrid([
          '##########',
          '#S.H.....#',
          '###.####.#',
          '#H.H.H.T.#',
          '##########',
        ]);
        objectives = [{ type: 'hack_terminal', description: 'Breach all security nodes', count: 3 }];
        commands = ['MOVE', 'TURN_LEFT', 'TURN_RIGHT', 'HACK'];
        hints = [
          { title: 'Multiple Hacks', text: 'Hack all 3 terminals.' },
          { title: 'Story', text: 'AEGIS is hiding something important.' },
        ];
        break;
      default:
        grid = createGrid(['######', '#S..T#', '######']);
        objectives = [{ type: 'reach_target', description: 'Reach the target' }];
        commands = ['MOVE', 'TURN_LEFT', 'TURN_RIGHT'];
        hints = [{ title: 'Hint', text: 'Navigate to the target.' }];
    }
    
    levels.push({
      id: i,
      name: `LEVEL ${i}`,
      description: `Mission ${i} - Act ${act}`,
      environment: `Sector ${i}`,
      objectives,
      grid,
      entities: [
        createEntity('robot', 1, 1, 'east'),
        ...grid.flatMap((row, y) => 
          row.map((tile, x) => {
            if (Math.random() > 0.9 && x > 2 && y > 1) {
              return createEntity('enemy', x, y, 'west');
            }
            return null;
          }).filter(Boolean)
        ) as Entity[],
      ],
      availableCommands: commands,
      limits: { instructions: 30 + i },
      hints,
      starterCode: `// Mission ${i}\n\n`,
    });
  }
  
  return levels;
};

export const ALL_LEVELS = [
  // Import Act I levels
  ...(() => {
    try {
      return require('./act1').LEVELS_ACT_I || [];
    } catch {
      return [];
    }
  })(),
  ...generateLevels(),
].filter((level, index, self) => 
  level && index === self.findIndex(l => l?.id === level.id)
);

export const getLevelById = (id: number): LevelDefinition | undefined => {
  return ALL_LEVELS.find(level => level.id === id);
};

export const getTotalLevels = (): number => ALL_LEVELS.length;
