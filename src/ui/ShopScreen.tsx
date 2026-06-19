import React, { useState } from 'react';
import { useGameStore } from '../stores/useGameStore';
import { MATERIALS_CATALOG } from '../data/gameData';
import { MaterialType } from '../types';
import { Coins, ShoppingCart, TrendingUp, Sparkles, Plus, Minus, ArrowLeft, ArrowUpDown } from 'lucide-react';

export const ShopScreen: React.FC = () => {
  const { coins, materials, buyMaterial, sellMaterial, setScreen, addFreeBonusCoins, addFreeBonusMaterials } = useGameStore();
  const [selectedMatId, setSelectedMatId] = useState<MaterialType>('lumber');
  const [tradeAmount, setTradeAmount] = useState<number>(10);
  const [shopTab, setShopTab] = useState<'BUY' | 'SELL'>('BUY');

  const activeMaterialInfo = MATERIALS_CATALOG.find(m => m.id === selectedMatId) || MATERIALS_CATALOG[0];

  const handleBuy = () => {
    buyMaterial(selectedMatId, tradeAmount);
  };

  const handleSell = () => {
    sellMaterial(selectedMatId, tradeAmount);
  };

  return (
    <div className="w-full min-h-screen bg-[#0E1510] text-[#E2E8F0] font-sans flex flex-col">
      {/* HEADER HUD */}
      <header className="bg-[#142318] border-b-2 border-[#1E3F21] px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setScreen('YARD')}
            className="p-1.5 bg-black/40 hover:bg-black/80 rounded-xl border border-stone-800 transition text-[#E5AF19] flex items-center gap-1 font-mono text-xs uppercase"
          >
            <ArrowLeft className="w-4 h-4" />
            BACK TO YARD
          </button>
          <div>
            <h1 className="text-sm font-black uppercase text-white font-mono tracking-wider">HARDWARE MARKETPLACE</h1>
            <p className="text-[10px] text-stone-400 font-mono">SUPPLY REQUISITIONS • HARBOUR ROAD STORE</p>
          </div>
        </div>

        {/* Currency Card */}
        <div className="flex items-center gap-1.5 bg-black/50 px-3 py-1.5 rounded-xl border border-[#E5AF19]">
          <Coins className="w-4 h-4 text-[#E5AF19]" />
          <span className="text-[#E5AF19] font-black font-mono text-sm">
            ${coins.toLocaleString()}
          </span>
          <span className="text-[9px] font-bold text-stone-400 font-mono">COINS</span>
        </div>
      </header>

      {/* CONTENT HERO CONTAINER */}
      <div className="max-w-6xl w-full mx-auto p-4 flex-1 flex flex-col lg:flex-row gap-6">
        
        {/* LEFT COLUMN: MATERIAL GRID */}
        <div className="flex-1 space-y-4">
          <div className="flex justify-between items-center border-b border-[#1E3F21] pb-2">
            <div className="flex gap-2">
              <button 
                onClick={() => setShopTab('BUY')}
                className={`px-4 py-2 text-xs font-black uppercase font-mono tracking-wider rounded-xl transition ${
                  shopTab === 'BUY' ? 'bg-[#E5AF19] text-black shadow-lg shadow-yellow-500/10' : 'bg-[#182C1C] hover:bg-[#1f3723] text-stone-300'
                }`}
              >
                Buy Supplies
              </button>
              <button 
                onClick={() => setShopTab('SELL')}
                className={`px-4 py-2 text-xs font-black uppercase font-mono tracking-wider rounded-xl transition ${
                  shopTab === 'SELL' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/10' : 'bg-[#182C1C] hover:bg-[#1f3723] text-stone-300'
                }`}
              >
                Sell Overstock
              </button>
            </div>

            {/* Sandbox helpers to prevent frustration */}
            <div className="flex gap-2">
              <button 
                onClick={addFreeBonusCoins}
                className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 rounded text-[9px] font-mono font-bold"
              >
                +$1,500 DEMO
              </button>
              <button 
                onClick={addFreeBonusMaterials}
                className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 rounded text-[9px] font-mono font-bold"
              >
                +100 MATER.
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {MATERIALS_CATALOG.map((item) => {
              const currentInv = materials[item.id] || 0;
              const isSelected = selectedMatId === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedMatId(item.id)}
                  className={`relative p-3 rounded-2xl border-2 text-left transition flex flex-col justify-between h-32 select-none group outline-none ${
                    isSelected 
                      ? 'bg-[#1D3220] border-[#E5AF19] shadow-xl' 
                      : 'bg-[#132216]/60 border-[#223E25] hover:border-[#38653C]'
                  }`}
                >
                  {/* Decorative icon floating */}
                  <div className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/40 flex items-center justify-center text-lg shadow">
                    {item.icon}
                  </div>

                  <div>
                    {/* Category Label */}
                    <span className="text-[8px] font-bold text-[#E5AF19] uppercase font-mono tracking-wider">
                      {item.category}
                    </span>
                    <h3 className="text-xs font-bold text-white font-mono mt-0.5 group-hover:text-amber-300 transition-colors">
                      {item.name}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-stone-400 font-mono">
                        Cost:
                      </span>
                      <span className="text-white font-black font-mono text-xs flex items-center gap-0.5 text-yellow-400">
                        ${shopTab === 'BUY' ? item.costCoins : Math.floor(item.costCoins * 0.6)}
                      </span>
                    </div>

                    <div className="bg-black/50 px-2 py-0.5 rounded border border-[#2b4c2f] flex flex-col items-center">
                      <span className="text-[8px] font-mono text-stone-400">In Cargo</span>
                      <span className="text-[11px] font-black font-mono text-emerald-400">x{currentInv}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: REQUISITION PANEL */}
        <div className="w-full lg:w-96 bg-[#121F14] border-2 border-[#203D24] rounded-2xl p-5 flex flex-col justify-between shadow-2xl relative overflow-hidden">
          {/* Subtle geometric neon leaf behind */}
          <div className="absolute -bottom-10 -right-10 text-emerald-950/20 text-9xl font-black pointer-events-none select-none">
            🛢️
          </div>

          <div className="space-y-6">
            <div className="border-b border-[#203D24] pb-4 text-center">
              <span className="w-12 h-12 rounded-full bg-black/50 flex items-center justify-center text-3xl mx-auto shadow-md">
                {activeMaterialInfo.icon}
              </span>
              <h2 className="text-base font-black font-mono text-white mt-2 uppercase tracking-widest">{activeMaterialInfo.name}</h2>
              <p className="text-[10px] text-[#22C55E] uppercase font-black tracking-wider font-mono mt-1">
                {activeMaterialInfo.category} SECURED
              </p>
            </div>

            <p className="text-xs text-stone-300 font-mono leading-relaxed bg-black/40 p-3 rounded-lg border border-stone-800">
              {activeMaterialInfo.description}
            </p>

            {/* Trade amount selector */}
            <div className="space-y-2">
              <label className="text-[10px] text-stone-400 font-mono uppercase tracking-wider block">Requisition Quantity:</label>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setTradeAmount(Math.max(1, tradeAmount - 1))}
                  className="p-2.5 bg-[#1B301D] hover:bg-[#254329] active:scale-90 text-white rounded-xl transition border border-[#274B2C]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="flex-1 bg-black/60 border-2 border-[#1E3E22] text-center py-2 rounded-xl text-white font-mono font-black text-sm">
                  {tradeAmount} Units
                </div>
                <button 
                  onClick={() => setTradeAmount(tradeAmount + 1)}
                  className="p-2.5 bg-[#1B301D] hover:bg-[#254329] active:scale-90 text-white rounded-xl transition border border-[#274B2C]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Quick preset trade amounts */}
              <div className="grid grid-cols-4 gap-1 pt-1 text-[10px] font-mono">
                {[1, 5, 10, 50].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setTradeAmount(amt)}
                    className={`py-1 text-center rounded border transition ${
                      tradeAmount === amt ? 'bg-[#E5AF19] text-black font-black border-[#E5AF19]' : 'bg-black/30 hover:bg-black/60 text-stone-400 border-stone-800'
                    }`}
                  >
                    {amt}x
                  </button>
                ))}
              </div>
            </div>

            {/* Calculations block */}
            <div className="bg-black/50 p-4 rounded-xl border border-stone-800 space-y-2 font-mono">
              <div className="flex justify-between text-xs text-stone-400">
                <span>Unit Price:</span>
                <span className="text-white">
                  ${shopTab === 'BUY' ? activeMaterialInfo.costCoins : Math.floor(activeMaterialInfo.costCoins * 0.6)} Coins
                </span>
              </div>
              <div className="flex justify-between text-xs text-stone-300 font-black border-t border-stone-800/80 pt-2">
                <span>Cargo Total Price:</span>
                <span className={shopTab === 'BUY' ? 'text-[#E5AF19]' : 'text-emerald-400'}>
                  ${shopTab === 'BUY' 
                    ? (activeMaterialInfo.costCoins * tradeAmount).toLocaleString() 
                    : (Math.floor(activeMaterialInfo.costCoins * 0.6) * tradeAmount).toLocaleString()} Coins
                </span>
              </div>
            </div>
          </div>

          <div className="pt-6 space-y-2">
            {shopTab === 'BUY' ? (
              <button
                onClick={handleBuy}
                disabled={coins < activeMaterialInfo.costCoins * tradeAmount}
                className="w-full bg-[#E5AF19] hover:bg-[#F2C037] disabled:bg-stone-800 disabled:text-stone-500 disabled:border-stone-700 disabled:scale-100 active:scale-95 text-black font-black uppercase text-xs py-3.5 rounded-xl flex items-center justify-center gap-1.5 transition border border-[#C59616] outline-none"
              >
                <ShoppingCart className="w-4 h-4" />
                CONFIRM BUY ENTRANCE
              </button>
            ) : (
              <button
                onClick={handleSell}
                disabled={(materials[selectedMatId] || 0) < tradeAmount}
                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-stone-800 disabled:text-stone-500 disabled:border-stone-700 disabled:scale-100 active:scale-95 text-white font-black uppercase text-xs py-3.5 rounded-xl flex items-center justify-center gap-1.5 transition border border-emerald-700 outline-none"
              >
                <ArrowUpDown className="w-4 h-4" />
                CONFIRM SELL CARGO
              </button>
            )}
            <p className="text-[10px] text-stone-500 text-center font-mono">
              60% salvage of base cost applied on item liquidation.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
