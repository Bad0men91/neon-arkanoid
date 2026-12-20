/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GameMode } from './types';
import { useGameState } from './hooks/useGameState';
import { IntroSequence } from './components/IntroSequence';
import { MainMenuView } from './components/MainMenuView';
import { GameCanvas } from './game/GameCanvas';
import { CoopGameView } from './components/CoopGameView';
import { StoreView } from './components/StoreView';
import { AchievementsView } from './components/AchievementsView';
import { LeaderboardView } from './components/LeaderboardView';
import { TutorialView } from './components/TutorialView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { GameOverModal } from './components/GameOverModal';
import { CyberBountiesModal } from './components/CyberBountiesModal';
import { PilotLicenseModal } from './components/PilotLicenseModal';
import { PlayersDirectoryModal } from './components/PlayersDirectoryModal';
import { CyberAugmentsModal } from './components/CyberAugmentsModal';
import { SquadsModal } from './components/SquadsModal';
import { SquadRaidModal } from './components/SquadRaidModal';
import { ProceduralSynthModal } from './components/ProceduralSynthModal';
import { PilotSpecializationModal } from './components/PilotSpecializationModal';
import { NetworkPlayer } from './types';

type ViewState =
  | 'intro'
  | 'menu'
  | 'game'
  | 'coop'
  | 'store'
  | 'achievements'
  | 'leaderboard'
  | 'tutorial'
  | 'profile';

