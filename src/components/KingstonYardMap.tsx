import React, { useState } from 'react';
import { useGameStore } from '../stores/useGameStore';
import { YardNode, Mission, Person, MaterialType } from '../types';
import { 
  ZoomIn, 
  ZoomOut, 
  MapPin, 
  Lock, 
  CheckCircle, 
  Hammer, 
  X, 
  User, 
  Compass, 
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Sparkles,
  Info
} from 'lucide-react';

interface KingstonYardMapProps {
  onClose: () => void;
}

export const KingstonYardMap: React.FC<KingstonYardMapProps> = ({ onClose }) => {
  const { 
    yardNodes, 
    missions, 
    activeMissionId, 
    people, 
    playerPosition, 
    materials,
    coins,
    startRepair
  } = useGameStore();

  const [zoom, setZoom] = useState<number>(1.2);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [selectedNode, setSelectedNode] = useState<YardNode | null>(null);

  // Bounds limit mapped from 3D world [-34, 34] to 2D percentages [0, 100]
  const MAP_BOUNDS = 34;

  const coordinateToPercent = (val: number) => {
    return ((val + MAP_BOUNDS) / (MAP_BOUNDS * 2)) * 100;
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(2.5, prev + 0.25));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(1.0, prev - 0.25));
  };

  // Safe structures and locations of Jamaica Town 2D positions
  // Built directly alongside the actual 3D positions in ThreeDDistrictWorld.tsx
  const buildings = [
    { id: 'node_house_ivy', name: "Miss Ivy's Cottage", x: -10, z: -16, icon: '🏠', color: 'from-[#DB2777] to-[#9D174D]' },
    { id: 'node_house_pearl', name: "Granny Pearl's House", x: 11, z: -11, icon: '🏡', color: 'from-[#EAB308] to-[#A16207]' },
    { id: 'node_house_ras', name: "Uncle Ras' Cottage", x: -13, z: 11, icon: '🛖', color: 'from-[#10B981] to-[#047857]' },
    { id: 'node_house_buju', name: "Cousin Buju's Cottage", x: 14, z: 14, icon: '🪵', color: 'from-[#B45309] to-[#78350F]' },
    { id: 'node_house_rita', name: "Sister Rita's Board House", x: -15, z: -2, icon: '🚪', color: 'from-[#6366F1] to-[#4338CA]' },
    { id: 'node_jerk_grill', name: "Jerk Grill Master", x: -6, z: 4.5, icon: '🔥', color: 'from-[#EF4444] to-[#B91C1C]' },
    { id: 'node_chiney_store', name: "Chiney Store", x: 7.5, z: 3.5, icon: '🏪', color: 'from-[#2563EB] to-[#1D4ED8]' },
    { id: 'node_community_center', name: "Town Domino Pavillion", x: 0, z: -22, icon: '🛖', color: 'from-[#EC4899] to-[#BE185D]' },
    { id: 'node_water', name: "Rain Harvesting Lot", x: 14, z: -2, icon: '💧', color: 'from-[#06B6D4] to-[#0891B2]' },
    { id: 'node_clinic', name: "Yard Dispensary Lot", x: 14, z: 8.5, icon: '🏥', color: 'from-[#14B8A6] to-[#0D9488]' }
  ];

  // Specific local NPCs listed mapped accurately near their associated locations too
  const npsMarkers = [
    { id: 'npc_ivy', name: 'Miss Ivy', avatar: '👵🏾', x: -10, z: -13 },
    { id: 'npc_pearl', name: 'Granny Pearl', avatar: '👵🏼', x: 11, z: -8.5 },
    { id: 'npc_ras', name: 'Uncle Ras', avatar: '🧔🏾', x: -11, z: 9.0 },
    { id: 'npc_shervin', name: 'Captain Shervin', avatar: '👴🏾', x: 2, z: -19.5 },
    { id: 'npc_redds', name: 'Barbecuer Redds', avatar: '🧔🏼', x: -3.5, z: 4.5 },
    { id: 'npc_chiney', name: 'Shopkeeper Chiney', avatar: '🧔🏻', x: 5.8, z: 3.5 }
  ];

  const handleMarkerClick = (nodeId: string) => {
    // Locate node state
    const node = yardNodes.find(n => n.id === nodeId);
    // Find mission targeting this node
    const mission = missions.find(m => m.targetNodeId === nodeId);

    setSelectedNode(node || null);
    setSelectedMission(mission || null);
  };

  // Convert player 3D coordinate to map percentages in real-time
  const pLeft = coordinateToPercent(playerPosition.x);
  const pTop = coordinateToPercent(playerPosition.z);

  // Check if road is upgraded
  const isRoadUpgraded = yardNodes.find(n => n.id === 'node_road')?.status === 'upgraded';

  return (
    <div className="absolute inset-0 z-40 bg-black/90 backdrop-blur-md flex flex-col pointer-events-auto select-none overflow-hidden animate-fade-in" id="kingston-yard-tactical-map">
      
      {/* HEADER CONTROLS DOCK */}
      <div className="bg-[#111C13] border-b-2 border-emerald-500/30 px-4 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="bg-[#E5AF19] text-black w-8 h-8 rounded-full flex items-center justify-center font-black shadow-md">
            🗺️
          </div>
          <div>
            <h1 className="text-sm font-black tracking-widest text-[#E5AF19] font-mono leading-none">
              KINGSTON YARD TACTICAL PLOTTER
            </h1>
            <p className="text-[10px] text-stone-400 font-mono mt-0.5 uppercase tracking-wider">
              Real-time vector tracking system &bull; scale: 1 yard = 1px
            </p>
          </div>
        </div>

        {/* Action button grouping */}
        <div className="flex items-center gap-2">
          {/* Zoom dock */}
          <div className="flex items-center bg-stone-900 border border-stone-800 p-0.5 rounded-lg">
            <button 
              onClick={handleZoomOut}
              disabled={zoom <= 1.0}
              className="p-1 px-2.5 text-stone-400 hover:text-white disabled:opacity-30 cursor-pointer text-xs flex items-center gap-1 font-mono hover:bg-stone-800 rounded transition"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] text-stone-300 font-mono px-2 font-black">
              {Math.round(zoom * 100)}%
            </span>
            <button 
              onClick={handleZoomIn}
              disabled={zoom >= 2.5}
              className="p-1 px-2.5 text-stone-400 hover:text-white disabled:opacity-30 cursor-pointer text-xs flex items-center gap-1 font-mono hover:bg-stone-800 rounded transition"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button 
            onClick={onClose}
            className="flex items-center gap-1.5 bg-red-950/80 hover:bg-red-900 text-red-200 border border-red-800 text-xs px-3 py-1.5 rounded-xl transition font-mono uppercase font-black cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Close Map Clipboard</span>
          </button>
        </div>
      </div>

      {/* CORE DISPLAY COLUMNS CONTAINER */}
      <div className="flex-1 w-full flex flex-col md:flex-row overflow-hidden relative">
        
        {/* LEFT COLUMN: SCROLLABLE THEMATIC GRAPHIC MAP */}
        <div className="flex-1 overflow-auto bg-[#070b08] relative p-4 lg:p-8 flex items-start justify-center cursor-grab active:cursor-grabbing scrollbar-thin scrollbar-thumb-stone-800">
          
          <div 
            className="w-[500px] h-[500px] sm:w-[600px] sm:h-[600px] bg-[#1a2d1d] rounded-2xl relative border-4 border-stone-900 overflow-hidden shadow-2xl transition-transform duration-200 ease-out shrink-0"
            style={{ 
              transform: `scale(${zoom})`, 
              transformOrigin: 'top center',
              margin: '32px auto' 
            }}
          >
            {/* Grid Pattern Mesh */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />

            {/* Caribbean Sun overlay glare */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-yellow-500/5 to-transparent pointer-events-none" opacity-40="true" />

            {/* STYLIZED TOWN ROADS */}
            {/* 1. Main North-South Central Dirt Road */}
            <div 
              className={`absolute top-0 bottom-0 left-[48%] right-[48%] transition-all ${
                isRoadUpgraded ? 'bg-[#333333] border-l-2 border-r-2 border-stone-600' : 'bg-[#8E6941]'
              }`}
              style={{ left: '48%', width: '5%' }}
            >
              {/* If upgraded, show gorgeous yellow stripes */}
              {isRoadUpgraded ? (
                <div className="h-full w-full flex items-center justify-center relative">
                  <div className="h-full w-[2px] border-l border-dashed border-[#E5AF19]" />
                </div>
              ) : (
                <div className="h-full w-full flex flex-col justify-around items-center opacity-30 select-none pointer-events-none">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span key={i} className="text-[10px] text-[#5c4021] font-bold">||</span>
                  ))}
                </div>
              )}
            </div>

            {/* 2. East-West Road Branch 1 (left side, centered at z = -10 which maps to ~35%) */}
            <div 
              className={`absolute h-[4%] transition-all ${
                isRoadUpgraded ? 'bg-[#333333] border-t border-b border-stone-600' : 'bg-[#8E6941]'
              }`}
              style={{ top: '35.3%', left: '9%', width: '41%' }}
            />

            {/* 3. East-West Road Branch 2 (right side, centered at z = -5 which maps to ~42.6%) */}
            <div 
              className={`absolute h-[4%] transition-all ${
                isRoadUpgraded ? 'bg-[#333333] border-t border-b border-stone-600' : 'bg-[#8E6941]'
              }`}
              style={{ top: '42.6%', left: '50%', width: '41%' }}
            />

            {/* 4. East-West Road Branch 3 (middle branch, centered at z = 4 which maps to ~55.8%) */}
            <div 
              className={`absolute h-[4.5%] transition-all ${
                isRoadUpgraded ? 'bg-[#333333] border-t border-b border-stone-600' : 'bg-[#8E6941]'
              }`}
              style={{ top: '55.8%', left: '35%', width: '30%' }}
            />

            {/* CARIBBEAN EMBLEMS & DECORATIONS */}
            <div className="absolute top-2 left-3 font-mono text-[9px] text-stone-500 flex flex-col gap-0.5">
              <span>BOUNDS: 68x68 YD</span>
              <span className="text-[#E5AF19] font-black">YARD SHIELD: ENABLED</span>
            </div>

            <div className="absolute bottom-3 left-4 flex items-center gap-1.5 opacity-50 text-[10px] font-mono text-emerald-400">
              <span className="w-2.5 h-2.5 bg-yellow-500 rounded-sm"></span>
              <span>Jamaica Flag base marker</span>
            </div>

            {/* DYNAMIC DISTRICT BUILDING SITES */}
            {buildings.map((build) => {
              // Fetch node state from store if available
              const node = yardNodes.find(n => n.id === build.id);
              const isLocked = node ? node.status === 'locked' : false;
              const isUpgraded = node ? node.status === 'upgraded' : false;
              const hasActiveMission = activeMissionId && missions.find(m => m.id === activeMissionId)?.targetNodeId === build.id;

              const leftPC = coordinateToPercent(build.x);
              const topPC = coordinateToPercent(build.z);

              const isInspected = selectedNode?.id === build.id;

              return (
                <div 
                  key={build.id}
                  onClick={() => handleMarkerClick(build.id)}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 transition-all ${
                    isInspected ? 'ring-4 ring-amber-400 scale-110 z-20' : 'hover:scale-105'
                  }`}
                  style={{ left: `${leftPC}%`, top: `${topPC}%` }}
                >
                  <div className="relative group">
                    
                    {/* Pulsing indicator if this building has an active goal */}
                    {hasActiveMission && (
                      <span className="absolute -inset-2.5 bg-yellow-500/40 rounded-full animate-ping pointer-events-none" />
                    )}

                    {/* Main Building Marker Dot card */}
                    <div className={`p-1.5 rounded-xl shadow-2xl flex flex-col items-center justify-center border-2 ${
                      isLocked 
                        ? 'bg-stone-950 border-stone-850 text-stone-500' 
                        : isUpgraded 
                        ? 'bg-gradient-to-br from-emerald-950 to-stone-900 border-green-500 text-green-300'
                        : hasActiveMission 
                        ? 'bg-gradient-to-br from-amber-950 to-stone-900 border-amber-500 text-amber-200'
                        : 'bg-gradient-to-br from-stone-900 to-black border-stone-700 text-stone-200'
                    } w-11 h-11 text-center`}>
                      <span className="text-sm">{build.icon}</span>
                      
                      {/* Sub-icons overlays */}
                      {isLocked && (
                        <div className="absolute -top-1 -right-1 bg-red-900 border border-red-500 text-red-200 p-0.5 rounded-full">
                          <Lock className="w-2 h-2" />
                        </div>
                      )}

                      {isUpgraded && (
                        <div className="absolute -top-1 -right-1 bg-green-500 text-black p-0.5 rounded-full">
                          <CheckCircle className="w-2.5 h-2.5 font-bold" />
                        </div>
                      )}

                      {hasActiveMission && !isUpgraded && (
                        <div className="absolute -top-1 -right-1 bg-yellow-500 text-black p-0.5 rounded-full animate-pulse">
                          <StarIcon />
                        </div>
                      )}
                    </div>

                    {/* Little label underneath */}
                    <span className="absolute left-1/2 -translate-x-1/2 top-12 whitespace-nowrap bg-black/80 px-1.5 py-0.5 rounded text-[8px] font-mono tracking-wide font-bold border border-stone-800 text-stone-300">
                      {node?.name || build.name}
                    </span>

                  </div>
                </div>
              );
            })}

            {/* REAL-TIME DYNAMIC NPC MARKERS */}
            {npsMarkers.map((npc) => {
              const leftPC = coordinateToPercent(npc.x);
              const topPC = coordinateToPercent(npc.z);

              return (
                <div 
                  key={npc.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2 bg-stone-950/90 border border-emerald-500/50 p-1 rounded-full flex items-center justify-center w-6 h-6 hover:scale-110 transition z-10"
                  style={{ left: `${leftPC}%`, top: `${topPC}%` }}
                  title={`NPC: ${npc.name}`}
                >
                  <span className="text-xs leading-none select-none">{npc.avatar}</span>
                  <div className="absolute -bottom-4 bg-black/95 text-emerald-400 font-mono text-[7px] font-extrabold border border-emerald-500/20 px-1 rounded transform scale-90 whitespace-nowrap">
                    {npc.name}
                  </div>
                </div>
              );
            })}

            {/* REAL-TIME PULSATING PLAYER GEOLOCATION MARKER */}
            <div 
              className="absolute -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-150 ease-out"
              style={{ left: `${pLeft}%`, top: `${pTop}%` }}
            >
              {/* Radar pulse radar ring */}
              <span className="absolute -inset-4 bg-emerald-500/35 rounded-full animate-ping pointer-events-none" />
              <span className="absolute -inset-2 bg-[#E5AF19]/30 rounded-full animate-pulse pointer-events-none" />

              {/* Character dot */}
              <div className="w-5 h-5 bg-gradient-to-r from-yellow-400 to-[#E5AF19] rounded-full border-2 border-white shadow-[0_0_10px_rgba(229,175,25,0.8)] flex items-center justify-center animate-bounce">
                <span className="text-[10px] drop-shadow">👑</span>
              </div>

              {/* Tag label */}
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black text-yellow-400 font-mono text-[8px] px-1.5 py-0.5 rounded border border-yellow-400 font-bold whitespace-nowrap uppercase tracking-widest shadow-lg">
                CHIEF (YOU)
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT COLUMN: INFORMATION SIDEBAR & MISSION ACTION HUB */}
        <div className="w-full md:w-80 bg-[#121c13] border-t-2 md:border-t-0 md:border-l-2 border-emerald-500/20 p-4 shrink-0 overflow-y-auto flex flex-col justify-between" id="map-control-sidebar">
          
          <div className="space-y-4">
            
            {/* IN-YARD STATUS OVERVIEW CARGO PILL */}
            <div className="bg-black/40 p-3 rounded-xl border border-stone-850 space-y-2">
              <div className="text-[10px] font-bold text-stone-400 font-mono uppercase tracking-widest">
                🛰️ Live GPS Coordinates
              </div>
              <div className="grid grid-cols-2 gap-1 text-xs font-mono">
                <div className="bg-stone-900/80 p-1.5 rounded flex flex-col">
                  <span className="text-[8px] text-stone-500">EASTING (X)</span>
                  <span className="text-[#E5AF19] font-bold">{playerPosition.x.toFixed(2)}</span>
                </div>
                <div className="bg-stone-900/80 p-1.5 rounded flex flex-col">
                  <span className="text-[8px] text-stone-500">NORTHING (Z)</span>
                  <span className="text-[#E5AF19] font-bold">{playerPosition.z.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* SELECTION INSPECTION VIEWER */}
            {selectedNode ? (
              <div className="space-y-3.5 animate-slide-up">
                
                {/* Node Identity Display */}
                <div className="bg-black/50 p-3 rounded-xl border border-stone-850 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold font-mono text-[#E5AF19] tracking-wider uppercase">
                      🔍 Selected Sector
                    </span>
                    <button 
                      onClick={() => { setSelectedNode(null); setSelectedMission(null); }}
                      className="text-[9px] font-mono text-stone-400 hover:text-white hover:bg-stone-800 p-0.5 px-2 rounded-md transition"
                    >
                      CLEAR
                    </button>
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white font-mono uppercase tracking-wide flex items-center gap-1.5 pt-1">
                      {selectedNode.type === 'house' ? '🏠' : 
                       selectedNode.type === 'road' ? '🛣️' : 
                       selectedNode.type === 'community_center' ? '🛖' : 
                       selectedNode.type === 'water' ? '💧' : '🏥'}
                      {selectedNode.name}
                    </h3>
                    <p className="text-[11px] text-stone-400 font-mono leading-relaxed mt-1">
                      {selectedNode.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#132313] flex justify-between items-center text-[10px] font-mono">
                    <span className="text-stone-500">Condition Status:</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                      selectedNode.status === 'upgraded' ? 'bg-green-950 border border-green-700 text-green-300' :
                      selectedNode.status === 'damaged' ? 'bg-red-950 border border-red-900 text-red-300' :
                      selectedNode.status === 'dirt' ? 'bg-amber-950 border border-amber-900 text-amber-500' :
                      selectedNode.status === 'locked' ? 'bg-stone-900 border border-stone-750 text-stone-500' :
                      'bg-stone-800 text-stone-300'
                    }`}>
                      {selectedNode.status}
                    </span>
                  </div>
                </div>

                {/* Associated Mission Checklists */}
                {selectedMission ? (
                  <div className="bg-stone-900/70 border border-[#E5AF19]/30 rounded-xl p-3 space-y-2">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-1.5 py-0.5 rounded font-mono font-black uppercase">
                        Quest
                      </span>
                      <h4 className="text-xs font-bold font-mono text-stone-200">{selectedMission.title}</h4>
                    </div>

                    <p className="text-[10px] text-stone-400 font-mono leading-relaxed leading-6">
                      {selectedMission.description}
                    </p>

                    {/* Materials cost list */}
                    <div className="bg-black/40 border border-stone-850 p-2.5 rounded-lg space-y-1.5">
                      <p className="text-[9px] font-extrabold text-[#E5AF19] font-mono uppercase tracking-wider">
                        🛠️ Structural Requirements:
                      </p>
                      
                      <div className="space-y-1">
                        {Object.entries(selectedMission.cost).map(([mat, count]) => {
                          const quantity = count as number;
                          const owned = materials[mat as MaterialType] || 0;
                          const enough = owned >= quantity;
                          
                          return (
                            <div key={mat} className="flex justify-between items-center text-[10px] font-mono">
                              <span className="text-stone-400 capitalize">
                                &bull; {mat.replace('_', ' ')}:
                              </span>
                              <span className={`font-bold ${enough ? 'text-green-400' : 'text-red-400 font-black'}`}>
                                {owned} / {quantity} {enough ? '✓' : '(Short!)'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Rewards indicators */}
                    <div className="bg-black/30 p-2 text-[9px] font-mono text-emerald-400 flex items-center justify-between rounded-lg border border-stone-850">
                      <span>REWARDS:</span>
                      <span className="text-[#E5AF19] font-black">${selectedMission.rewardCoins} COINS</span>
                      <span className="text-emerald-400 font-black">+{selectedMission.rewardHappiness}% HAPPY</span>
                    </div>

                    {/* Direct execution prompt if available */}
                    {selectedMission.status === 'active' && selectedNode.status !== 'upgraded' ? (
                      <div className="bg-[#122314] p-2 rounded-xl text-center border border-green-800 text-[10px] text-green-300 font-mono">
                        <p className="font-bold uppercase mb-1">📢 Active goal in progress!</p>
                        <p className="text-[9px] text-stone-400">
                          Walk directly back to the 3D target ring in the Yard, or use the RPG Explorer build terminal to patch it up!
                        </p>
                      </div>
                    ) : selectedMission.status === 'locked' ? (
                      <div className="bg-red-950/20 border border-red-900/60 p-2 rounded-xl text-xs flex gap-1.5 items-center justify-center text-red-300 font-mono">
                        <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                        <span className="text-[9px] uppercase font-bold leading-tight">Quest Locked. Clear previous missions first!</span>
                      </div>
                    ) : selectedMission.status === 'completed' ? (
                      <div className="bg-green-950/40 border border-green-800 p-2 rounded-xl text-xs flex gap-1 text-center justify-center text-green-300 font-mono">
                        <CheckCircle className="w-3.5 h-3.5 shrink-0 text-green-400" />
                        <span className="text-[9px] uppercase font-black">Mission Fully Complete! Respect! 🎖️</span>
                      </div>
                    ) : (
                      <div className="text-center font-mono text-[10px] text-[#E5AF19] bg-[#1a2d1d]/40 p-2.5 rounded-xl border border-stone-800">
                        👉 Ready to begin! Open standard Missions tab to activate this objective.
                      </div>
                    )}

                  </div>
                ) : (
                  <div className="bg-black/40 border border-stone-850 p-3 rounded-xl text-center text-[10px] font-mono text-stone-500">
                    No sequential build missions are active for this particular lot. Go explore the yard!
                  </div>
                )}

              </div>
            ) : (
              <div className="bg-black/30 border border-stone-850/60 p-4 rounded-xl text-center text-xs font-mono text-stone-400 space-y-2">
                <HelpCircle className="w-6 h-6 text-[#E5AF19] mx-auto opacity-70 animate-pulse" />
                <p className="uppercase font-extrabold text-[10px] text-stone-300">Click Map Lots to Inspect</p>
                <p className="text-[10px] text-stone-500 leading-relaxed">
                  Tap any named residential cottage, road lot, harvesting space, or community domino pavillion to inspect its material cost requirements and rewards!
                </p>
              </div>
            )}

          </div>

          {/* DOCK QUICK LEGEND */}
          <div className="pt-4 border-t border-emerald-500/20 mt-4 space-y-2 text-[10px] font-mono">
            <span className="text-stone-400 font-black uppercase text-[9px] tracking-widest block mb-1">
              🗺️ Map Legend
            </span>
            <div className="grid grid-cols-2 gap-1.5 text-[9px]">
              <div className="flex items-center gap-1.5 text-stone-300">
                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-yellow-400 to-[#E5AF19]" />
                <span>You (Local Chief)</span>
              </div>
              <div className="flex items-center gap-1.5 text-stone-300">
                <div className="w-2.5 h-2.5 rounded bg-[#333333] border border-stone-500" />
                <span>Upgraded Asphalt</span>
              </div>
              <div className="flex items-center gap-1.5 text-stone-300">
                <span className="text-xs shrink-0">👵🏾</span>
                <span>NPC Elder Mark</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#E5AF19] font-bold">
                <div className="w-2.5 h-2.5 bg-amber-950 border border-amber-500 rounded-sm" />
                <span>Active Target</span>
              </div>
              <div className="flex items-center gap-1.5 text-red-400">
                <Lock className="w-3 h-3 text-red-500" />
                <span>Locked Lot Area</span>
              </div>
              <div className="flex items-center gap-1.5 text-green-400">
                <CheckCircle className="w-2.5 h-2.5 text-green-400" />
                <span>Upgraded Structure</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

// Internal icon rendering helpers
const StarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-3 h-3 text-black stroke-2">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor" />
  </svg>
);
