  // Trigger Boost
  const handleBoostNow = useCallback(() => {
    triggerHaptic(50);
    setIsBoosting(true);

    setTimeout(() => {
      setIsBoosting(false);
      setSettings((prev) => ({ ...prev, isBoosted: true }));
      setMetrics((prev) => ({
        ...prev,
        ramUsage: Math.max(38, prev.ramUsage - 22),
        cpuLoad: Math.max(25, prev.cpuLoad - 15),
        touchLatency: 11.2,
        combatScore: Math.min(99, prev.combatScore + 15),
      }));

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#ff2a5f', '#10b981'],
      });

      setBoostSuccessToast('All 6 Gaming Cores & Touch Latency Optimized!');
      setTimeout(() => setBoostSuccessToast(null), 3000);
    }, 1200);
  }, [triggerHaptic]);

  // Emergency Lag Fix (from Floating HUD or Dashboard)
  const handleEmergencyFix = useCallback(() => {
    triggerHaptic(60);
    setMetrics((prev) => ({
      ...prev,
      ramUsage: Math.max(36, prev.ramUsage - 24),
      ping: Math.max(14, prev.ping - 6),
      estFps: Math.min(120, prev.estFps + 10),
    }));
    setBoostSuccessToast('Emergency Lag Fix: Background Cache Cleared');
    setTimeout(() => setBoostSuccessToast(null), 2500);
  }, [triggerHaptic]);

  // Preset Selection
  const handleApplyPreset = (preset: SensitivityPreset) => {
    triggerHaptic(20);
    const config = PRESET_CONFIGS[preset];
    setPointerSpeed(config.pointerSpeed);
    setTouchSensitivity(config.touchSensitivity);
    setAimAcceleration(config.aimAcceleration);
    setDragSmoothing(config.dragSmoothing);
    setGyroSensitivity(config.gyroSensitivity);
  };

  // Custom Profile Save
  const handleSaveCustomProfile = (newProfile: SensitivityProfile) => {
    triggerHaptic(40);
    const updatedCustom = [...profiles.filter((p) => p.isCustom), newProfile];
    saveCustomProfiles(updatedCustom);
    setProfiles([...profiles.filter((p) => !p.isCustom), ...updatedCustom]);
    setActiveProfileId(newProfile.id);
    setPointerSpeed(newProfile.pointerSpeed);
    setTouchSensitivity(newProfile.touchSensitivity);
    setAimAcceleration(newProfile.aimAcceleration);
    setDragSmoothing(newProfile.dragSmoothing);
    setGyroSensitivity(newProfile.gyroSensitivity);
    setSettings((prev) => ({
      ...prev,
      rapidFireMode: newProfile.rapidFire,
      sniperPrecision: newProfile.sniperPrecision,
    }));

    setBoostSuccessToast(`Profile "${newProfile.name}" saved!`);
    setTimeout(() => setBoostSuccessToast(null), 2500);
  };

  // Delete Custom Profile
  const handleDeleteCustomProfile = (id: string) => {
    triggerHaptic(30);
    const updated = profiles.filter((p) => p.id !== id);
    setProfiles(updated);
    saveCustomProfiles(updated.filter((p) => p.isCustom));
    if (activeProfileId === id) {
      setActiveProfileId(profiles[0]?.id || 'freefire-esports');
    }
  };

  // Select Active Profile (applies sliders + rapidFire & sniperPrecision flags)
  const handleSelectActiveProfile = (id: string) => {
    triggerHaptic(20);
    setActiveProfileId(id);
    const found = profiles.find((p) => p.id === id);
    if (found) {
      setPointerSpeed(found.pointerSpeed);
      setTouchSensitivity(found.touchSensitivity);
      setAimAcceleration(found.aimAcceleration);
      setDragSmoothing(found.dragSmoothing);
      setGyroSensitivity(found.gyroSensitivity);
      setSettings((prev) => ({
        ...prev,
        rapidFireMode: found.rapidFire,
        sniperPrecision: found.sniperPrecision,
      }));
    }
  };

  // Save Game Config
  const handleSaveGameConfig = (updatedGame: GameItem) => {
    triggerHaptic(25);
    const updated = games.map((g) => (g.id === updatedGame.id ? updatedGame : g));
    setGames(updated);
    saveStoredGames(updated);
    setBoostSuccessToast(`Configuration for ${updatedGame.name} updated!`);
    setTimeout(() => setBoostSuccessToast(null), 2500);
  };

  // Save Test Result
  const handleSaveTestResult = (result: TestResult) => {
    triggerHaptic(40);
    const updated = saveTestResult(result);
    setTestHistory(updated);
    setBoostSuccessToast(`Result logged: ${result.rating}`);
    setTimeout(() => setBoostSuccessToast(null), 2500);
  };

  // AI Recommendation apply
  const handleApplyAiRecommendation = (rec: ReturnType<typeof generateAiRecommendation>) => {
    triggerHaptic(50);
    handleApplyPreset(rec.recommendedPreset);
    setSettings((prev) => ({
      ...prev,
      lowEndSurvival: rec.recommendedLowEnd,
      isBoosted: true,
    }));
    setBoostSuccessToast(`Applied AI Esports Tuning for ${rec.tier}!`);
    setTimeout(() => setBoostSuccessToast(null), 3000);
  };

  // Reset all settings
  const handleResetAllSettings = () => {
    triggerHaptic(60);
    if (window.confirm('Reset all RavenXD sensitivity, profiles and engine settings to default?')) {
      setSettings(defaultSettings);
      setOptEngine(defaultOptEngine);
      setPointerSpeed(defaultCalibration.pointerSpeed);
      setTouchSensitivity(defaultCalibration.touchSensitivity);
      setAimAcceleration(defaultCalibration.aimAcceleration);
      setDragSmoothing(defaultCalibration.dragSmoothing);
      setGyroSensitivity(defaultCalibration.gyroSensitivity);
      setActiveProfileId('freefire-esports');
      setActiveDnsId('cloudflare');
      setBoostSuccessToast('Settings reset to factory defaults.');
      setTimeout(() => setBoostSuccessToast(null), 2500);
    }
  };

  // Export & Import Handlers (Full Backup Restore)
  const handleExportData = () => {
    triggerHaptic(40);
    const backupData = {
      version: '2.0.0',
      timestamp: Date.now(),
      profiles,
      activeProfileId,
      activeDnsId,
      settings,
      optEngine,
      games,
      pointerSpeed,
      touchSensitivity,
      aimAcceleration,
      dragSmoothing,
      gyroSensitivity,
      testHistory,
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ravenxd-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBoostSuccessToast('Backup exported successfully!');
    setTimeout(() => setBoostSuccessToast(null), 2500);
  };

  const handleImportData = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (parsed.profiles) {
          saveCustomProfiles(parsed.profiles.filter((p: SensitivityProfile) => p.isCustom));
          setProfiles(parsed.profiles);
        }
        if (parsed.activeProfileId) {
          saveActiveProfileId(parsed.activeProfileId);
          setActiveProfileId(parsed.activeProfileId);
        }
        if (parsed.activeDnsId) {
          saveActiveDnsId(parsed.activeDnsId);
          setActiveDnsId(parsed.activeDnsId);
        }
        if (parsed.games) {
          saveStoredGames(parsed.games);
          setGames(parsed.games);
        }
        if (parsed.settings) {
          saveStoredSettings(parsed.settings);
          setSettings(parsed.settings);
        }
        if (parsed.optEngine) {
          saveStoredOptEngine(parsed.optEngine);
          setOptEngine(parsed.optEngine);
        }
        if (typeof parsed.pointerSpeed === 'number') setPointerSpeed(parsed.pointerSpeed);
        if (typeof parsed.touchSensitivity === 'number') setTouchSensitivity(parsed.touchSensitivity);
        if (typeof parsed.aimAcceleration === 'number') setAimAcceleration(parsed.aimAcceleration);
        if (typeof parsed.dragSmoothing === 'number') setDragSmoothing(parsed.dragSmoothing);
        if (typeof parsed.gyroSensitivity === 'number') setGyroSensitivity(parsed.gyroSensitivity);
        if (Array.isArray(parsed.testHistory)) {
          replaceTestHistory(parsed.testHistory);
          setTestHistory(parsed.testHistory);
        }
        setBoostSuccessToast('Full backup restored successfully!');
        setTimeout(() => setBoostSuccessToast(null), 2500);
        setIsPublishOpen(false);
      } catch {
        alert('Invalid backup JSON format');
      }
    };
    reader.readAsText(file);
  };

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', '#0a0a0f');
    }
  }, []);

  return (
    <div className={`min-h-screen bg-[#07070C] text-slate-100 flex flex-col items-center justify-start ${
      settings.nightGamingMode ? 'sepia-[0.25] hue-rotate-[340deg]' : ''
    }`}>
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
      <div className="fixed inset-0 pointer-events-none opacity-30 cyber-grid z-0"></div>

      <div className={`w-full transition-all duration-300 relative z-10 flex flex-col min-h-screen ${
        phoneFrameView
          ? 'max-w-md bg-[#0A0A0F] shadow-2xl border-x border-white/5 my-0 md:my-4 md:rounded-3xl overflow-hidden'
          : 'max-w-4xl bg-[#0A0A0F] px-2 shadow-2xl'
      }`}>
        <Header
          settings={settings}
          onToggleTournament={() => {
            triggerHaptic(30);
            setSettings((prev) => ({ ...prev, tournamentMode: !prev.tournamentMode }));
          }}
          combatScore={metrics.combatScore}
          phoneFrameView={phoneFrameView}
          onTogglePhoneFrame={() => setPhoneFrameView(!phoneFrameView)}
          onOpenPublish={() => setIsPublishOpen(true)}
        />

        {boostSuccessToast && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-emerald-500/90 text-slate-950 font-gamer font-bold text-xs tracking-wider px-4 py-2 rounded-full shadow-lg shadow-emerald-500/40 animate-fadeIn backdrop-blur flex items-center gap-1.5">
            <span>⚡</span>
  // Trigger Boost
  const handleBoostNow = useCallback(() => {
    triggerHaptic(50);
    setIsBoosting(true);

    setTimeout(() => {
      setIsBoosting(false);
      setSettings((prev) => ({ ...prev, isBoosted: true }));
      setMetrics((prev) => ({
        ...prev,
        ramUsage: Math.max(38, prev.ramUsage - 22),
        cpuLoad: Math.max(25, prev.cpuLoad - 15),
        touchLatency: 11.2,
        combatScore: Math.min(99, prev.combatScore + 15),
      }));

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#ff2a5f', '#10b981'],
      });

      setBoostSuccessToast('All 6 Gaming Cores & Touch Latency Optimized!');
      setTimeout(() => setBoostSuccessToast(null), 3000);
    }, 1200);
  }, [triggerHaptic]);

  // Emergency Lag Fix
  const handleEmergencyFix = useCallback(() => {
    triggerHaptic(60);
    setMetrics((prev) => ({
      ...prev,
      ramUsage: Math.max(36, prev.ramUsage - 24),
      ping: Math.max(14, prev.ping - 6),
      estFps: Math.min(120, prev.estFps + 10),
    }));
    setBoostSuccessToast('Emergency Lag Fix: Background Cache Cleared');
    setTimeout(() => setBoostSuccessToast(null), 2500);
  }, [triggerHaptic]);

  // Preset Selection
  const handleApplyPreset = (preset: SensitivityPreset) => {
    triggerHaptic(20);
    const config = PRESET_CONFIGS[preset];
    setPointerSpeed(config.pointerSpeed);
    setTouchSensitivity(config.touchSensitivity);
    setAimAcceleration(config.aimAcceleration);
    setDragSmoothing(config.dragSmoothing);
    setGyroSensitivity(config.gyroSensitivity);
  };

  // Custom Profile Save
  const handleSaveCustomProfile = (newProfile: SensitivityProfile) => {
    triggerHaptic(40);
    const updatedCustom = [...profiles.filter((p) => p.isCustom), newProfile];
    saveCustomProfiles(updatedCustom);
    setProfiles([...profiles.filter((p) => !p.isCustom), ...updatedCustom]);
    setActiveProfileId(newProfile.id);
    setPointerSpeed(newProfile.pointerSpeed);
    setTouchSensitivity(newProfile.touchSensitivity);
    setAimAcceleration(newProfile.aimAcceleration);
    setDragSmoothing(newProfile.dragSmoothing);
    setGyroSensitivity(newProfile.gyroSensitivity);
    setSettings((prev) => ({
      ...prev,
      rapidFireMode: newProfile.rapidFire,
      sniperPrecision: newProfile.sniperPrecision,
    }));

    setBoostSuccessToast(`Profile "${newProfile.name}" saved!`);
    setTimeout(() => setBoostSuccessToast(null), 2500);
  };

  // Delete Custom Profile
  const handleDeleteCustomProfile = (id: string) => {
    triggerHaptic(30);
    const updated = profiles.filter((p) => p.id !== id);
    setProfiles(updated);
    saveCustomProfiles(updated.filter((p) => p.isCustom));
    if (activeProfileId === id) {
      setActiveProfileId(profiles[0]?.id || 'freefire-esports');
    }
  };

  // Select Active Profile
  const handleSelectActiveProfile = (id: string) => {
    triggerHaptic(20);
    setActiveProfileId(id);
    const found = profiles.find((p) => p.id === id);
    if (found) {
      setPointerSpeed(found.pointerSpeed);
      setTouchSensitivity(found.touchSensitivity);
      setAimAcceleration(found.aimAcceleration);
      setDragSmoothing(found.dragSmoothing);
      setGyroSensitivity(found.gyroSensitivity);
      setSettings((prev) => ({
        ...prev,
        rapidFireMode: found.rapidFire,
        sniperPrecision: found.sniperPrecision,
      }));
    }
  };

  // Save Game Config
  const handleSaveGameConfig = (updatedGame: GameItem) => {
    triggerHaptic(25);
    const updated = games.map((g) => (g.id === updatedGame.id ? updatedGame : g));
    setGames(updated);
    saveStoredGames(updated);
    setBoostSuccessToast(`Configuration for ${updatedGame.name} updated!`);
    setTimeout(() => setBoostSuccessToast(null), 2500);
  };

  // Save Test Result
  const handleSaveTestResult = (result: TestResult) => {
    triggerHaptic(40);
    const updated = saveTestResult(result);
    setTestHistory(updated);
    setBoostSuccessToast(`Result logged: ${result.rating}`);
    setTimeout(() => setBoostSuccessToast(null), 2500);
  };

  // AI Recommendation apply
  const handleApplyAiRecommendation = (rec: ReturnType<typeof generateAiRecommendation>) => {
    triggerHaptic(50);
    handleApplyPreset(rec.recommendedPreset);
    setSettings((prev) => ({
      ...prev,
      lowEndSurvival: rec.recommendedLowEnd,
      isBoosted: true,
    }));
    setBoostSuccessToast(`Applied AI Esports Tuning for ${rec.tier}!`);
    setTimeout(() => setBoostSuccessToast(null), 3000);
  };

  // Reset all settings
  const handleResetAllSettings = () => {
    triggerHaptic(60);
    if (window.confirm('Reset all RavenXD sensitivity, profiles and engine settings to default?')) {
      setSettings(defaultSettings);
      setOptEngine(defaultOptEngine);
      setPointerSpeed(defaultCalibration.pointerSpeed);
      setTouchSensitivity(defaultCalibration.touchSensitivity);
      setAimAcceleration(defaultCalibration.aimAcceleration);
      setDragSmoothing(defaultCalibration.dragSmoothing);
      setGyroSensitivity(defaultCalibration.gyroSensitivity);
      setActiveProfileId('freefire-esports');
      setActiveDnsId('cloudflare');
      setBoostSuccessToast('Settings reset to factory defaults.');
      setTimeout(() => setBoostSuccessToast(null), 2500);
    }
  };

  // Export & Import Handlers
  const handleExportData = () => {
    triggerHaptic(40);
    const backupData = {
      version: '2.0.0',
      timestamp: Date.now(),
      profiles,
      activeProfileId,
      activeDnsId,
      settings,
      optEngine,
      games,
      pointerSpeed,
      touchSensitivity,
      aimAcceleration,
      dragSmoothing,
      gyroSensitivity,
      testHistory,
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ravenxd-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBoostSuccessToast('Backup exported successfully!');
    setTimeout(() => setBoostSuccessToast(null), 2500);
  };

  const handleImportData = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (parsed.profiles) {
          saveCustomProfiles(parsed.profiles.filter((p: SensitivityProfile) => p.isCustom));
          setProfiles(parsed.profiles);
        }
        if (parsed.activeProfileId) {
          saveActiveProfileId(parsed.activeProfileId);
          setActiveProfileId(parsed.activeProfileId);
        }
        if (parsed.activeDnsId) {
          saveActiveDnsId(parsed.activeDnsId);
          setActiveDnsId(parsed.activeDnsId);
        }
        if (parsed.games) {
          saveStoredGames(parsed.games);
          setGames(parsed.games);
        }
        if (parsed.settings) {
          saveStoredSettings(parsed.settings);
          setSettings(parsed.settings);
        }
        if (parsed.optEngine) {
          saveStoredOptEngine(parsed.optEngine);
          setOptEngine(parsed.optEngine);
        }
        if (typeof parsed.pointerSpeed === 'number') setPointerSpeed(parsed.pointerSpeed);
        if (typeof parsed.touchSensitivity === 'number') setTouchSensitivity(parsed.touchSensitivity);
        if (typeof parsed.aimAcceleration === 'number') setAimAcceleration(parsed.aimAcceleration);
        if (typeof parsed.dragSmoothing === 'number') setDragSmoothing(parsed.dragSmoothing);
        if (typeof parsed.gyroSensitivity === 'number') setGyroSensitivity(parsed.gyroSensitivity);
        if (Array.isArray(parsed.testHistory)) {
          replaceTestHistory(parsed.testHistory);
          setTestHistory(parsed.testHistory);
        }
        setBoostSuccessToast('Full backup restored successfully!');
        setTimeout(() => setBoostSuccessToast(null), 2500);
        setIsPublishOpen(false);
      } catch {
        alert('Invalid backup JSON format');
      }
    };
    reader.readAsText(file);
  };
  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', '#0a0a0f');
    }
  }, []);

  return (
    <div className={`min-h-screen bg-[#07070C] text-slate-100 flex flex-col items-center justify-start ${
      settings.nightGamingMode ? 'sepia-[0.25] hue-rotate-[340deg]' : ''
    }`}>
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
      <div className="fixed inset-0 pointer-events-none opacity-30 cyber-grid z-0"></div>

      <div className={`w-full transition-all duration-300 relative z-10 flex flex-col min-h-screen ${
        phoneFrameView
          ? 'max-w-md bg-[#0A0A0F] shadow-2xl border-x border-white/5 my-0 md:my-4 md:rounded-3xl overflow-hidden'
          : 'max-w-4xl bg-[#0A0A0F] px-2 shadow-2xl'
      }`}>
        <Header
          settings={settings}
          onToggleTournament={() => {
            triggerHaptic(30);
            setSettings((prev) => ({ ...prev, tournamentMode: !prev.tournamentMode }));
          }}
          combatScore={metrics.combatScore}
          phoneFrameView={phoneFrameView}
          onTogglePhoneFrame={() => setPhoneFrameView(!phoneFrameView)}
          onOpenPublish={() => setIsPublishOpen(true)}
        />

        {boostSuccessToast && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-emerald-500/90 text-slate-950 font-gamer font-bold text-xs tracking-wider px-4 py-2 rounded-full shadow-lg shadow-emerald-500/40 animate-fadeIn backdrop-blur flex items-center gap-1.5">
            <span>⚡</span>
            <span>{boostSuccessToast}</span>
          </div>
        )}

        <main className="flex-1 px-4 pt-3 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardTab
              metrics={metrics}
              settings={settings}
              pointerSpeed={pointerSpeed}
              touchSensitivity={touchSensitivity}
              combatScore={metrics.combatScore}
              onBoostClick={handleBoostNow}
              onTournamentToggle={() => {
                triggerHaptic(30);
                setSettings((prev) => ({ ...prev, tournamentMode: !prev.tournamentMode }));
              }}
              onEmergencyFix={handleEmergencyFix}
              onOpenFloatingPanel={() => setIsFloatingOpen(true)}
            />
          )}

          {activeTab === 'touch_lab' && (
            <TouchLabTab
              pointerSpeed={pointerSpeed}
              touchSensitivity={touchSensitivity}
              aimAcceleration={aimAcceleration}
              dragSmoothing={dragSmoothing}
              gyroSensitivity={gyroSensitivity}
              onChangePointerSpeed={(v) => { triggerHaptic(10); setPointerSpeed(v); }}
              onChangeTouchSensitivity={(v) => { triggerHaptic(10); setTouchSensitivity(v); }}
              onChangeAimAcceleration={(v) => { triggerHaptic(10); setAimAcceleration(v); }}
              onChangeDragSmoothing={(v) => { triggerHaptic(10); setDragSmoothing(v); }}
              onChangeGyroSensitivity={(v) => { triggerHaptic(10); setGyroSensitivity(v); }}
              onApplyPreset={handleApplyPreset}
              onSaveTestResult={handleSaveTestResult}
            />
          )}

          {activeTab === 'boost' && (
            <BoostTab
              metrics={metrics}
              optEngine={optEngine}
              onToggleEngineItem={(key) => {
                triggerHaptic(20);
                setOptEngine((prev) => ({ ...prev, [key]: !prev[key] }));
              }}
              dnsPresets={dnsPresets}
              activeDnsId={activeDnsId}
              onSelectDns={(id) => {
                triggerHaptic(20);
                setActiveDnsId(id);
                setBoostSuccessToast(`DNS switched to ${dnsPresets.find(d => d.id === id)?.name}`);
                setTimeout(() => setBoostSuccessToast(null), 2000);
              }}
              onBoostNow={handleBoostNow}
              isBoosting={isBoosting}
            />
          )}

          {activeTab === 'games' && (
            <GamesTab
              games={games}
              profiles={profiles}
              dnsPresets={dnsPresets}
              activeProfileId={activeProfileId}
              onSelectActiveProfile={handleSelectActiveProfile}
              onSaveCustomProfile={handleSaveCustomProfile}
              onDeleteCustomProfile={handleDeleteCustomProfile}
              onSaveGameConfig={handleSaveGameConfig}
              metrics={metrics}
              onEmergencyFix={handleEmergencyFix}
              currentPointerSpeed={pointerSpeed}
              currentTouchSens={touchSensitivity}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsTab
              settings={settings}
              activeProfile={activeProfile}
              pointerSpeed={pointerSpeed}
              touchSensitivity={touchSensitivity}
              testHistory={testHistory}
              onUpdateSettings={(newVals) => {
                triggerHaptic(20);
                setSettings((prev) => ({ ...prev, ...newVals }));
              }}
              onResetAllSettings={handleResetAllSettings}
              onClearHistory={() => {
                clearTestHistory();
                setTestHistory([]);
              }}
              onApplyAiRecommendation={handleApplyAiRecommendation}
              onOpenPublish={() => setIsPublishOpen(true)}
            />
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          onChangeTab={(tab) => {
            triggerHaptic(15);
            setActiveTab(tab);
          }}
          onOpenFloatingPanel={() => setIsFloatingOpen(!isFloatingOpen)}
          isFloatingOpen={isFloatingOpen}
        />

        <FloatingGameOverlay
          isOpen={isFloatingOpen}
          onClose={() => setIsFloatingOpen(false)}
          metrics={metrics}
          pointerSpeed={pointerSpeed}
          onChangePointerSpeed={(val) => {
            triggerHaptic(10);
            setPointerSpeed(val);
          }}
          onEmergencyFix={handleEmergencyFix}
        />

        <PublishModal
          isOpen={isPublishOpen}
          onClose={() => setIsPublishOpen(false)}
          onExportData={handleExportData}
          onImportData={handleImportData}
        />
      </div>
    </div>
  );
}
