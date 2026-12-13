import React, { useState } from 'react';
import { 
  Vibrate, 
  Zap, 
  Wand2, 
  Crosshair, 
  ShieldAlert, 
  Hand, 
  Thermometer, 
  Gauge, 
  Moon, 
  BellOff, 
  Smartphone, 
  RotateCcw, 
  Clock, 
  Cpu, 
  Sparkles, 
  BatteryCharging, 
  Minus, 
  Plus,
  Flame,
  Check,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import { AppSettings, SensitivityProfile, TestResult } from '../types';
import { generateAiRecommendation } from '../utils/optimizer';
import { DeviceCapabilitiesCard } from './DeviceCapabilitiesCard';

interface SettingsTabProps {
  settings: AppSettings;
  activeProfile: SensitivityProfile | null;
  pointerSpeed: number;
  touchSensitivity: number;
  testHistory: TestResult[];
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onResetAllSettings: () => void;
  onClearHistory: () => void;
  onApplyAiRecommendation: (rec: ReturnType<typeof generateAiRecommendation>) => void;
  onOpenPublish?: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  activeProfile,
  pointerSpeed,
  touchSensitivity,
  testHistory,
  onUpdateSettings,
  onResetAllSettings,
  onClearHistory,
  onApplyAiRecommendation,
  onOpenPublish,
}) => {
  const [showAiModal, setShowAiModal] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [aiRec, setAiRec] = useState<ReturnType<typeof generateAiRecommendation> | null>(null);

  const batteryModes: ('performance' | 'balanced' | 'battery')[] = ['performance', 'balanced', 'battery'];
  const batteryLabels = {
    performance: 'Extreme Performance',
    balanced: 'Balanced',
    battery: 'Battery Saver',
  };

  const handleCycleBatteryMode = (direction: 'prev' | 'next') => {
    const currentIndex = batteryModes.indexOf(settings.batteryMode);
    let nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (nextIndex < 0) nextIndex = batteryModes.length - 1;
    if (nextIndex >= batteryModes.length) nextIndex = 0;
    onUpdateSettings({ batteryMode: batteryModes[nextIndex] });
  };

  const runAiAnalysis = () => {
    setIsScanning(true);
    setTimeout(() => {
      const rec = generateAiRecommendation({
        deviceMemoryGb: (navigator as any).deviceMemory || 6,
        hardwareConcurrency: navigator.hardwareConcurrency || 8,
        screenHz: 120,
      });
      setAiRec(rec);
      setIsScanning(false);
    }, 900);
  };

  return (
    <div className="space-y-4 pb-20 animate-fadeIn">
      {/* Header */}
      <div className="px-1">
        <h2 className="font-gamer text-2xl font-bold tracking-wider text-white">
          Settings
        </h2>
        <p className="text-xs text-slate-400 italic">Advanced configuration</p>
      </div>

      <DeviceCapabilitiesCard />

      {/* CURRENT STATUS CARD */}
      <div className="bg-[#12121A] border border-white/5 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-black/60 border border-cyan-500/30 flex items-center justify-center p-1 shadow-lg shadow-cyan-500/15">
            <img
              src="/assets/aistudio/IMG_20261109_232825_12f6f1f8.png"
              alt="RavenXD App Icon"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="font-gamer text-[10px] tracking-wider text-slate-400 uppercase">
              CURRENT STATUS
            </div>
            <div className="font-gamer italic font-bold text-base text-white">
              {activeProfile?.name || 'Default'}
            </div>
            <div className="font-mono text-xs text-slate-400">
              Speed: <span className="text-rose-400">{pointerSpeed}%</span> • Sens: <span className="text-cyan-400">{touchSensitivity}%</span>
            </div>
          </div>
        </div>

        {/* AI Optimize action button */}
        <button
          onClick={() => {
            setShowAiModal(true);
            runAiAnalysis();
          }}
          className="bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-500/30 text-cyan-400 font-gamer font-bold text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI TUNER
        </button>
      </div>

      {/* BATTERY VS PERFORMANCE */}
      <div className="space-y-2">
        <h2 className="font-gamer italic uppercase text-xs font-bold tracking-wider text-rose-500 px-1">
          BATTERY VS PERFORMANCE
        </h2>

        <div className="bg-[#12121A] border border-white/5 rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center justify-between text-xs font-gamer tracking-wider">
            <span className="flex items-center gap-1 text-rose-400 font-bold">
              <Zap className="w-3.5 h-3.5" /> Performance
            </span>
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              Battery <BatteryCharging className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Stepper bar */}
          <div className="relative w-full bg-slate-900 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                settings.batteryMode === 'performance'
                  ? 'w-full bg-gradient-to-r from-rose-500 to-amber-500'
                  : settings.batteryMode === 'balanced'
                  ? 'w-1/2 bg-amber-400'
                  : 'w-1/4 bg-emerald-400'
              }`}
            ></div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              onClick={() => handleCycleBatteryMode('prev')}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>

            <span className="font-gamer italic font-bold text-sm tracking-wide text-white uppercase">
              {batteryLabels[settings.batteryMode]}
            </span>

            <button
              onClick={() => handleCycleBatteryMode('next')}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* TOUCH SETTINGS */}
      <div className="space-y-2">
        <h2 className="font-gamer italic uppercase text-xs font-bold tracking-wider text-rose-500 px-1">
          TOUCH SETTINGS
        </h2>

        <div className="space-y-2">
          {/* Haptic Feedback */}
          <div className="bg-[#12121A] border border-white/5 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-rose-950/40 text-rose-400">
                <Vibrate className="w-4 h-4" />
              </div>
              <div>
                <div className="font-gamer italic font-semibold text-sm text-white">
                  Haptic Feedback
                </div>
                <div className="text-[11px] text-slate-400">
                  Vibrate on touch interactions
                </div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ hapticFeedback: !settings.hapticFeedback })}
              className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                settings.hapticFeedback ? 'bg-rose-500' : 'bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                settings.hapticFeedback ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Rapid Fire Mode */}
          <div className="bg-[#12121A] border border-white/5 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-950/40 text-amber-400">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="font-gamer italic font-semibold text-sm text-white">
                  Rapid Fire Mode
                </div>
                <div className="text-[11px] text-slate-400">
                  Faster touch event polling
                </div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ rapidFireMode: !settings.rapidFireMode })}
              className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                settings.rapidFireMode ? 'bg-amber-500' : 'bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                settings.rapidFireMode ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Adaptive Sensitivity */}
          <div className="bg-[#12121A] border border-white/5 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-cyan-950/40 text-cyan-400">
                <Wand2 className="w-4 h-4" />
              </div>
              <div>
                <div className="font-gamer italic font-semibold text-sm text-white">
                  Adaptive Sensitivity
                </div>
                <div className="text-[11px] text-slate-400">
                  Auto-adjust based on gameplay velocity
                </div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ adaptiveSensitivity: !settings.adaptiveSensitivity })}
              className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                settings.adaptiveSensitivity ? 'bg-cyan-400' : 'bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                settings.adaptiveSensitivity ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Sniper Precision */}
          <div className="bg-[#12121A] border border-white/5 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-950/40 text-emerald-400">
                <Crosshair className="w-4 h-4" />
              </div>
              <div>
                <div className="font-gamer italic font-semibold text-sm text-white">
                  Sniper Precision
                </div>
                <div className="text-[11px] text-slate-400">
                  Enhanced micro-drag accuracy for scoping
                </div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ sniperPrecision: !settings.sniperPrecision })}
              className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                settings.sniperPrecision ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                settings.sniperPrecision ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* ADVANCED */}
      <div className="space-y-2">
        <h2 className="font-gamer italic uppercase text-xs font-bold tracking-wider text-rose-500 px-1">
          ADVANCED
        </h2>

        <div className="space-y-2">
          {/* Edge Rejection */}
          <div className="bg-[#12121A] border border-white/5 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-950/40 text-orange-400">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <div className="font-gamer italic font-semibold text-sm text-white">
                  Edge Rejection
                </div>
                <div className="text-[11px] text-slate-400">
                  Prevent accidental edge touches
                </div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ edgeRejection: !settings.edgeRejection })}
              className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                settings.edgeRejection ? 'bg-orange-500' : 'bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                settings.edgeRejection ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Palm Rejection */}
          <div className="bg-[#12121A] border border-white/5 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-rose-950/40 text-rose-400">
                <Hand className="w-4 h-4" />
              </div>
              <div>
                <div className="font-gamer italic font-semibold text-sm text-white">
                  Palm Rejection
                </div>
                <div className="text-[11px] text-slate-400">
                  Ignore palm resting on screen
                </div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ palmRejection: !settings.palmRejection })}
              className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                settings.palmRejection ? 'bg-rose-500' : 'bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                settings.palmRejection ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Thermal Throttle Guard */}
          <div className="bg-[#12121A] border border-white/5 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-950/40 text-amber-400">
                <Thermometer className="w-4 h-4" />
              </div>
              <div>
                <div className="font-gamer italic font-semibold text-sm text-white">
                  Thermal Throttle Guard
                </div>
                <div className="text-[11px] text-slate-400">
                  Prevent CPU thermal throttling drops
                </div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ thermalThrottleGuard: !settings.thermalThrottleGuard })}
              className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                settings.thermalThrottleGuard ? 'bg-amber-500' : 'bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                settings.thermalThrottleGuard ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* FPS Stabilizer */}
          <div className="bg-[#12121A] border border-white/5 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-cyan-950/40 text-cyan-400">
                <Gauge className="w-4 h-4" />
              </div>
              <div>
                <div className="font-gamer italic font-semibold text-sm text-white">
                  FPS Stabilizer
                </div>
                <div className="text-[11px] text-slate-400">
                  Reduce frame drops in heavy combat
                </div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ fpsStabilizer: !settings.fpsStabilizer })}
              className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                settings.fpsStabilizer ? 'bg-cyan-400' : 'bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                settings.fpsStabilizer ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* SMART FEATURES */}
      <div className="space-y-2">
        <h2 className="font-gamer italic uppercase text-xs font-bold tracking-wider text-rose-500 px-1">
          SMART FEATURES
        </h2>

        <div className="space-y-2">
          {/* Night Gaming Mode */}
          <div className="bg-[#12121A] border border-white/5 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-950/40 text-amber-400">
                <Moon className="w-4 h-4" />
              </div>
              <div>
                <div className="font-gamer italic font-semibold text-sm text-white">
                  Night Gaming Mode
                </div>
                <div className="text-[11px] text-slate-400">
                  Eye comfort warm filter for dark room sessions
                </div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ nightGamingMode: !settings.nightGamingMode })}
              className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                settings.nightGamingMode ? 'bg-amber-500' : 'bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                settings.nightGamingMode ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Focus Mode */}
          <div className="bg-[#12121A] border border-white/5 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-rose-950/40 text-rose-400">
                <BellOff className="w-4 h-4" />
              </div>
              <div>
                <div className="font-gamer italic font-semibold text-sm text-white">
                  Focus Mode
                </div>
                <div className="text-[11px] text-slate-400">
                  Block notification banners while gaming
                </div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ focusMode: !settings.focusMode })}
              className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                settings.focusMode ? 'bg-rose-500' : 'bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                settings.focusMode ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          {/* Low-End Survival */}
          <div className="bg-[#12121A] border border-white/5 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-cyan-950/40 text-cyan-400">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <div className="font-gamer italic font-semibold text-sm text-white">
                  Low-End Survival
                </div>
                <div className="text-[11px] text-slate-400">
                  Optimize for budget & older processors
                </div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ lowEndSurvival: !settings.lowEndSurvival })}
              className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                settings.lowEndSurvival ? 'bg-cyan-400' : 'bg-slate-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                settings.lowEndSurvival ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* TEST HISTORY */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-gamer italic uppercase text-xs font-bold tracking-wider text-rose-500">
            TEST HISTORY
          </h2>
          {testHistory.length > 0 && (
            <button
              onClick={onClearHistory}
              className="text-[10px] text-slate-500 hover:text-rose-400 flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        {testHistory.length === 0 ? (
          <div className="bg-[#12121A] border border-white/5 rounded-2xl p-6 text-center space-y-2">
            <Clock className="w-8 h-8 text-slate-500 mx-auto opacity-70" />
            <div className="font-gamer italic font-bold text-sm text-slate-400">
              No test results yet
            </div>
            <div className="text-[11px] text-slate-500 font-sans">
              Run tests in Touch Lab Arena to log latency and tap speed
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {testHistory.map((item) => (
              <div
                key={item.id}
                className="bg-[#12121A] border border-white/5 rounded-xl p-3 flex items-center justify-between"
              >
                <div>
                  <div className="font-gamer font-bold text-xs text-white">
                    {item.type === 'tap_speed' ? 'TAP SPEED TEST' : 'AIM REFLEX TEST'}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Latency: {item.avgLatencyMs}ms
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono text-sm font-bold text-emerald-400">
                    {item.type === 'tap_speed' ? `${item.score} taps/s` : `${item.score}ms`}
                  </div>
                  <div className="text-[9px] font-gamer font-semibold text-amber-400">
                    {item.rating}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PUBLISH & INSTALL */}
      <div className="pt-2">
        <button
          onClick={onOpenPublish}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-gamer font-bold text-xs tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 active:scale-95 transition-transform"
        >
          <Smartphone className="w-4 h-4" />
          INSTALL ON PHONE / EXPORT APK & BACKUP
        </button>
      </div>

      {/* RESET ALL SETTINGS */}
      <div className="pt-1">
        <button
          onClick={onResetAllSettings}
          className="w-full py-3 rounded-xl border border-rose-500/30 hover:border-rose-500 bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 font-gamer font-bold text-xs tracking-wider flex items-center justify-center gap-2 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Reset All Settings
        </button>
      </div>

      {/* FOOTER */}
      <div className="text-center pt-2 pb-6 space-y-2 flex flex-col items-center">
        <img
          src="/assets/aistudio/IMG_20261109_232825_12f6f1f8.png"
          alt="RavenXD Emblem"
          className="w-16 h-16 object-contain mx-auto drop-shadow-[0_0_12px_rgba(6,182,212,0.35)]"
        />
        <div className="space-y-0.5">
          <div className="font-gamer italic font-bold text-xs text-slate-300 tracking-wider">
            RavenXD v2.0.0
          </div>
          <div className="text-[10px] text-slate-400 italic">
            Battle Royale Optimizer
          </div>
          <div className="text-[9px] text-slate-500">
            Does not modify game files or violate policies
          </div>
        </div>
      </div>

      {/* AI TUNER MODAL */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#12121A] border border-cyan-500/40 rounded-2xl w-full max-w-sm p-5 text-white shadow-2xl space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Sparkles className="w-5 h-5 text-cyan-400 animate-spin" />
              <h3 className="font-gamer text-lg font-bold tracking-wider text-cyan-300">
                AI HARDWARE OPTIMIZER
              </h3>
            </div>

            {isScanning ? (
              <div className="py-8 text-center space-y-3 font-mono text-xs text-slate-300">
                <Cpu className="w-8 h-8 text-cyan-400 mx-auto animate-pulse" />
                <p>Analyzing chipset, thermal limits & screen refresh rate...</p>
              </div>
            ) : aiRec ? (
              <div className="space-y-3">
                <div className="bg-black/40 p-3 rounded-xl border border-white/5 space-y-1 font-mono text-xs">
                  <div className="text-slate-400">DETECTED HARDWARE:</div>
                  <div className="font-bold text-cyan-400">{aiRec.detectedHardware}</div>
                  <div className="text-slate-400 pt-1">RECOMMENDED TIER:</div>
                  <div className="font-bold text-emerald-400">{aiRec.tier}</div>
                </div>

                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  {aiRec.analysisText}
                </p>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={() => setShowAiModal(false)}
                    className="flex-1 py-2 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 font-gamer text-xs font-bold"
                  >
                    CLOSE
                  </button>
                  <button
                    onClick={() => {
                      onApplyAiRecommendation(aiRec);
                      setShowAiModal(false);
                    }}
                    className="flex-1 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-gamer text-xs font-bold shadow-lg shadow-cyan-600/30"
                  >
                    APPLY TUNING
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
