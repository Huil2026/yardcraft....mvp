import React, { useState } from 'react';
import { useGameStore } from '../stores/useGameStore';
import { YardBuilderScene } from '../scenes/YardBuilderScene';
import { GameHeader } from '../components/GameHeader';
import { KingstonYardMap } from '../components/KingstonYardMap';
import { HelpCircle, Sparkles, Navigation, Hammer, Calendar } from 'lucide-react';

export const GameUI: React.FC = () => {
  const { currentScreen, setScreen, missions, activeMissionId } = useGameStore();
  const [showYardGuide, setShowYardGuide] = useState<boolean>(() => {
    return localStorage.getItem('yardcraft_guide_acknowledged') !== 'true';
  });

  const activeMission = missions.find(m => m.id === activeMissionId);

  return (
    <div className="h-screen w-full flex flex-col font-sans select-none overflow-hidden text-white relative">
      
      {/* 1. Global dashboard header */}
      <GameHeader onBackToMenu={() => setScreen('MAIN_MENU')} />

      {/* 2. Primary 3D Yard simulation scene */}
      <div className="flex-1 w-full relative">
        <YardBuilderScene />

        {/* GUIDED TYCOON INSTRUCTION CARD (Floats below the YARD KING badge offset) */}
        {showYardGuide && (
          <div className="absolute top-20 left-4 max-w-xs sm:max-w-sm w-[90%] bg-[#121E14]/95 backdrop-blur-md border border-[#E5AF19] p-4 rounded-xl z-20 shadow-2xl font-mono space-y-3 pointer-events-auto">
            <div className="flex justify-between items-center border-b border-[#223E26] pb-2">
              <span className="text-[#E5AF19] text-xs font-black flex items-center gap-1.5 uppercase">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" /> RECONSTRUCTION CODE 101
              </span>
              <button 
                onClick={() => {
                  setShowYardGuide(false);
                  localStorage.setItem('yardcraft_guide_acknowledged', 'true');
                }}
                className="text-stone-400 hover:text-white text-[10px] bg-black/40 px-1.5 py-0.5 rounded border border-stone-850 cursor-pointer"
              >
                ✕ HIDE
              </button>
            </div>

            <div className="space-y-2 text-xs leading-relaxed text-stone-300">
              {activeMission ? (
                <div className="space-y-2">
                  <p className="font-extrabold text-white uppercase flex items-center gap-1">
                    <Navigation className="w-4 h-4 text-emerald-400 rotate-45" />
                    CURRENT GOAL: {activeMission.title}
                  </p>
                  <p className="text-[11px] text-stone-400 bg-black/40 p-2 rounded border border-stone-850">
                    {activeMission.guideText}
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <p className="text-stone-200">
                    Welcome back, Chief! YardCraft is now a sequential reconstruction builder. Random block placement is locked.
                  </p>
                  <p className="text-[#E5AF19] font-bold">
                    👉 Open the "MISSIONS" tab in the bottom routing layout to activate your first town goal!
                  </p>
                </div>
              )}
            </div>

            {/* Quick tips label footer */}
            <div className="text-[9px] text-[#22C55E]/90 bg-[#162719] p-2 border border-[#2b4c2f]/40 rounded-lg flex items-center gap-2">
              <Hammer className="w-3.5 h-3.5" />
              <span>Tip: Buy required materials in the SHOP!</span>
            </div>

            {/* Acknowledgment Interactive CTA Button */}
            <button
              onClick={() => {
                setShowYardGuide(false);
                localStorage.setItem('yardcraft_guide_acknowledged', 'true');
              }}
              className="w-full bg-[#E5AF19] hover:bg-yellow-500 text-black py-2 rounded-lg font-mono font-black text-xs uppercase tracking-widest cursor-pointer shadow-md transition-all active:scale-95 text-center flex items-center justify-center gap-1.5"
            >
              <span>I Acknowledge & Continue</span>
            </button>
          </div>
        )}

        {/* HOW TO TOGGLE TRIGGER IF CLOSED */}
        {!showYardGuide && (
          <button
            onClick={() => setShowYardGuide(true)}
            className="absolute top-20 left-4 z-20 p-2.5 bg-black/85 hover:bg-black rounded-xl border border-[#2e5c33] text-[#E5AF19] transition cursor-pointer"
            title="Open Help Manual"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        )}

        {/* Dynamic Vector Map Overlay */}
        {currentScreen === 'MAP' && (
          <KingstonYardMap onClose={() => setScreen('YARD')} />
        )}

      </div>

    </div>
  );
};
