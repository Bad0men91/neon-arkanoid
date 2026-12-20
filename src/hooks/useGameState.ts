import { useState, useEffect, useCallback, useRef } from 'react';
import { PlayerProfile, GameSettings, LeaderboardEntry, DailyChallenge, GameMode, CyberBounty } from '../types';
import { synth } from '../audio/synthEngine';
import { generateDailyBounties, updateBounties, calculatePilotRank } from '../game/pilotRank';

const PROFILE_STORAGE_KEY = 'neon_arkanoid_profile_v1';
const BACKUP_CREDITS_KEY = 'neon_arkanoid_credits_vault';
const BACKUP_PROFILE_KEY = 'neon_arkanoid_profile_backup';
const SETTINGS_STORAGE_KEY = 'neon_arkanoid_settings_v1';

// Base credit balance: 50 starter arcade tokens for true progression
const DEFAULT_CREDITS = 50;

const defaultProfile: PlayerProfile = {
  id: `player_${Math.random().toString(36).substring(2, 9)}`,
  playerName: 'CYBER_HERO',
  avatar: '🕹️',
  credits: DEFAULT_CREDITS,
  pilotXp: 0,
  totalPlayTimeSeconds: 120, // Starter play time
  friends: ['pilot_1', 'pilot_3'], // Starter community friends
  bossesDefeated: 0,
  highScores: {
    arcade: 0,
    endless: 0,
    daily: 0,
    coop: 0,
    boss_rush: 0,
    invaders: 0,
    cyber_run: 0,
    galaga: 0,
  },
  highestStreak: 0,
  highestInvadersWave: 1,
  totalInvadersDestroyed: 0,
  mothershipsDestroyed: 0,
  highestGalagaWave: 1,
  totalGalagaDestroyed: 0,
  bossGalagasDestroyed: 0,
  totalBricksDestroyed: 0,
  totalGamesPlayed: 0,
  powerUpsCollected: 0,
  currentArcadeLevel: 1,
  highestArcadeLevel: 1,
  unlockedSkins: ['skin_default'],
  unlockedShapes: ['shape_classic_capsule'],
  unlockedBalls: ['ball_default'],
  unlockedPalettes: ['theme_synth84'],
  unlockedSounds: ['sound_synthwave'],
  unlockedAttachments: ['attach_none'],
  unlockedAuras: ['aura_none'],
  unlockedAchievements: [],
  equippedSkin: 'skin_default',
  equippedShape: 'shape_classic_capsule',
  equippedBall: 'ball_default',
  equippedPalette: 'theme_synth84',
  equippedSound: 'sound_synthwave',
  equippedAttachment: 'attach_none',
  equippedAura: 'aura_none',
  bounties: [],
};

const defaultSettings: GameSettings = {
  crtScanlines: true,
  screenShake: true,
  hapticFeedback: true,
  ghostPaddleEnabled: true,
  soundVolume: 0.8,
  musicVolume: 0.6,
  touchSensitivity: 1.0,
  controlMode: 'touch-direct',
  themeMode: 'neon-dark',
  notificationsEnabled: true,
};

// Helper to ensure safe finite numbers
function safeCredits(val: any, fallback = DEFAULT_CREDITS): number {
  if (typeof val === 'number' && Number.isFinite(val) && !isNaN(val)) {
    return Math.max(0, Math.floor(val));
  }
  if (typeof val === 'string') {
    const parsed = parseInt(val, 10);
    if (Number.isFinite(parsed) && !isNaN(parsed)) {
      return Math.max(0, parsed);
    }
  }
  return fallback;
}

/**
 * Multi-layer Storage Writer: writes across localStorage, sessionStorage, and persistent Cookie
 */
