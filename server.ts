import express from 'express';
import path from 'path';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

// Real-Time In-Memory High Scores & Profiles (Strictly Real Users Only - No AI)
interface HighScore {
  id: string;
  playerName: string;
  score: number;
  mode: string;
  levelReached: number;
  maxStreak: number;
  avatar: string;
  timestamp: number;
  isCoop?: boolean;
  partnerName?: string;
}

// Strictly real submitted high scores from live human sessions
const leaderboardStore: HighScore[] = [];

// In-memory player profile store synced from client saves
const playerProfiles: Record<string, any> = {};

// Active WebSocket client mappings for real-time pilot matchmaking
const connectedPilotSockets = new Map<string, WebSocket>();

// Pre-seeded list is empty so only authentic real human players are tracked
interface NetworkPlayer {
  id: string;
  playerName: string;
  callsign: string;
  avatar: string;
  rankLevel: number;
  rankTitle: string;
  rankBadge: string;
  pilotXp: number;
  highScore: number;
  highestLevel: number;
  hoursPlayed: number;
  totalBricks: number;
  highestStreak: number;
  isOnline: boolean;
  statusText: string;
  equippedSkin?: string;
  equippedAura?: string;
  lastActive: string;
}

const communityPlayers: NetworkPlayer[] = [];

// Squads & Community Guilds Store
interface SquadMember {
  playerId: string;
  playerName: string;
  callsign: string;
  avatar: string;
  role: 'leader' | 'officer' | 'pilot';
  pilotRank: number;
  contributedXp: number;
  highScore: number;
  isOnline: boolean;
  joinedAt: number;
}

interface SquadMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderRole: string;
  message: string;
  timestamp: number;
}

interface Squad {
  id: string;
  name: string;
  tag: string;
  description: string;
  motto: string;
  badgeIcon: string;
  bannerGradient: string;
  level: number;
  squadXp: number;
  totalBricksSmashed: number;
  squadTrophies: number;
  leaderId: string;
  leaderName: string;
  members: SquadMember[];
  messages: SquadMessage[];
  createdAt: number;
}

// User-created squads only (no AI squads)
const squadsStore: Squad[] = [];

// --- REST API ENDPOINTS ---

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', serverTime: new Date().toISOString() });
});

// Players & Community Directory API
app.get('/api/players', (req, res) => {
  // Merge pre-seeded players with any dynamically synced user profiles
  const dynamicPlayers: NetworkPlayer[] = Object.values(playerProfiles).map((p: any) => {
    const playSeconds = p.totalPlayTimeSeconds || (p.totalGamesPlayed || 1) * 360;
    const hours = Math.round((playSeconds / 3600) * 10) / 10;
    const isConnected = connectedPilotSockets.has(p.id);

    return {
      id: p.id,
      playerName: p.playerName || 'PILOT',
      callsign: p.callsign || `SA-2026-${p.id.slice(0, 4)}`,
      avatar: p.avatar || '👾',
      rankLevel: Math.min(8, Math.max(1, Math.floor((p.pilotXp || 0) / 2500) + 1)),
      rankTitle: (p.pilotXp || 0) > 15000 ? 'QUANTUM SOVEREIGN' : 'GRID RUNNER',
      rankBadge: (p.pilotXp || 0) > 15000 ? '👑' : '🕹️',
      pilotXp: p.pilotXp || 0,
      highScore: Math.max(
        p.highScores?.arcade || 0,
        p.highScores?.endless || 0,
        p.highScores?.insane_coop || 0
      ),
      highestLevel: p.highestArcadeLevel || 1,
      hoursPlayed: hours,
      totalBricks: p.totalBricksDestroyed || 0,
      highestStreak: p.highestStreak || 0,
      isOnline: isConnected || true,
      statusText: isConnected ? 'Online in Lobby' : 'Active Pilot',
      equippedSkin: p.equippedSkin,
      equippedAura: p.equippedAura,
      lastActive: 'Recent',
    };
  });

  const merged = [...communityPlayers];
  for (const dp of dynamicPlayers) {
    if (!merged.some((m) => m.id === dp.id || m.playerName === dp.playerName)) {
      merged.unshift(dp);
    }
  }

  res.json({ success: true, players: merged });
});

