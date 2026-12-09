import React, { useState } from 'react';
import { X, Minimize2, Maximize2, Zap, Crosshair, Sliders, ShieldCheck } from 'lucide-react';
import { LivePerformanceMetrics } from '../types';

interface FloatingGameOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  metrics: LivePerformanceMetrics;
  pointerSpeed: number;
  onChangePointerSpeed: (val: number) => void;
  onEmergencyFix: () => void;
}

export const FloatingGameOverlay: React.FC<FloatingGameOverlayProps> = ({
  isOpen,
  onClose,
  metrics,
  pointerSpeed,
  onChangePointerSpeed,
  onEmergencyFix,
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [showCrosshair, setShowCrosshair] = useState(false);
  const [fixActive, setFixActive] = useState(false);
  const [fixMessage, setFixMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFixClick = () => {
    setFixActive(true);
    setFixMessage('Memory Purged · CPU Pinned');
    onEmergencyFix();
    setTimeout(() => {
      setFixActive(false);
    }, 1500);
    setTimeout(() => {
      setFixMessage(null);
    }, 3000);
  };

  return (
    <>
      {/* Optional In-Game Crosshair Assistant simulation overlay on viewport center */}
      {showCrosshair && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
          <div className="relative flex items-center justify-center">
            {/* Center neon reticle */}
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"></div>
            <div className="absolute w-6 h-6 border border-cyan-400/50 rounded-full animate-ping opacity-30"></div>
            <div className="absolute w-8 h-8 border border-rose-500/40 rounded-full"></div>
            {/* Crosshair ticks */}
            <div className="absolute w-3 h-0.5 bg-rose-500/80 -left-4"></div>
            <div className="absolute w-3 h-0.5 bg-rose-500/80 -right-4"></div>
            <div className="absolute h-3 w-0.5 bg-rose-500/80 -top-4"></div>
            <div className="absolute h-3 w-0.5 bg-rose-500/80 -bottom-4"></div>
          </div>
        </div>
      )}

      {/* Floating HUD Panel */}
      <div
        className={`fixed z-50 transition-all select-none ${
          isMinimized
            ? 'top-20 right-4 w-auto'
            : 'top-20 right-4 left-4 md:left-auto md:w-80'
        }`}
      >
        <div className="bg-[#12121A]/95 border border-cyan-500/40 rounded-xl shadow-2xl backdrop-blur-md overflow-hidden text-white ring-1 ring-white/10">
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-rose-950/60 to-slate-900 px-3 py-2 flex items-center justify-between border-b border-white/5">
            <div className="flex items-center gap-1.5">
              <img
                src="/assets/aistudio/IMG_20261109_232825_12f6f1f8.png"
                alt="RavenXD Icon"
                className="w-4 h-4 object-contain"
              />
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="font-gamer font-bold text-xs tracking-wider text-cyan-300">
                RAVEN-XD IN-GAME HUD
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1 text-slate-400 hover:text-white rounded hover:bg-white/10 transition-colors"
                title={isMinimized ? "Expand" : "Minimize"}
              >
                {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={onClose}
                className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-white/10 transition-colors"
                title="Close In-Game HUD"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Minimized Pill View */}
          {isMinimized ? (
            <div className="p-2 flex items-center gap-3 text-xs font-mono">
              <span className="text-emerald-400 font-bold">{metrics.ping}ms</span>
              <span className="text-cyan-400">{metrics.ramUsage}%</span>
              <span className="text-amber-400">{metrics.estFps}fps</span>
              <button
                onClick={handleFixClick}
                className="bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-0.5"
              >
                <Zap className="w-3 h-3" /> FIX
              </button>
            </div>
          ) : (
            /* Full Expanded View */
            <div className="p-3 space-y-3">
              {/* Telemetry Row */}
              <div className="grid grid-cols-4 gap-2 text-center bg-black/40 p-2 rounded-lg border border-white/5 font-mono">
                <div>
                  <div className="text-[10px] text-slate-400 font-sans">PING</div>
                  <div className="text-sm font-bold text-emerald-400">{metrics.ping}ms</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-sans">RAM</div>
                  <div className="text-sm font-bold text-cyan-400">{metrics.ramUsage}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-sans">FPS</div>
                  <div className="text-sm font-bold text-amber-400">{metrics.estFps}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-sans">TEMP</div>
                  <div className="text-sm font-bold text-slate-200">{metrics.temp}°C</div>
                </div>
              </div>

              {/* Quick Pointer Speed Calibration Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 flex items-center gap-1">
                    <Sliders className="w-3.5 h-3.5 text-rose-400" />
                    Pointer Speed:
                  </span>
                  <span className="font-mono font-bold text-rose-400">{pointerSpeed}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={pointerSpeed}
                  onChange={(e) => onChangePointerSpeed(Number(e.target.value))}
                  className="w-full accent-rose-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Action Buttons Row */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={handleFixClick}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg font-gamer text-xs font-bold tracking-wider transition-all ${
                    fixActive
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/50'
                      : 'bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white shadow-lg shadow-rose-600/30'
                  }`}
                >
                  <Zap className={`w-3.5 h-3.5 ${fixActive ? 'animate-bounce' : ''}`} />
                  {fixActive ? 'PURGING...' : '⚡ EMERGENCY FIX'}
                </button>

                <button
                  onClick={() => setShowCrosshair(!showCrosshair)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg font-gamer text-xs font-bold tracking-wider border transition-colors ${
                    showCrosshair
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  {showCrosshair ? 'RETICLE ON' : 'CROSSHAIR'}
                </button>
              </div>

              {/* Quick feedback toast */}
              {fixMessage && (
                <div className="text-[11px] text-center text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 py-1 px-2 rounded font-sans flex items-center justify-center gap-1 animate-fadeIn">
                  <ShieldCheck className="w-3 h-3" />
                  {fixMessage}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
