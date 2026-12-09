import React from 'react';
import { LayoutGrid, Fingerprint, Rocket, Gamepad2, SlidersHorizontal, Wrench } from 'lucide-react';

export type TabType = 'dashboard' | 'touch_lab' | 'boost' | 'games' | 'settings';

interface BottomNavProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
  onOpenFloatingPanel: () => void;
  isFloatingOpen: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  onOpenFloatingPanel,
  isFloatingOpen,
}) => {
  const tabs = [
    { id: 'dashboard' as TabType, label: 'Dashboard', icon: LayoutGrid },
    { id: 'touch_lab' as TabType, label: 'Touch Lab', icon: Fingerprint },
    { id: 'boost' as TabType, label: 'Boost', icon: Rocket },
    { id: 'games' as TabType, label: 'Games', icon: Gamepad2 },
    { id: 'settings' as TabType, label: 'Settings', icon: SlidersHorizontal },
  ];

  return (
    <>
      {/* Floating Wrench Action Button - opens in-game overlay */}
      <button
        onClick={onOpenFloatingPanel}
        aria-label="Toggle In-Game Floating Tool"
        title="Open In-Game Floating Utility Panel"
        className={`fixed bottom-20 left-4 z-40 p-3 rounded-full text-white shadow-xl transition-all duration-200 active:scale-95 ${
          isFloatingOpen
            ? 'bg-rose-600 ring-2 ring-rose-400 shadow-rose-600/50'
            : 'bg-indigo-600/90 hover:bg-indigo-500 shadow-indigo-500/40 hover:scale-105'
        }`}
      >
        <Wrench className="w-5 h-5 text-white animate-pulse" />
      </button>

      {/* Bottom Navigation Bar */}
      <nav aria-label="Bottom Navigation" className="fixed bottom-0 left-0 right-0 z-30 bg-[#12121A]/95 border-t border-white/5 backdrop-blur-md pb-safe">
        <div className="max-w-md mx-auto flex items-center justify-around py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${
                  isActive ? 'text-rose-500 font-semibold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 text-rose-500' : ''}`} />
                <span className="text-[11px] mt-1 font-sans">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