// Game Invite API
app.post('/api/invite', (req, res) => {
  const { fromPlayerId, fromPlayerName, fromCallsign, fromAvatar, targetPlayerId, roomCode, mode } = req.body;

  if (!fromPlayerName || !roomCode) {
    res.status(400).json({ error: 'Missing required invite payload' });
    return;
  }

  const invitePayload = {
    type: 'INCOMING_GAME_INVITE',
    invite: {
      id: `inv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      fromPlayerId: fromPlayerId || 'unknown',
      fromPlayerName: fromPlayerName || 'Pilot',
      fromCallsign: fromCallsign || 'WINGMAN-01',
      fromAvatar: fromAvatar || '🚀',
      mode: mode || 'insane_coop',
      roomCode,
      timestamp: Date.now(),
    },
  };

  // If target socket is connected, deliver in real-time
  if (targetPlayerId && connectedPilotSockets.has(targetPlayerId)) {
    const ws = connectedPilotSockets.get(targetPlayerId);
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(invitePayload));
    }
  } else {
    // Broadcast to other open sockets so multi-tab / testing gets it
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(invitePayload));
      }
    });
  }

  res.json({ success: true, message: 'Invite dispatched successfully' });
});

// Leaderboard API
app.get('/api/leaderboard', (req, res) => {
  const mode = (req.query.mode as string) || 'arcade';
  const filtered = leaderboardStore
    .filter((entry) => mode === 'all' || entry.mode === mode)
    .sort((a, b) => b.score - a.score)
    .slice(0, 50);
  res.json({ success: true, leaderboards: filtered });
});

app.post('/api/leaderboard', (req, res) => {
  const { playerName, score, mode, levelReached, maxStreak, avatar, partnerName } = req.body;
  if (!playerName || typeof score !== 'number') {
    res.status(400).json({ error: 'Invalid score submission payload' });
    return;
  }

  const newEntry: HighScore = {
    id: `score_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    playerName: String(playerName).trim().toUpperCase().substring(0, 16) || 'PLAYER_ONE',
    score: Math.floor(score),
    mode: mode || 'arcade',
    levelReached: Number(levelReached) || 1,
    maxStreak: Number(maxStreak) || 0,
    avatar: avatar || '👾',
    timestamp: Date.now(),
    isCoop: mode === 'coop',
    partnerName: partnerName ? String(partnerName).trim().toUpperCase() : undefined,
  };

  leaderboardStore.push(newEntry);
  // Sort descending
  leaderboardStore.sort((a, b) => b.score - a.score);

  const rank = leaderboardStore.filter((e) => e.mode === newEntry.mode).findIndex((e) => e.id === newEntry.id) + 1;

  res.json({ success: true, rank, entry: newEntry });
});

// Profile Cloud Sync API
app.get('/api/profile/:id', (req, res) => {
  const profile = playerProfiles[req.params.id];
  if (profile) {
    res.json({ success: true, profile });
  } else {
    res.json({ success: false, message: 'Profile not found in cloud' });
  }
});

app.post('/api/profile', (req, res) => {
  const profile = req.body;
  if (!profile || !profile.id) {
    res.status(400).json({ error: 'Missing profile ID' });
    return;
  }
  playerProfiles[profile.id] = {
    ...profile,
    lastSyncedAt: Date.now(),
  };
  res.json({ success: true, syncedAt: Date.now() });
});

// Daily Challenge API
app.get('/api/daily-challenge', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  // Seed based on date string
  let seed = 0;
  for (let i = 0; i < today.length; i++) {
    seed = (seed * 31 + today.charCodeAt(i)) % 100000;
  }

  const modifiers = [
    { title: 'HYPER LASER BARRAGE', desc: 'Laser power-ups spawn 3x more frequently! Clear the sector!', reward: 250 },
    { title: 'MULTIBALL CHAOS STORM', desc: 'Every multiball drops 4 orbs! High speed frenzy!', reward: 300 },
    { title: 'TITANIUM CRUSHER', desc: 'Bricks have double armor, but high explosive yields!', reward: 350 },
    { title: 'SPEED DEMON SURGE', desc: 'Ball baseline speed increased by 30%! Test your reflexes!', reward: 400 },
  ];

  const mod = modifiers[seed % modifiers.length];

  res.json({
    success: true,
    challenge: {
      dateStr: today,
      title: mod.title,
      modifier: mod.desc,
      targetScore: 50000 + (seed % 30) * 1000,
      rewardCredits: mod.reward,
      levelLayoutSeed: seed,
      completed: false,
    },
  });
});

