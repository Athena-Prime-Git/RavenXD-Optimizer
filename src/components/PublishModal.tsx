import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Smartphone, 
  Upload, 
  Copy, 
  Check, 
  Package, 
  Terminal, 
  FileCode, 
  Sparkles, 
  ExternalLink,
  ShieldCheck,
  Share2
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  isOpen,
  onClose,
  onExportData,
  onImportData,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [activeSubTab, setActiveSubTab] = useState<'install' | 'apk' | 'backup'>('install');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'https://ravenxd.app';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCommand = (cmd: string, key: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(key);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImportData(e.target.files[0]);
    }
  };

  const capacitorCommands = `npm run build\nnpx cap add android\nnpx cap open android`;
  const bubblewrapCommands = `npm i -g @bubblewrap/cli\nbubblewrap init --manifest ${currentUrl}manifest.json\nbubblewrap build`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#12121A] border border-cyan-500/40 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto text-white p-5 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/IMG_20261109_232825_12f6f1f8.png"
              alt="RavenXD Emblem"
              className="w-8 h-8 rounded-lg object-contain bg-black/50 border border-cyan-500/30 p-0.5"
            />
            <div>
              <h2 className="font-gamer text-lg font-bold tracking-wider text-white">
                PUBLISH & INSTALL RAVENXD
              </h2>
              <p className="text-[11px] text-slate-400">Get APK, install on phone, and manage future updates</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="bg-[#181926] p-1 rounded-xl flex items-center border border-white/5">
          <button
            onClick={() => setActiveSubTab('install')}
            className={`flex-1 py-1.5 rounded-lg font-gamer text-xs font-bold tracking-wider transition-all ${
              activeSubTab === 'install'
                ? 'bg-rose-950/80 text-rose-400 border border-rose-500/50'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            1. Install on Phone
          </button>
          <button
            onClick={() => setActiveSubTab('apk')}
            className={`flex-1 py-1.5 rounded-lg font-gamer text-xs font-bold tracking-wider transition-all ${
              activeSubTab === 'apk'
                ? 'bg-rose-950/80 text-rose-400 border border-rose-500/50'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            2. Build APK (Store)
          </button>
          <button
            onClick={() => setActiveSubTab('backup')}
            className={`flex-1 py-1.5 rounded-lg font-gamer text-xs font-bold tracking-wider transition-all ${
              activeSubTab === 'backup'
                ? 'bg-rose-950/80 text-rose-400 border border-rose-500/50'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            3. Future Updates
          </button>
        </div>

        {/* TAB 1: INSTANT INSTALL */}
        {activeSubTab === 'install' && (
          <div className="space-y-3 animate-fadeIn">
            <div className="bg-[#181926] border border-white/5 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-gamer font-bold text-cyan-300">
                <Smartphone className="w-4 h-4 text-cyan-400" />
                INSTANT ANDROID INSTALLATION (PWA / WEBAPK)
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                Installs directly to your Android home screen with the custom RavenXD icon. Runs in standalone full-screen mode with 100% offline capability, zero browser URL bars, and fast touch polling.
              </p>

              {isInstalled ? (
                <div className="bg-emerald-950/40 border border-emerald-500/30 p-2.5 rounded-lg text-emerald-400 text-xs font-mono flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Already installed as a standalone app on this device!
                </div>
              ) : isInstallable ? (
                <button
                  onClick={install}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-gamer font-bold text-xs tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 active:scale-95 transition-transform"
                >
                  <Download className="w-4 h-4" />
                  INSTALL RAVENXD ON THIS DEVICE
                </button>
              ) : isIOS ? (
                <div className="bg-slate-900 border border-white/10 p-3 rounded-lg text-xs space-y-1">
                  <div className="font-gamer font-bold text-amber-400">iOS Safari Installation:</div>
                  <ol className="list-decimal list-inside text-slate-300 space-y-0.5 font-sans">
                    <li>Tap the <strong>Share</strong> button at bottom of Safari.</li>
                    <li>Scroll down and select <strong>"Add to Home Screen"</strong>.</li>
                  </ol>
                </div>
              ) : (
                <div className="bg-slate-900 border border-white/10 p-3 rounded-lg text-xs space-y-1">
                  <div className="font-gamer font-bold text-cyan-400">Android Chrome / Browser:</div>
                  <p className="text-slate-300 font-sans">
                    Tap the 3 dots menu (⋮) in Chrome, then choose <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.
                  </p>
                </div>
              )}
            </div>

            {/* Share Live Link */}
            <div className="bg-[#181926] border border-white/5 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-gamer">
                <span className="text-slate-300">Live Web Applet URL</span>
                <span className="text-emerald-400 font-mono text-[10px]">Cloud Run Active</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={currentUrl}
                  className="flex-1 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-slate-300 select-all"
                />
                <button
                  onClick={handleCopyLink}
                  className="bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-500/30 text-cyan-300 px-3 py-1.5 rounded-lg text-xs font-gamer font-bold flex items-center gap-1 transition-colors"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedLink ? 'COPIED' : 'COPY'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: NATIVE ANDROID APK */}
        {activeSubTab === 'apk' && (
          <div className="space-y-3 animate-fadeIn">
            <div className="bg-[#181926] border border-white/5 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-gamer font-bold text-amber-300">
                <Package className="w-4 h-4 text-amber-400" />
                OPTION A: BUILD SIGNED APK VIA GOOGLE BUBBLEWRAP (RECOMMENDED)
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                Bubblewrap converts this PWA directly into an official signed Android `.apk` or `.aab` for the Google Play Store with zero native Java code required:
              </p>

              <div className="relative bg-black/60 rounded-lg p-2.5 font-mono text-[11px] text-cyan-300 border border-white/10">
                <pre className="whitespace-pre-wrap">{bubblewrapCommands}</pre>
                <button
                  onClick={() => handleCopyCommand(bubblewrapCommands, 'bubblewrap')}
                  className="absolute top-2 right-2 p-1 bg-white/10 hover:bg-white/20 rounded text-slate-300"
                  title="Copy command"
                >
                  {copiedCmd === 'bubblewrap' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="bg-[#181926] border border-white/5 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-gamer font-bold text-cyan-300">
                <Terminal className="w-4 h-4 text-cyan-400" />
                OPTION B: CAPACITOR ANDROID STUDIO PROJECT
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                Pre-configured `capacitor.config.json` is included. Open in Android Studio to build your APK:
              </p>

              <div className="relative bg-black/60 rounded-lg p-2.5 font-mono text-[11px] text-emerald-300 border border-white/10">
                <pre className="whitespace-pre-wrap">{capacitorCommands}</pre>
                <button
                  onClick={() => handleCopyCommand(capacitorCommands, 'capacitor')}
                  className="absolute top-2 right-2 p-1 bg-white/10 hover:bg-white/20 rounded text-slate-300"
                  title="Copy command"
                >
                  {copiedCmd === 'capacitor' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: FUTURE UPDATES & DATA BACKUP */}
        {activeSubTab === 'backup' && (
          <div className="space-y-3 animate-fadeIn">
            <div className="bg-[#181926] border border-white/5 rounded-xl p-3.5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-gamer font-bold text-rose-300">
                <FileCode className="w-4 h-4 text-rose-400" />
                BACKUP & FUTURE-PROOFING
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                RavenXD is built modularly with clean storage separation. Whenever you update the app, add new Battle Royale games, or switch devices, you can export and import all custom profiles and sensitivity calibration curves.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {/* Export Data */}
                <button
                  onClick={onExportData}
                  className="py-2.5 px-3 rounded-xl bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 font-gamer text-xs font-bold tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  EXPORT BACKUP (.JSON)
                </button>

                {/* Import Data */}
                <label className="py-2.5 px-3 rounded-xl bg-purple-950/60 hover:bg-purple-900 border border-purple-500/40 text-purple-300 font-gamer text-xs font-bold tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors text-center">
                  <Upload className="w-3.5 h-3.5" />
                  IMPORT BACKUP
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="p-3 bg-black/40 rounded-xl border border-white/5 text-[11px] text-slate-400 space-y-1 font-sans">
              <div className="text-slate-200 font-bold font-gamer tracking-wider">OPEN ARCHITECTURE NOTE:</div>
              <p>
                All sensitivities, DNS routing, and per-game overrides stay intact across updates. New BR game definitions can be added directly in <code className="text-cyan-400">src/utils/optimizer.ts</code> or via the in-app custom profile creator.
              </p>
            </div>
          </div>
        )}

        {/* Footer Close */}
        <div className="pt-1 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 font-gamer text-xs font-bold tracking-wider transition-colors"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};
