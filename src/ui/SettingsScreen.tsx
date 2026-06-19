import React from 'react';
import { useGameStore } from '../stores/useGameStore';
import { GameHeader } from '../components/GameHeader';
import { Settings, Volume2, Eye, Sun, RotateCcw, ShieldAlert, ArrowLeft } from 'lucide-react';

export const SettingsScreen: React.FC = () => {
  const { settings, updateSettings, resetGame, setScreen, triggerNotification } = useGameStore();

  const handleReturnToMenu = () => {
    setScreen('YARD');
  };

  const handleToggleGrid = () => {
    updateSettings({ showGrid: !settings.showGrid });
    triggerNotification(`Grid assist line display: ${!settings.showGrid ? 'ENABLED' : 'DISABLED'}`, 'info');
  };

  const handleToggleQuality = () => {
    updateSettings({ highQuality: !settings.highQuality });
    triggerNotification(`Heavy rendering shadows: ${!settings.highQuality ? 'ENABLED' : 'DISABLED'}`, 'info');
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    updateSettings({ musicVolume: vol, sfxVolume: vol });
  };

  const handleFullReset = () => {
    if (window.confirm('🛑 DANGER! Are you absolutely sure you want to delete your Kingston Yard legacy? This resets everything.')) {
      resetGame();
      triggerNotification('Progress deleted.', 'warning');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#111A13] text-white flex flex-col font-sans select-none">
      <GameHeader onBackToMenu={handleReturnToMenu} />

      <main className="flex-1 max-w-2xl w-full mx-auto p-4 md:p-8 flex flex-col gap-6">
        
        {/* Title block */}
        <div className="flex items-center gap-3 border-b border-stone-800 pb-4">
          <Settings className="w-8 h-8 text-gray-400" />
          <div>
            <span className="text-[10px] text-gray-400 font-mono tracking-wider font-extrawide uppercase">
              PREFERENCES / UTILITY
            </span>
            <h2 className="text-3xl font-extrabold">YARD SETTINGS</h2>
          </div>
        </div>

        {/* Audio Volume block */}
        <div className="bg-[#142316]/90 border-2 border-stone-800 p-5 rounded-2xl flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-purple-400" />
            <h3 className="font-extrabold text-stone-100">AUDIO SYSTEM</h3>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs text-stone-400 flex justify-between font-mono">
              <span>Primary Audio Volume</span>
              <span className="text-purple-300 font-bold">{Math.round(settings.musicVolume * 100)}%</span>
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.musicVolume}
              onChange={handleVolumeChange}
              className="w-full accent-purple-500 bg-stone-900 cursor-pointer h-2 rounded-lg"
            />
          </div>
        </div>

        {/* Graphic & Visibility Preferences */}
        <div className="bg-[#142316]/90 border-2 border-stone-800 p-5 rounded-2xl flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-sky-400" />
            <h3 className="font-extrabold text-stone-100">VISUAL SCHEMES</h3>
          </div>
          
          <div className="flex items-center justify-between py-1 border-b border-stone-900/50">
            <div className="flex flex-col">
              <span className="text-sm font-bold text-stone-200">Voxel grid assist lines</span>
              <span className="text-[11px] text-stone-500">Show helpful box markings in the sandbox floor plane</span>
            </div>
            <button
              onClick={handleToggleGrid}
              className={`p-1.5 px-4 rounded font-bold text-xs cursor-pointer ${
                settings.showGrid ? 'bg-green-600 text-white' : 'bg-stone-800 text-stone-450'
              }`}
            >
              {settings.showGrid ? 'SHOWN' : 'HIDDEN'}
            </button>
          </div>

          <div className="flex items-center justify-between py-1">
            <div className="flex flex-col">
              <span className="text-sm font-bold text-stone-200">Cast direction dynamic shadows</span>
              <span className="text-[11px] text-stone-500 flex flex-col sm:flex-row">
                <span>Enhances 3D realism. Disable for faster fps on mobile devices.</span>
              </span>
            </div>
            <button
              onClick={handleToggleQuality}
              className={`p-1.5 px-4 rounded font-bold text-xs cursor-pointer ${
                settings.highQuality ? 'bg-green-600 text-white' : 'bg-stone-800 text-stone-455'
              }`}
            >
              {settings.highQuality ? 'HIGH-SHADOW' : 'LIGHTWEIGHT'}
            </button>
          </div>
        </div>

        {/* Game reset hazard block */}
        <div className="bg-red-950/20 border-2 border-red-950 p-5 rounded-2xl flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-500 animate-pulse" />
            <h3 className="font-extrabold text-red-100">DANGER SETTINGS</h3>
          </div>
          <p className="text-xs text-red-200/70 leading-relaxed leading-normal">
            Restarting clear out all local storage keys. This resets all completed missions, unlocked building blueprints, and resource pools back to default startup balances.
          </p>
          <button
            onClick={handleFullReset}
            className="self-start inline-flex items-center gap-1.5 bg-red-650 hover:bg-red-600 text-white py-2 px-4 rounded-xl text-xs font-bold cursor-pointer transition-all active:scale-95"
            style={{ backgroundColor: '#DC2626' }}
          >
            <RotateCcw className="w-4 h-4" />
            ERASE PROGRESS FOREVER
          </button>
        </div>

        {/* Back navigation button */}
        <button
          onClick={handleReturnToMenu}
          className="w-full bg-stone-900 hover:bg-stone-850 py-3 rounded-xl border border-stone-800 font-bold text-sm text-center cursor-pointer flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>RETURN TO MAIN MENU</span>
        </button>

      </main>
    </div>
  );
};