// Simulated Push Notifications & Community Events
app.get('/api/notifications', (req, res) => {
  res.json({
    success: true,
    notifications: [
      {
        id: 'notif_1',
        title: '⚡ Daily Sector Reset',
        body: "Today's Classified Sector is live! Complete it to earn bonus arcade credits!",
        time: 'Today',
        type: 'daily',
      },
      {
        id: 'notif_2',
        title: '🏆 Weekend Neon Championship',
        body: 'Endless Wave tournament is active! Top 10 will be immortalized on the global leaderboard.',
        time: 'Active',
        type: 'event',
      },
      {
        id: 'notif_3',
        title: '👾 2-Player Co-op Matchmaking',
        body: 'Grab a friend and play dual-device co-op with room codes!',
        time: 'Tip',
        type: 'coop',
      },
    ],
  });
});

// --- SQUADS & COMMUNITY GUILDS API ---
app.get('/api/squads', (req, res) => {
  res.json({ success: true, squads: squadsStore });
});

app.post('/api/squads', (req, res) => {
  const { name, tag, motto, badgeIcon, bannerGradient, leaderId, leaderName, leaderAvatar, leaderCallsign, pilotRank, highScore } = req.body;
  if (!name || !tag || !leaderId) {
    res.status(400).json({ error: 'Missing required squad creation fields' });
    return;
  }

  const newSquad: Squad = {
    id: `squad_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: String(name).trim().substring(0, 24),
    tag: String(tag).trim().toUpperCase().substring(0, 5),
    description: motto || 'Arcade Pilot Squadron',
    motto: motto || 'Together into the Neon Void',
    badgeIcon: badgeIcon || '👑',
    bannerGradient: bannerGradient || 'from-cyan-950 via-blue-900 to-black',
    level: 1,
    squadXp: 500,
    totalBricksSmashed: 0,
    squadTrophies: 1,
    leaderId,
    leaderName: leaderName || 'Leader',
    members: [
      {
        playerId: leaderId,
        playerName: leaderName || 'Leader',
        callsign: leaderCallsign || 'LEAD-01',
        avatar: leaderAvatar || '👑',
        role: 'leader',
        pilotRank: pilotRank || 1,
        contributedXp: 500,
        highScore: highScore || 0,
        isOnline: true,
        joinedAt: Date.now(),
      },
    ],
    messages: [
      {
        id: `msg_${Date.now()}`,
        senderId: leaderId,
        senderName: leaderName || 'Leader',
        senderAvatar: leaderAvatar || '👑',
        senderRole: 'leader',
        message: 'Squad created! Welcome all recruits to the hangar.',
        timestamp: Date.now(),
      },
    ],
    createdAt: Date.now(),
  };

  squadsStore.unshift(newSquad);
  res.json({ success: true, squad: newSquad });
});

app.post('/api/squads/:id/join', (req, res) => {
  const squad = squadsStore.find((s) => s.id === req.params.id);
  if (!squad) {
    res.status(404).json({ error: 'Squad not found' });
    return;
  }

  const { playerId, playerName, callsign, avatar, highScore, pilotRank } = req.body;
  if (!playerId) {
    res.status(400).json({ error: 'Missing playerId' });
    return;
  }

  if (!squad.members.some((m) => m.playerId === playerId)) {
    squad.members.push({
      playerId,
      playerName: playerName || 'Pilot',
      callsign: callsign || 'PILOT-01',
      avatar: avatar || '🚀',
      role: 'pilot',
      pilotRank: pilotRank || 1,
      contributedXp: 250,
      highScore: highScore || 0,
      isOnline: true,
      joinedAt: Date.now(),
    });
    squad.squadXp += 250;
    squad.messages.push({
      id: `msg_${Date.now()}`,
      senderId: 'system',
      senderName: 'SQUAD AI',
      senderAvatar: '⚡',
      senderRole: 'system',
      message: `${playerName || 'A new pilot'} joined the squadron!`,
      timestamp: Date.now(),
    });
  }

  res.json({ success: true, squad });
});

app.post('/api/squads/:id/leave', (req, res) => {
  const squad = squadsStore.find((s) => s.id === req.params.id);
  if (!squad) {
    res.status(404).json({ error: 'Squad not found' });
    return;
  }
  const { playerId } = req.body;
  squad.members = squad.members.filter((m) => m.playerId !== playerId);
  res.json({ success: true });
});

app.post('/api/squads/:id/messages', (req, res) => {
  const squad = squadsStore.find((s) => s.id === req.params.id);
  if (!squad) {
    res.status(404).json({ error: 'Squad not found' });
    return;
  }

  const { senderId, senderName, senderAvatar, senderRole, message } = req.body;
  if (!message) {
    res.status(400).json({ error: 'Empty message' });
    return;
  }

  const newMsg: SquadMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
    senderId: senderId || 'unknown',
    senderName: senderName || 'Pilot',
    senderAvatar: senderAvatar || '🕹️',
    senderRole: senderRole || 'pilot',
    message: String(message).trim().substring(0, 150),
    timestamp: Date.now(),
  };

  squad.messages.push(newMsg);
  if (squad.messages.length > 50) squad.messages.shift();

  res.json({ success: true, message: newMsg });
});

// --- HTTP & WEBSOCKET MULTIPLAYER CO-OP SERVER ---

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

interface RoomPlayer {
  ws: WebSocket;
  playerNum: 1 | 2;
  playerId?: string;
  name: string;
  callsign?: string;
  avatar: string;
  skin?: string;
  shape?: string;
  aura?: string;
  attachment?: string;
  paddleXRatio: number;
}

interface GameRoom {
  code: string;
  mode: 'coop';
  players: RoomPlayer[];
  gameState: {
    status: 'waiting' | 'playing' | 'gameover';
    score: number;
    lives: number;
    wave: number;
    level?: number;
  };
}

const rooms: Map<string, GameRoom> = new Map();

wss.on('connection', (ws: WebSocket) => {
  let currentRoomCode: string | null = null;
  let playerNum: 1 | 2 = 1;
  let registeredPilotId: string | null = null;

  ws.on('message', (message: string) => {
    try {
      const data = JSON.parse(message.toString());

      // Register connected pilot for real-time invites & online tracking
      if (data.type === 'REGISTER_PILOT' && data.playerId) {
        registeredPilotId = data.playerId;
        connectedPilotSockets.set(data.playerId, ws);
      }

      // Direct WebSocket Game Invite Dispatch
      if (data.type === 'SEND_INVITE') {
        const { targetPlayerId, fromPlayerId, fromPlayerName, fromCallsign, fromAvatar, roomCode, mode } = data;
        const invitePayload = {
          type: 'INCOMING_GAME_INVITE',
          invite: {
            id: `inv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            fromPlayerId: fromPlayerId || 'unknown',
            fromPlayerName: fromPlayerName || 'Pilot',
            fromCallsign: fromCallsign || 'WINGMAN-01',
            fromAvatar: fromAvatar || '🚀',
            mode: mode || 'coop',
            roomCode,
            timestamp: Date.now(),
          },
        };

        if (targetPlayerId && connectedPilotSockets.has(targetPlayerId)) {
          const targetWs = connectedPilotSockets.get(targetPlayerId);
          if (targetWs && targetWs.readyState === WebSocket.OPEN) {
            targetWs.send(JSON.stringify(invitePayload));
          }
        } else {
          // Broadcast to other open sockets
          wss.clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify(invitePayload));
            }
          });
        }
      }

      // Join standard Neon Arkanoid room
      if (data.type === 'JOIN_ROOM' || data.type === 'JOIN_COOP_ROOM' || data.type === 'JOIN_INSANE_ROOM') {
        const roomCode = String(data.roomCode || 'NEON-84').trim().toUpperCase();
        let room = rooms.get(roomCode);

        if (!room) {
          room = {
            code: roomCode,
            mode: 'coop',
            players: [],
            gameState: { status: 'waiting', score: 0, lives: 5, wave: 1, level: 1 },
          };
          rooms.set(roomCode, room);
        }

        if (room.players.length >= 2) {
          ws.send(JSON.stringify({ type: 'ROOM_FULL', message: 'Room is full (max 2 pilots)' }));
          return;
        }

        playerNum = (room.players.length + 1) as 1 | 2;
        currentRoomCode = roomCode;

        const newPlayer: RoomPlayer = {
          ws,
          playerNum,
          playerId: data.playerId,
          name: data.playerName || (playerNum === 1 ? 'HOST PILOT' : 'WINGMAN PILOT'),
          callsign: data.callsign || `WING-${playerNum}`,
          avatar: data.avatar || (playerNum === 1 ? '🤖' : '👾'),
          skin: data.equippedSkin || 'skin_default',
          shape: data.equippedShape || 'shape_classic_capsule',
          aura: data.equippedAura,
          attachment: data.equippedAttachment,
          paddleXRatio: playerNum === 1 ? 0.35 : 0.65,
        };

        room.players.push(newPlayer);

        ws.send(
          JSON.stringify({
            type: 'ROOM_JOINED',
            roomCode,
            mode: room.mode,
            playerNum,
            totalPlayers: room.players.length,
            players: room.players.map((p) => ({
              playerNum: p.playerNum,
              name: p.name,
              callsign: p.callsign,
              avatar: p.avatar,
              skin: p.skin,
              shape: p.shape,
              aura: p.aura,
              attachment: p.attachment,
            })),
          })
        );

        // Notify other player
        room.players.forEach((p) => {
          if (p.ws !== ws && p.ws.readyState === WebSocket.OPEN) {
            p.ws.send(
              JSON.stringify({
                type: 'PLAYER_JOINED',
                playerNum,
                name: newPlayer.name,
                callsign: newPlayer.callsign,
                avatar: newPlayer.avatar,
                skin: newPlayer.skin,
                shape: newPlayer.shape,
                aura: newPlayer.aura,
                attachment: newPlayer.attachment,
                totalPlayers: room!.players.length,
              })
            );
          }
        });

        // If 2 players, start game!
        if (room.players.length === 2) {
          room.gameState.status = 'playing';
          room.players.forEach((p) => {
            if (p.ws.readyState === WebSocket.OPEN) {
              p.ws.send(
                JSON.stringify({
                  type: 'START_COOP_MATCH',
                  roomCode,
                  gameState: room!.gameState,
                  players: room!.players.map((pl) => ({
                    playerNum: pl.playerNum,
                    name: pl.name,
                    callsign: pl.callsign,
                    avatar: pl.avatar,
                    skin: pl.skin,
                    shape: pl.shape,
                    aura: pl.aura,
                    attachment: pl.attachment,
                  })),
                })
              );
            }
          });
        }
      }

      // Sync Paddle position & laser trigger
      if ((data.type === 'PADDLE_MOVE' || data.type === 'INSANE_PADDLE_MOVE') && currentRoomCode) {
        const room = rooms.get(currentRoomCode);
        if (room) {
          const sender = room.players.find((p) => p.ws === ws);
          if (sender) {
            sender.paddleXRatio = data.xRatio;
            room.players.forEach((p) => {
              if (p.ws !== ws && p.ws.readyState === WebSocket.OPEN) {
                p.ws.send(
                  JSON.stringify({
                    type: data.type === 'INSANE_PADDLE_MOVE' ? 'INSANE_OPPONENT_PADDLE' : 'OPPONENT_PADDLE',
                    playerNum: sender.playerNum,
                    xRatio: data.xRatio,
                    firingLaser: data.firingLaser,
                  })
                );
              }
            });
          }
        }
      }

      // Insane Mode Full State Snapshot from Host -> Guest
      if (data.type === 'INSANE_STATE_SYNC' && currentRoomCode) {
        const room = rooms.get(currentRoomCode);
        if (room) {
          room.players.forEach((p) => {
            if (p.ws !== ws && p.ws.readyState === WebSocket.OPEN) {
              p.ws.send(JSON.stringify({ type: 'INSANE_REMOTE_STATE', state: data.state }));
            }
          });
        }
      }

      // Sync Ball or Brick Hit events
      if ((data.type === 'GAME_EVENT' || data.type === 'INSANE_GAME_EVENT') && currentRoomCode) {
        const room = rooms.get(currentRoomCode);
        if (room) {
          room.players.forEach((p) => {
            if (p.ws !== ws && p.ws.readyState === WebSocket.OPEN) {
              p.ws.send(
                JSON.stringify({
                  type: data.type === 'INSANE_GAME_EVENT' ? 'INSANE_REMOTE_EVENT' : 'REMOTE_GAME_EVENT',
                  event: data.event,
                })
              );
            }
          });
        }
      }

      // Quick Chat Ping in Insane Co-op
      if (data.type === 'INSANE_CHAT_PING' && currentRoomCode) {
        const room = rooms.get(currentRoomCode);
        if (room) {
          const sender = room.players.find((p) => p.ws === ws);
          room.players.forEach((p) => {
            if (p.ws.readyState === WebSocket.OPEN) {
              p.ws.send(
                JSON.stringify({
                  type: 'INSANE_REMOTE_PING',
                  playerNum: sender?.playerNum || 1,
                  playerName: sender?.name || 'PILOT',
                  message: data.message,
                  color: data.color || '#06b6d4',
                })
              );
            }
          });
        }
      }

      // Pilot Radio Holographic Emotes in Co-op / Insane Co-op
      if (data.type === 'PILOT_RADIO_EMOTE' && currentRoomCode) {
        const room = rooms.get(currentRoomCode);
        if (room) {
          const sender = room.players.find((p) => p.ws === ws);
          room.players.forEach((p) => {
            if (p.ws.readyState === WebSocket.OPEN) {
              p.ws.send(
                JSON.stringify({
                  type: 'REMOTE_PILOT_EMOTE',
                  playerNum: sender?.playerNum || 1,
                  senderName: sender?.name || 'WINGMAN',
                  emote: data.emote,
                })
              );
            }
          });
        }
      }

      // Sync Score / State
      if (data.type === 'SYNC_STATE' && currentRoomCode) {
        const room = rooms.get(currentRoomCode);
        if (room) {
          room.gameState.score = data.score ?? room.gameState.score;
          room.gameState.lives = data.lives ?? room.gameState.lives;
          room.players.forEach((p) => {
            if (p.ws !== ws && p.ws.readyState === WebSocket.OPEN) {
              p.ws.send(JSON.stringify({ type: 'UPDATE_STATE', gameState: room!.gameState }));
            }
          });
        }
      }
    } catch (err) {
      console.error('WebSocket parsing error:', err);
    }
  });

  ws.on('close', () => {
    if (registeredPilotId) {
      connectedPilotSockets.delete(registeredPilotId);
    }

    if (currentRoomCode) {
      const room = rooms.get(currentRoomCode);
      if (room) {
        room.players = room.players.filter((p) => p.ws !== ws);
        if (room.players.length === 0) {
          rooms.delete(currentRoomCode);
        } else {
          room.players.forEach((p) => {
            if (p.ws.readyState === WebSocket.OPEN) {
              p.ws.send(JSON.stringify({ type: 'PLAYER_DISCONNECTED', playerNum }));
            }
          });
        }
      }
    }
  });
});

// Vite middleware & Production static serving setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Neon Arkanoid Arcade Server running on port ${PORT}`);
  });
}

startServer();
