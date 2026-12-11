import React, { useState } from 'react';
import { X, Bot, Sparkles, Crosshair, Flame, Wifi, Cpu, CheckCircle2 } from 'lucide-react';
import { generateAiRecommendation } from '../utils/optimizer';

interface AiCoachModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyRecommendation: (rec: ReturnType<typeof generateAiRecommendation>) => void;
  onQuickFixScenario: (scenario: 'overshoot' | 'lag_heat' | 'high_ping' | 'sniper') => void;
}

export const AiCoachModal: React.FC<AiCoachModalProps> = ({
  isOpen,
  onClose,
  onApplyRecommendation,
  onQuickFixScenario,
}) => {
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [aiReply, setAiReply] = useState<string>(
    'Welcome, Player! I am your RavenXD Tactical AI Coach. Select your current in-game issue below or let me scan your hardware specs to auto-calibrate optimal settings.'
  );
  const [pendingAction, setPendingAction] = useState<'device' | 'overshoot' | 'lag_heat' | 'high_ping' | 'sniper' | null>(null);

  if (!isOpen) return null;

  const handleSelectOption = (type: 'device' | 'overshoot' | 'lag_heat' | 'high_ping' | 'sniper') => {
    setSelectedScenario(type);
    setPendingAction(type);

    if (type === 'device') {
      const nav = navigator as Navigator & { deviceMemory?: number };
      const rec = generateAiRecommendation({
        deviceMemoryGb: nav.deviceMemory || 6,
        hardwareConcurrency: navigator.hardwareConcurrency || 8,
        screenHz: 120,
      });
      setAiReply(
        `Hardware detected (${rec.detectedHardware}) — Tier: ${rec.tier}. Recommended ${rec.recommendedPreset} preset with touch polling calibration is ready to apply.`
      );
    } else if (type === 'overshoot') {
      setAiReply(
        'Aim overshooting during drag headshots is caused by excessive pointer acceleration. Recommended fix: Lower Aim Acceleration to 35% and boost Drag Smoothing to 72% for tighter headshot lock.'
      );
    } else if (type === 'lag_heat') {
      setAiReply(
        'To prevent thermal throttling and frame drops during intense firefights: Enabling Low-End Survival Mode, FPS Stabilizer, and Thermal Guard is recommended.'
      );
    } else if (type === 'high_ping') {
      setAiReply(
        'To reduce network jitter and bullet registration delay: Switching to low-latency Cloudflare Gaming DNS and activating Net Packet Optimizer is recommended.'
      );
    } else if (type === 'sniper') {
      setAiReply(
        'For micro-adjustment accuracy with snipers and long-range scopes: Activating Sniper Precision mode and calibrating Pointer Speed to 55% is recommended.'
      );
    }
  };

  const handleApply = () => {
    if (!pendingAction) return;
    if (pendingAction === 'device') {
      const nav = navigator as Navigator & { deviceMemory?: number };
      const rec = generateAiRecommendation({
        deviceMemoryGb: nav.deviceMemory || 6,
        hardwareConcurrency: navigator.hardwareConcurrency || 8,
        screenHz: 120,
      });
      onApplyRecommendation(rec);
    } else {
      onQuickFixScenario(pendingAction);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-[#12121A] border border-cyan-500/30 rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-cyan-950/60 via-[#151624] to-purple-950/60 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-gamer font-bold text-base text-white tracking-wider flex items-center gap-1.5">
                RAVEN-XD AI COACH
                <span className="text-[9px] bg-cyan-500/20 text-cyan-300 font-mono px-1.5 py-0.5 rounded">SMART</span>
              </h3>
              <p className="text-[10px] text-slate-400">Offline Tactical Assistant</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          {/* AI Message Bubble */}
          <div className="bg-[#0A0A0F] border border-cyan-500/20 rounded-xl p-3.5 text-xs text-slate-200 leading-relaxed">
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold mb-1 text-[11px]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI DIAGNOSTIC ANALYSIS:</span>
            </div>
            {aiReply}
          </div>

          {/* Quick Diagnostic Prompts */}
          <div className="space-y-2">
            <div className="text-[11px] font-gamer uppercase tracking-wider font-bold text-slate-400 px-1">
              Select a scenario to optimize:
            </div>

            <button
              onClick={() => handleSelectOption('device')}
              className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all ${
                selectedScenario === 'device'
                  ? 'bg-cyan-950/40 border-cyan-400 text-white'
                  : 'bg-[#171824] border-white/5 text-slate-300 hover:border-white/20'
              }`}
            >
              <span className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Auto-scan device specs & tune sensitivity</span>
              </span>
            </button>

            <button
              onClick={() => handleSelectOption('overshoot')}
              className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all ${
                selectedScenario === 'overshoot'
                  ? 'bg-rose-950/40 border-rose-400 text-white'
                  : 'bg-[#171824] border-white/5 text-slate-300 hover:border-white/20'
              }`}
            >
              <span className="flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-rose-400 shrink-0" />
                <span>One-Tap drag shots overshoot above enemy head</span>
              </span>
            </button>

            <button
              onClick={() => handleSelectOption('lag_heat')}
              className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all ${
                selectedScenario === 'lag_heat'
                  ? 'bg-amber-950/40 border-amber-400 text-white'
                  : 'bg-[#171824] border-white/5 text-slate-300 hover:border-white/20'
              }`}
            >
              <span className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Device overheats & FPS drops during fights</span>
              </span>
            </button>

            <button
              onClick={() => handleSelectOption('high_ping')}
              className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all ${
                selectedScenario === 'high_ping'
                  ? 'bg-emerald-950/40 border-emerald-400 text-white'
                  : 'bg-[#171824] border-white/5 text-slate-300 hover:border-white/20'
              }`}
            >
              <span className="flex items-center gap-2">
                <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>High ping spikes & delayed hit registration</span>
              </span>
            </button>

            <button
              onClick={() => handleSelectOption('sniper')}
              className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all ${
                selectedScenario === 'sniper'
                  ? 'bg-purple-950/40 border-purple-400 text-white'
                  : 'bg-[#171824] border-white/5 text-slate-300 hover:border-white/20'
              }`}
            >
              <span className="flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-purple-400 shrink-0" />
                <span>Need steady sniper & long-range scope precision</span>
              </span>
            </button>
          </div>

          {/* Apply Button */}
          {pendingAction && (
            <button
              onClick={handleApply}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-gamer font-bold text-sm tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 active:scale-98 transition-transform"
            >
              <CheckCircle2 className="w-4 h-4" />
              APPLY AI OPTIMIZATION NOW
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
