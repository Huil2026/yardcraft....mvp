import React, { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../stores/useGameStore';
import { VoxelModel } from './VoxelModel';
import { MainCampaignExplorer } from './MainCampaignExplorer';
import { Hammer, Coins, CheckCircle, Info, Flame, Sparkles, Navigation, Globe } from 'lucide-react';
import { YardNode } from '../types';

export const YardBuilderScene: React.FC = () => {
  const { 
    yardNodes, 
    activeMissionId, 
    missions, 
    startRepair, 
    repairingNodeId, 
    repairProgress, 
    tickRepair,
    coins,
    materials,
    settings 
  } = useGameStore();

  // Mode Selection State: Default is Third-Person Campaign Explorer
  const [isSandboxMode, setIsSandboxMode] = useState<boolean>(false);

  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<YardNode | null>(null);

  // Active mission details helper
  const activeMission = missions.find(m => m.id === activeMissionId);

  // Handle building construction tick in Sandbox mode
  useEffect(() => {
    if (repairingNodeId && isSandboxMode) {
      const interval = setInterval(() => {
        tickRepair(5); // Increase progress by 5% every 150ms
      }, 1500 * 0.05);
      return () => clearInterval(interval);
    }
  }, [repairingNodeId, tickRepair, isSandboxMode]);

  // Handle clicks in 3D Sandbox / card buttons
  const handleNodeClick = (node: YardNode) => {
    setSelectedNode(node);
  };

  const executeRepair = (node: YardNode) => {
    if (!activeMission) return;
    const success = startRepair(node.id, activeMission.id);
    if (success) {
      setSelectedNode(null);
    }
  };

  return (
    <div className="w-full h-full relative font-sans select-none flex flex-col bg-[#142315]">
      
      {/* 1. SEAMLESS MODE SWITCHER BAR (MAIN CAMPAIGN EXPLORER VS SANDBOX) */}
      <div className="w-full bg-[#111A13] border-b border-[#223E26] px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-3 z-30">
        <div className="flex items-center gap-2">
          <span className="text-xl">🇯🇲</span>
          <div>
            <h1 className="text-sm font-black tracking-widest text-[#E5AF19] uppercase font-mono leading-none">KINGSTON DISTRICT</h1>
            <span className="text-[10px] text-stone-400 font-mono">Third-Person RPG Traversal MVP</span>
          </div>
        </div>

        {/* Dynamic Mode Tabs */}
        <div className="flex p-0.5 bg-black/40 rounded-xl border border-stone-800">
          <button
            onClick={() => setIsSandboxMode(false)}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold font-mono uppercase flex items-center gap-1.5 transition-all outline-none cursor-pointer ${
              !isSandboxMode 
                ? 'bg-[#E5AF19] text-black font-extrabold shadow' 
                : 'text-stone-400 hover:text-white'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>🌟 RPG Explorer Mode</span>
          </button>
          
          <button
            onClick={() => setIsSandboxMode(true)}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold font-mono uppercase flex items-center gap-1.5 transition-all outline-none cursor-pointer ${
              isSandboxMode 
                ? 'bg-[#E5AF19] text-black font-extrabold shadow' 
                : 'text-stone-400 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>🏗️ Sandbox Overview</span>
          </button>
        </div>
      </div>

      {/* 2. DYNAMIC CONTENT RENDERING based on Mode */}
      <div className="flex-1 w-full overflow-hidden relative">
        {!isSandboxMode ? (
          
          // ================= 캠페인 모드 (Third-Person Explorer Campaign) =================
          <MainCampaignExplorer />

        ) : (

          // ================= 샌드박스 3D 모드 (Overhead click sandbox structure) =================
          <div className="w-full h-full relative flex flex-col md:flex-row">
            
            {/* 3D CANVAS STAGE */}
            <div className="flex-1 h-[60%] md:h-full relative bg-[#1E291F]">
              
              {/* Sky Background */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#1E3A24] via-[#101F13] to-[#0D160E] opacity-90 pointer-events-none" />

              {/* 3D Applet Canvas */}
              <Canvas
                camera={{ position: [5, 4.5, 7], fov: 42 }}
                shadows={settings.highQuality}
                gl={{ antialias: true }}
                id="canvas-stage-sandbox"
              >
                {/* Caribbean Sunrise Golden Lighting */}
                <ambientLight intensity={1.8} color="#fefcd0" />
                <directionalLight
                  position={[10, 15, 6]}
                  intensity={2.5}
                  color="#ffeeb3"
                  castShadow={settings.highQuality}
                  shadow-mapSize={[1024, 1024]}
                />
                <pointLight position={[-8, 6, -8]} intensity={0.6} color="#38bdf8" />

                {/* Orbit Controls with locks */}
                <OrbitControls
                  makeDefault
                  enableDamping
                  dampingFactor={0.06}
                  minDistance={3}
                  maxDistance={15}
                  maxPolarAngle={Math.PI / 2.1} // Safe level prevent looking under grass
                  minPolarAngle={0.15}
                />

                {/* VILLAGE BASE FLOATING LAND GRASS */}
                <group position={[0, -0.2, 0]}>
                  {/* Rich green tropical soil cap */}
                  <mesh receiveShadow position={[0, -0.05, 0]}>
                    <boxGeometry args={[8.5, 0.1, 8.5]} />
                    <meshStandardMaterial color="#1B3F1D" roughness={0.9} />
                  </mesh>

                  {/* Earth roots sub-layer */}
                  <mesh receiveShadow position={[0, -0.35, 0]}>
                    <boxGeometry args={[8.45, 0.5, 8.45]} />
                    <meshStandardMaterial color="#513A1C" roughness={1.0} />
                  </mesh>

                  {/* Slabs base decoration */}
                  <mesh position={[0, -0.65, 0]}>
                    <boxGeometry args={[7.8, 0.2, 7.8]} />
                    <meshStandardMaterial color="#222" roughness={1.0} />
                  </mesh>
                </group>

                {/* ENVIRONMENT DECORATION PROPS (Coconuts, Banners, Bushes) */}
                <group position={[-3.2, 0, 0]}>
                  {/* Trunk */}
                  <mesh position={[0, 0.6, 0]}>
                    <cylinderGeometry args={[0.08, 0.12, 1.2, 6]} />
                    <meshStandardMaterial color="#78350F" roughness={0.9} />
                  </mesh>
                  {/* Leaves */}
                  <group position={[0, 1.2, 0]}>
                    <mesh position={[0, 0, 0]}>
                      <boxGeometry args={[0.8, 0.1, 0.8]} />
                      <meshStandardMaterial color="#166534" />
                    </mesh>
                    <mesh position={[0.2, 0.1, 0]}>
                      <boxGeometry args={[0.6, 0.08, 0.2]} />
                      <meshStandardMaterial color="#15803D" />
                    </mesh>
                    <mesh position={[-0.2, 0.1, 0]}>
                      <boxGeometry args={[0.6, 0.08, 0.2]} />
                      <meshStandardMaterial color="#15803D" />
                    </mesh>
                  </group>
                </group>

                <group position={[-1.5, 0, 3.2]}>
                  {/* Hibiscus bush */}
                  <mesh position={[0, 0.25, 0]}>
                    <sphereGeometry args={[0.3, 6, 6]} />
                    <meshStandardMaterial color="#15803D" roughness={0.8} />
                  </mesh>
                  {/* Red blossom buds */}
                  <mesh position={[0.15, 0.35, 0.15]}>
                    <boxGeometry args={[0.07, 0.07, 0.07]} />
                    <meshStandardMaterial color="#EF4444" />
                  </mesh>
                  <mesh position={[-0.15, 0.25, -0.15]}>
                    <boxGeometry args={[0.07, 0.07, 0.07]} />
                    <meshStandardMaterial color="#EF4444" />
                  </mesh>
                </group>

                <group position={[3.2, 0, -3.2]}>
                  {/* Another beautiful coconut palm */}
                  <mesh position={[0, 0.6, 0]}>
                    <cylinderGeometry args={[0.08, 0.12, 1.2, 6]} />
                    <meshStandardMaterial color="#78350F" roughness={0.9} />
                  </mesh>
                  <group position={[0, 1.2, 0]}>
                    <mesh position={[0, 0, 0]}>
                      <boxGeometry args={[0.8, 0.1, 0.8]} />
                      <meshStandardMaterial color="#166534" />
                    </mesh>
                    <mesh position={[0, 0.1, 0.2]}>
                      <boxGeometry args={[0.2, 0.08, 0.6]} />
                      <meshStandardMaterial color="#15803D" />
                    </mesh>
                    <mesh position={[0, 0.1, -0.2]}>
                      <boxGeometry args={[0.2, 0.08, 0.6]} />
                      <meshStandardMaterial color="#15803D" />
                    </mesh>
                  </group>
                </group>

                <group position={[0, 0, 3.5]}>
                  {/* Wooden/coal Flagpole */}
                  <mesh position={[0, 0.7, 0]}>
                    <cylinderGeometry args={[0.02, 0.02, 1.4, 5]} />
                    <meshStandardMaterial color="#475569" />
                  </mesh>
                  {/* Beautiful flag representing colors of Jamaica */}
                  <mesh position={[0.2, 1.2, 0]}>
                    <boxGeometry args={[0.4, 0.24, 0.02]} />
                    <meshStandardMaterial color="#15803D" roughness={0.6} />
                  </mesh>
                </group>

                {/* RENDER CURRENT COMMUNITY NODES */}
                {yardNodes.map((node) => {
                  const isTarget = activeMission?.targetNodeId === node.id && node.status !== 'upgraded';
                  const isHovered = hoveredNodeId === node.id;
                  
                  if (node.type === 'road') {
                    return (
                      <group 
                        key={node.id} 
                        position={[0, 0, 0]}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNodeClick(node);
                        }}
                        onPointerOver={(e) => {
                          e.stopPropagation();
                          setHoveredNodeId(node.id);
                        }}
                        onPointerOut={() => setHoveredNodeId(null)}
                      >
                        <VoxelModel type="road" status={node.status} />

                        {/* Target Pointer Ring */}
                        {isTarget && (
                          <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                            <ringGeometry args={[0.8, 0.9, 32]} />
                            <meshBasicMaterial color="#E5AF19" side={THREE.DoubleSide} />
                          </mesh>
                        )}
                      </group>
                    );
                  }

                  return (
                    <group 
                      key={node.id} 
                      position={node.position}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNodeClick(node);
                      }}
                      onPointerOver={(e) => {
                        e.stopPropagation();
                        setHoveredNodeId(node.id);
                      }}
                      onPointerOut={() => setHoveredNodeId(null)}
                    >
                      <VoxelModel 
                        type={node.type} 
                        status={node.status} 
                        rotation={node.rotation || 0} 
                      />

                      {/* Animated active quest marker rings if it's the target! */}
                      {isTarget && (
                        <mesh position={[0, 1.25, 0]} rotation={[0, 0, 0]}>
                          <octahedronGeometry args={[0.12, 0]} />
                          <meshBasicMaterial color="#F59E0B" />
                        </mesh>
                      )}

                      {/* Target glowing selection footprint */}
                      {isTarget && (
                        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                          <ringGeometry args={[0.65, 0.72, 4]} />
                          <meshBasicMaterial color="#F59E0B" side={THREE.DoubleSide} />
                        </mesh>
                      )}

                      {isHovered && (
                        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                          <ringGeometry args={[0.6, 0.64, 4]} />
                          <meshBasicMaterial color="#34D399" side={THREE.DoubleSide} />
                        </mesh>
                      )}
                    </group>
                  );
                })}
              </Canvas>

              {/* HELP FLOATING TIPS */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                <div className="bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-lg border border-emerald-900 text-[11px] font-mono flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 animate-ping"></span>
                  <span className="text-stone-300">SANDBOX OVERVIEW • DRAG TO ORBIT</span>
                </div>
              </div>

              {/* GLOBAL CONSTRUCTING SCREEN OVERLAY */}
              {repairingNodeId && (
                <div className="absolute inset-0 bg-[#121E14]/75 backdrop-blur-[3px] flex flex-col items-center justify-center z-45 p-4">
                  <div className="bg-[#1A2F1D] border-2 border-[#E5AF19] max-w-sm w-full p-6 rounded-2xl shadow-2xl text-center space-y-4">
                    <div className="relative">
                      <div className="mx-auto w-16 h-16 bg-black/40 rounded-full flex items-center justify-center animate-spin">
                        <Hammer className="w-8 h-8 text-[#E5AF19]" />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold font-mono text-white tracking-wide uppercase font-black">CONSTRUCTING...</h3>
                      <p className="text-xs text-stone-300 font-mono mt-1">
                        Assembling {yardNodes.find(n => n.id === repairingNodeId)?.name}...
                      </p>
                    </div>

                    {/* Progress gauge bar */}
                    <div className="space-y-1">
                      <div className="w-full bg-black/50 h-5 rounded-full overflow-hidden border border-stone-750 relative">
                        <div 
                          className="bg-gradient-to-r from-green-500 via-yellow-500 to-[#E5AF19] h-full transition-all duration-150"
                          style={{ width: `${repairProgress}%` }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono font-bold text-white drop-shadow-md">
                          {repairProgress}% BUILD
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* VILLAGE INSPECT SIDEBAR PANEL (2D OVERLAY) */}
            <div className="w-full md:w-80 bg-[#142217] border-t-2 md:border-t-0 md:border-l-2 border-[#1E3F21] p-4 flex flex-col justify-between shrink-0 h-[40%] md:h-full overflow-y-auto">
              {selectedNode ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#223E26] pb-2">
                    <h2 className="text-sm font-black uppercase text-white font-mono tracking-wider flex items-center gap-1.5">
                      <span className="text-xl">
                        {selectedNode.type === 'house' ? '🏠' : 
                         selectedNode.type === 'road' ? '🛣️' : 
                         selectedNode.type === 'community_center' ? '🛖' : 
                         selectedNode.type === 'water' ? '💧' : '🏥'}
                      </span>
                      {selectedNode.name}
                    </h2>
                    <button 
                      onClick={() => setSelectedNode(null)}
                      className="text-stone-400 hover:text-white text-xs font-mono px-1.5 py-0.5 bg-black/40 rounded border border-stone-800 cursor-pointer"
                    >
                      ✕ CLOSE
                    </button>
                  </div>

                  <p className="text-xs text-stone-300 leading-relaxed font-mono">
                    {selectedNode.description}
                  </p>

                  <div className="bg-black/30 p-2.5 rounded-lg border border-stone-800 space-y-2">
                    <div className="flex justify-between items-center text-[11px] font-mono text-stone-400">
                      <span>Condition:</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                        selectedNode.status === 'upgraded' ? 'bg-green-900/60 text-green-300 border border-green-700' :
                        selectedNode.status === 'damaged' ? 'bg-red-950 text-red-008 border border-red-900' :
                        selectedNode.status === 'dirt' ? 'bg-amber-950 text-amber-500 border border-amber-900' :
                        'bg-stone-800 text-stone-300'
                      }`}>
                        {selectedNode.status}
                      </span>
                    </div>
                  </div>

                  {/* Sandbox construction button */}
                  {activeMission && activeMission.targetNodeId === selectedNode.id ? (
                    selectedNode.status === 'upgraded' ? (
                      <div className="bg-green-950/40 border border-green-800 p-3 rounded-lg text-center font-mono text-green-300">
                        <CheckCircle className="w-5 h-5 text-green-400 mx-auto mb-1" />
                        <p className="text-[11px] font-extrabold uppercase">District Upgraded</p>
                      </div>
                    ) : (
                      <div className="space-y-3 pt-2">
                        <div className="border border-dashed border-amber-500/40 p-3 rounded-lg bg-amber-500/5">
                          <p className="text-[11px] font-bold text-amber-400 font-mono uppercase mb-2">Required Materials:</p>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            {Object.entries(activeMission.cost).map(([material, qty]) => {
                              const countInInv = materials[material as keyof typeof materials] || 0;
                              const hasEnough = countInInv >= (qty || 0);
                              return (
                                <div 
                                  key={material} 
                                  className={`p-1.5 rounded flex flex-col justify-between border ${
                                    hasEnough ? 'bg-green-950/20 border-green-900 text-green-300' : 'bg-red-950/20 border-red-900 text-red-300'
                                  }`}
                                >
                                  <span className="capitalize text-[10px] text-stone-400 font-mono">
                                    {material.replace('_', ' ')}
                                  </span>
                                  <span className="font-mono font-bold text-xs">
                                    {countInInv} / {qty}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <button
                          onClick={() => executeRepair(selectedNode)}
                          className="w-full bg-[#E5AF19] hover:bg-[#F2C037] text-black font-black uppercase text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Hammer className="w-4 h-4" />
                          START SANDBOX ASSY
                        </button>
                      </div>
                    )
                  ) : (
                    <div className="bg-black/40 border border-stone-800/60 p-3 rounded-xl text-center text-[11px] text-stone-400 font-mono space-y-1">
                      <Info className="w-4 h-4 text-stone-400 mx-auto" />
                      <p className="uppercase font-bold text-[10px]">Active missions mismatch</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center py-10 opacity-75">
                  <div className="w-12 h-12 bg-[#223E26] text-[#E5AF19] rounded-full flex items-center justify-center mb-3">
                    <Info className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-black uppercase tracking-wider text-white font-mono">Inspect Sandbox Mode</p>
                  <p className="text-[10px] text-stone-400 font-mono leading-relaxed mt-1 max-w-[200px]">
                    Click any node inside the 3D model footprint to manually assemble using collected supplies!
                  </p>
                </div>
              )}

              {/* COIN DOCK STATUS */}
              <div className="pt-4 border-t border-[#223E26]/60 mt-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-stone-400">
                  <span>COIN BANK BALANCE:</span>
                  <span className="text-[#E5AF19] font-extrabold flex items-center gap-1 text-sm bg-black/40 px-2 py-0.5 rounded">
                    <Coins className="w-3.5 h-3.5" />
                    ${coins.toLocaleString()}
                  </span>
                </div>
              </div>

            </div>

          </div>
        )}
      </div>

    </div>
  );
};