function persistProfileToAllLayers(profileToSave: PlayerProfile) {
  try {
    const validCredits = safeCredits(profileToSave.credits, DEFAULT_CREDITS);
    const sanitizedProfile: PlayerProfile = {
      ...profileToSave,
      credits: validCredits,
    };
    const serialized = JSON.stringify(sanitizedProfile);
    // 1. Primary LocalStorage
    localStorage.setItem(PROFILE_STORAGE_KEY, serialized);
    localStorage.setItem(BACKUP_PROFILE_KEY, serialized);
    localStorage.setItem(BACKUP_CREDITS_KEY, String(validCredits));

    // 2. SessionStorage Fallback
    sessionStorage.setItem(PROFILE_STORAGE_KEY, serialized);
    sessionStorage.setItem(BACKUP_CREDITS_KEY, String(validCredits));

    // 3. Persistent Cookie Fallback (1-year lifetime)
    try {
      document.cookie = `neon_credits=${validCredits}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // safe ignore in restricted iframe
    }
  } catch (err) {
    console.warn('Multi-layer storage write notice:', err);
  }
}

/**
 * Multi-layer Storage Reader: checks all layers and reconstructs highest credit state
 */
function readInitialProfile(): PlayerProfile {
  let loadedProfile: Partial<PlayerProfile> | null = null;
  const today = new Date().toISOString().split('T')[0];

  // Layer 1: LocalStorage primary
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) loadedProfile = JSON.parse(raw);
  } catch {}

  // Layer 2: LocalStorage backup
  if (!loadedProfile) {
    try {
      const rawBackup = localStorage.getItem(BACKUP_PROFILE_KEY);
      if (rawBackup) loadedProfile = JSON.parse(rawBackup);
    } catch {}
  }

  // Layer 3: SessionStorage fallback
  if (!loadedProfile) {
    try {
      const rawSession = sessionStorage.getItem(PROFILE_STORAGE_KEY);
      if (rawSession) loadedProfile = JSON.parse(rawSession);
    } catch {}
  }

  let maxCreditsFound = DEFAULT_CREDITS;

  try {
    const lsRaw = localStorage.getItem(BACKUP_CREDITS_KEY);
    const lsCreditVault = safeCredits(lsRaw, 0);
    if (lsCreditVault > maxCreditsFound) {
      maxCreditsFound = lsCreditVault;
    }
  } catch {}

  try {
    const ssRaw = sessionStorage.getItem(BACKUP_CREDITS_KEY);
    const ssCreditVault = safeCredits(ssRaw, 0);
    if (ssCreditVault > maxCreditsFound) {
      maxCreditsFound = ssCreditVault;
    }
  } catch {}

  try {
    const cookieMatch = document.cookie.match(/neon_credits=([0-9]+)/);
    if (cookieMatch && cookieMatch[1]) {
      const cookieCredits = safeCredits(cookieMatch[1], 0);
      if (cookieCredits > maxCreditsFound) {
        maxCreditsFound = cookieCredits;
      }
    }
  } catch {}

  let initialBounties: CyberBounty[] = [];
  if (loadedProfile?.bounties && loadedProfile.lastBountiesDate === today) {
    initialBounties = loadedProfile.bounties;
  } else {
    initialBounties = generateDailyBounties(today);
  }

  if (loadedProfile) {
    const rawCredits = safeCredits(loadedProfile.credits, 0);
    const resolvedCredits = Math.max(rawCredits, maxCreditsFound, DEFAULT_CREDITS);

    const merged: PlayerProfile = {
      ...defaultProfile,
      ...loadedProfile,
      pilotXp: loadedProfile.pilotXp || 0,
      bounties: initialBounties,
      lastBountiesDate: today,
      highScores: {
        ...defaultProfile.highScores,
        ...(loadedProfile.highScores || {}),
      },
      unlockedSkins: loadedProfile.unlockedSkins || defaultProfile.unlockedSkins,
      unlockedBalls: loadedProfile.unlockedBalls || defaultProfile.unlockedBalls,
      unlockedPalettes: loadedProfile.unlockedPalettes || defaultProfile.unlockedPalettes,
      unlockedSounds: loadedProfile.unlockedSounds || defaultProfile.unlockedSounds,
      unlockedAttachments: loadedProfile.unlockedAttachments || defaultProfile.unlockedAttachments,
      unlockedAuras: loadedProfile.unlockedAuras || defaultProfile.unlockedAuras,
      credits: resolvedCredits,
    };
    persistProfileToAllLayers(merged);
    return merged;
  }

  const initialNew: PlayerProfile = {
    ...defaultProfile,
    credits: Math.max(maxCreditsFound, DEFAULT_CREDITS),
    bounties: initialBounties,
    lastBountiesDate: today,
  };
  persistProfileToAllLayers(initialNew);
  return initialNew;
}

export function useGameState() {
  const [profile, setProfile] = useState<PlayerProfile>(readInitialProfile);
  const profileRef = useRef<PlayerProfile>(profile);
  profileRef.current = profile;

  const [settings, setSettings] = useState<GameSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) return { ...defaultSettings, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return defaultSettings;
  });

  const [dailyChallenge, setDailyChallenge] = useState<DailyChallenge | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Synchronously persist profile to all storage layers whenever it changes
  useEffect(() => {
    persistProfileToAllLayers(profile);
  }, [profile]);

  // Sync settings to localStorage and synth engine
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      synth.setVolumes(settings.soundVolume, settings.musicVolume);
      if (profile.equippedSound === 'sound_chiptune') synth.soundPack = 'chiptune';
      else if (profile.equippedSound === 'sound_heavy') synth.soundPack = 'heavy';
      else synth.soundPack = 'synthwave';
    } catch (e) {
      console.warn('Failed to save settings:', e);
    }
  }, [settings, profile.equippedSound]);

  // Network online / offline listeners
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check and refresh daily bounties if new calendar day
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (profile.lastBountiesDate !== today) {
      const newBounties = generateDailyBounties(today);
      setProfile((prev) => {
        const updated = {
          ...prev,
          bounties: newBounties,
          lastBountiesDate: today,
        };
        persistProfileToAllLayers(updated);
        return updated;
      });
    }
  }, [profile.lastBountiesDate]);

  // Cloud Synchronization
  const syncWithCloud = useCallback(async (currentProfile: PlayerProfile) => {
    if (!navigator.onLine) return;
    try {
      setIsSyncing(true);
      const safeScore = currentProfile.highScores.arcade || 0;
      const res = await fetch('/api/profile/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentProfile.id,
          playerName: currentProfile.playerName,
          avatar: currentProfile.avatar,
          credits: safeCredits(currentProfile.credits, DEFAULT_CREDITS),
          pilotXp: currentProfile.pilotXp || 0,
          highScore: safeScore,
          highestStreak: currentProfile.highestStreak,
          totalBricksDestroyed: currentProfile.totalBricksDestroyed,
          totalGamesPlayed: currentProfile.totalGamesPlayed,
          unlockedSkins: currentProfile.unlockedSkins,
          unlockedBalls: currentProfile.unlockedBalls,
          unlockedPalettes: currentProfile.unlockedPalettes,
          unlockedSounds: currentProfile.unlockedSounds,
          unlockedAttachments: currentProfile.unlockedAttachments,
          unlockedAuras: currentProfile.unlockedAuras || [],
          unlockedAchievements: currentProfile.unlockedAchievements,
          lastDailyClaim: currentProfile.lastDailyDate,
        }),
      });

      if (res.ok) {
        const cloudData = await res.json();
        if (cloudData && typeof cloudData.credits === 'number') {
          const resolvedCredits = Math.max(
            safeCredits(cloudData.credits, 0),
            safeCredits(currentProfile.credits, DEFAULT_CREDITS)
          );
          setProfile((prev) => {
            const updated = {
              ...prev,
              credits: resolvedCredits,
              lastSyncedAt: Date.now(),
            };
            persistProfileToAllLayers(updated);
            return updated;
          });
        }
      }
    } catch (err) {
      console.warn('Cloud profile sync deferred (offline cache active):', err);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Fetch Daily Challenge info from backend
  useEffect(() => {
    async function loadDaily() {
      try {
        const res = await fetch('/api/daily');
        if (res.ok) {
          const data = await res.json();
          const today = new Date().toISOString().split('T')[0];
          setDailyChallenge({
            dateStr: data.date || today,
            title: data.title || 'Daily Cyber Run',
            modifier: data.modifier || 'Normal',
            targetScore: data.targetScore || 10000,
            rewardCredits: data.rewardCredits || 150,
            levelLayoutSeed: data.seed || 2026,
            completed: profile.lastDailyDate === (data.date || today),
          });
        }
      } catch {
        const today = new Date().toISOString().split('T')[0];
        setDailyChallenge({
          dateStr: today,
          title: 'Daily Retro Matrix',
          modifier: 'Overdrive 1.2x Speed',
          targetScore: 12000,
          rewardCredits: 150,
          levelLayoutSeed: 2026,
          completed: profile.lastDailyDate === today,
        });
      }
    }
    loadDaily();
  }, [profile.lastDailyDate]);

  // Update Settings
  const updateSettings = useCallback((newSettings: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  // Update Profile Name or Avatar
  const updateProfile = useCallback(
    (updates: Partial<PlayerProfile>) => {
      setProfile((prev) => {
        const updated = { ...prev, ...updates };
        persistProfileToAllLayers(updated);
        syncWithCloud(updated);
        return updated;
      });
    },
    [syncWithCloud]
  );

  // Add Pilot XP and update ranks
  const addPilotXp = useCallback(
    (xpGained: number) => {
      if (xpGained <= 0) return;
      setProfile((prev) => {
        const currentXp = prev.pilotXp || 0;
        const nextXp = currentXp + Math.floor(xpGained);
        const updated = { ...prev, pilotXp: nextXp };
        persistProfileToAllLayers(updated);
        return updated;
      });
    },
    []
  );

  // Trigger bounty progress from gameplay events
  const reportBountyProgress = useCallback(
    (category: 'combo' | 'shields' | 'overclock' | 'bosses' | 'tokens' | 'levels', amount: number = 1) => {
      setProfile((prev) => {
        const currentBounties = prev.bounties || [];
        const { updated } = updateBounties(currentBounties, category, amount);
        const nextProfile = { ...prev, bounties: updated };
        persistProfileToAllLayers(nextProfile);
        return nextProfile;
      });
    },
    []
  );

  // Claim Completed Bounty
  const claimBounty = useCallback(
    (bountyId: string): { success: boolean; message: string } => {
      const current = profileRef.current;
      const targetBounty = (current.bounties || []).find((b) => b.id === bountyId);

      if (!targetBounty) {
        return { success: false, message: 'Bounty not found.' };
      }
      if (!targetBounty.isCompleted) {
        return { success: false, message: 'Bounty objective not yet completed!' };
      }
      if (targetBounty.isClaimed) {
        return { success: false, message: 'Bounty reward already claimed!' };
      }

      setProfile((prev) => {
        const updatedBounties = (prev.bounties || []).map((b) =>
          b.id === bountyId ? { ...b, isClaimed: true } : b
        );
        const baseCredits = safeCredits(prev.credits, DEFAULT_CREDITS);
        const nextCredits = baseCredits + targetBounty.rewardCredits;
        const nextXp = (prev.pilotXp || 0) + targetBounty.rewardXp;

        const updated: PlayerProfile = {
          ...prev,
          credits: nextCredits,
          pilotXp: nextXp,
          bounties: updatedBounties,
        };

        persistProfileToAllLayers(updated);
        syncWithCloud(updated);
        return updated;
      });

      return {
        success: true,
        message: `+${targetBounty.rewardCredits} Credits & +${targetBounty.rewardXp} XP claimed!`,
      };
    },
    [syncWithCloud]
  );

  // Claim Holographic Trophy reward
  const claimTrophy = useCallback(
    (trophyId: string, credits: number, xp: number) => {
      setProfile((prev) => {
        const currentClaimed = prev.claimedTrophies || [];
        if (currentClaimed.includes(trophyId)) return prev;
        const baseCredits = safeCredits(prev.credits, DEFAULT_CREDITS);
        const updated: PlayerProfile = {
          ...prev,
          credits: baseCredits + credits,
          pilotXp: (prev.pilotXp || 0) + xp,
          claimedTrophies: [...currentClaimed, trophyId],
        };
        persistProfileToAllLayers(updated);
        syncWithCloud(updated);
        return updated;
      });
    },
    [syncWithCloud]
  );

  // Update Pilot Callsign
  const updateCallsign = useCallback(
    (callsign: string) => {
      setProfile((prev) => {
        const updated: PlayerProfile = { ...prev, callsign };
        persistProfileToAllLayers(updated);
        syncWithCloud(updated);
        return updated;
      });
    },
    [syncWithCloud]
  );

  // Submit high score to local profile & backend leaderboard
  const submitScore = useCallback(
    async (
      score: number,
      mode: GameMode,
      levelReached: number,
      streak: number,
      partnerName?: string
    ) => {
      const safeScore = Number.isFinite(score) ? score : 0;
      setProfile((prev) => {
        const currentHigh = prev.highScores?.[mode] || 0;
        const newHigh = Math.max(currentHigh, safeScore);
        const updated: PlayerProfile = {
          ...prev,
          highScores: {
            ...prev.highScores,
            [mode]: newHigh,
          },
          highestStreak: Math.max(prev.highestStreak, streak || 0),
          totalGamesPlayed: prev.totalGamesPlayed + 1,
        };
        if (mode === 'invaders') {
          updated.highestInvadersWave = Math.max(prev.highestInvadersWave || 1, levelReached || 1);
        } else if (mode === 'galaga') {
          updated.highestGalagaWave = Math.max(prev.highestGalagaWave || 1, levelReached || 1);
        }
        persistProfileToAllLayers(updated);
        syncWithCloud(updated);
        return updated;
      });

      // Award pilot XP from high scores and game completion
      addPilotXp(Math.floor(safeScore / 100) + levelReached * 20);

      try {
        const updated = profileRef.current;
        await fetch('/api/leaderboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerName: updated.playerName,
            score: safeScore,
            mode,
            levelReached,
            maxStreak: streak,
            avatar: updated.avatar,
            partnerName,
          }),
        });
      } catch (err) {
        console.warn('Leaderboard score post offline cached:', err);
      }
    },
    [syncWithCloud, addPilotXp]
  );

  // Add Earned Credits from Gameplay (Synchronous multi-layer write)
  const addCredits = useCallback(
    (amount: number) => {
      const validAmount = safeCredits(amount, 0);
      if (validAmount <= 0) return;
      setProfile((prev) => {
        const baseCredits = safeCredits(prev.credits, DEFAULT_CREDITS);
        const updated: PlayerProfile = { ...prev, credits: baseCredits + validAmount };
        persistProfileToAllLayers(updated);
        setTimeout(() => syncWithCloud(updated), 50);
        return updated;
      });
    },
    [syncWithCloud]
  );

  // Claim Daily Stash Grant (+50 Free Credits Daily)
  const claimDailyStash = useCallback((): { success: boolean; message: string } => {
    const today = new Date().toISOString().split('T')[0];
    const current = profileRef.current;
    if (current.lastDailyStashClaimDate === today) {
      return { success: false, message: 'Daily credit stash already claimed today! Check back tomorrow.' };
    }

    const baseCredits = safeCredits(current.credits, DEFAULT_CREDITS);
    const updated: PlayerProfile = {
      ...current,
      credits: baseCredits + 50,
      lastDailyStashClaimDate: today,
    };
    persistProfileToAllLayers(updated);
    setProfile(updated);
    syncWithCloud(updated);
    return { success: true, message: '+50 Credits added to your Vault!' };
  }, [syncWithCloud]);

  // Export Save Code
  const exportSaveCode = useCallback((): string => {
    const current = profileRef.current;
    const jsonStr = JSON.stringify({
      id: current.id,
      credits: safeCredits(current.credits, DEFAULT_CREDITS),
      pilotXp: current.pilotXp || 0,
      skins: current.unlockedSkins,
      shapes: current.unlockedShapes || ['shape_classic_capsule'],
      balls: current.unlockedBalls,
      palettes: current.unlockedPalettes,
      sounds: current.unlockedSounds,
      attachments: current.unlockedAttachments,
      auras: current.unlockedAuras,
      highScores: current.highScores,
      streak: current.highestStreak,
      games: current.totalGamesPlayed,
    });
    return btoa(jsonStr);
  }, []);

  // Import Save Code
  const importSaveCode = useCallback((code: string): { success: boolean; message: string } => {
    try {
      const decoded = atob(code.trim());
      const parsed = JSON.parse(decoded);
      if (!parsed || (typeof parsed.credits !== 'number' && typeof parsed.credits !== 'string')) {
        return { success: false, message: 'Invalid save token format.' };
      }

      const importedCredits = safeCredits(parsed.credits, DEFAULT_CREDITS);

      setProfile((prev) => {
        const baseCredits = safeCredits(prev.credits, DEFAULT_CREDITS);
        const restored: PlayerProfile = {
          ...prev,
          credits: Math.max(baseCredits, importedCredits, DEFAULT_CREDITS),
          pilotXp: Math.max(prev.pilotXp || 0, parsed.pilotXp || 0),
          unlockedSkins: Array.from(new Set([...(prev.unlockedSkins || []), ...(parsed.skins || [])])),
          unlockedShapes: Array.from(new Set([...(prev.unlockedShapes || ['shape_classic_capsule']), ...(parsed.shapes || [])])),
          unlockedBalls: Array.from(new Set([...(prev.unlockedBalls || []), ...(parsed.balls || [])])),
          unlockedPalettes: Array.from(new Set([...(prev.unlockedPalettes || []), ...(parsed.palettes || [])])),
          unlockedSounds: Array.from(new Set([...(prev.unlockedSounds || []), ...(parsed.sounds || [])])),
          unlockedAttachments: Array.from(new Set([...(prev.unlockedAttachments || []), ...(parsed.attachments || [])])),
          unlockedAuras: Array.from(new Set([...(prev.unlockedAuras || []), ...(parsed.auras || [])])),
          highScores: {
            ...prev.highScores,
            ...(parsed.highScores || {}),
          },
          highestStreak: Math.max(prev.highestStreak, parsed.streak || 0),
          totalGamesPlayed: Math.max(prev.totalGamesPlayed, parsed.games || 0),
        };
        persistProfileToAllLayers(restored);
        syncWithCloud(restored);
        return restored;
      });

      return { success: true, message: 'Profile and credits restored successfully!' };
    } catch {
      return { success: false, message: 'Failed to decode save code.' };
    }
  }, [syncWithCloud]);

  // Record Bricks and Power-ups collected
  const recordStats = useCallback((bricks: number, powerUps: number, invaders = 0, motherships = 0, galaga = 0, bossGalagas = 0) => {
    setProfile((prev) => {
      const updated = {
        ...prev,
        totalBricksDestroyed: prev.totalBricksDestroyed + bricks,
        powerUpsCollected: prev.powerUpsCollected + powerUps,
        totalInvadersDestroyed: (prev.totalInvadersDestroyed || 0) + invaders,
        mothershipsDestroyed: (prev.mothershipsDestroyed || 0) + motherships,
        totalGalagaDestroyed: (prev.totalGalagaDestroyed || 0) + galaga,
        bossGalagasDestroyed: (prev.bossGalagasDestroyed || 0) + bossGalagas,
      };
      persistProfileToAllLayers(updated);
      return updated;
    });
  }, []);

  // Purchase cosmetic item using earned credits (with Pilot Rank discount perk)
  const purchaseItem = useCallback(
    (item: { id: string; category: string; price: number }): { success: boolean; message: string } => {
      const currentProfile = profileRef.current;
      const rankInfo = calculatePilotRank(currentProfile.pilotXp || 0);
      const discountMultiplier = (100 - rankInfo.discountPct) / 100;
      const finalPrice = Math.max(0, Math.floor(item.price * discountMultiplier));

      const currentCredits = safeCredits(currentProfile.credits, DEFAULT_CREDITS);
      if (currentCredits < finalPrice) {
        return { success: false, message: `Need ${finalPrice} credits! Play arcade sectors or claim Cyber Bounties.` };
      }

      let result = { success: false, message: '' };

      setProfile((prev) => {
        const prevValidCredits = safeCredits(prev.credits, DEFAULT_CREDITS);
        if (prevValidCredits < finalPrice) {
          result = { success: false, message: 'Not enough arcade credits!' };
          return prev;
        }

        const updated = { ...prev, credits: prevValidCredits - finalPrice };
        if (item.category === 'skin' && !updated.unlockedSkins.includes(item.id)) {
          updated.unlockedSkins = [...updated.unlockedSkins, item.id];
          updated.equippedSkin = item.id;
        } else if (item.category === 'shape' && !(updated.unlockedShapes || []).includes(item.id)) {
          updated.unlockedShapes = [...(updated.unlockedShapes || ['shape_classic_capsule']), item.id];
          updated.equippedShape = item.id;
        } else if (item.category === 'ball' && !updated.unlockedBalls.includes(item.id)) {
          updated.unlockedBalls = [...updated.unlockedBalls, item.id];
          updated.equippedBall = item.id;
        } else if (item.category === 'palette' && !updated.unlockedPalettes.includes(item.id)) {
          updated.unlockedPalettes = [...updated.unlockedPalettes, item.id];
          updated.equippedPalette = item.id;
        } else if (item.category === 'sound' && !updated.unlockedSounds.includes(item.id)) {
          updated.unlockedSounds = [...updated.unlockedSounds, item.id];
          updated.equippedSound = item.id;
        } else if (item.category === 'attachment' && !updated.unlockedAttachments.includes(item.id)) {
          updated.unlockedAttachments = [...(updated.unlockedAttachments || ['attach_none']), item.id];
          updated.equippedAttachment = item.id;
        } else if (item.category === 'aura' && !(updated.unlockedAuras || []).includes(item.id)) {
          updated.unlockedAuras = [...(updated.unlockedAuras || ['aura_none']), item.id];
          updated.equippedAura = item.id;
        }

        persistProfileToAllLayers(updated);
        syncWithCloud(updated);
        result = { success: true, message: 'Item unlocked and equipped!' };
        return updated;
      });

      return result;
    },
    [syncWithCloud]
  );

  // Equip or unequip item
  const equipItem = useCallback((category: string, id: string) => {
    setProfile((prev) => {
      const updated = { ...prev };
      if (category === 'skin') updated.equippedSkin = id;
      if (category === 'shape') updated.equippedShape = id;
      if (category === 'ball') updated.equippedBall = id;
      if (category === 'palette') updated.equippedPalette = id;
      if (category === 'sound') updated.equippedSound = id;
      if (category === 'attachment') {
        if (updated.equippedAttachment === id && id !== 'attach_none') {
          updated.equippedAttachment = 'attach_none';
        } else {
          updated.equippedAttachment = id;
        }
      }
      if (category === 'aura') {
        if (updated.equippedAura === id && id !== 'aura_none') {
          updated.equippedAura = 'aura_none';
        } else {
          updated.equippedAura = id;
        }
      }
      persistProfileToAllLayers(updated);
      return updated;
    });
  }, []);

  // Explicit unequip helper
  const unequipItem = useCallback((category: string) => {
    setProfile((prev) => {
      const updated = { ...prev };
      if (category === 'attachment') updated.equippedAttachment = 'attach_none';
      if (category === 'aura') updated.equippedAura = 'aura_none';
      persistProfileToAllLayers(updated);
      return updated;
    });
  }, []);

  // Unlock achievement and grant bounty reward
  const unlockAchievement = useCallback(
    (achievementId: string, rewardCredits: number) => {
      setProfile((prev) => {
        if (prev.unlockedAchievements.includes(achievementId)) return prev;
        const validReward = safeCredits(rewardCredits, 0);
        const baseCredits = safeCredits(prev.credits, DEFAULT_CREDITS);
        const updated = {
          ...prev,
          credits: baseCredits + validReward,
          pilotXp: (prev.pilotXp || 0) + validReward * 2,
          unlockedAchievements: [...prev.unlockedAchievements, achievementId],
        };
        persistProfileToAllLayers(updated);
        syncWithCloud(updated);
        return updated;
      });
    },
    [syncWithCloud]
  );

  // Complete Daily Challenge
  const completeDailyChallenge = useCallback(
    (rewardCredits: number) => {
      const today = new Date().toISOString().split('T')[0];
      setProfile((prev) => {
        if (prev.lastDailyDate === today) return prev;
        const validReward = safeCredits(rewardCredits, 0);
        const baseCredits = safeCredits(prev.credits, DEFAULT_CREDITS);
        const updated = {
          ...prev,
          credits: baseCredits + validReward,
          pilotXp: (prev.pilotXp || 0) + validReward * 3,
          lastDailyDate: today,
        };
        persistProfileToAllLayers(updated);
        syncWithCloud(updated);
        return updated;
      });
      setDailyChallenge((prev) => (prev ? { ...prev, completed: true } : null));
    },
    [syncWithCloud]
  );

  // Record arcade sector level progression
  const recordLevelProgress = useCallback((level: number) => {
    setProfile((prev) => {
      const nextHighest = Math.max(prev.highestArcadeLevel || 1, level);
      const updated = {
        ...prev,
        currentArcadeLevel: level,
        highestArcadeLevel: nextHighest,
      };
      persistProfileToAllLayers(updated);
      syncWithCloud(updated);
      return updated;
    });
  }, [syncWithCloud]);

  // Reset current active arcade run stage (upon death/game over or restart)
  const resetArcadeRun = useCallback(() => {
    setProfile((prev) => {
      if (prev.currentArcadeLevel === 1) return prev;
      const updated = { ...prev, currentArcadeLevel: 1 };
      persistProfileToAllLayers(updated);
      syncWithCloud(updated);
      return updated;
    });
  }, [syncWithCloud]);

  // Haptic feedback trigger
  const triggerHaptic = useCallback((type: 'light' | 'medium' | 'heavy' | 'double') => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        if (type === 'light') navigator.vibrate(15);
        else if (type === 'medium') navigator.vibrate(30);
        else if (type === 'heavy') navigator.vibrate(60);
        else if (type === 'double') navigator.vibrate([25, 40, 25]);
      } catch {}
    }
  }, []);

  // Automatic Playtime Counter (increments every 5 seconds while active)
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        setProfile((prev) => {
          const currentSeconds = prev.totalPlayTimeSeconds || 0;
          const updated = {
            ...prev,
            totalPlayTimeSeconds: currentSeconds + 5,
          };
          persistProfileToAllLayers(updated);
          return updated;
        });
      }
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  // Friends Management: Add, Remove, Toggle Friend
  const addFriend = useCallback((friendId: string) => {
    setProfile((prev) => {
      const currentFriends = prev.friends || [];
      if (currentFriends.includes(friendId)) return prev;
      const updated = {
        ...prev,
        friends: [...currentFriends, friendId],
      };
      persistProfileToAllLayers(updated);
      syncWithCloud(updated);
      return updated;
    });
  }, [syncWithCloud]);

  const removeFriend = useCallback((friendId: string) => {
    setProfile((prev) => {
      const currentFriends = prev.friends || [];
      const updated = {
        ...prev,
        friends: currentFriends.filter((id) => id !== friendId),
      };
      persistProfileToAllLayers(updated);
      syncWithCloud(updated);
      return updated;
    });
  }, [syncWithCloud]);

  const toggleFriend = useCallback((friendId: string) => {
    setProfile((prev) => {
      const currentFriends = prev.friends || [];
      const isFriend = currentFriends.includes(friendId);
      const updated = {
        ...prev,
        friends: isFriend
          ? currentFriends.filter((id) => id !== friendId)
          : [...currentFriends, friendId],
      };
      persistProfileToAllLayers(updated);
      syncWithCloud(updated);
      return updated;
    });
  }, [syncWithCloud]);

  // Record Boss Defeat
  const recordBossDefeat = useCallback(() => {
    setProfile((prev) => {
      const updated = {
        ...prev,
        bossesDefeated: (prev.bossesDefeated || 0) + 1,
      };
      persistProfileToAllLayers(updated);
      syncWithCloud(updated);
      return updated;
    });
  }, [syncWithCloud]);

  // Cyber Augment Upgrade Handler
  const upgradeAugment = useCallback((augmentId: string, cost: number) => {
    setProfile((prev) => {
      const currentCredits = safeCredits(prev.credits, DEFAULT_CREDITS);
      if (currentCredits < cost) return prev;

      const currentAugments = prev.augments || {};
      const currentLvl = currentAugments[augmentId] || 0;
      const updatedAugments = {
        ...currentAugments,
        [augmentId]: currentLvl + 1,
      };

      const updated: PlayerProfile = {
        ...prev,
        credits: currentCredits - cost,
        augments: updatedAugments,
      };

      persistProfileToAllLayers(updated);
      syncWithCloud(updated);
      return updated;
    });
  }, [syncWithCloud]);

  // Squad Profile Link
  const updateSquadInfo = useCallback((squadId?: string, squadRole?: 'leader' | 'officer' | 'pilot') => {
    setProfile((prev) => {
      const updated: PlayerProfile = {
        ...prev,
        squadId,
        squadRole,
      };
      persistProfileToAllLayers(updated);
      syncWithCloud(updated);
      return updated;
    });
  }, [syncWithCloud]);

  // Pilot Specialization Class Handlers
  const selectPilotClass = useCallback((pilotClass: 'striker' | 'acrobat' | 'technomancer') => {
    setProfile((prev) => {
      const updated: PlayerProfile = {
        ...prev,
        pilotClass,
      };
      persistProfileToAllLayers(updated);
      syncWithCloud(updated);
      return updated;
    });
  }, [syncWithCloud]);

  const unlockPilotClassPerk = useCallback((nodeId: string, costCredits: number) => {
    setProfile((prev) => {
      const currentCredits = safeCredits(prev.credits, DEFAULT_CREDITS);
      if (currentCredits < costCredits) return prev;

      const currentPerks = prev.pilotClassPerks || {};
      const updatedPerks = {
        ...currentPerks,
        [nodeId]: true,
      };

      const updated: PlayerProfile = {
        ...prev,
        credits: currentCredits - costCredits,
        pilotClassPerks: updatedPerks,
      };

      persistProfileToAllLayers(updated);
      syncWithCloud(updated);
      return updated;
    });
  }, [syncWithCloud]);

  return {
    profile,
    settings,
    setSettings: updateSettings,
    dailyChallenge,
    isSyncing,
    isOnline,
    triggerHaptic,
    updateSettings,
    updateProfile,
    updateProfileInfo: updateProfile,
    addCredits,
    addPilotXp,
    reportBountyProgress,
    claimBounty,
    claimTrophy,
    updateCallsign,
    claimDailyStash,
    exportSaveCode,
    importSaveCode,
    submitScore,
    recordStats,
    recordLevelProgress,
    resetArcadeRun,
    selectPilotClass,
    unlockPilotClassPerk,
    purchaseItem,
    equipItem,
    unequipItem,
    unlockAchievement,
    completeDailyChallenge,
    syncWithCloud,
    addFriend,
    removeFriend,
    toggleFriend,
    recordBossDefeat,
    upgradeAugment,
    updateSquadInfo,
  };
}
