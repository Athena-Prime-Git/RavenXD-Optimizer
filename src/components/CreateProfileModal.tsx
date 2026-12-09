import React, { useState } from 'react';
import { X, Flame, Target, Zap, Shield, Trophy, Crosshair, Skull, Check } from 'lucide-react';
import { SensitivityProfile } from '../types';

interface CreateProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveProfile: (profile: SensitivityProfile) => void;
  initialPointerSpeed: number;
  initialTouchSensitivity: number;
}

export const CreateProfileModal: React.FC<CreateProfileModalProps> = ({
  isOpen,
  onClose,
  onSaveProfile,
  initialPointerSpeed,
  initialTouchSensitivity,
}) => {
  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('flame');
  const [pointerSpeed, setPointerSpeed] = useState(initialPointerSpeed || 75);
  const [touchSensitivity, setTouchSensitivity] = useState(initialTouchSensitivity || 80);
  const [aimAcceleration, setAimAcceleration] = useState(50);
  const [dragSmoothing, setDragSmoothing] = useState(50);
  const [gyroSensitivity, setGyroSensitivity] = useState(65);
  const [rapidFire, setRapidFire] = useState(true);
  const [sniperPrecision, setSniperPrecision] = useState(false);

  if (!isOpen) return null;

  const iconOptions = [
    { id: 'flame', icon: Flame, label: 'Flame' },
    { id: 'target', icon: Target, label: 'Target' },
    { id: 'zap', icon: Zap, label: 'Zap' },
    { id: 'shield', icon: Shield, label: 'Shield' },
    { id: 'trophy', icon: Trophy, label: 'Trophy' },
    { id: 'crosshair', icon: Crosshair, label: 'Aim' },
    { id: 'skull', icon: Skull, label: 'Skull' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = name.trim() || 'Custom BR Profile';
    const newProfile: SensitivityProfile = {
      id: `custom_${Date.now()}`,
      name: finalName,
      isCustom: true,
      iconName: selectedIcon,
      pointerSpeed,
      touchSensitivity,
      aimAcceleration,
      dragSmoothing,
      gyroSensitivity,
      rapidFire,
      sniperPrecision,
    };
    onSaveProfile(newProfile);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#12121A] border border-white/10 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto text-white p-5 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div>
            <h2 className="font-gamer text-lg font-bold tracking-wider text-white">
              CREATE CUSTOM PROFILE
            </h2>
            <p className="text-xs text-slate-400">Save personalized sensitivity & speed config</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          {/* Profile Name */}
          <div className="space-y-1">
            <label className="text-xs font-gamer uppercase tracking-wider text-slate-300">
              Profile Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Free Fire One-Tap Pro"
              className="w-full bg-[#181926] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          {/* Icon Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-gamer uppercase tracking-wider text-slate-300">
              Profile Icon
            </label>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {iconOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = selectedIcon === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedIcon(opt.id)}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? 'border-rose-500 bg-rose-950/40 text-rose-400 ring-1 ring-rose-500'
                        : 'border-white/5 bg-[#181926] text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sliders Grid */}
          <div className="space-y-3 pt-1">
            {/* Pointer Speed */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-gamer">
                <span className="text-slate-300">Pointer Speed</span>
                <span className="font-mono text-rose-400 font-bold">{pointerSpeed}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={pointerSpeed}
                onChange={(e) => setPointerSpeed(Number(e.target.value))}
                className="w-full accent-rose-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Touch Sensitivity */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-gamer">
                <span className="text-slate-300">Touch Sensitivity</span>
                <span className="font-mono text-cyan-400 font-bold">{touchSensitivity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={touchSensitivity}
                onChange={(e) => setTouchSensitivity(Number(e.target.value))}
                className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Aim Acceleration */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-gamer">
                <span className="text-slate-300">Aim Acceleration</span>
                <span className="font-mono text-amber-400 font-bold">{aimAcceleration}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={aimAcceleration}
                onChange={(e) => setAimAcceleration(Number(e.target.value))}
                className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Drag Smoothing */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-gamer">
                <span className="text-slate-300">Drag Smoothing</span>
                <span className="font-mono text-emerald-400 font-bold">{dragSmoothing}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={dragSmoothing}
                onChange={(e) => setDragSmoothing(Number(e.target.value))}
                className="w-full accent-emerald-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Gyro Sensitivity */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-gamer">
                <span className="text-slate-300">Gyro Sensitivity</span>
                <span className="font-mono text-orange-400 font-bold">{gyroSensitivity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={gyroSensitivity}
                onChange={(e) => setGyroSensitivity(Number(e.target.value))}
                className="w-full accent-orange-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Quick Toggles */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setRapidFire(!rapidFire)}
              className={`p-2 rounded-xl border text-xs font-gamer font-semibold tracking-wider flex items-center justify-between ${
                rapidFire
                  ? 'border-rose-500/50 bg-rose-950/30 text-rose-300'
                  : 'border-white/5 bg-[#181926] text-slate-400'
              }`}
            >
              <span>Rapid Fire Mode</span>
              {rapidFire && <Check className="w-3.5 h-3.5 text-rose-400" />}
            </button>

            <button
              type="button"
              onClick={() => setSniperPrecision(!sniperPrecision)}
              className={`p-2 rounded-xl border text-xs font-gamer font-semibold tracking-wider flex items-center justify-between ${
                sniperPrecision
                  ? 'border-cyan-500/50 bg-cyan-950/30 text-cyan-300'
                  : 'border-white/5 bg-[#181926] text-slate-400'
              }`}
            >
              <span>Sniper Precision</span>
              {sniperPrecision && <Check className="w-3.5 h-3.5 text-cyan-400" />}
            </button>
          </div>

          {/* Submit */}
          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 font-gamer text-xs font-bold tracking-wider"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-gamer text-xs font-bold tracking-wider shadow-lg shadow-rose-600/30"
            >
              SAVE PROFILE
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
