import React from 'react';
import { useGameStore } from '../stores/useGameStore';
import { Play, RotateCcw, Award, Sparkles, Users, MessageSquare, Heart, Settings, ShieldCheck, SunDim } from 'lucide-react';

export const MainMenu: React.FC = () => {
  const { setScreen, coins, level, resetGame, triggerNotification } = useGameStore();

  const handleContinue = () => {
    setScreen('YARD');
    triggerNotification('Loaded Kingston Yard successfully. Happy building!', 'success');
  };

  const handleNewGame = () => {
    if (window.confirm('Do you want to start a brand new yard? Your current 3D buildings will be reset.')) {
      resetGame();
      setScreen('YARD');
      triggerNotification('Created a fresh Jamaican yard. Welcome, architect!', 'success');
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-y-auto bg-gradient-to-tr from-[#1E5236] via-[#111A13] to-[#8D5B4C] flex flex-col items-center justify-between p-4 md:p-8 select-none text-white font-sans">
      
      {/* Floating particles/clouds decoration */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-yellow-300/10 via-[#1E5236]/0 to-[#8D5B4C]/10 pointer-events-none" />

      {/* TOP HEADER BRAND LOGO ROW */}
      <div className="w-full max-w-5xl flex justify-between items-center z-10">
        <div className="text-[10px] md:text-xs font-mono tracking-widest text-[#E5AF19] font-bold bg-[#142316] px-3 py-1.5 rounded-full border border-[#E5AF19]/30">
          THE HULIGANVERSE PRESENTS
        </div>
        <div className="flex gap-2">
          <span className="text-xs bg-[#1E293B] border border-gray-700 text-gray-300 px-2.5 py-1 rounded">PC / MOBILE</span>
          <span className="text-xs bg-[#059669] border border-green-400 text-white px-2.5 py-1 rounded font-bold">ESRB: EVERYONE</span>
        </div>
      </div>

      {/* MAIN BODY HERO GRID */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto py-8 z-10">
        
        {/* LEFT COLUMN: HERO CHARACTER GRAPHICAL CARD */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
          
          {/* Main Visual box framed like voxel cover */}
          <div className="relative w-full max-w-[340px] bg-gradient-to-b from-[#38BDF8] to-[#1E3A8A] rounded-2xl border-4 border-[#E5AF19] p-4 shadow-2xl flex flex-col items-center text-center overflow-hidden">
            
            {/* Voxel Sky background lines */}
            <div className="absolute top-4 left-0 right-0 h-16 bg-[#FCD34D]/20 -skew-y-6" />
            <div className="absolute top-10 left-10 w-12 h-12 bg-yellow-300 rounded-full blur-md opacity-70 animate-pulse" />

            <div className="z-10 mt-2 font-mono text-xs text-yellow-300 font-extrabold tracking-wider bg-black/40 px-2 py-0.5 rounded-full">
              KGN DISTRICT
            </div>

            {/* Simulated Lego/Voxel Character (The Yard King) built in custom high-fidelity Tailwind */}
            <div className="w-48 h-56 relative my-4 flex items-center justify-center transform hover:scale-105 duration-300">
              
              {/* Crown */}
              <div className="absolute top-2 w-20 h-5 bg-[#E5AF19] border-2 border-black rounded-t flex justify-between px-1 z-20">
                <div className="w-3 h-3 bg-red-600 rounded-full -mt-1.5 border border-black" />
                <div className="w-3 h-3 bg-emerald-600 rounded-full -mt-1.5 border border-black" />
                <div className="w-3 h-3 bg-blue-600 rounded-full -mt-1.5 border border-black" />
              </div>

              {/* Head Block */}
              <div className="absolute top-6 w-24 h-24 bg-[#B45309] border-2 border-black rounded-lg flex flex-col items-center justify-end z-10 shadow-lg">
                {/* Sunglasses */}
                <div className="w-22 h-7 bg-black rounded-md relative -bottom-5 flex border-2 border-[#1E5236] px-1 justify-between z-30">
                  <div className="w-9 h-full bg-[#1E5236] rounded-full relative overflow-hidden flex items-center justify-center">
                    <div className="text-[6px] font-bold text-[#E5AF19]">🇯🇲</div>
                  </div>
                  <div className="w-9 h-full bg-[#1E5236] rounded-full relative overflow-hidden flex items-center justify-center">
                    <div className="text-[6px] font-bold text-[#E5AF19]">🇯🇲</div>
                  </div>
                </div>
                {/* Beard (Voxel block shape) */}
                <div className="w-20 h-6 bg-stone-900 rounded-b-md border-t border-black/30" />
              </div>

              {/* T-Shirt Torso */}
              <div className="absolute top-28 w-32 h-24 bg-[#E25C05] border-2 border-black rounded-lg z-0 flex flex-col items-center shadow-lg">
                {/* Chest Emblem */}
                <span className="text-[9px] font-mono tracking-wider font-extrawide text-yellow-300 mt-2 bg-black/40 px-2 rounded-full">
                  KINGSTON
                </span>
                {/* Confident Arms Crossed (Voxel style) */}
                <div className="w-36 h-8 bg-[#C2410C] border border-black rounded absolute bottom-2 flex justify-between px-2">
                  <div className="w-8 h-full bg-[#B45309] -ml-2 rounded-l border-r border-black" />
                  <span className="text-[9px] text-[#E5AF19] font-bold py-1 leading-none">YAAD</span>
                  <div className="w-8 h-full bg-[#B45309] -mr-2 rounded-r border-l border-black" />
                </div>
              </div>

              {/* Royal Shorts */}
              <div className="absolute top-[204px] w-28 h-12 bg-white border-2 border-black rounded-b-md z-0 flex justify-around p-1">
                <span className="text-stone-900 font-bold text-xs">👑</span>
                <span className="text-stone-900 font-bold text-xs">👑</span>
                <span className="text-stone-900 font-bold text-xs">👑</span>
              </div>
            </div>

            {/* Bottom Slogan Badges */}
            <div className="z-10 bg-black/70 p-2 rounded-xl border border-[#E5AF19]/30 w-full">
              <div className="text-xs font-bold text-white uppercase tracking-wider">
                BUILD. UPGRADE. UNITE.
              </div>
              <div className="text-[10px] text-green-300 font-medium">
                Build Jamaica. Build Legacy.
              </div>
            </div>
            
          </div>
        </div>

        {/* RIGHT COLUMN: BIG LOGO TITLE & NAVIGATION ACTION BUTTONS */}
        <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left">
          
          {/* Main Title Shield */}
          <div className="mb-6 relative">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white stroke-black drop-shadow-[0_5px_5px_rgba(0,0,0,0.8)] filter">
              YARD<span className="text-[#E5AF19]">CRAFT</span>
            </h1>
            
            {/* Island wood sign description */}
            <div className="inline-block mt-3 bg-[#3E2723] hover:bg-[#4E3629] border-2 border-[#8D5B4C] p-2.5 rounded-xl shadow-md transform -skew-y-1">
              <p className="text-xs md:text-sm font-bold text-[#E5AF19] uppercase tracking-wide flex items-center justify-center lg:justify-start gap-1">
                <span>🇯🇲 One Yard. One People. One Future.</span>
              </p>
            </div>
          </div>

          {/* MENUS BUTTON LIST */}
          <div className="flex flex-col gap-3 max-w-sm mx-auto lg:mx-0">
            
            {/* Action 1: CONTINUE */}
            <button
              onClick={handleContinue}
              className="group relative bg-[#E5AF19] hover:bg-[#F2C236] border-b-4 border-amber-800 text-black p-3.5 px-5 rounded-xl font-bold text-left flex items-center justify-between shadow-lg cursor-pointer active:scale-[0.98] transition-transform"
            >
              <div>
                <div className="text-xs font-extrabold text-amber-950 uppercase opacity-75">CONTINUE SAVED GAME</div>
                <div className="text-sm font-extrabold font-mono text-black">LEVEL {level} • ${coins.toLocaleString()} COINS</div>
              </div>
              <div className="bg-amber-950/20 p-1.5 rounded-lg group-hover:translate-x-1 duration-200">
                <Play className="w-5 h-5 text-black fill-black" />
              </div>
            </button>

            {/* Grid structure buttons (Missions vs Inventory vs Community) */}
            <div className="grid grid-cols-2 gap-2.5">
              
              <button
                onClick={() => setScreen('MISSIONS')}
                className="bg-[#1E293B] hover:bg-[#2D3E50] border-b-4 border-slate-900 text-slate-100 p-3 rounded-lg font-bold text-xs text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform animate-pulse"
              >
                <Award className="w-5 h-5 text-[#E5AF19]" />
                <span>MISSIONS LIST</span>
              </button>

              <button
                onClick={() => setScreen('INVENTORY')}
                className="bg-[#1E293B] hover:bg-[#2D3E50] border-b-4 border-slate-900 text-slate-100 p-3 rounded-lg font-bold text-xs text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
              >
                <Sparkles className="w-5 h-5 text-[#38BDF8]" />
                <span>MATERIALS INVENT</span>
              </button>

              <button
                onClick={() => setScreen('PEOPLE')}
                className="bg-[#1E293B] hover:bg-[#2D3E50] border-b-4 border-slate-900 text-slate-100 p-3 rounded-lg font-bold text-xs text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
              >
                <Users className="w-5 h-5 text-emerald-400" />
                <span>PEOPLE & ELDERS</span>
              </button>

              <button
                onClick={() => setScreen('SETTINGS')}
                className="bg-[#1E293B] hover:bg-[#2D3E50] border-b-4 border-slate-900 text-slate-100 p-3 rounded-lg font-bold text-xs text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
              >
                <Settings className="w-5 h-5 text-gray-400" />
                <span>SETTINGS</span>
              </button>

            </div>

            {/* Action 2: NEW GAME RESET */}
            <button
              onClick={handleNewGame}
              className="bg-red-950/40 hover:bg-red-950/80 border border-red-800 text-red-255 font-bold py-2 rounded-lg text-xs"
            >
              Reset / Start Fresh Rebuild
            </button>

          </div>

          {/* DAILY TIP CHALKBOARD */}
          <div className="mt-8 max-w-sm mx-auto lg:mx-0 bg-stone-900/60 p-3.5 rounded-xl border border-stone-800 text-left font-mono">
            <div className="text-[10px] uppercase tracking-widest text-[#E5AF19] font-extrabold flex items-center gap-1">
              <SunDim className="w-3.5 h-3.5" />
              <span>COMMUNITY DAILY ADVICE:</span>
            </div>
            <p className="text-xs text-stone-300 mt-1 leading-relaxed">
              "Upgrade roads to improve local speed. A grand Community Center unlocks Reggae domino matches."
            </p>
          </div>

        </div>

      </div>

      {/* FOOTER BAR: COPYRIGHT & INTENTIONAL SYSTEM INDICATORS */}
      <footer className="w-full max-w-5xl flex flex-col md:flex-row items-center justify-between text-xs text-gray-400 border-t border-gray-800/60 pt-4 mt-8 z-10 gap-3">
        <div>
          <span>© 2026 The Huliganverse. All rights reserved. Built with pride for Jamaica legacy.</span>
        </div>
        <div className="flex gap-4">
          <a href="#" className="hover:text-white flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5" /> Discord
          </a>
          <a href="#" className="hover:text-white flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Guide
          </a>
          <a href="#" className="hover:text-white flex items-center gap-1 text-[#E5AF19]">
            <Heart className="w-3.5 h-3.5 fill-[#E5AF19]" /> Support Jamaica
          </a>
        </div>
      </footer>

    </div>
  );
};
