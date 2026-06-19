import React, { useState } from 'react';
import { useGameStore } from '../stores/useGameStore';
import { MATERIALS_CATALOG } from '../data/gameData';
import { MaterialType } from '../types';
import { ArrowLeft, Box, Fuel, ShieldAlert, ArrowUpDown } from 'lucide-react';

type MainCategoryFilter = 'all' | 'materials' | 'resources' | 'tools' | 'utilities' | 'special';

export const InventoryScreen: React.FC = () => {
  const { materials, setScreen } = useGameStore();
  const [activeCategory, setActiveCategory] = useState<MainCategoryFilter>('all');
  const [sortBy, setSortBy] = useState<'name' | 'quantity'>('name');

  // Calculate dynamic capacity exactly matching of cargo layout
  const materialSums = Object.values(materials).reduce((acc, curr) => acc + curr, 0);
  const maxStorage = 5000;
  const storagePercentage = Math.round((materialSums / maxStorage) * 100);

  // Filter Catalog
  const filteredCatalog = MATERIALS_CATALOG.filter((item) => {
    if (activeCategory === 'all') return true;
    return item.category === activeCategory;
  });

  // Sort Catalog
  const sortedCatalog = [...filteredCatalog].sort((a, b) => {
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name);
    } else {
      const bCount = materials[b.id] || 0;
      const aCount = materials[a.id] || 0;
      return bCount - aCount;
    }
  });

  return (
    <div className="min-h-screen w-full bg-[#1A110B] bg-cover bg-center text-white flex flex-col font-sans select-none relative pb-10">
      
      {/* WOOD TILED BACKDROP OVERLAY */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1C1710]/95 via-[#0E0B07]/97 to-[#040301]/99 pointer-events-none" />

      {/* HEADER HERO STRIP */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-4 pt-8 text-center space-y-1">
        
        {/* Dynamic Level & Money Top HUD */}
        <div className="flex items-center justify-between bg-black/60 border border-[#483726] p-2 px-4 rounded-xl max-w-md mx-auto mb-4 text-xs font-mono">
          <span className="text-[#E5AF19] font-black">YARD KINGPIN INVENTORY</span>
          <span className="text-stone-400">🔥 THE RIGHT MATERIAL. THE RIGHT MISSION.</span>
        </div>

        {/* Massive Styled INVENTORY Title */}
        <h1 className="text-4xl md:text-5xl font-black text-center tracking-widest text-[#FDFBEE] uppercase font-mono drop-shadow-[0_4px_6px_rgba(0,0,0,0.8)] select-none">
          🪵 INVENTORY 🌿
        </h1>
        <p className="text-[#E5AF19] font-bold text-[10px] tracking-widest uppercase font-mono">
          THE RIGHT MATERIAL. THE RIGHT MISSION. THE RIGHT FUTURE.
        </p>
      </header>

      {/* CORE FRAME LAYOUT */}
      <main className="relative z-10 max-w-7xl w-full mx-auto px-4 mt-6 flex flex-col lg:flex-row gap-6">

        {/* LEFT COLUMN: CATEGORIES & CAPACITY ENGINE */}
        <div className="w-full lg:w-72 shrink-0 space-y-4">
          
          {/* CATEGORY SELECTOR CONTAINER */}
          <div className="bg-[#241A12] border-2 border-[#4E3725] rounded-xl p-3 shadow-2xl space-y-2">
            <h2 className="text-[10px] font-black tracking-widest text-stone-400 font-mono uppercase pb-2 border-b border-[#362719] px-2">
              CATEGORIES
            </h2>

            <div className="flex flex-col gap-1 text-xs">
              {[
                { id: 'all', label: 'ALL ITEMS', icon: '📇' },
                { id: 'materials', label: 'BUILDING MATERIALS', icon: '🧱' },
                { id: 'resources', label: 'NATURAL RESOURCES', icon: '🌴' },
                { id: 'tools', label: 'TOOLS & EQUIPMENT', icon: '🛠️' },
                { id: 'utilities', label: 'UTILITIES', icon: '⚡' },
                { id: 'special', label: 'SPECIAL ITEMS', icon: '⭐' },
              ].map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id as MainCategoryFilter)}
                  className={`w-full p-3 rounded-lg text-left font-mono font-bold tracking-wide uppercase transition-all duration-150 flex items-center gap-3 ${
                    activeCategory === category.id
                      ? 'bg-[#E5AF19] text-black border-2 border-[#FFE894] shadow'
                      : 'bg-[#18110B]/60 text-[#D6C4B0] hover:bg-[#1E150D] border-2 border-transparent'
                  }`}
                >
                  <span className="text-sm">{category.icon}</span>
                  <span className="truncate text-[10px]">{category.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* STORAGE METRICS CONTAINER (MATCHES SCREENSHOT PROPORTIONS) */}
          <div className="bg-[#1D140E] border-2 border-[#402C1E] rounded-xl p-4 shadow-xl space-y-4 font-mono">
            <div className="flex items-center gap-2.5">
              <Box className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="text-[11px] font-black text-amber-400 uppercase tracking-widest">STORAGE CAPACITY</h3>
                <p className="text-[9px] text-[#A29180]">CARGO CONTAINERS SCALE</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-white">{materialSums.toLocaleString()} / {maxStorage.toLocaleString()}</span>
                <span className="text-emerald-400 font-black">{storagePercentage}% USED</span>
              </div>
              
              {/* Colored capacity bar */}
              <div className="w-full h-3 bg-black/60 rounded-full overflow-hidden border border-[#523B2A]">
                <div 
                  className={`h-full transition-all duration-300 ${
                    storagePercentage > 90 ? 'bg-red-600' :
                    storagePercentage > 70 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, storagePercentage)}%` }}
                />
              </div>
            </div>

            <div className="bg-black/30 p-2.5 rounded-lg border border-[#3A2A1A] text-[9px] text-stone-400 leading-relaxed">
              💡 <strong className="text-stone-300">TIP:</strong> Collect more materials by completing missions, trading at the market, or producing them in your yard.
            </div>
          </div>

          {/* BACK TO GAME SCREEN TRIGGER */}
          <button
            onClick={() => setScreen('YARD')}
            className="w-full bg-[#EA580C] hover:bg-[#F97316] text-white font-black uppercase text-xs py-3.5 rounded-xl flex items-center justify-center gap-2 border-2 border-[#811D07] transition-all shadow-xl hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            BACK TO YARD
          </button>

        </div>

        {/* RIGHT COLUMN: SEARCH, CONTROL ENGINE & MATERIAL TILES */}
        <div className="flex-1 space-y-4">
          
          {/* SEARCH, SORTING & CATEGORY STRIP */}
          <div className="bg-[#241A12] border-2 border-[#4E3725] rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-4 z-20">
            <span className="text-xs font-mono font-black uppercase text-amber-400 flex items-center gap-1.5">
              <Fuel className="w-4 h-4 text-emerald-500" />
              Yard Warehouse Stockpile
            </span>

            {/* Sort Toggle controls */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-stone-400">SORT BY:</span>
              <button 
                onClick={() => setSortBy(sortBy === 'name' ? 'quantity' : 'name')}
                className="bg-[#18110B] hover:bg-[#1E150D] text-xs font-mono font-bold text-white hover:text-amber-300 px-3 py-1.5 rounded-lg border border-[#4E3725] flex items-center gap-1.5 transition select-none"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                {sortBy === 'name' ? 'NAME (A-Z)' : 'CARGO COUNT'}
              </button>
            </div>
          </div>

          {/* THE 15 EXACT MATERIAL TILES LIST (MATCHES SCREENSHOT VISUAL EXACTLY) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {sortedCatalog.map((item) => {
              const countInInv = materials[item.id] || 0;
              
              return (
                <div 
                  key={item.id}
                  className="bg-[#1D140E] border-2 border-[#402C1E] rounded-xl p-4 flex flex-col justify-between h-40 shadow-xl relative transition-all duration-250 hover:border-[#E5AF19]"
                >
                  {/* Floating Icon top-right */}
                  <span className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center text-xl shadow-md border border-[#402C1E]">
                    {item.icon}
                  </span>

                  <div>
                    {/* Category */}
                    <span className="text-[9px] font-mono tracking-widest text-emerald-500 uppercase font-black">
                      {item.category}
                    </span>
                    
                    {/* Item Name */}
                    <h3 className="text-sm font-black font-mono text-white mt-0.5 tracking-wider uppercase">
                      {item.name}
                    </h3>

                    {/* Brief description matches provided card design */}
                    <p className="text-[11px] text-stone-400 mt-1 lines-clamp-2 leading-relaxed font-sans max-w-[150px]">
                      {item.description}
                    </p>
                  </div>

                  {/* Dynamic counts stylized in bright emerald-green */}
                  <div className="flex items-center justify-between border-t border-[#402C1E]/60 pt-2 mt-2">
                    <span className="text-[9px] font-mono text-stone-500 uppercase">IN STOCK:</span>
                    <span className="font-mono font-black text-sm text-[#22C55E]">
                      x{countInInv}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {emptyStateAlert(sortedCatalog.length)}

        </div>

      </main>

    </div>
  );
};

function emptyStateAlert(count: number) {
  if (count > 0) return null;
  return (
    <div className="bg-[#1F130B]/80 text-[#E5AF19] border-2 border-[#EF4444]/30 rounded-xl p-8 text-center space-y-2">
      <ShieldAlert className="w-8 h-8 text-red-500 mx-auto" />
      <h4 className="font-mono font-black uppercase text-sm">NO MATERIALS DETECTED IN CATEGORY</h4>
      <p className="text-xs text-stone-400 font-mono">
        Try reviewing other requisition categories or reset filters.
      </p>
    </div>
  );
}