export default function App() {
  const {
    profile,
    settings,
    setSettings,
    dailyChallenge,
    isSyncing,
    triggerHaptic,
    submitScore,
    addCredits,
    addPilotXp,
    reportBountyProgress,
    claimBounty,
    claimTrophy,
    updateCallsign,
    claimDailyStash,
    exportSaveCode,
    importSaveCode,
    recordStats,
    recordLevelProgress,
    resetArcadeRun,
    unlockAchievement,
    purchaseItem,
    equipItem,
    unequipItem,
    updateProfileInfo,
    completeDailyChallenge,
    syncWithCloud,
    toggleFriend,
    upgradeAugment,
    updateSquadInfo,
    selectPilotClass,
    unlockPilotClassPerk,
  } = useGameState();

  const [currentView, setCurrentView] = useState<ViewState>('intro');
  const [selectedMode, setSelectedMode] = useState<GameMode>('arcade');
  const [showBountiesModal, setShowBountiesModal] = useState(false);
  const [showPilotLicenseModal, setShowPilotLicenseModal] = useState(false);
  const [showPilotSpecializationModal, setShowPilotSpecializationModal] = useState(false);
  const [showPlayersModal, setShowPlayersModal] = useState(false);
  const [showAugmentsModal, setShowAugmentsModal] = useState(false);
  const [showSquadsModal, setShowSquadsModal] = useState(false);
  const [showSquadRaidModal, setShowSquadRaidModal] = useState(false);
  const [showSynthModal, setShowSynthModal] = useState(false);
  const [coopRoomCode, setCoopRoomCode] = useState<string>('');

  // Game Over / Victory Modal state
  const [gameResult, setGameResult] = useState<{
    show: boolean;
    isVictory: boolean;
    score: number;
    level: number;
    maxStreak: number;
    creditsEarned: number;
  }>({
    show: false,
    isVictory: false,
    score: 0,
    level: 1,
    maxStreak: 0,
    creditsEarned: 0,
  });

  // Check URL params for direct Co-Op invite room link
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('room') || params.get('cooproom') || params.get('insaneroom')) {
      const room = params.get('room') || params.get('cooproom') || params.get('insaneroom') || '';
      setCoopRoomCode(room);
      setCurrentView('coop');
    }
  }, []);

  const handleStartGame = (mode: GameMode) => {
    setSelectedMode(mode);
    setGameResult((prev) => ({ ...prev, show: false }));
    if (mode === 'coop') {
      setCurrentView('coop');
    } else {
      setCurrentView('game');
    }
  };

  const handleInviteToCoop = (targetPlayer: NetworkPlayer) => {
    const generatedRoom = `COOP-${Math.floor(1000 + Math.random() * 9000)}`;
    setCoopRoomCode(generatedRoom);
    setShowPlayersModal(false);

    // Call server invite API
    fetch('/api/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        senderId: profile.id,
        senderName: profile.playerName,
        targetPlayerId: targetPlayer.id,
        roomCode: generatedRoom,
        mode: 'coop',
      }),
    }).catch((err) => console.warn('Invite dispatch error:', err));

    setCurrentView('coop');
  };

  // Rebalanced GameOver payout: Enforces deliberate grind progression
  const handleGameOver = (score: number, level: number, maxStreak: number) => {
    const safeScore = Number.isFinite(score) ? score : 0;
    const safeLevel = Number.isFinite(level) ? level : 1;
    const safeStreak = Number.isFinite(maxStreak) ? maxStreak : 0;

    // Reset active arcade run stage back to 1 upon death
    if (selectedMode === 'arcade') {
      resetArcadeRun();
    }

    // Strict arcade payout formula (1 Credit per 1200 pts + 1 Credit per 3 streak)
    const earned = Math.max(1, Math.floor(safeScore / 1200) + Math.floor(safeStreak / 3));
    addCredits(earned);

    if (safeStreak > 0) {
      reportBountyProgress('combo', safeStreak);
    }

    // Automatically record to player profile high scores immediately
    submitScore(safeScore, selectedMode, safeLevel, safeStreak);

    setGameResult({
      show: true,
      isVictory: false,
      score: safeScore,
      level: safeLevel,
      maxStreak: safeStreak,
      creditsEarned: earned,
    });
  };

  // Rebalanced Victory payout: Rewarding clear milestones
  const handleVictory = (score: number, level: number, maxStreak: number) => {
    const safeScore = Number.isFinite(score) ? score : 0;
    const safeLevel = Number.isFinite(level) ? level : 1;
    const safeStreak = Number.isFinite(maxStreak) ? maxStreak : 0;

    // Victory bonus + performance score
    const earned = Math.floor(safeScore / 800) + 15 + Math.floor(safeStreak / 2);
    addCredits(earned);

    reportBountyProgress('levels', 1);
    if (safeStreak > 0) {
      reportBountyProgress('combo', safeStreak);
    }

    if (selectedMode === 'daily' && dailyChallenge) {
      completeDailyChallenge(dailyChallenge.rewardCredits);
    }

    // Automatically record to player profile high scores immediately
    submitScore(safeScore, selectedMode, safeLevel, safeStreak);

    setGameResult({
      show: true,
      isVictory: true,
      score: safeScore,
      level: safeLevel,
      maxStreak: safeStreak,
      creditsEarned: earned,
    });
  };

  const handleSubmitScore = () => {
    submitScore(gameResult.score, selectedMode, gameResult.level, gameResult.maxStreak);
  };

  return (
    <div
      className={`relative w-full h-screen overflow-hidden ${
        settings.themeMode === 'synth-high-contrast' ? 'contrast-125 saturate-150' : ''
      }`}
    >
      {/* View Switcher */}
      {currentView === 'intro' && (
        <IntroSequence onStart={() => setCurrentView('menu')} />
      )}

      {currentView === 'menu' && (
        <MainMenuView
          profile={profile}
          dailyChallenge={dailyChallenge}
          onSelectMode={handleStartGame}
          onOpenStore={() => setCurrentView('store')}
          onOpenAchievements={() => setCurrentView('achievements')}
          onOpenLeaderboard={() => setCurrentView('leaderboard')}
          onOpenTutorial={() => setCurrentView('tutorial')}
          onOpenProfile={() => setCurrentView('profile')}
          onOpenBounties={() => setShowBountiesModal(true)}
          onOpenPilotLicense={() => setShowPilotLicenseModal(true)}
          onOpenPilotSpecialization={() => setShowPilotSpecializationModal(true)}
          onOpenPlayers={() => setShowPlayersModal(true)}
          onOpenAugments={() => setShowAugmentsModal(true)}
          onOpenSquads={() => setShowSquadsModal(true)}
          onOpenSynth={() => setShowSynthModal(true)}
          onOpenSquadRaid={() => setShowSquadRaidModal(true)}
        />
      )}

      {currentView === 'game' && (
        <div className="relative w-full h-full">
          <GameCanvas
            mode={selectedMode}
            equippedShape={profile.equippedShape}
            equippedSkin={profile.equippedSkin}
            equippedBall={profile.equippedBall}
            equippedPalette={profile.equippedPalette}
            equippedAttachment={profile.equippedAttachment}
            equippedAura={profile.equippedAura}
            playerName={profile.playerName}
            callsign={profile.callsign}
            pilotClass={profile.pilotClass}
            pilotClassPerks={profile.pilotClassPerks}
            initialLevel={selectedMode === 'arcade' ? (profile.currentArcadeLevel || 1) : 1}
            currentArcadeLevel={profile.currentArcadeLevel}
            highestArcadeLevel={profile.highestArcadeLevel}
            unlockedAchievements={profile.unlockedAchievements}
            crtScanlines={settings.crtScanlines}
            screenShakeEnabled={settings.screenShake}
            hapticFeedbackEnabled={settings.hapticFeedback}
            touchSensitivity={settings.touchSensitivity}
            controlMode={settings.controlMode}
            onGameOver={handleGameOver}
            onVictory={handleVictory}
            onEarnCredits={addCredits}
            onRecordStats={recordStats}
            onUnlockAchievement={unlockAchievement}
            onLevelClear={(lvl) => {
              recordLevelProgress(lvl);
              reportBountyProgress('levels', 1);
            }}
            triggerHaptic={triggerHaptic}
            onExit={() => setCurrentView('menu')}
            dailySeed={dailyChallenge?.levelLayoutSeed || 2026}
          />

          {/* Game Over / Victory Modal */}
          {gameResult.show && (
            <GameOverModal
              isVictory={gameResult.isVictory}
              score={gameResult.score}
              level={gameResult.level}
              maxStreak={gameResult.maxStreak}
              creditsEarned={gameResult.creditsEarned}
              playerName={profile.playerName}
              onRetry={() => {
                setGameResult((prev) => ({ ...prev, show: false }));
                setCurrentView('menu');
                setTimeout(() => setCurrentView('game'), 50);
              }}
              onLeaderboard={() => {
                setGameResult((prev) => ({ ...prev, show: false }));
                setCurrentView('leaderboard');
              }}
              onHome={() => {
                setGameResult((prev) => ({ ...prev, show: false }));
                setCurrentView('menu');
              }}
              onSubmitScore={handleSubmitScore}
            />
          )}
        </div>
      )}

      {/* Unified 2-Player Dual Paddle Online Co-Op View */}
      {currentView === 'coop' && (
        <CoopGameView
          profile={profile}
          settings={settings}
          roomCode={coopRoomCode}
          onBack={() => setCurrentView('menu')}
          onSubmitScore={(score, mode, lvl, streak, partner) => {
            submitScore(score, mode, lvl, streak, partner);
            addCredits(Math.max(1, Math.floor(score / 800)));
          }}
          onRecordStats={recordStats}
          onAddCredits={addCredits}
          onAddPilotXp={addPilotXp}
          onOpenFriendsDirectory={() => setShowPlayersModal(true)}
          triggerHaptic={triggerHaptic}
        />
      )}

      {currentView === 'store' && (
        <StoreView
          profile={profile}
          onBack={() => setCurrentView('menu')}
          onPurchase={purchaseItem}
          onEquip={equipItem}
          onUnequip={unequipItem}
          triggerHaptic={triggerHaptic}
          onClaimDailyStash={claimDailyStash}
          onExportSaveCode={exportSaveCode}
          onImportSaveCode={importSaveCode}
        />
      )}

      {currentView === 'achievements' && (
        <AchievementsView
          profile={profile}
          onBack={() => setCurrentView('menu')}
          triggerHaptic={triggerHaptic}
        />
      )}

      {currentView === 'leaderboard' && (
        <LeaderboardView
          onBack={() => setCurrentView('menu')}
          currentPlayerName={profile.playerName}
        />
      )}

      {currentView === 'tutorial' && (
        <TutorialView
          onBack={() => setCurrentView('menu')}
          onLaunchPractice={() => handleStartGame('tutorial')}
        />
      )}

      {currentView === 'profile' && (
        <ProfileSettingsView
          profile={profile}
          settings={settings}
          setSettings={setSettings}
          onBack={() => setCurrentView('menu')}
          onUpdateProfile={updateProfileInfo}
          onSyncCloud={syncWithCloud}
          onOpenPlayers={() => setShowPlayersModal(true)}
          isSyncing={isSyncing}
          triggerHaptic={triggerHaptic}
        />
      )}

      {/* Cyber Bounties Modal */}
      <CyberBountiesModal
        isOpen={showBountiesModal}
        onClose={() => setShowBountiesModal(false)}
        profile={profile}
        onClaimBounty={claimBounty}
        triggerHaptic={triggerHaptic}
      />

      {/* Pilot Flight License & Holographic Trophy Cabinet Modal */}
      <PilotLicenseModal
        isOpen={showPilotLicenseModal}
        onClose={() => setShowPilotLicenseModal(false)}
        profile={profile}
        onClaimTrophy={claimTrophy}
        onUpdateCallsign={updateCallsign}
        triggerHaptic={triggerHaptic}
      />

      {/* Players Directory & Friends Modal */}
      <PlayersDirectoryModal
        isOpen={showPlayersModal}
        onClose={() => setShowPlayersModal(false)}
        profile={profile}
        onToggleFriend={toggleFriend}
        onInviteToCoop={handleInviteToCoop}
        triggerHaptic={triggerHaptic}
      />

      {/* Cyber Augments Cybernetics Tree Modal */}
      <CyberAugmentsModal
        isOpen={showAugmentsModal}
        onClose={() => setShowAugmentsModal(false)}
        profile={profile}
        onUpgradeAugment={upgradeAugment}
        triggerHaptic={triggerHaptic}
      />

      {/* Squads & Community Guilds Modal */}
      <SquadsModal
        isOpen={showSquadsModal}
        onClose={() => setShowSquadsModal(false)}
        profile={profile}
        onUpdateSquad={updateSquadInfo}
        triggerHaptic={triggerHaptic}
      />

      {/* Community Squad Raid & Titan World Boss Modal */}
      <SquadRaidModal
        isOpen={showSquadRaidModal}
        onClose={() => setShowSquadRaidModal(false)}
        profile={profile}
        onClaimReward={(credits) => {
          addCredits(credits);
          reportBountyProgress('bosses', 1);
        }}
        onContributeDamage={() => {
          reportBountyProgress('bosses', 1);
        }}
        triggerHaptic={triggerHaptic}
      />

      {/* Procedural Web Audio Synth & Jukebox Soundboard Modal */}
      <ProceduralSynthModal
        isOpen={showSynthModal}
        onClose={() => setShowSynthModal(false)}
      />

      {/* Pilot Specialization Trees & RPG Perk Loadouts Modal */}
      <PilotSpecializationModal
        isOpen={showPilotSpecializationModal}
        onClose={() => setShowPilotSpecializationModal(false)}
        profile={profile}
        onSelectClass={selectPilotClass}
        onUnlockPerkNode={unlockPilotClassPerk}
      />
    </div>
  );
}
