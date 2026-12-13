import React, { useEffect, useState } from 'react';
import { Cpu, ShieldCheck, Smartphone, RefreshCw, CheckCircle2, AlertCircle, LockKeyhole, HardDrive } from 'lucide-react';
import {
  DeviceCapabilitySnapshot,
  CapabilityItem,
  getDeviceCapabilitySnapshot,
  getCapabilityStatusLabel,
} from '../services/deviceCapabilities';
import { NativeDeviceInfo, readNativeDeviceInfo } from '../services/nativeDevice';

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

const formatMb = (value: number) => value >= 1024
  ? `${(value / 1024).toFixed(1)} GB`
  : `${Math.round(value)} MB`;

export const DeviceCapabilitiesCard: React.FC = () => {
  const [snapshot, setSnapshot] = useState<DeviceCapabilitySnapshot>(() => getDeviceCapabilitySnapshot());
  const [nativeInfo, setNativeInfo] = useState<NativeDeviceInfo | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = async () => {
    setIsRefreshing(true);
    setSnapshot(getDeviceCapabilitySnapshot());
    const info = await readNativeDeviceInfo();
    setNativeInfo(info);
    setIsRefreshing(false);
  };

  useEffect(() => {
    let mounted = true;
    readNativeDeviceInfo().then((info) => {
      if (mounted) setNativeInfo(info);
    });
    return () => { mounted = false; };
  }, []);

  return (
    <section className="bg-[#10131D] border border-cyan-500/20 rounded-2xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-950/50 border border-cyan-500/20 flex items-center justify-center">
            <Cpu className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h3 className="font-gamer text-sm font-bold tracking-wider text-white">DEVICE & ACCESS</h3>
            <p className="text-[10px] text-slate-400">Verified capabilities and local device information</p>
          </div>
        </div>
        <button type="button" onClick={refresh} disabled={isRefreshing} aria-label="Refresh device capability check"
          className="p-2 rounded-lg border border-white/10 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 disabled:opacity-50">
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-black/30 border border-white/5 p-3">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400"><Smartphone className="w-3.5 h-3.5" /> PLATFORM</div>
          <div className="mt-1 text-sm font-semibold text-white">{platformLabel(snapshot.platform)}</div>
          <div className="text-[10px] text-slate-500">{snapshot.runtime === 'native' ? 'Native app runtime' : 'Web runtime'}</div>
        </div>
        <div className="rounded-xl bg-black/30 border border-white/5 p-3">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400"><ShieldCheck className="w-3.5 h-3.5" /> STANDARD ACCESS</div>
          <div className="mt-1 text-sm font-semibold text-emerald-300">Enabled</div>
          <div className="text-[10px] text-slate-500">No root required</div>
        </div>
      </div>

      {nativeInfo ? (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300"><HardDrive className="w-4 h-4" /> LIVE ANDROID DEVICE DATA</div>
          <div className="text-xs text-white font-semibold">{nativeInfo.manufacturer} {nativeInfo.model}</div>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div className="text-slate-400">Android <span className="text-slate-200">{nativeInfo.androidRelease} (API {nativeInfo.sdkInt})</span></div>
            <div className="text-slate-400">CPU cores <span className="text-slate-200">{nativeInfo.cpuCoreCount}</span></div>
            <div className="text-slate-400">Total RAM <span className="text-slate-200">{formatMb(nativeInfo.totalRamMb)}</span></div>
            <div className="text-slate-400">Available RAM <span className="text-slate-200">{formatMb(nativeInfo.availableRamMb)}</span></div>
          </div>
          <p className="text-[9px] text-slate-500">Source: Android SDK · Read locally · Not uploaded</p>
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-black/20 p-3 text-[10px] text-slate-400">
          Native device readings appear in an Android APK that includes the RavenDevice bridge. They are not available in a normal browser/PWA session.
        </div>
      )}

      <div className="space-y-2">
        {snapshot.capabilities.map((item) => (
          <div key={item.id} className="rounded-xl bg-black/25 border border-white/5 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {item.access === 'standard' ? <CheckCircle2 className="w-4 h-4 shrink-0 text-cyan-300" /> : <LockKeyhole className="w-4 h-4 shrink-0 text-slate-400" />}
                <span className="text-xs font-semibold text-slate-200">{item.title}</span>
              </div>
              <span className={`shrink-0 text-[9px] px-2 py-1 rounded-full border ${statusStyle(item.status)}`}>
                {getCapabilityStatusLabel(item.status)}
              </span>
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-slate-400">{item.description}</p>
            {item.limitation && <p className="mt-1 text-[10px] leading-relaxed text-amber-200/70">{item.limitation}</p>}
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 flex gap-2">
        <AlertCircle className="w-4 h-4 shrink-0 text-amber-300 mt-0.5" />
        <p className="text-[10px] leading-relaxed text-slate-300">
          Shizuku and Root remain optional and are not integrated yet. This bridge only reads basic Android device information; it does not execute privileged commands or change system settings.
        </p>
      </div>

      <p className="text-[9px] text-slate-500 text-right">Checked: {new Date(snapshot.checkedAt).toLocaleTimeString()}</p>
    </section>
  );
};
