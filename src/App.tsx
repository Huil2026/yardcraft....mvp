import React from 'react';
import { useGameStore } from './stores/useGameStore';
import { MainMenu } from './ui/MainMenu';
import { GameUI } from './ui/GameUI';
import { MissionScreen } from './ui/MissionScreen';
import { InventoryScreen } from './ui/InventoryScreen';
import { CommunityView } from './ui/CommunityView';
import { SettingsScreen } from './ui/SettingsScreen';
import { ShopScreen } from './ui/ShopScreen';
import { BellRing, X, Home, Compass, ClipboardList, Briefcase, Sparkles, Navigation } from 'lucide-react';

export default function App() {
  const { currentScreen, setScreen, notification, dismissNotification } = useGameStore();

  return (
    <div className="w-full min-h-screen bg-[#0E1510] text-[#E2E8F0] overflow-x-hidden relative font-sans flex flex-col justify-between">
      
      {/* PRIMARY ACTIVE CONTENT ROUTER */}
      <div className="flex-1 w-full relative">
        {currentScreen === 'MAIN_MENU' && <MainMenu />}
        {(currentScreen === 'YARD' || currentScreen === 'MAP') && <GameUI />}
        {currentScreen === 'MISSIONS' && <MissionScreen />}
        {currentScreen === 'INVENTORY' && <InventoryScreen />}
        {currentScreen === 'PEOPLE' && <CommunityView />}
        {currentScreen === 'SHOP' && <ShopScreen />}
        {currentScreen === 'SETTINGS' && <SettingsScreen />}
      </div>

      {/* DYNAMIC NAVIGATION DECK ON HUD (HIDDEN ON MAIN MENU) */}
      {currentScreen !== 'MAIN_MENU' && (
        <nav className="relative z-30 w-full bg-[#142318] border-t-4 border-[#E5AF19] py-2 px-1 shadow-[0_-5px_15px_rgba(0,0,0,0.5)]">
          <div className="max-w-4xl mx-auto flex items-center justify-around gap-1">
            
            {[
              { id: 'YARD', label: 'Yard', icon: '🌴' },
              { id: 'MAP', label: 'Map', icon: '🗺️' },
              { id: 'MISSIONS', label: 'Missions', icon: '📝' },
              { id: 'INVENTORY', label: 'Inventory', icon: '🪵' },
              { id: 'PEOPLE', label: 'People', icon: '👥' },
              { id: 'SHOP', label: 'Shop', icon: '🏪' },
              { id: 'SETTINGS', label: 'Settings', icon: '⚙️' }
            ].map((tab) => {
              const isSelected = currentScreen === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setScreen(tab.id as any)}
                  className={`flex flex-col items-center justify-center py-1.5 px-2.5 rounded-xl transition-all font-mono uppercase font-black select-none cursor-pointer flex-1 outline-none ${
                    isSelected 
                      ? 'bg-[#E5AF19] text-black scale-105 border border-white font-black' 
                      : 'text-stone-300 hover:bg-black/30'
                  }`}
                >
                  <span className="text-base leading-none mb-0.5">{tab.icon}</span>
                  <span className="text-[9px] tracking-wide truncate">{tab.label}</span>
                </button>
              );
            })}

          </div>
        </nav>
      )}

      {/* GLOBAL FLOATING TELEGRAPHS (NOTIFICATIONS TOAST) */}
      {notification && (
        <div 
          className="fixed top-20 left-1/2 -translate-x-1/2 w-[92%] max-w-md bg-[#162719] border-2 shadow-2xl p-4 rounded-xl z-50 flex items-start gap-3 animate-bounce border-[#E5AF19]"
          style={{
            borderColor: 
              notification.type === 'success' ? '#22C55E' : 
              notification.type === 'warning' ? '#EF4444' : '#E5AF19',
          }}
        >
          <div className="p-2 bg-black/40 rounded-lg flex-shrink-0 mt-0.5">
            <BellRing className={`w-4 h-4 ${
              notification.type === 'success' ? 'text-green-400' :
              notification.type === 'warning' ? 'text-red-400' : 'text-sky-400'
            }`} />
          </div>

          <div className="flex-1 text-xs font-mono leading-relaxed text-stone-250">
            <div className="font-extrabold uppercase text-[10px] tracking-wider mb-0.5 flex items-center gap-1">
              <span>YARD TELEGRAPH</span>
              {notification.type === 'success' && <span className="text-green-400">(RESPECT!)</span>}
            </div>
            <p className="text-white font-sans text-xs">{notification.message}</p>
          </div>

          <button 
            onClick={dismissNotification}
            className="text-stone-500 hover:text-stone-300 p-1 rounded-full hover:bg-black/20 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

    </div>
  );
}
