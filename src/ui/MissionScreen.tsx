import React from 'react';
import { useGameStore } from '../stores/useGameStore';
import { Award, Check, Coins, Layers, HardHat, Lock, ArrowRight, Compass, Sparkles } from 'lucide-react';
import { Mission } from '../types';

export const MissionScreen: React.FC = () => {
  const { missions, activeMissionId, selectMission, abandonMission, setScreen, yardNodes } = useGameStore();

  const handleReturnToMenu = () => {
    setScreen('MAIN_MENU');
  };

  // Sort missions to display completed last, locked first etc. if helpful
  const sortedMissions = [...missions];

  // Let's count completion stats
  const completedCount = missions.filter(m => m.status === 'completed').length;
  const isAllComplete = completedCount === missions.length;

  return (
    <div className="min-h-screen w-full bg-[#0E1510] text-[#E2E8F0] flex flex-col font-sans select-none relative pb-12">
      
      {/* BACKGROUND DECOR */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#111A13]/90 to-[#0A0D0B] pointer-events-none" />

      {/* HEADER HUD */}
      <header className="relative z-10 bg-[#142318] border-b-2 border-[#1E3F21] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setScreen('YARD')}
            className="p-1.5 bg-black/40 hover:bg-black/80 rounded-xl border border-stone-800 transition text-[#E5AF19] flex items-center gap-1 font-mono text-xs uppercase"
          >
            ← BACK TO YARD
          </button>
          <div>
            <h1 className="text-sm font-black uppercase text-white font-mono tracking-wider">TOWN DEVELOPMENT REGISTRY</h1>
            <p className="text-[10px] text-stone-400 font-mono">GUIDED PUBLIC BLUEPRINTS • LEVEL 12 HIGHWAY COUNCIL</p>
          </div>
        </div>

        {/* Dynamic score stats card */}
        <div className="bg-[#1D3220] px-3 py-1.5 rounded-xl border border-[#22C55E]/40 flex items-center gap-2 text-xs font-mono">
          <Award className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span className="text-stone-300">PROGRESSION:</span>
          <span className="text-[#22C55E] font-black">{completedCount} / {missions.length} SOLVED</span>
        </div>
      </header>

      {/* CORE CONTAINER */}
      <main className="relative z-10 max-w-6xl w-full mx-auto p-4 md:p-6 flex-1 flex flex-col lg:flex-row gap-6 mt-4">
        
        {/* LEFT COLUMN: GUIDED ADVISORY BOARD */}
        <div className="flex-1 space-y-4">
          <div className="border-b border-[#1E4322] pb-2">
            <span className="text-[9px] font-mono tracking-widest text-[#E5AF19] uppercase font-black">
              KINGSTON REBUILD ROADMAP
            </span>
            <h2 className="text-2xl font-black font-mono text-white flex items-center gap-1.5">
              <Compass className="w-6 h-6 text-[#E5AF19]" />
              GUIDED COMMUNITY MISSIONS
            </h2>
            <p className="text-xs text-stone-400 font-mono mt-1 leading-relaxed">
              Activate an available development project, inspect materials in warehouse, then go to the 3D Yard and tap the specified site to initiate construction!
            </p>
          </div>

          <div className="space-y-4">
            {isAllComplete ? (
              <div className="bg-[#1C2C1D] border-2 border-green-500 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
                <div className="w-16 h-16 bg-black/40 rounded-full flex items-center justify-center text-4xl mx-auto shadow-md">
                  🎖️
                </div>
                <h3 className="text-xl font-black uppercase font-mono text-white">YARD MVP RECONSTRUCTION ACHIEVED!</h3>
                <p className="text-xs text-stone-300 leading-relaxed font-mono max-w-sm mx-auto">
                  Spectacularly executed, chief contractor! Miss Ivy has a safe dry home, Uncle Ras has paved roads, the Domino Pavilion is full, and prosperity reigns in Kingston Yard.
                </p>
                <button
                  onClick={() => setScreen('YARD')}
                  className="bg-[#E5AF19] hover:bg-[#F2C037] text-black font-black uppercase py-2.5 px-6 rounded-xl text-xs font-mono transition inline-block"
                >
                  Return to 3D Yard View
                </button>
              </div>
            ) : (
              sortedMissions.map((m) => {
                const isSelected = activeMissionId === m.id;
                const isCompleted = m.status === 'completed';
                const isLocked = m.status === 'locked';
                const isAvailable = m.status === 'available' || m.status === 'active';

                const targetNode = yardNodes.find(n => n.id === m.targetNodeId);

                return (
                  <div 
                    key={m.id}
                    className={`border-2 rounded-2xl p-4 flex flex-col md:flex-row justify-between gap-4 transition-all duration-200 relative overflow-hidden select-none ${
                      isCompleted 
                        ? 'bg-[#182319]/80 border-green-800 text-stone-400' 
                        : isLocked 
                        ? 'bg-[#121212]/50 border-[#2A2A2A] opacity-60' 
                        : isSelected
                        ? 'bg-[#1F3322] border-[#E5AF19] shadow-lg shadow-yellow-500/5'
                        : 'bg-[#152319] border-[#223E25] hover:border-[#335937]'
                    }`}
                  >
                    {/* Locked watermark lock symbol */}
                    {isLocked && (
                      <div className="absolute top-3.5 right-3.5 bg-[#1F1F1F] text-stone-500 p-1 rounded border border-stone-800 text-[10px] uppercase font-mono tracking-widest font-bold flex items-center gap-1 select-none">
                        <Lock className="w-3 h-3 text-stone-500" /> Locked Sequence
                      </div>
                    )}

                    {isCompleted && (
                      <div className="absolute top-3.5 right-3.5 bg-emerald-900/60 text-emerald-300 px-2 py-0.5 rounded border border-emerald-700 text-[9px] uppercase font-black font-mono tracking-widest">
                        ✓ Complete
                      </div>
                    )}

                    {isSelected && (
                      <div className="absolute top-3.5 right-3.5 bg-amber-500/20 text-[#E5AF19] px-2 py-0.5 rounded border border-[#E5AF19]/40 text-[9px] uppercase font-black font-mono tracking-widest animate-pulse">
                        ⭐ Active Project
                      </div>
                    )}

                    {/* Mission Core Descriptions info */}
                    <div className="flex-1 space-y-2">
                      <div>
                        <h4 className="text-sm font-black font-mono text-white flex items-center gap-2">
                          <Award className={`w-4 h-4 ${isCompleted ? 'text-green-500' : isSelected ? 'text-yellow-400' : 'text-stone-400'}`} />
                          {m.title}
                        </h4>
                        
                        <p className="text-[11px] text-stone-400 font-mono mt-0.5 uppercase tracking-wide">
                          Target Location: <span className="text-white font-black">{targetNode?.name || 'Central Village'}</span>
                        </p>
                      </div>

                      <p className="text-xs text-stone-300 font-sans leading-relaxed max-w-xl">
                        {m.description}
                      </p>

                      {/* Display Cost Formula */}
                      {!isLocked && !isCompleted && (
                        <div className="pt-2">
                          <span className="text-[9px] font-mono font-black text-stone-400 uppercase tracking-widest block mb-1">
                            Required Materials Checklist
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {Object.entries(m.cost).map(([material, qty]) => (
                              <span 
                                key={material} 
                                className="bg-[#0B120C] text-[10px] font-mono px-2 py-0.5 border border-[#1E3F22] rounded capitalize text-stone-300"
                              >
                                {qty}x {material.replace('_', ' ')}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions and Rewards Column */}
                    <div className="w-full md:w-56 shrink-0 flex flex-col justify-between border-t md:border-t-0 md:border-l border-[#223E25]/60 pt-3 md:pt-0 md:pl-4 space-y-3">
                      
                      {/* Rewards cards display */}
                      <div className="space-y-1">
                        <span className="text-[9px] text-stone-400 font-mono block">REWARD:</span>
                        <div className="flex items-center gap-2 font-mono">
                          <div className="flex items-center gap-0.5 bg-black/40 px-2 py-0.5 rounded border border-[#E5AF19]/30 text-xs text-[#E5AF19] font-black">
                            <Coins className="w-3.5 h-3.5" />
                            +${m.rewardCoins}
                          </div>
                          <div className="flex items-center gap-0.5 bg-black/40 px-2 py-0.5 rounded border border-emerald-500/30 text-xs text-emerald-400 font-black">
                            <span>❤️</span>
                            +{m.rewardHappiness}%
                          </div>
                        </div>
                      </div>

                      {/* Launch Buttons */}
                      <div>
                        {isCompleted ? (
                          <div className="w-full text-center bg-green-950/20 text-green-400 border border-green-900/40 py-2.5 rounded-xl text-xs font-mono font-black uppercase">
                            SOLVED RESPECTFUL 🏆
                          </div>
                        ) : isLocked ? (
                          <div className="w-full text-center bg-stone-900 text-stone-500 py-2.5 rounded-xl text-xs font-mono font-bold uppercase border border-stone-850">
                            SEQUENCE LOCKED
                          </div>
                        ) : isSelected ? (
                          <div className="space-y-1.5">
                            <button
                              onClick={abandonMission}
                              className="w-full bg-red-950 hover:bg-red-900 text-red-300 border border-red-800 py-2.5 rounded-xl text-xs font-mono font-black uppercase active:scale-95 transition"
                            >
                              PAUSE MISSION
                            </button>
                            <button
                              onClick={() => setScreen('YARD')}
                              className="w-full bg-[#E5AF19] hover:bg-[#F2C037] text-black py-2 rounded-xl text-[10px] font-mono font-black uppercase animate-pulse flex items-center justify-center gap-1"
                            >
                              GOTO INTERACTIVE YARD <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => selectMission(m.id)}
                            className="w-full bg-[#E5AF19] hover:bg-[#F2C037] text-black py-2.5 rounded-xl text-xs font-mono font-black uppercase active:scale-95 transition outline-none"
                          >
                            ACTIVATE MISSION
                          </button>
                        )}
                      </div>

                    </div>

                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: REBUILD ADVOCATE TIPS */}
        <div className="w-full lg:w-80 bg-[#121F14] border-2 border-[#1E3F21] rounded-2xl p-5 shadow-2xl flex flex-col justify-between">
          <div className="space-y-4 font-mono">
            <div className="border-b border-[#1E3F21] pb-3 text-center">
              <span className="text-3xl">📝</span>
              <h3 className="text-xs font-extrabold text-white uppercase tracking-wider mt-1">CARIBBEAN BLUEPRINT CODES</h3>
              <p className="text-[10px] text-stone-400">HOW SEQUENTIAL TYCOON WORKS</p>
            </div>

            <div className="space-y-3 text-[11px] leading-relaxed text-stone-250">
              <p>
                1. 📖 <strong className="text-white">Active Quest:</strong> Press any unlocked yellow mission card on the left list, this marks the project active.
              </p>
              <p>
                2. 🛣️ <strong className="text-white">Collect Materials:</strong> Need plaster, block structures or doors? Access the <strong className="text-[#E5AF19]">SHOP</strong> tab to purchase those using coins.
              </p>
              <p>
                3. 🏗️ <strong className="text-white">Map Inspection:</strong> Return to the 3D Yard. Tap on the flashing object with the quest arrows. Press <strong className="text-[#E5AF19]">EXECUTE CODES</strong> to initiate construction!
              </p>
              <p>
                4. 🎖️ <strong className="text-white">Progression Unlocked:</strong> Watch the upgrade build and immediately claim coins & unlock next tiers!
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-[#1E3F21]/60 mt-6 text-center">
            <span className="text-[10px] font-mono text-stone-500 uppercase block">CURRENT PROJECT ENEMY:</span>
            <span className="text-red-400 font-mono font-bold text-xs uppercase block mt-1 animate-pulse">⚙️ LACK OF HOUSING CORROSION</span>
          </div>
        </div>

      </main>

    </div>
  );
};
