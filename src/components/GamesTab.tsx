import React, { useState } from 'react';
import { 
  Plus, 
  Gamepad2, 
  Settings, 
  Play, 
  Zap, 
  Flame, 
  Target, 
  Shield, 
  Crosshair, 
  Trophy, 
  Trash2, 
  Check,
  CheckCircle2
} from 'lucide-react';
import { GameItem, SensitivityProfile, DnsPreset, LivePerformanceMetrics } from '../types';
import { GameConfigModal } from './GameConfigModal';
import { CreateProfileModal } from './CreateProfileModal';
import { GameLaunchSimulationModal } from './GameLaunchSimulationModal';

interface GamesTabProps {
  games: GameItem[];
  profiles: SensitivityProfile[];
  dnsPresets: DnsPreset[];
  activeProfileId: string;
  onSelectActiveProfile: (id: string) => void;
  onSaveCustomProfile: (profile: SensitivityProfile) => void;
  onDeleteCustomProfile: (id: string) => void;
  onSaveGameConfig: (game: GameItem) => void;
  metrics: LivePerformanceMetrics;
  onEmergencyFix: () => void;
  currentPointerSpeed: number;
  currentTouchSens: number;
}

export const GamesTab: React.FC<GamesTabProps> = ({
  games,
  profiles,
  dnsPresets,
  activeProfileId,
  onSelectActiveProfile,
  onSaveCustomProfile,
  onDeleteCustomProfile,
  onSaveGameConfig,
  metrics,
  onEmergencyFix,
  currentPointerSpeed,
  currentTouchSens,
}) => {
  const [isCreateProfileOpen, setIsCreateProfileOpen] = useState(false);
  const [configTargetGame, setConfigTargetGame] = useState<GameItem | null>(null);
  const [launchingGame, setLaunchingGame] = useState<GameItem | null>(null);

  const customProfiles = profiles.filter((p) => p.isCustom);

  const getIconForType = (type: string) => {
    switch (type) {
      case 'flame': return Flame;
      case 'target': return Target;
      case 'zap': return Zap;
      case 'shield': return Shield;
      case 'crosshair': return Crosshair;
      case 'trophy': return Trophy;
      default: return Gamepad2;
    }
  };

  const handleToggleAutoBoost = (e: React.MouseEvent, game: GameItem) => {
    e.stopPropagation();
    const updated = { ...game, autoBoost: !game.autoBoost };
    onSaveGameConfig(updated);
  };

  return (
    <div className="space-y-4 pb-20 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="font-gamer text-2xl font-bold tracking-wider text-white">
            Games
          </h2>
          <p className="text-xs text-slate-400 italic">Launch with custom profiles</p>
        </div>

        {/* Plus Button to add custom profile */}
        <button
          onClick={() => setIsCreateProfileOpen(true)}
          className="w-8 h-8 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/40 transition-transform active:scale-95"
          title="Create Custom Profile"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* CUSTOM PROFILES SECTION */}
      <div className="space-y-2">
        {customProfiles.length === 0 ? (
          /* Empty state matching Screenshot 6 */
          <div
            onClick={() => setIsCreateProfileOpen(true)}
            className="bg-[#12121A] hover:bg-[#161722] border border-dashed border-white/10 rounded-2xl p-6 text-center cursor-pointer transition-colors flex flex-col items-center justify-center space-y-2 group"
          >
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 group-hover:text-rose-400 group-hover:border-rose-500/40 transition-colors">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <div className="font-gamer italic font-semibold text-sm text-slate-300">
                No Custom Profiles
              </div>
              <div className="text-[11px] text-slate-400">
                Create personalized sensitivity profiles
              </div>
            </div>
          </div>
        ) : (
          /* List of custom profiles */
          <div className="space-y-2">
            {customProfiles.map((cp) => {
              const Icon = getIconForType(cp.iconName || 'flame');
              const isActive = activeProfileId === cp.id;
              return (
                <div
                  key={cp.id}
                  onClick={() => onSelectActiveProfile(cp.id)}
                  className={`bg-[#12121A] hover:bg-[#161722] border rounded-xl p-3 flex items-center justify-between cursor-pointer transition-all ${
                    isActive
                      ? 'border-rose-500/60 shadow-md shadow-rose-500/10 bg-rose-950/20'
                      : 'border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-rose-950/40 text-rose-400">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-gamer italic font-semibold text-sm text-white flex items-center gap-1.5">
                        <span>{cp.name}</span>
                        {isActive && (
                          <span className="text-[9px] bg-rose-500/30 text-rose-300 font-mono px-1.5 py-0.2 rounded">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        Speed: {cp.pointerSpeed}% • Sens: {cp.touchSensitivity}% • Aim: {cp.aimAcceleration}%
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCustomProfile(cp.id);
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-white/5"
                      title="Delete Profile"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* BATTLE ROYALE GAMES LIST */}
      <div className="space-y-2">
        <h2 className="font-gamer italic uppercase text-xs font-bold tracking-wider text-rose-500 px-1">
          BATTLE ROYALE GAMES
        </h2>

        <div className="space-y-2">
          {games.map((game) => {
            const Icon = getIconForType(game.iconType);
            return (
              <div
                key={game.id}
                className="bg-[#12121A] hover:bg-[#151624] border border-white/5 rounded-xl p-2.5 flex items-center justify-between transition-colors"
              >
                {/* Game Info */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${game.accentColor}20` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: game.accentColor }} />
                  </div>
                  <div className="min-w-0 pr-2">
                    <div className="font-gamer italic font-bold text-sm text-white truncate">
                      {game.name}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400 truncate">
                      {game.packageName}
                    </div>
                  </div>
                </div>

                {/* Game Action Buttons */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Auto-Boost button */}
                  <button
                    onClick={(e) => handleToggleAutoBoost(e, game)}
                    title={game.autoBoost ? "Auto-Boost Enabled" : "Auto-Boost Disabled"}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                      game.autoBoost
                        ? 'bg-cyan-950/50 text-cyan-400 border border-cyan-500/40'
                        : 'bg-white/5 text-slate-500 border border-white/5'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                  </button>

                  {/* Settings Gear button -> opens GameConfigModal */}
                  <button
                    onClick={() => setConfigTargetGame(game)}
                    title="Configure Game Settings"
                    className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center border border-white/5 transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5" />
                  </button>

                  {/* Play Launch button */}
                  <button
                    onClick={() => setLaunchingGame(game)}
                    title="Launch Game with Optimizer"
                    className="w-9 h-7 rounded-lg flex items-center justify-center text-slate-950 transition-transform active:scale-95 shadow-md"
                    style={{ backgroundColor: game.accentColor }}
                  >
                    <Play className="w-4 h-4 fill-current" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Battle Ready Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-950/40 via-[#12121A] to-rose-950/40 border border-white/10 p-4 flex items-center justify-between">
        <div className="flex-1 pr-3">
          <div className="font-gamer italic font-bold text-base text-white tracking-wider flex items-center gap-1.5">
            <span>Battle Ready</span>
            <span className="text-[9px] bg-rose-500/20 text-rose-400 font-mono px-1.5 py-0.5 rounded border border-rose-500/30">ESPORTS</span>
          </div>
          <div className="text-[11px] text-slate-300">
            All 9 BR titles calibrated for tournament touch response
          </div>
        </div>
        <img
          src="/assets/aistudio/IMG_20261109_232825_12f6f1f8.png"
          alt="RavenXD Emblem"
          className="w-12 h-12 object-contain drop-shadow-[0_0_10px_rgba(244,63,94,0.4)]"
        />
      </div>

      {/* Modals */}
      <CreateProfileModal
        isOpen={isCreateProfileOpen}
        onClose={() => setIsCreateProfileOpen(false)}
        onSaveProfile={onSaveCustomProfile}
        initialPointerSpeed={currentPointerSpeed}
        initialTouchSensitivity={currentTouchSens}
      />

      <GameConfigModal
        isOpen={!!configTargetGame}
        onClose={() => setConfigTargetGame(null)}
        game={configTargetGame}
        profiles={profiles}
        dnsPresets={dnsPresets}
        onSaveGameConfig={onSaveGameConfig}
      />

      <GameLaunchSimulationModal
        isOpen={!!launchingGame}
        onClose={() => setLaunchingGame(null)}
        game={launchingGame}
        profile={profiles.find((p) => p.id === (launchingGame?.customProfileId || activeProfileId)) || profiles[0] || null}
        metrics={metrics}
        onEmergencyFix={onEmergencyFix}
      />
    </div>
  );
};
