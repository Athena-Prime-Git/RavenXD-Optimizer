import React, { useState } from 'react';
import { Cpu, ShieldCheck, Smartphone, RefreshCw, CheckCircle2, AlertCircle, LockKeyhole } from 'lucide-react';
import {
  DeviceCapabilitySnapshot,
  CapabilityItem,
  getDeviceCapabilitySnapshot,
  getCapabilityStatusLabel,
} from '../services/deviceCapabilities';

const platformLabel = (platform: DeviceCapabilitySnapshot['platform']) => {
  const labels = { android: 'Android', ios: 'iOS', web: 'Web browser', unknown: 'Unknown' };
  return labels[platform];
};

const statusStyle = (status: CapabilityItem['status']) => {
  if (status === 'available') return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
  if (status === 'limited') return 'text-amber-300 border-amber-500/30 bg-amber-500/10';
  if (status === 'requires_permission') return 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10';
  return 'text-slate-400 border-white/10 bg-white/5';
};

export const DeviceCapabilitiesCard: React.FC = () => {
  const [snapshot, setSnapshot] = useState<DeviceCapabilitySnapshot>(() => getDeviceCapabilitySnapshot());

  const refresh = () => setSnapshot(getDeviceCapabilitySnapshot());

  return (
    <section className="bg-[#10131D] border border-cyan-500/20 rounded-2xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-950/50 border border-cyan-500/20 flex items-center justify-center">
            <Cpu className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h3 className="font-gamer text-sm font-bold tracking-wider text-white">DEVICE & ACCESS</h3>
            <p className="text-[10px] text-slate-400">Capability check, not a performance benchmark</p>
          </div>
        </div>
        <button
          type="button"
          onClick={refresh}
          aria-label="Refresh device capability check"
          className="p-2 rounded-lg border border-white/10 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-black/30 border border-white/5 p-3">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <Smartphone className="w-3.5 h-3.5" /> PLATFORM
          </div>
          <div className="mt-1 text-sm font-semibold text-white">{platformLabel(snapshot.platform)}</div>
          <div className="text-[10px] text-slate-500">{snapshot.runtime === 'native' ? 'Native app runtime' : 'Web runtime'}</div>
        </div>
        <div className="rounded-xl bg-black/30 border border-white/5 p-3">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5" /> STANDARD ACCESS
          </div>
          <div className="mt-1 text-sm font-semibold text-emerald-300">Enabled</div>
          <div className="text-[10px] text-slate-500">No root required</div>
        </div>
      </div>

      <div className="space-y-2">
        {snapshot.capabilities.map((item) => (
          <div key={item.id} className="rounded-xl bg-black/25 border border-white/5 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {item.access === 'standard' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-cyan-300" />
                ) : (
                  <LockKeyhole className="w-4 h-4 shrink-0 text-slate-400" />
                )}
                <span className="text-xs font-semibold text-slate-200">{item.title}</span>
              </div>
              <span className={`shrink-0 text-[9px] px-2 py-1 rounded-full border ${statusStyle(item.status)}`}>
                {getCapabilityStatusLabel(item.status)}
              </span>
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-slate-400">{item.description}</p>
            {item.limitation && (
              <p className="mt-1 text-[10px] leading-relaxed text-amber-200/70">{item.limitation}</p>
            )}
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 flex gap-2">
        <AlertCircle className="w-4 h-4 shrink-0 text-amber-300 mt-0.5" />
        <p className="text-[10px] leading-relaxed text-slate-300">
          Shizuku and Root are shown as not integrated until their native Android bridges are implemented and verified. RavenXD does not run privileged commands from this screen.
        </p>
      </div>

      <p className="text-[9px] text-slate-500 text-right">
        Checked: {new Date(snapshot.checkedAt).toLocaleTimeString()}
      </p>
    </section>
  );
};
