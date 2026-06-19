import React from 'react';
import { useGameStore } from '../stores/useGameStore';
import { ArrowLeft, Coins, Layers, HardHat, Heart, RotateCcw, Volume2, VolumeX, Sparkles } from 'lucide-react';

interface GameHeaderProps {
  onBackToMenu?: () => void;
  showBackButton?: boolean;
}

export const GameHeader: React.FC<GameHeaderProps> = ({ onBackToMenu, showBackButton = true }) => {
  const { 
    coins, 
    happiness, 
    level, 
    exp, 
    expToNextLevel, 
    materials, 
    currentScreen, 
    setScreen, 
    settings, 
    updateSettings, 
    resetGame 
  } = useGameStore();

  const handleToggleSound = () => {
    const isMuted = settings.musicVolume === 0;
    updateSettings({ 
      musicVolume: isMuted ? 0.6 : 0, 
      sfxVolume: isMuted ? 0.8 : 0 
    });
  };

  const handleResetClick = () => {
    if (window.confirm('Are you sure you want to reset your Kingston Yard? This deletes all structural upgrades, coins, and stockpiled inventory.')) {
      resetGame();
    }
  };

  return (
    <header className="relative w-full bg-[#142315] border-b-4 border-[#E5AF19] text-white px-3 py-2.5 z-30 select-none shadow-xl font-mono">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Left Side: Yard King Avatar card */}
        <div className="flex items-center gap-3">
          {showBackButton && currentScreen !== 'MAIN_MENU' && (
            <button
              onClick={() => {
                if (onBackToMenu) onBackToMenu();
                else setScreen('MAIN_MENU');
              }}
              className="bg-[#213723] hover:bg-[#2C4A2E] border border-[#2e5c33] active:scale-95 text-white p-2 rounded-xl cursor-pointer transition-all flex items-center justify-center"
              title="Return to Menu"
            >
              <ArrowLeft className="w-5 h-5 text-[#E5AF19]" />
            </button>
          )}

          <div className="flex items-center bg-[#0C140D] border-2 border-[#E5AF19] p-1.5 rounded-xl gap-2 min-w-[200px]">
            <div className="relative w-10 h-10 bg-[#E5AF19] rounded-lg flex items-center justify-center border-2 border-black font-mono text-xl shadow-inner select-none">
              👑
              <div className="absolute -bottom-1 -right-1 bg-green-800 border border-[#E5AF19] text-[9px] px-1 rounded-full text-white font-bold">
                Lvl {level}
              </div>
            </div>
            <div className="flex-1 min-w-0 font-sans">
              <div className="text-xs font-black text-[#E5AF19] tracking-tight uppercase flex items-center gap-1 leading-none">
                YARD KING
                <span className="text-[8px] bg-red-650 text-white font-mono px-1.5 py-0.5 rounded font-black tracking-widest">MVP</span>
              </div>
              <div className="w-full bg-stone-800 h-2 rounded-full mt-1.5 overflow-hidden relative border border-black/30">
                <div 
                  className="bg-green-500 h-full transition-all duration-300" 
                  style={{ width: `${(exp / expToNextLevel) * 100}%` }} 
                />
              </div>
              <div className="text-[8px] text-gray-400 font-mono flex justify-between mt-0.5">
                <span>XP Progress</span>
                <span>{exp.toLocaleString()} / {expToNextLevel.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Dynamic Resource HUD Counters (matches Provided Screenshot ratios perfectly) */}
        <div className="grid grid-cols-4 sm:flex sm:items-center gap-2">
          {/* Coins ($8,450) */}
          <div className="flex flex-col sm:flex-row items-center sm:bg-[#0C140D] p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-[#4E3725] gap-1 select-none" title="Coins">
            <span className="text-[#E5AF19] text-base">🪙</span>
            <div className="text-center sm:text-left">
              <div className="text-[8px] text-stone-400 uppercase font-black leading-none font-mono">COINS</div>
              <div className="text-[11px] sm:text-xs font-mono font-black tracking-tight text-[#E5AF19]">
                ${coins.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Lumber (starts at 1,230) */}
          <div className="flex flex-col sm:flex-row items-center sm:bg-[#0C140D] p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-[#4E3725] gap-1 select-none" title="Timber Lumber">
            <span className="text-orange-400 text-base">🪵</span>
            <div className="text-center sm:text-left">
              <div className="text-[8px] text-stone-400 uppercase font-black leading-none font-mono">Lumber</div>
              <div className="text-[11px] sm:text-xs font-mono font-black tracking-tight text-orange-200">
                {materials.lumber.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Concrete Blocks (starts at 950) */}
          <div className="flex flex-col sm:flex-row items-center sm:bg-[#0C140D] p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-[#4E3725] gap-1 select-none" title="Concrete Blocks">
            <span className="text-blue-300 text-base">🧱</span>
            <div className="text-center sm:text-left">
              <div className="text-[8px] text-stone-400 uppercase font-black leading-none font-mono">Blocks</div>
              <div className="text-[11px] sm:text-xs font-mono font-black tracking-tight text-blue-200">
                {materials.concrete_blocks.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Community Happiness / Heart Percentage */}
          <div className="flex flex-col sm:flex-row items-center sm:bg-[#0C140D] p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-[#4E3725] gap-1 select-none" title="Community Happiness Status">
            <Heart className="w-4 h-4 text-emerald-400 fill-emerald-500/25" />
            <div className="text-center sm:text-left">
              <div className="text-[8px] text-stone-400 uppercase font-black leading-none font-mono">Heart</div>
              <div className="text-[11px] sm:text-xs font-mono font-black tracking-tight text-emerald-400">
                {happiness}%
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: utility controls audio mute & reset */}
        <div className="flex items-center justify-end gap-2 text-xs">
          {/* Mute toggle button */}
          <button
            onClick={handleToggleSound}
            className="p-1 px-2.5 rounded-lg bg-[#24173F] hover:bg-[#342456] text-purple-200 border border-[#8B5CF6]/30 cursor-pointer active:scale-95 flex items-center gap-1.5 transition-all text-[11px]"
            title="Toggle Audio Feedback"
          >
            {settings.musicVolume === 0 ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-purple-400" />
                <span>Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Sound On</span>
              </>
            )}
          </button>

          {/* Reset button */}
          <button
            onClick={handleResetClick}
            className="p-1.5 rounded-lg bg-[#3F1717] hover:bg-[#562222] text-red-200 border border-red-800/40 cursor-pointer active:scale-95 transition-all flex items-center justify-center"
            title="Reset Game State"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </header>
  );
};
