export type ScreenState = 'MAIN_MENU' | 'YARD' | 'MISSIONS' | 'INVENTORY' | 'PEOPLE' | 'SHOP' | 'SETTINGS' | 'MAP';

export type MaterialType = 
  | 'lumber' 
  | 'cement' 
  | 'concrete_blocks' 
  | 'zinc' 
  | 'sand' 
  | 'stone' 
  | 'water_drum' 
  | 'solar_panel' 
  | 'electrical_kit' 
  | 'plywood' 
  | 'nails' 
  | 'paint_bucket' 
  | 'water_tank' 
  | 'doors' 
  | 'windows';

export interface MaterialInfo {
  id: MaterialType;
  name: string;
  description: string;
  icon: string;
  costCoins: number;
  category: 'materials' | 'resources' | 'tools' | 'utilities' | 'special';
}

export interface YardNode {
  id: string;
  type: 'house' | 'road' | 'community_center' | 'water' | 'clinic';
  name: string;
  description: string;
  position: [number, number, number];
  status: 'damaged' | 'dirt' | 'empty' | 'basic' | 'upgraded' | 'locked';
  owner?: string;
  rotation?: number;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  status: 'locked' | 'available' | 'active' | 'completed';
  cost: Partial<Record<MaterialType, number>>;
  rewardCoins: number;
  rewardHappiness: number;
  targetNodeId: string;
  guideText: string;
}

export interface Person {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatar: string;
  happiness: number;
  associatedNodeId: string;
}

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  showGrid: boolean;
  highQuality: boolean;
  cameraTilt: number;
}
