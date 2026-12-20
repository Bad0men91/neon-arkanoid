export type PilotClassId = 'striker' | 'acrobat' | 'technomancer';

export interface PilotClassPerkNode {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: 1 | 2 | 3;
  costPoints: number;
  statsLabel: string;
}

export interface PilotClassDefinition {
  id: PilotClassId;
  name: string;
  tagline: string;
  badge: string;
  accentColor: string;
  glowColor: string;
  description: string;
  signatureBonus: string;
  nodes: PilotClassPerkNode[];
}

export const PILOT_CLASSES: PilotClassDefinition[] = [
  {
    id: 'striker',
    name: 'STRIKER CORPS',
    tagline: 'High-Impact Kinetic Offense & Heavy Artifice',
    badge: '⚔️',
    accentColor: '#f43f5e',
    glowColor: '#fb7185',
    description: 'Specialized in laser cannon firepower, supersonic overdrive momentum, and crushing armored defensive fortifications.',
    signatureBonus: '+25% Overdrive Damage & Faster Laser Recharge',
    nodes: [
      {
        id: 'node_striker_1',
        name: 'Plasma Overcharge',
        description: 'Increases laser projectile velocity and thickness, penetrating multi-hit shields with ease.',
        icon: '⚡',
        tier: 1,
        costPoints: 1,
        statsLabel: '+20% Laser Velocity & Width',
      },
      {
        id: 'node_striker_2',
        name: 'Kinetic Momentum',
        description: 'Overdrive meter charges 35% faster on rapid brick combos and paddle-edge curve shots.',
        icon: '💥',
        tier: 2,
        costPoints: 2,
        statsLabel: '+35% Overdrive Charge Rate',
      },
      {
        id: 'node_striker_3',
        name: 'Titan Slayer',
        description: 'All explosive TNT detonations and direct boss hits deal double armor-shredding damage.',
        icon: '👑',
        tier: 3,
        costPoints: 3,
        statsLabel: '2X Boss & Armor Damage in Overdrive',
      },
    ],
  },
  {
    id: 'acrobat',
    name: 'ACROBAT DRIFTER',
    tagline: 'Agility, Curve Torque & Precision Kinetic Rebounds',
    badge: '🌀',
    accentColor: '#06b6d4',
    glowColor: '#22d3ee',
    description: 'Master of extreme paddle angles, high-velocity wall banks, and extended time-dilation buffer windows.',
    signatureBonus: 'Dynamic Curve Spin Angle & Wider Paddle Catch Zone',
    nodes: [
      {
        id: 'node_acrobat_1',
        name: 'Apex Spin Control',
        description: 'Gives the player extreme control over rebound trajectory angles when striking the paddle edges.',
        icon: '📐',
        tier: 1,
        costPoints: 1,
        statsLabel: '+30% Paddle Edge Angle Torque',
      },
      {
        id: 'node_acrobat_2',
        name: 'Kinetic Cushion',
        description: 'Paddle generates a subtle magnetic cushion that stabilizes supersonic balls on descent.',
        icon: '🛡️',
        tier: 2,
        costPoints: 2,
        statsLabel: '+40px Magnetic Paddle Catch Funnel',
      },
      {
        id: 'node_acrobat_3',
        name: 'Chrono Stasis Reflex',
        description: 'When down to your last life or facing critical speed, ball briefly dilates time near the paddle.',
        icon: '⏳',
        tier: 3,
        costPoints: 3,
        statsLabel: 'Auto Slow-Mo on Critical Bottom Descent',
      },
    ],
  },
  {
    id: 'technomancer',
    name: 'TECHNOMANCER AI',
    tagline: 'Gadgets, Drone Support & Multiball Overload',
    badge: '🔮',
    accentColor: '#a855f7',
    glowColor: '#c084fc',
    description: 'Harnesses quantum splitters, autonomous support drones, and automated magnetic token harvesting.',
    signatureBonus: '+4s Power-Up Durations & High Multiball Spawn Rate',
    nodes: [
      {
        id: 'node_tech_1',
        name: 'Nanite Vacuum',
        description: 'Power-up capsules, credit coins, and falling gems magnetically drift directly to the paddle.',
        icon: '🧲',
        tier: 1,
        costPoints: 1,
        statsLabel: 'Global Magnetic Power-up & Coin Vacuum',
      },
      {
        id: 'node_tech_2',
        name: 'Multiball Resonance',
        description: 'Multiball power-ups spawn an additional +1 extra ball and extend active ball lifetimes.',
        icon: '✨',
        tier: 2,
        costPoints: 2,
        statsLabel: '+1 Extra Orb per Multiball Capsule',
      },
      {
        id: 'node_tech_3',
        name: 'Guardian Cyber Drone',
        description: 'Deploys an autonomous hovering sentinel drone that shoots falling hazards and intercepts stray missiles.',
        icon: '🤖',
        tier: 3,
        costPoints: 3,
        statsLabel: 'Autonomous Support Drone Wingman',
      },
    ],
  },
];

export function getPilotClass(classId?: PilotClassId): PilotClassDefinition {
  const found = PILOT_CLASSES.find((c) => c.id === classId);
  return found || PILOT_CLASSES[0];
}
