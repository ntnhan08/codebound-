import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LevelDefinition } from '../game/types';

interface GameState {
  currentView: 'menu' | 'campaign' | 'sandbox' | 'codex' | 'achievements' | 'settings' | 'level';
  currentLevelId: number | null;
  unlockedLevels: number[];
  completedLevels: { id: number; stars: number; instructions: number; cpu: number; energy: number }[];
  settings: {
    musicVolume: number;
    sfxVolume: number;
    masterVolume: number;
    executionSpeed: number;
    reducedMotion: boolean;
    highContrast: boolean;
    textSize: 'small' | 'medium' | 'large';
    showHints: boolean;
  };
  achievements: string[];
}

interface GameActions {
  setCurrentView: (view: GameState['currentView']) => void;
  setCurrentLevelId: (id: number | null) => void;
  unlockLevel: (id: number) => void;
  completeLevel: (id: number, stars: number, instructions: number, cpu: number, energy: number) => void;
  updateSetting: <K extends keyof GameState['settings']>(key: K, value: GameState['settings'][K]) => void;
  unlockAchievement: (id: string) => void;
  resetProgress: () => void;
}

const initialState: GameState = {
  currentView: 'menu',
  currentLevelId: null,
  unlockedLevels: [1],
  completedLevels: [],
  settings: {
    musicVolume: 0.5,
    sfxVolume: 0.5,
    masterVolume: 1,
    executionSpeed: 1,
    reducedMotion: false,
    highContrast: false,
    textSize: 'medium',
    showHints: true,
  },
  achievements: [],
};

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      setCurrentView: (view) => set({ currentView: view }),
      
      setCurrentLevelId: (id) => set({ currentLevelId: id }),
      
      unlockLevel: (id) => {
        const { unlockedLevels } = get();
        if (!unlockedLevels.includes(id)) {
          set({ unlockedLevels: [...unlockedLevels, id].sort((a, b) => a - b) });
        }
      },
      
      completeLevel: (id, stars, instructions, cpu, energy) => {
        const { completedLevels } = get();
        const existingIndex = completedLevels.findIndex(l => l.id === id);
        
        if (existingIndex >= 0) {
          const updated = [...completedLevels];
          updated[existingIndex] = { id, stars: Math.max(stars, updated[existingIndex].stars), instructions, cpu, energy };
          set({ completedLevels: updated });
        } else {
          set({ completedLevels: [...completedLevels, { id, stars, instructions, cpu, energy }] });
        }
      },
      
      updateSetting: (key, value) => {
        set((state) => ({
          settings: {
            ...state.settings,
            [key]: value,
          },
        }));
      },
      
      unlockAchievement: (id) => {
        const { achievements } = get();
        if (!achievements.includes(id)) {
          set({ achievements: [...achievements, id] });
        }
      },
      
      resetProgress: () => {
        set({
          unlockedLevels: [1],
          completedLevels: [],
          achievements: [],
        });
      },
    }),
    {
      name: 'codebreak-save',
    }
  )
);
