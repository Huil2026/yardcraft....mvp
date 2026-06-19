import { create } from 'zustand';
import { ScreenState, MaterialType, YardNode, Mission, Person, GameSettings, MaterialInfo } from '../types';
import { INITIAL_YARD_NODES, INITIAL_MISSIONS, INITIAL_PEOPLE, MATERIALS_CATALOG } from '../data/gameData';

interface GameState {
  // Screen state
  currentScreen: ScreenState;
  setScreen: (screen: ScreenState) => void;

  // Active Player position tracking for top-down real-time maps
  playerPosition: { x: number; z: number };
  setPlayerPosition: (x: number, z: number) => void;

  // General Resources
  coins: number;
  happiness: number; // 0 to 100%
  level: number;
  exp: number;
  expToNextLevel: number;
  
  // Material Counts in Inventory (matches image perfectly)
  materials: Record<MaterialType, number>;
  
  // Dynamic World Nodes
  yardNodes: YardNode[];
  
  // Dynamic Quest System
  missions: Mission[];
  activeMissionId: string | null;
  selectMission: (id: string | null) => void;
  abandonMission: () => void;
  completeMission: (missionId: string) => void;
  
  // People / NPCs
  people: Person[];
  improveNPCHappiness: (npcId: string, amount: number) => void;

  // Construction State
  repairingNodeId: string | null;
  repairProgress: number; // 0 to 100
  startRepair: (nodeId: string, missionId: string) => boolean;
  tickRepair: (amount: number) => void;
  finishRepair: () => void;

  // Shop & Economy
  buyMaterial: (id: MaterialType, amount: number) => boolean;
  sellMaterial: (id: MaterialType, amount: number) => boolean;
  addFreeBonusCoins: () => void; // Help players demo easily
  addFreeBonusMaterials: () => void; // Ensure they can bypass material limits if needed

  // Settings
  settings: GameSettings;
  updateSettings: (settings: Partial<GameSettings>) => void;

  // Notifications / Telegraph
  notification: { message: string; type: 'success' | 'info' | 'warning' } | null;
  triggerNotification: (message: string, type?: 'success' | 'info' | 'warning') => void;
  dismissNotification: () => void;

  // Reset helper
  resetGame: () => void;
}

const STORAGE_KEY = 'yardcraft_mvp_save_v2';

const STARTING_MATERIALS: Record<MaterialType, number> = {
  lumber: 230,
  cement: 150,
  concrete_blocks: 320,
  zinc: 180,
  sand: 275,
  stone: 190,
  water_drum: 120,
  solar_panel: 45,
  electrical_kit: 38,
  plywood: 75,
  nails: 210,
  paint_bucket: 40,
  water_tank: 15,
  doors: 28,
  windows: 32,
};

const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.6,
  sfxVolume: 0.8,
  showGrid: false,
  highQuality: true,
  cameraTilt: 45,
};

