import React, { useState, useEffect } from 'react';
import { Zap, Crosshair, ArrowLeft, ExternalLink, Play } from 'lucide-react';
import { AppLauncher } from '@capacitor/app-launcher';
import { Capacitor } from '@capacitor/core';
import { GameItem, SensitivityProfile, LivePerformanceMetrics } from '../types';

interface GameLaunchSimulationModalProps {
  isOpen: boolean;
  onClose: () => void;
  game: GameItem | null;
  profile: SensitivityProfile | null;
  metrics: LivePerformanceMetrics;
  onEmergencyFix: () => void;
}

export const GameLaunchSimulationModal: React.FC<GameLaunchSimulationModalProps> = ({
  isOpen,
  onClose,
  game,
  profile,
  metrics,
  onEmergencyFix,
}) => {
  const [phase, setPhase] = useState<'optimizing' | 'in_game'>('optimizing');
  const [stepIndex, setStepIndex] = useState(0);
  const [quickSpeed, setQuickSpeed] = useState(75);
  const [gameHits, setGameHits] = useState(0);
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });
  const [launchStatus, setLaunchStatus] = useState<string>('');

  const steps = [
    'Scanning game package integrity...',
    'Purging background processes & freeing RAM...',
    'Setting CPU scheduler priority to Real-Time...',
    'Applying touch polling multiplier & pointer curve...',
    'Rerouting packet hops via low-jitter Gaming DNS...',
    'Ready! Launching game on device...'
  ];

  const launchNativeGame = async (targetGame: GameItem) => {
    if (!Capacitor.isNativePlatform()) {
      setLaunchStatus('Game launching is available in the installed Android app.');
      return;
    }

    try {
      const { value } = await AppLauncher.canOpenUrl({ url: targetGame.packageName });
      if (!value) {
        setLaunchStatus(`${targetGame.name} was not found. Check that it is installed.`);
        return;
      }

      const result = await AppLauncher.openUrl({ url: targetGame.packageName });
      setLaunchStatus(
        result.completed
          ? `Android was asked to open ${targetGame.name}.`
          : `Android could not open ${targetGame.name}. Try again from the game list.`
      );
    } catch (error) {
      console.error('Game launch failed:', error);
      setLaunchStatus(`Could not open ${targetGame.name}. Check installation and try again.`);
    }
  };

  useEffect(() => {
    if (isOpen && game) {
      // Practice Arena is a separate local simulator; opening it must not launch a game.
      setPhase('in_game');
      setStepIndex(0);
      setGameHits(0);
      setLaunchStatus('Practice Arena is running locally. Use OPEN GAME to launch the installed game.');
      const effectiveSpeed = game.overrides?.pointerSpeed ?? profile?.pointerSpeed ?? 75;
      setQuickSpeed(effectiveSpeed);
    }
  }, [isOpen, game, profile]);

  if (!isOpen || !game) return null;

  const handleShootTarget = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    setGameHits((prev) => prev + 1);
    setTargetPos({
      x: 15 + Math.random() * 70,
      y: 20 + Math.random() * 60,
    });
  };

  const handleOpenStore = async () => {
        const storeUrl = `market://details?id=${game.packageName}`;
    try {
      await AppLauncher.openUrl({ url: storeUrl });
    } catch {
      window.open(storeUrl, '_blank');
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#07070C] text-white select-none animate-fadeIn">
      {phase === 'optimizing' ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-sm mx-auto">
          <div className="relative w-28 h-28 mb-6 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-rose-500/30 animate-ping"></div>
            <div className="absolute inset-2 rounded-full border border-cyan-400/40 animate-spin"></div>
            <div className="w-20 h-20 rounded-full bg-[#151624] border border-rose-500 flex items-center justify-center p-2 shadow-[0_0_30px_rgba(244,63,94,0.4)]">
              <img
                src="/assets/aistudio/IMG_20261109_232825_12f6f1f8.png"
                alt="RavenXD Launch Emblem"
                className="w-full h-full object-contain animate-pulse"
              />
            </div>
          </div>

          <h2 className="font-gamer text-2xl font-bold tracking-wider text-white">
            PRACTICE ARENA
          </h2>
          <p className="font-mono text-xs text-rose-400 mt-1">{game.packageName}</p>

          <div className="w-full bg-slate-900 h-2 rounded-full mt-6 overflow-hidden border border-white/5">
            <div
              className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}
            ></div>
          </div>

          <div className="font-mono text-xs text-emerald-400 mt-4 min-h-[20px] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>{steps[stepIndex]}</span>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col relative overflow-hidden bg-gradient-to-b from-[#0e111a] via-[#090b10] to-[#040508]">
          <div className="p-3 bg-black/60 backdrop-blur border-b border-white/10 flex items-center justify-between z-20">
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 text-xs font-gamer font-bold tracking-wider text-slate-300 hover:text-white bg-white/10 px-3 py-1.5 rounded-lg"
            >
              <ArrowLeft className="w-4 h-4" />
              EXIT
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => launchNativeGame(game)}
                className="text-xs font-gamer font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 px-2.5 py-1 rounded flex items-center gap-1"
              >
                <Play className="w-3 h-3 fill-current" /> OPEN GAME
              </button>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2 py-0.5 rounded">
                {gameHits} KILLS
              </span>
            </div>
          </div>

          <div className="flex-1 relative cyber-grid-dense flex items-center justify-center overflow-hidden">
            <div className="absolute w-6 h-6 pointer-events-none flex items-center justify-center opacity-60">
              <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></div>
              <div className="absolute w-8 h-8 border border-cyan-400/30 rounded-full"></div>
            </div>

            <button
              onClick={handleShootTarget}
              onTouchStart={handleShootTarget}
              style={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-rose-600/30 border-2 border-rose-500 flex flex-col items-center justify-center cursor-pointer shadow-[0_0_20px_#f43f5e] active:scale-90 transition-transform animate-pulse"
            >
              <Crosshair className="w-7 h-7 text-white" />
              <span className="text-[9px] font-bold text-amber-300 font-mono">ONE-TAP</span>
            </button>

            <div className="absolute bottom-4 left-4 right-4 text-center bg-black/75 backdrop-blur border border-white/10 p-3 rounded-xl text-xs text-slate-300 space-y-2">
              <div>
                {launchStatus || `Profile "${profile?.name || 'Pro Profile'}" active!`}
              </div>
              <button
                onClick={handleOpenStore}
                className="inline-flex items-center gap-1.5 text-[11px] font-gamer font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-950/40 border border-cyan-500/30 px-3 py-1 rounded-lg"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                INSTALL / OPEN IN GOOGLE PLAY
              </button>
            </div>
          </div>

          <div className="absolute top-14 right-3 z-30 w-64 bg-[#12121A]/95 border border-cyan-500/40 rounded-xl p-2.5 shadow-2xl backdrop-blur ring-1 ring-white/10 space-y-2">
            <div className="flex items-center justify-between border-b border-white/10 pb-1 text-[11px] font-gamer font-bold text-cyan-300">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                PRACTICE METRICS
              </span>
              <span className="text-slate-400 font-mono">{metrics.ping}ms</span>
            </div>

            <div className="grid grid-cols-3 gap-1 text-center font-mono text-xs">
              <div className="bg-black/40 p-1 rounded">
                <div className="text-[8px] text-slate-400 font-sans">RAM</div>
                <div className="text-cyan-400 font-bold">{metrics.ramUsage}%</div>
              </div>
              <div className="bg-black/40 p-1 rounded">
                <div className="text-[8px] text-slate-400 font-sans">FPS</div>
                <div className="text-amber-400 font-bold">{metrics.estFps}</div>
              </div>
              <button
                onClick={onEmergencyFix}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] rounded flex items-center justify-center gap-0.5 active:scale-95"
              >
                <Zap className="w-3 h-3" /> FIX
              </button>
            </div>

            <div className="space-y-0.5 pt-0.5">
              <div className="flex justify-between text-[10px] font-gamer">
                <span className="text-slate-300">Aim Pointer Speed</span>
                <span className="text-rose-400 font-bold font-mono">{quickSpeed}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={quickSpeed}
                onChange={(e) => setQuickSpeed(Number(e.target.value))}
                className="w-full accent-rose-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
