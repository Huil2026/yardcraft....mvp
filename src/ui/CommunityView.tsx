import React, { useState } from 'react';
import { useGameStore } from '../stores/useGameStore';
import { Users, ArrowLeft, Heart, MessageSquare, Flame } from 'lucide-react';

export const CommunityView: React.FC = () => {
  const { people, coins, improveNPCHappiness, buyMaterial, setScreen, triggerNotification } = useGameStore();
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);

  const handleReturnToMenu = () => {
    setScreen('MAIN_MENU');
  };

  const activePerson = people.find(p => p.id === selectedPersonId);

  // Play direct Domino Game! High stake friendly gamble
  const handlePlayDomino = (personId: string, name: string) => {
    const cost = 150;
    const storeState = useGameStore.getState();

    if (storeState.coins < cost) {
      triggerNotification(`Bredrin, you need $${cost} coins to sit down at the double-six domino board!`, 'warning');
      return;
    }

    // Deduct entry fee
    useGameStore.setState({ coins: storeState.coins - cost });

    // Roll result
    const winChance = Math.random() < 0.55; // 55% chance of winning
    if (winChance) {
      const prize = 350;
      useGameStore.setState({ coins: useGameStore.getState().coins + prize });
      improveNPCHappiness(personId, 20);
      triggerNotification(`SLAP! 🀰 You slammed a double-six to lock the board against ${name}! Won +$${prize} Coins & +20% Community Heart!`, 'success');
    } else {
      improveNPCHappiness(personId, 12);
      triggerNotification(`Respect! ${name} out-played you with a swift five-two domino block. Gained +12% relation bonus!`, 'info');
    }
  };

  // Support NPC project donation
  const handleSponsorProject = (personId: string, name: string) => {
    const donation = 500;
    const storeState = useGameStore.getState();

    if (storeState.coins < donation) {
      triggerNotification(`Missing funds! Sponsor donation is $${donation} coins.`, 'warning');
      return;
    }

    useGameStore.setState({ coins: storeState.coins - donation });
    improveNPCHappiness(personId, 35);
    triggerNotification(`Sponsored local initiative with $500 coins! ${name} is extremely thankful. (+35% Happiness)`, 'success');
  };

  return (
    <div className="min-h-screen w-full bg-[#0E1510] text-[#E2E8F0] flex flex-col font-sans select-none pb-12">
      {/* HEADER HUD */}
      <header className="bg-[#142318] border-b-2 border-[#1E3F21] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setScreen('YARD')}
            className="p-1.5 bg-black/40 hover:bg-black/80 rounded-xl border border-stone-800 transition text-[#E5AF19] flex items-center gap-1 font-mono text-xs uppercase"
          >
            ← BACK TO YARD
          </button>
          <div>
            <h1 className="text-sm font-black uppercase text-white font-mono tracking-wider">COMMUNITY ADVISORY</h1>
            <p className="text-[10px] text-stone-400 font-mono">REGISTRY OF LOCAL RESIDENTS • ELDERS COUNCIL</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-black/50 px-3 py-1.5 rounded-xl border border-[#483726]">
          <span className="text-stone-400 font-mono text-[10px] uppercase">COIN BALANCE:</span>
          <span className="text-[#E5AF19] font-black font-mono text-sm">${coins.toLocaleString()}</span>
        </div>
      </header>

      {/* CORE WRAPPER */}
      <main className="max-w-6xl w-full mx-auto p-4 md:p-6 flex-1 flex flex-col lg:flex-row gap-6 mt-4">
        
        {/* LEFT COLUMN: RESIDENTS GRID */}
        <div className="flex-1 space-y-4">
          <div className="border-b border-[#1E4322] pb-2">
            <span className="text-[9px] font-mono tracking-widest text-[#E5AF19] uppercase font-black">
              KINGSTON YARD INHABITANTS
            </span>
            <h2 className="text-2xl font-black font-mono text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-[#22C55E]" />
              YARD PEOPLE & RESIDENTS
            </h2>
            <p className="text-xs text-stone-400 font-mono mt-1 leading-relaxed">
              Our neighborhood elders and builders keep the history of the land alive. Listen to their guidance, challenge them to domino games, or fund special community projects!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {people.map((person) => {
              const isSelected = selectedPersonId === person.id;
              
              return (
                <div
                  key={person.id}
                  onClick={() => setSelectedPersonId(person.id)}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer select-none space-y-3 relative ${
                    isSelected 
                      ? 'bg-[#1F3322] border-[#E5AF19]' 
                      : 'bg-[#132216]/60 border-[#223E25] hover:border-[#38653C]'
                  }`}
                >
                  {/* Floating relation badge */}
                  <div className="absolute top-4 right-4 bg-black/55 px-2 py-0.5 rounded border border-[#2b4c2f] font-mono text-[10px] text-green-400">
                    💖 {person.happiness}% HEART
                  </div>

                  {/* Profile info */}
                  <div className="flex items-center gap-3">
                    <span className="w-12 h-12 rounded-full bg-black/40 flex items-center justify-center text-2xl shadow border border-stone-800">
                      {person.avatar}
                    </span>
                    <div>
                      <h3 className="font-extrabold font-mono text-white text-sm uppercase tracking-wide">
                        {person.name}
                      </h3>
                      <span className="text-[10px] text-amber-500 font-mono block">
                        {person.role}
                      </span>
                    </div>
                  </div>

                  {/* Speech Quote */}
                  <p className="text-xs text-stone-300 italic font-mono bg-black/40 p-3 rounded-lg border border-stone-850/60 leading-relaxed min-h-[50px]">
                    "{person.quote}"
                  </p>

                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayDomino(person.id, person.name);
                      }}
                      className="flex-1 py-1.5 bg-[#E5AF19] hover:bg-[#F2C037] active:scale-95 transition text-black font-black uppercase text-[10px] rounded-lg tracking-wider font-mono outline-none"
                    >
                      Domino ($-150)
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSponsorProject(person.id, person.name);
                      }}
                      className="flex-1 py-1.5 bg-green-700 hover:bg-green-600 active:scale-95 transition text-white font-bold text-[10px] rounded-lg font-mono outline-none"
                    >
                      Support Goal ($-500)
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: REVERED ELDERS LAW */}
        <div className="w-full lg:w-80 bg-[#121F14] border-2 border-[#1E3F21] rounded-2xl p-5 shadow-2xl flex flex-col justify-between">
          <div className="space-y-4 font-mono">
            <div className="border-b border-[#1E3F21] pb-3 text-center">
              <span className="text-3xl">🌴</span>
              <h3 className="text-xs font-extrabold text-white uppercase tracking-wider mt-1">HERITAGE COUNCIL BLUEPRINTS</h3>
              <p className="text-[10px] text-stone-400">YARD RECREATIONAL STANDARDS</p>
            </div>

            <div className="space-y-3 text-[11px] leading-relaxed text-stone-250">
              <p>
                🔒 Miss Ivy requests clean zinc roofing. Completing the <strong className="text-[#E5AF19]">Better Homes</strong> mission secures her peace of mind and grants access to the electrical grid.
              </p>
              <p>
                👴🏾 Captain Shervin is an ultimate domino tile master. Rebuild the community center lot to lock tables and play the six-love match!
              </p>
              <p>
                🧔🏾 Uncle Ras uses deep rainwater reservoirs. Pave roads first to enable heavy transport of his storage drums.
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-[#1E3F21]/60 mt-6 text-center">
            <span className="text-[10px] font-mono text-stone-500 uppercase block text-center">Island Relations Status:</span>
            <span className="text-[#22C55E] font-mono font-black text-xs uppercase block mt-1 animate-pulse">💚 PEACEFUL HARMONY IN MOTION</span>
          </div>
        </div>

      </main>
    </div>
  );
};