export const useGameStore = create<GameState>((set, get) => {
  // Load state from local storage securely
  let savedState: any = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) savedState = JSON.parse(raw);
  } catch (err) {
    console.warn('Could not parse saved state:', err);
  }

  const persist = (updated: Partial<GameState>) => {
    try {
      const current = get();
      const payload = {
        coins: updated.coins !== undefined ? updated.coins : current.coins,
        happiness: updated.happiness !== undefined ? updated.happiness : current.happiness,
        level: updated.level !== undefined ? updated.level : current.level,
        exp: updated.exp !== undefined ? updated.exp : current.exp,
        materials: updated.materials !== undefined ? updated.materials : current.materials,
        yardNodes: updated.yardNodes !== undefined ? updated.yardNodes : current.yardNodes,
        missions: updated.missions !== undefined ? updated.missions : current.missions,
        people: updated.people !== undefined ? updated.people : current.people,
        settings: updated.settings !== undefined ? updated.settings : current.settings,
        activeMissionId: updated.activeMissionId !== undefined ? updated.activeMissionId : current.activeMissionId,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.error('Storage write error:', e);
    }
  };

  return {
    currentScreen: 'MAIN_MENU',
    setScreen: (screen: ScreenState) => set({ currentScreen: screen }),

    playerPosition: { x: 0, z: 0 },
    setPlayerPosition: (x: number, z: number) => set({ playerPosition: { x, z } }),

    coins: savedState?.coins ?? 8450,
    happiness: savedState?.happiness ?? 35,
    level: savedState?.level ?? 12,
    exp: savedState?.exp ?? 3450,
    expToNextLevel: 5000,
    
    // Exact materials count from mockup image!
    materials: savedState?.materials ?? STARTING_MATERIALS,
    
    yardNodes: savedState?.yardNodes ?? INITIAL_YARD_NODES,
    missions: savedState?.missions ?? INITIAL_MISSIONS,
    people: savedState?.people ?? INITIAL_PEOPLE,
    
    activeMissionId: savedState?.activeMissionId ?? null,

    repairingNodeId: null,
    repairProgress: 0,

    settings: savedState?.settings ?? DEFAULT_SETTINGS,
    notification: null,

    // Select/Active Missions
    selectMission: (id: string | null) => {
      set({ activeMissionId: id });
      persist({ activeMissionId: id });
      if (id) {
        const m = get().missions.find(mission => mission.id === id);
        if (m) {
          get().triggerNotification(`Mission Activated: "${m.title}". Tap its target location in the Yard to upgrade!`, 'info');
        }
      }
    },

    abandonMission: () => {
      set({ activeMissionId: null });
      persist({ activeMissionId: null });
      get().triggerNotification('Mission paused. You can restart or select another any time.', 'warning');
    },

    completeMission: (missionId: string) => {
      const state = get();
      const mission = state.missions.find(m => m.id === missionId);
      if (!mission) return;

      // Update materials cost removal
      const updatedMaterials = { ...state.materials };
      Object.entries(mission.cost).forEach(([mat, costCount]) => {
        const mType = mat as MaterialType;
        updatedMaterials[mType] = Math.max(0, (updatedMaterials[mType] || 0) - (costCount || 0));
      });

      // Update Node status
      const updatedNodes = state.yardNodes.map(node => {
        if (node.id === mission.targetNodeId) {
          // If the road, status is improved
          if (node.type === 'road') return { ...node, status: 'upgraded' as const };
          if (node.type === 'community_center') return { ...node, status: 'upgraded' as const };
          if (node.type === 'water') return { ...node, status: 'upgraded' as const };
          if (node.type === 'clinic') return { ...node, status: 'upgraded' as const };
          return { ...node, status: 'upgraded' as const };
        }
        // Unlock nodes that were locked once previous steps pass
        if (missionId === 'm_community_center' && node.id === 'node_water') {
          return { ...node, status: 'empty' as const }; // now buildable
        }
        if (missionId === 'm_water_supply' && node.id === 'node_clinic') {
          return { ...node, status: 'empty' as const }; // now clinic is ready
        }
        return node;
      });

      // Update XP & level
      let newExp = state.exp + 1250;
      let newLevel = state.level;
      if (newExp >= state.expToNextLevel) {
        newExp = newExp - state.expToNextLevel;
        newLevel += 1;
        get().triggerNotification(`LEVEL UP! You are now Yard King Level ${newLevel}! Respect! 🎖️`, 'success');
      }

      // Update Missions list
      const updatedMissions = state.missions.map(m => {
        if (m.id === missionId) {
          return { ...m, status: 'completed' as const };
        }
        // Unlock sequential next mission
        if (missionId === 'm_fix_road' && m.id === 'm_better_homes') {
          return { ...m, status: 'available' as const };
        }
        if (missionId === 'm_better_homes' && m.id === 'm_community_center') {
          return { ...m, status: 'available' as const };
        }
        if (missionId === 'm_community_center' && m.id === 'm_water_supply') {
          return { ...m, status: 'available' as const };
        }
        if (missionId === 'm_water_supply' && m.id === 'm_health_clinic') {
          return { ...m, status: 'available' as const };
        }
        return m;
      });

      // Improve community average NPC relations
      const updatedPeople = state.people.map(person => {
        if (person.associatedNodeId === mission.targetNodeId) {
          return { ...person, happiness: Math.min(100, person.happiness + 35) };
        }
        return { ...person, happiness: Math.min(100, person.happiness + 10) };
      });

      const nextCoinBalance = state.coins + mission.rewardCoins;
      const nextHappinessLevel = Math.min(100, state.happiness + mission.rewardHappiness);

      set({
        materials: updatedMaterials,
        yardNodes: updatedNodes,
        missions: updatedMissions,
        people: updatedPeople,
        coins: nextCoinBalance,
        happiness: nextHappinessLevel,
        level: newLevel,
        exp: newExp,
        activeMissionId: null,
        repairingNodeId: null,
        repairProgress: 0,
      });

      persist({
        materials: updatedMaterials,
        yardNodes: updatedNodes,
        missions: updatedMissions,
        people: updatedPeople,
        coins: nextCoinBalance,
        happiness: nextHappinessLevel,
        level: newLevel,
        exp: newExp,
        activeMissionId: null,
      });

      get().triggerNotification(`Mission "${mission.title}" Completed! Earned $${mission.rewardCoins} Coins & +${mission.rewardHappiness}% Community Happiness!`, 'success');
    },

    improveNPCHappiness: (npcId: string, amount: number) => {
      set(state => {
        const updatedPeople = state.people.map(p => p.id === npcId ? { ...p, happiness: Math.min(100, p.happiness + amount) } : p);
        persist({ people: updatedPeople });
        return { people: updatedPeople };
      });
    },

    // Construction sequence
    startRepair: (nodeId: string, missionId: string) => {
      const state = get();
      const node = state.yardNodes.find(n => n.id === nodeId);
      const mission = state.missions.find(m => m.id === missionId);
      
      if (!node || !mission) return false;

      // Ensure requirements are met
      let canAfford = true;
      Object.entries(mission.cost).forEach(([mat, costCount]) => {
        const mType = mat as MaterialType;
        if ((state.materials[mType] || 0) < (costCount || 0)) {
          canAfford = false;
        }
      });

      if (!canAfford) {
        get().triggerNotification(`Missing required materials to build ${node.name}! Please acquire materials via the Shop or gather them.`, 'warning');
        return false;
      }

      set({
        repairingNodeId: nodeId,
        repairProgress: 0,
      });

      get().triggerNotification(`Starting construction of ${node.name}! Hammers banging in the yard... 🏗️`, 'info');
      return true;
    },

    tickRepair: (amount: number) => {
      const nextProgress = Math.min(100, get().repairProgress + amount);
      set({ repairProgress: nextProgress });
      if (nextProgress >= 100) {
        const activeMission = get().activeMissionId;
        if (activeMission) {
          get().finishRepair();
        }
      }
    },

    finishRepair: () => {
      const activeMission = get().activeMissionId;
      if (activeMission) {
        get().completeMission(activeMission);
      }
    },

    // Shop Economy
    buyMaterial: (id: MaterialType, amount: number) => {
      const catalogInfo = MATERIALS_CATALOG.find(m => m.id === id);
      if (!catalogInfo) return false;

      const totalCost = catalogInfo.costCoins * amount;
      const state = get();

      if (state.coins < totalCost) {
        get().triggerNotification(`You cannot afford ${amount}x ${catalogInfo.name}! Need: $${totalCost} coins.`, 'warning');
        return false;
      }

      const nextCoins = state.coins - totalCost;
      const nextMaterials = {
        ...state.materials,
        [id]: (state.materials[id] || 0) + amount,
      };

      set({
        coins: nextCoins,
        materials: nextMaterials,
      });

      persist({
        coins: nextCoins,
        materials: nextMaterials,
      });

      get().triggerNotification(`Bought ${amount}x ${catalogInfo.name} for $${totalCost} coins!`, 'success');
      return true;
    },

    sellMaterial: (id: MaterialType, amount: number) => {
      const state = get();
      const currentCount = state.materials[id] || 0;

      if (currentCount < amount) {
        get().triggerNotification(`Not enough ${id} in your inventory cargo to sell!`, 'warning');
        return false;
      }

      const catalogInfo = MATERIALS_CATALOG.find(m => m.id === id);
      if (!catalogInfo) return false;

      const refundCoins = Math.floor(catalogInfo.costCoins * 0.6) * amount; // 60% salvage
      const nextCoins = state.coins + refundCoins;
      const nextMaterials = {
        ...state.materials,
        [id]: currentCount - amount,
      };

      set({
        coins: nextCoins,
        materials: nextMaterials,
      });

      persist({
        coins: nextCoins,
        materials: nextMaterials,
      });

      get().triggerNotification(`Sold ${amount}x ${catalogInfo.name} for +$${refundCoins} coins!`, 'info');
      return true;
    },

    addFreeBonusCoins: () => {
      const nextCoins = get().coins + 1500;
      set({ coins: nextCoins });
      persist({ coins: nextCoins });
      get().triggerNotification('Cargo funds pumped! +$1,500 yard bonus from community budget! 💰', 'success');
    },

    addFreeBonusMaterials: () => {
      const nextMaterials = { ...get().materials };
      Object.keys(nextMaterials).forEach(key => {
        const mKey = key as MaterialType;
        nextMaterials[mKey] = (nextMaterials[mKey] || 0) + 100;
      });
      set({ materials: nextMaterials });
      persist({ materials: nextMaterials });
      get().triggerNotification('Community truck arrived! Added +100 units of ALL building materials! 🚚', 'success');
    },

    updateSettings: (updated: Partial<GameSettings>) => {
      set(state => {
        const nextSettings = { ...state.settings, ...updated };
        persist({ settings: nextSettings });
        return { settings: nextSettings };
      });
    },

    triggerNotification: (message: string, type: 'success' | 'info' | 'warning' = 'info') => {
      set({ notification: { message, type } });
    },

    dismissNotification: () => set({ notification: null }),

    resetGame: () => {
      localStorage.removeItem(STORAGE_KEY);
      set({
        coins: 8450,
        happiness: 35,
        level: 12,
        exp: 3450,
        materials: STARTING_MATERIALS,
        yardNodes: INITIAL_YARD_NODES,
        missions: INITIAL_MISSIONS,
        people: INITIAL_PEOPLE,
        activeMissionId: null,
        repairingNodeId: null,
        repairProgress: 0,
        settings: DEFAULT_SETTINGS,
        notification: { message: 'Yard initialized back to clean slate town!', type: 'success' },
      });
    }
  };
});
