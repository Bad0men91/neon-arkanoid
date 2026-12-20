import { StoreItem, Paddle } from '../types';

export interface PaddleShapeConfig {
  id: string;
  name: string;
  description: string;
  previewColor: string;
  accentColor: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  price: number;
}

// 1. PADDLE SHAPES - 100% Competitive Fairness (Exact Same Dimensions & Hitbox, Unique Chassis Geometry)
export const PADDLE_SHAPES: StoreItem[] = [
  {
    id: 'shape_classic_capsule',
    name: 'Classic Capsule Chassis',
    category: 'shape',
    price: 0,
    description: 'Standard issue aerodynamic rounded pill capsule with high-gloss cockpit.',
    previewColor: '#06b6d4',
    accentColor: '#38bdf8',
    iconName: 'Shield',
    rarity: 'common',
  },
  {
    id: 'shape_cyber_beveled',
    name: 'Cyber Stealth Wedge',
    category: 'shape',
    price: 1500,
    description: 'Hexagonal faceted angular chamfers inspired by stealth strike fighters.',
    previewColor: '#8b5cf6',
    accentColor: '#c084fc',
    iconName: 'Zap',
    rarity: 'rare',
  },
  {
    id: 'shape_aerofoil_wedge',
    name: 'Supersonic Aerofoil Wing',
    category: 'shape',
    price: 3200,
    description: 'Swept-back hypersonic delta wing profile with dual intake vents.',
    previewColor: '#f43f5e',
    accentColor: '#fda4af',
    iconName: 'Sparkles',
    rarity: 'rare',
  },
  {
    id: 'shape_twin_hull',
    name: 'Twin-Hull Catamaran',
    category: 'shape',
    price: 5500,
    description: 'Dual outrigger hydrofoil pontoons linked by a luminous magnetic plasma bridge.',
    previewColor: '#10b981',
    accentColor: '#34d399',
    iconName: 'Shield',
    rarity: 'epic',
  },
  {
    id: 'shape_curved_crescent',
    name: 'Plasma Crescent Bow',
    category: 'shape',
    price: 7800,
    description: 'Aerodynamic forward concave bow with glowing plasma wingtip emitters.',
    previewColor: '#06b6d4',
    accentColor: '#67e8f9',
    iconName: 'Flame',
    rarity: 'epic',
  },
  {
    id: 'shape_heavy_bastion',
    name: 'Armored Bastion Ingot',
    category: 'shape',
    price: 9500,
    description: 'Industrial heavy composite slab with reinforced corner lugs and hazard notches.',
    previewColor: '#f59e0b',
    accentColor: '#fbbf24',
    iconName: 'Shield',
    rarity: 'epic',
  },
  {
    id: 'shape_diamond_faceted',
    name: 'Prismatic Diamond Hull',
    category: 'shape',
    price: 14000,
    description: 'Faceted crystalline diamond geometry refracting prismatic chromatic highlights.',
    previewColor: '#e0e7ff',
    accentColor: '#38bdf8',
    iconName: 'Sparkles',
    rarity: 'legendary',
  },
  {
    id: 'shape_apex_arrow',
    name: 'Vector Apex Arrow',
    category: 'shape',
    price: 18500,
    description: 'Aggressive forward chevron profile with swept trailing edge stabilizer fins.',
    previewColor: '#ec4899',
    accentColor: '#f472b6',
    iconName: 'Zap',
    rarity: 'legendary',
  },
  {
    id: 'shape_arc_reactor',
    name: 'Tokamak Fusion Toroid',
    category: 'shape',
    price: 28000,
    description: 'Central circular magnetic fusion confinement ring with lateral stabilization bars.',
    previewColor: '#8b5cf6',
    accentColor: '#ec4899',
    iconName: 'Zap',
    rarity: 'mythic',
  },
  {
    id: 'shape_retro_blocky',
    name: '1984 8-Bit Pixel Chunk',
    category: 'shape',
    price: 36000,
    description: 'Authentic stepped pixelated corners with retro arcade CRT scanline grooves.',
    previewColor: '#22c55e',
    accentColor: '#4ade80',
    iconName: 'Trophy',
    rarity: 'mythic',
  },
  {
    id: 'shape_katana_blade',
    name: 'Cyber Katana Blade',
    category: 'shape',
    price: 42000,
    description: 'Forged obsidian razor katana edge with golden habaki trim and high-speed deflection contour.',
    previewColor: '#f43f5e',
    accentColor: '#fbbf24',
    iconName: 'Zap',
    rarity: 'mythic',
  },
  {
    id: 'shape_phoenix_wings',
    name: 'Phoenix Solar Glider',
    category: 'shape',
    price: 48000,
    description: 'Aerodynamic swept feather plumage wingtips glowing with thermonuclear solar energy.',
    previewColor: '#f97316',
    accentColor: '#fde047',
    iconName: 'Flame',
    rarity: 'mythic',
  },
  {
    id: 'shape_quantum_hyperion',
    name: 'Hyperion Glaive Wedge',
    category: 'shape',
    price: 52000,
    description: 'Futuristic high-energy triangular ion weapon wedge with crystalline kinetic guides.',
    previewColor: '#06b6d4',
    accentColor: '#a855f7',
    iconName: 'Sparkles',
    rarity: 'mythic',
  },
  {
    id: 'shape_cyber_mech',
    name: 'Titan Mecha Aegis',
    category: 'shape',
    price: 60000,
    description: 'Heavy reinforced military exoskeleton plating with integrated kinetic energy absorb vents.',
    previewColor: '#3b82f6',
    accentColor: '#facc15',
    iconName: 'Shield',
    rarity: 'mythic',
  },
  {
    id: 'shape_synthwave_cruiser',
    name: '1986 Neon Interceptor',
    category: 'shape',
    price: 68000,
    description: 'Classic supercar front wedge with pop-up headlight housings and twin side air dams.',
    previewColor: '#ec4899',
    accentColor: '#38bdf8',
    iconName: 'Trophy',
    rarity: 'mythic',
  },
  {
    id: 'shape_singularity_rift',
    name: 'Singularity Quantum Rift',
    category: 'shape',
    price: 90000,
    description: 'Split anti-gravity magnetic chassis holding a glowing dark matter singularity core.',
    previewColor: '#a855f7',
    accentColor: '#ec4899',
    iconName: 'Sparkles',
    rarity: 'mythic',
  },
];

// 2. PADDLE SKINS - Vast Array of Aesthetic Visual Themes
export const PADDLE_SKINS: StoreItem[] = [
  {
    id: 'skin_default',
    name: 'Cyber Cyan',
    category: 'skin',
    price: 0,
    description: 'Standard issue high-voltage cyan carbon-alloy paddle.',
    previewColor: '#06b6d4',
    accentColor: '#22d3ee',
    patternType: 'solid',
    rarity: 'common',
  },
  {
    id: 'skin_outrun',
    name: 'Outrun Sunset',
    category: 'skin',
    price: 500,
    description: 'Gradient synthwave neon magenta with glowing hot pink exhaust.',
    previewColor: '#ec4899',
    accentColor: '#f43f5e',
    patternType: 'flame',
    rarity: 'common',
  },
  {
    id: 'skin_delorean_grid',
    name: 'DeLorean Time Runner',
    category: 'skin',
    price: 1200,
    description: 'Brushed stainless alloy chassis with neon cyan flux capacitor trim.',
    previewColor: '#94a3b8',
    accentColor: '#38bdf8',
    patternType: 'solid',
    rarity: 'rare',
  },
  {
    id: 'skin_laser_grid',
    name: 'Laser Matrix',
    category: 'skin',
    price: 1800,
    description: 'High-frequency lime green matrix laser bar with animated pulse grid.',
    previewColor: '#10b981',
    accentColor: '#4ade80',
    patternType: 'circuit',
    rarity: 'rare',
  },
  {
    id: 'skin_zebra_neon',
    name: 'Cyber Zebra Stripe',
    category: 'skin',
    price: 2400,
    description: 'High-contrast monochrome diagonal stripes with holographic borders.',
    previewColor: '#f8fafc',
    accentColor: '#38bdf8',
    patternType: 'stripes',
    rarity: 'rare',
  },
  {
    id: 'skin_cyber_samurai',
    name: 'Cyber Samurai Katana',
    category: 'skin',
    price: 3200,
    description: 'Obsidian lacquer blade with cherry blossom crimson edge luminescence.',
    previewColor: '#dc2626',
    accentColor: '#f87171',
    patternType: 'scales',
    rarity: 'rare',
  },
  {
    id: 'skin_dragon_fire',
    name: 'Crimson Dragon Scales',
    category: 'skin',
    price: 4500,
    description: 'Deep ruby red dragon scales with crackling orange thermal glow.',
    previewColor: '#ef4444',
    accentColor: '#f97316',
    patternType: 'scales',
    rarity: 'epic',
  },
  {
    id: 'skin_vaporwave_hex',
    name: 'Vaporwave Hex Grid',
    category: 'skin',
    price: 5200,
    description: 'Pastel teal and lavender honeycomb hexagonal mesh.',
    previewColor: '#a855f7',
    accentColor: '#2dd4bf',
    patternType: 'hex',
    rarity: 'epic',
  },
  {
    id: 'skin_tron_lightcycle',
    name: 'Tron Identity Grid',
    category: 'skin',
    price: 6500,
    description: 'Jet black stealth bar illuminated with pure electric cyan wireframe circuits.',
    previewColor: '#0284c7',
    accentColor: '#67e8f9',
    patternType: 'circuit',
    rarity: 'epic',
  },
  {
    id: 'skin_stealth_carbon',
    name: 'Stealth Carbon Fiber',
    category: 'skin',
    price: 7800,
    description: 'Textured woven carbon composite with amber edge deflector trim.',
    previewColor: '#334155',
    accentColor: '#f59e0b',
    patternType: 'carbon',
    rarity: 'epic',
  },
  {
    id: 'skin_mecha_titan',
    name: 'Mecha Unit-01 Titan',
    category: 'skin',
    price: 9500,
    description: 'High-tech tactical white, cobalt blue, and warning hazard yellow plating.',
    previewColor: '#3b82f6',
    accentColor: '#facc15',
    patternType: 'hex',
    rarity: 'epic',
  },
  {
    id: 'skin_emerald_aurora',
    name: 'Emerald Pulsar Borealis',
    category: 'skin',
    price: 11000,
    description: 'Iridescent deep jade and vibrant mint aurora Borealis energy stream.',
    previewColor: '#059669',
    accentColor: '#34d399',
    patternType: 'flame',
    rarity: 'epic',
  },
  {
    id: 'skin_solar_flare',
    name: 'Solar Flare Blaze',
    category: 'skin',
    price: 13500,
    description: 'Thermonuclear solar magma bar radiating intense yellow-orange heat.',
    previewColor: '#f97316',
    accentColor: '#fbbf24',
    patternType: 'flame',
    rarity: 'legendary',
  },
  {
    id: 'skin_gold_arcade',
    name: '24K Champion Gold',
    category: 'skin',
    price: 16000,
    description: 'Prestige 24K gold plated arcade bumper with sparkling ember particles.',
    previewColor: '#eab308',
    accentColor: '#fde047',
    patternType: 'gold',
    rarity: 'legendary',
  },
  {
    id: 'skin_sunset_cruiser',
    name: 'Miami 1986 Cruiser',
    category: 'skin',
    price: 19500,
    description: 'Warm pastel gradient with hot palm silhouette neon under-shimmer.',
    previewColor: '#f43f5e',
    accentColor: '#fb923c',
    patternType: 'flame',
    rarity: 'legendary',
  },
  {
    id: 'skin_plasma_inferno',
    name: 'Plasma Reactor Core',
    category: 'skin',
    price: 24000,
    description: 'Swirling dual plasma fusion cores generating hyper-frequency thermal fields.',
    previewColor: '#8b5cf6',
    accentColor: '#ec4899',
    patternType: 'flame',
    rarity: 'legendary',
  },
  {
    id: 'skin_toxic_biohazard',
    name: 'Radioactive Biohazard',
    category: 'skin',
    price: 27000,
    description: 'Glowing isotope sludge chamber with pulsing hazard symbols and lime vapors.',
    previewColor: '#84cc16',
    accentColor: '#a3e635',
    patternType: 'circuit',
    rarity: 'legendary',
  },
  {
    id: 'skin_void_purple',
    name: 'Void Singularity',
    category: 'skin',
    price: 32000,
    description: 'Dark purple antimatter chassis surrounded by cosmic ultraviolet flames.',
    previewColor: '#7c3aed',
    accentColor: '#c084fc',
    patternType: 'solid',
    rarity: 'mythic',
  },
  {
    id: 'skin_glitch_dimension',
    name: 'Quantum Glitch Matrix',
    category: 'skin',
    price: 42000,
    description: 'Animated chromatic RGB aberration matrix phasing between dimensions.',
    previewColor: '#06b6d4',
    accentColor: '#f43f5e',
    patternType: 'glitch',
    rarity: 'mythic',
  },
  {
    id: 'skin_diamond_sovereign',
    name: 'Diamond Sovereign Prismatic',
    category: 'skin',
    price: 55000,
    description: 'Prismatic iridescent crystalline hull refracting pure rainbow energy.',
    previewColor: '#e0e7ff',
    accentColor: '#38bdf8',
    patternType: 'hex',
    rarity: 'mythic',
  },
  {
    id: 'skin_sakura_ronin',
    name: 'Sakura Cyber Ronin',
    category: 'skin',
    price: 68000,
    description: 'Hand-forged Damascus steel with glowing neon cherry blossom petal inlay.',
    previewColor: '#f472b6',
    accentColor: '#fb7185',
    patternType: 'scales',
    rarity: 'mythic',
  },
  {
    id: 'skin_arcade_master',
    name: '1980 Sovereign Arcade Master',
    category: 'skin',
    price: 85000,
    description: 'Supreme retro woodgrain cabinet sideart with authentic CRT phosphor scanlines.',
    previewColor: '#b45309',
    accentColor: '#fbbf24',
    patternType: 'gold',
    rarity: 'mythic',
  },
  {
    id: 'skin_cyber_samurai_gold',
    name: 'Gold Shogun Lacquer',
    category: 'skin',
    price: 92000,
    description: 'Imperial Japanese gold leaf lacquer with blood-red edge inlays and dragon crest.',
    previewColor: '#eab308',
    accentColor: '#ef4444',
    patternType: 'gold',
    rarity: 'mythic',
  },
  {
    id: 'skin_synthwave_sunset_grid',
    name: 'Hot Miami Sunset Horizon',
    category: 'skin',
    price: 96000,
    description: 'Dazzling sunset gradient transitioning from hot pink to neon cyan with palm glow.',
    previewColor: '#ec4899',
    accentColor: '#06b6d4',
    patternType: 'flame',
    rarity: 'mythic',
  },
  {
    id: 'skin_galaxy_nebula',
    name: 'Deep Space Orion Nebula',
    category: 'skin',
    price: 105000,
    description: 'Deep cosmic interstellar cloud with twinkling diamond stars and ultraviolet luminescence.',
    previewColor: '#6366f1',
    accentColor: '#c084fc',
    patternType: 'circuit',
    rarity: 'mythic',
  },
  {
    id: 'skin_hyper_overdrive',
    name: 'Lightning Overdrive Supercharged',
    category: 'skin',
    price: 120000,
    description: 'High-amperage supercharged electric chassis crackling with permanent plasma arcs.',
    previewColor: '#38bdf8',
    accentColor: '#fde047',
    patternType: 'glitch',
    rarity: 'mythic',
  },
  {
    id: 'skin_quantum_prismatic',
    name: 'Rainbow Quantum Chromatic',
    category: 'skin',
    price: 150000,
    description: 'Hyperdimensional prismatic hull continuously cycling through the full RGB rainbow spectrum.',
    previewColor: '#ec4899',
    accentColor: '#10b981',
    patternType: 'hex',
    rarity: 'mythic',
  },
];

// 3. PADDLE ATTACHMENTS - Mounted Weaponry, Stabilizers, Drones & Crests
export const PADDLE_ATTACHMENTS: StoreItem[] = [
  {
    id: 'attach_none',
    name: 'Standard Clean Chassis',
    category: 'attachment',
    price: 0,
    description: 'Default aerodynamic profile with no additional mounted hardware.',
    previewColor: '#64748b',
    accentColor: '#94a3b8',
    iconName: 'Shield',
    rarity: 'common',
  },
  {
    id: 'attach_spikes',
    name: 'Cyber Shock Spikes',
    category: 'attachment',
    price: 600,
    description: 'Angular neon energy spikes mounted on paddle flanks that spit sparks.',
    previewColor: '#f43f5e',
    accentColor: '#fda4af',
    iconName: 'Zap',
    rarity: 'common',
  },
  {
    id: 'attach_wings',
    name: 'Plasma Aerofoil Wings',
    category: 'attachment',
    price: 1500,
    description: 'Swept-back neon laser stabilizer fins flanking both sides of the paddle.',
    previewColor: '#06b6d4',
    accentColor: '#67e8f9',
    iconName: 'Sparkles',
    rarity: 'rare',
  },
  {
    id: 'attach_hyper_spoiler',
    name: 'GT Carbon Aero Spoiler',
    category: 'attachment',
    price: 2200,
    description: 'High-downforce aerodynamic carbon racing wing with glowing red brake strip.',
    previewColor: '#ef4444',
    accentColor: '#fca5a5',
    iconName: 'Shield',
    rarity: 'rare',
  },
  {
    id: 'attach_thrusters',
    name: 'Twin Rocket Thrusters',
    category: 'attachment',
    price: 3200,
    description: 'Dual plasma rocket thruster cones underneath firing pulsating flame jets.',
    previewColor: '#f97316',
    accentColor: '#fde047',
    iconName: 'Flame',
    rarity: 'rare',
  },
  {
    id: 'attach_gauss_cannons',
    name: 'Twin Gauss Railguns',
    category: 'attachment',
    price: 4800,
    description: 'Dual heavy electromagnetic rail barrels mounted on upper flanks.',
    previewColor: '#38bdf8',
    accentColor: '#0284c7',
    iconName: 'Zap',
    rarity: 'epic',
  },
  {
    id: 'attach_antenna',
    name: 'Tesla Arc Electrodes',
    category: 'attachment',
    price: 6200,
    description: 'Dual high-voltage discharge rods with crackling blue lightning arcs.',
    previewColor: '#38bdf8',
    accentColor: '#93c5fd',
    iconName: 'Zap',
    rarity: 'epic',
  },
  {
    id: 'attach_emp_horns',
    name: 'EMP Plasma Horns',
    category: 'attachment',
    price: 7500,
    description: 'Dual curved plasma horn conductors crackling with electric arcs.',
    previewColor: '#eab308',
    accentColor: '#fde047',
    iconName: 'Zap',
    rarity: 'epic',
  },
  {
    id: 'attach_dragon_wings',
    name: 'Draconic Flame Wings',
    category: 'attachment',
    price: 8800,
    description: 'Swept dragon-wing energy blade stabilizers trailing incandescent fire.',
    previewColor: '#ef4444',
    accentColor: '#f97316',
    iconName: 'Flame',
    rarity: 'epic',
  },
  {
    id: 'attach_crest',
    name: 'Hologram Cyber Crest',
    category: 'attachment',
    price: 10500,
    description: 'A floating, rotating holographic neon insignia hovering above the paddle center.',
    previewColor: '#ec4899',
    accentColor: '#f472b6',
    iconName: 'Trophy',
    rarity: 'epic',
  },
  {
    id: 'attach_diamond_guards',
    name: 'Prismatic Diamond Fenders',
    category: 'attachment',
    price: 13500,
    description: 'Faceted crystalline corner bumpers reflecting sparkling prism light.',
    previewColor: '#a5f3fc',
    accentColor: '#38bdf8',
    iconName: 'Sparkles',
    rarity: 'legendary',
  },
  {
    id: 'attach_deflector_blades',
    name: 'Titanium Deflector Blades',
    category: 'attachment',
    price: 17000,
    description: 'Forward-angled heavy kinetic razor deflector blades on paddle tips.',
    previewColor: '#e2e8f0',
    accentColor: '#cbd5e1',
    iconName: 'Shield',
    rarity: 'legendary',
  },
  {
    id: 'attach_satellite_drones',
    name: 'Orbiting Micro Probes',
    category: 'attachment',
    price: 21000,
    description: 'Twin hovering mini sensor drones orbiting synchronously around paddle edges.',
    previewColor: '#10b981',
    accentColor: '#6ee7b7',
    iconName: 'Sparkles',
    rarity: 'legendary',
  },
  {
    id: 'attach_void_reaper',
    name: 'Void Scythe Blades',
    category: 'attachment',
    price: 29000,
    description: 'Menacing dark matter energy scythes extending from paddle wings.',
    previewColor: '#8b5cf6',
    accentColor: '#c084fc',
    iconName: 'Zap',
    rarity: 'mythic',
  },
  {
    id: 'attach_angelic_halos',
    name: 'Seraphim Solar Rings',
    category: 'attachment',
    price: 38000,
    description: 'Twin floating solar halo rings hovering over paddle wingtips emitting sacred rays.',
    previewColor: '#fde047',
    accentColor: '#ffffff',
    iconName: 'Sparkles',
    rarity: 'mythic',
  },
  {
    id: 'attach_champion_crown',
    name: 'Holographic Apex Crown',
    category: 'attachment',
    price: 55000,
    description: 'Floating shimmering golden royal apex crest fit for the true Arkanoid champion.',
    previewColor: '#eab308',
    accentColor: '#fde047',
    iconName: 'Trophy',
    rarity: 'mythic',
  },
  {
    id: 'attach_plasma_katanas',
    name: 'Twin Sheathed Plasma Katanas',
    category: 'attachment',
    price: 64000,
    description: 'Dual obsidian samurai blades sheathed diagonally across the paddle flanks.',
    previewColor: '#ef4444',
    accentColor: '#fbbf24',
    iconName: 'Zap',
    rarity: 'mythic',
  },
  {
    id: 'attach_phoenix_solar_crests',
    name: 'Twin Solar Phoenix Crests',
    category: 'attachment',
    price: 72000,
    description: 'Blazing phoenix wingtips flanking the chassis radiating solar prominence flares.',
    previewColor: '#f97316',
    accentColor: '#fde047',
    iconName: 'Flame',
    rarity: 'mythic',
  },
  {
    id: 'attach_quantum_drones',
    name: 'Tri-Orbital Quantum Nano-Drones',
    category: 'attachment',
    price: 88000,
    description: 'Three synchronized quantum sensor drones orbiting in geometric trinity formation.',
    previewColor: '#06b6d4',
    accentColor: '#a855f7',
    iconName: 'Sparkles',
    rarity: 'mythic',
  },
  {
    id: 'attach_laser_blade_projector',
    name: 'Forward Plasma Sabre Emitter',
    category: 'attachment',
    price: 110000,
    description: 'High-frequency plasma sabre emitter blade extending across the frontline.',
    previewColor: '#38bdf8',
    accentColor: '#ffffff',
    iconName: 'Zap',
    rarity: 'mythic',
  },
];

// 4. BALL STYLES - Kinetic Orbs, Stars & Projectiles
export const BALL_STYLES: StoreItem[] = [
  {
    id: 'ball_default',
    name: 'Neon Classic Orb',
    category: 'ball',
    price: 0,
    description: 'Classic high-density neon plasma sphere with light tail.',
    previewColor: '#ffffff',
    accentColor: '#38bdf8',
    rarity: 'common',
  },
  {
    id: 'ball_fire_meteor',
    name: 'Meteor Comet',
    category: 'ball',
    price: 450,
    description: 'Blazing orange fireball with persistent particle smoke trail.',
    previewColor: '#f97316',
    accentColor: '#ef4444',
    rarity: 'common',
  },
  {
    id: 'ball_golden_coin',
    name: 'SynthArk Arcade Token',
    category: 'ball',
    price: 1200,
    description: 'Spinning golden brass arcade coin with gleaming metallic dollar emboss.',
    previewColor: '#eab308',
    accentColor: '#fde047',
    rarity: 'rare',
  },
  {
    id: 'ball_toxic_acid',
    name: 'Toxic Acid Bio-Slime',
    category: 'ball',
    price: 1800,
    description: 'Bubbling radioactive lime sphere dripping acidic glowing droplets.',
    previewColor: '#84cc16',
    accentColor: '#bef264',
    rarity: 'rare',
  },
  {
    id: 'ball_shuriken',
    name: 'Cyber Shuriken Blade',
    category: 'ball',
    price: 2600,
    description: 'Rapidly spinning quad-point metallic neon razor throwing star.',
    previewColor: '#f43f5e',
    accentColor: '#fda4af',
    rarity: 'rare',
  },
  {
    id: 'ball_rainbow_trail',
    name: 'Hyper Rainbow Prism',
    category: 'ball',
    price: 3800,
    description: 'Cycles through full spectrum chromatic neon prism rainbow trails.',
    previewColor: '#ec4899',
    accentColor: '#06b6d4',
    rarity: 'rare',
  },
  {
    id: 'ball_cryo_frost',
    name: 'Cryo Crystal Shard',
    category: 'ball',
    price: 4800,
    description: 'Sub-zero frozen ice diamond with falling frost spark crystals.',
    previewColor: '#67e8f9',
    accentColor: '#a5f3fc',
    rarity: 'epic',
  },
  {
    id: 'ball_matrix_glitch',
    name: 'Matrix Code Cube',
    category: 'ball',
    price: 6000,
    description: 'Digital phosphor green cascading byte matrix cube trailing binary code.',
    previewColor: '#22c55e',
    accentColor: '#86efac',
    rarity: 'epic',
  },
  {
    id: 'ball_plasma_pulsar',
    name: 'Plasma Pulsar Core',
    category: 'ball',
    price: 7500,
    description: 'High-frequency pulsing magenta orb surrounded by orbital electron rings.',
    previewColor: '#ec4899',
    accentColor: '#8b5cf6',
    rarity: 'epic',
  },
  {
    id: 'ball_lightning_orb',
    name: 'Tesla Lightning Sphere',
    category: 'ball',
    price: 9200,
    description: 'Crackling ball lightning with erratic violet and electric blue spark forks.',
    previewColor: '#38bdf8',
    accentColor: '#c084fc',
    rarity: 'epic',
  },
  {
    id: 'ball_black_hole',
    name: 'Mini Singularity Core',
    category: 'ball',
    price: 14000,
    description: 'Dense pitch black event horizon orb ringed by an accretion disc of starlight.',
    previewColor: '#0f172a',
    accentColor: '#a855f7',
    rarity: 'legendary',
  },
  {
    id: 'ball_solar_flare',
    name: 'Solar Corona Fireball',
    category: 'ball',
    price: 18000,
    description: 'Blazing mini sun erupting with miniature solar flares and golden embers.',
    previewColor: '#eab308',
    accentColor: '#f97316',
    rarity: 'legendary',
  },
  {
    id: 'ball_diamond_facet',
    name: '24-Facet Brilliant Diamond',
    category: 'ball',
    price: 25000,
    description: 'Rotating brilliant-cut diamond casting razor sharp prismatic laser refractions.',
    previewColor: '#ffffff',
    accentColor: '#67e8f9',
    rarity: 'mythic',
  },
  {
    id: 'ball_dragon_eye',
    name: 'Ocular Dragon Iris',
    category: 'ball',
    price: 36000,
    description: 'Slitted golden reptilian eye that tracks brick clusters and emits smoke.',
    previewColor: '#ef4444',
    accentColor: '#eab308',
    rarity: 'mythic',
  },
  {
    id: 'ball_8bit_pac',
    name: '1980 Pixel Star',
    category: 'ball',
    price: 48000,
    description: 'Pixel-perfect retro yellow arcade star leaving sparkling 8-bit star dust.',
    previewColor: '#fde047',
    accentColor: '#f59e0b',
    rarity: 'mythic',
  },
];

// 5. PADDLE AURAS - High Intensity Underglow, Particle Fields & Ambient Effects
export const PADDLE_AURAS: StoreItem[] = [
  {
    id: 'aura_none',
    name: 'Stealth (No Aura)',
    category: 'aura',
    price: 0,
    description: 'Standard emission profile with no additional underglow luminescence.',
    previewColor: '#64748b',
    accentColor: '#94a3b8',
    iconName: 'Shield',
    rarity: 'common',
  },
  {
    id: 'aura_neon_pulse',
    name: 'Electric Cyan Underglow',
    category: 'aura',
    price: 600,
    description: 'Vibrant electric cyan neon glow pulsing beneath the paddle chassis.',
    previewColor: '#06b6d4',
    accentColor: '#22d3ee',
    iconName: 'Zap',
    rarity: 'common',
  },
  {
    id: 'aura_outrun_sunset',
    name: 'Sunset Magenta Radiance',
    category: 'aura',
    price: 1800,
    description: 'Warm gradient underglow spreading glowing magenta rays across the baseline.',
    previewColor: '#ec4899',
    accentColor: '#f43f5e',
    iconName: 'Flame',
    rarity: 'rare',
  },
  {
    id: 'aura_matrix_rain',
    name: 'Matrix Code Stream',
    category: 'aura',
    price: 3200,
    description: 'Cascading green digital binary particles hovering around the paddle.',
    previewColor: '#22c55e',
    accentColor: '#86efac',
    iconName: 'Zap',
    rarity: 'rare',
  },
  {
    id: 'aura_rainbow_cycle',
    name: 'Chromatic Spectrum Wave',
    category: 'aura',
    price: 5500,
    description: 'Continuous RGB rainbow wave shifting dynamically with every paddle stroke.',
    previewColor: '#f43f5e',
    accentColor: '#06b6d4',
    iconName: 'Sparkles',
    rarity: 'epic',
  },
  {
    id: 'aura_fire_inferno',
    name: 'Blazing Fire Embers',
    category: 'aura',
    price: 7800,
    description: 'Flickering thermal flame sparks and heat waves radiating from the chassis.',
    previewColor: '#f97316',
    accentColor: '#ef4444',
    iconName: 'Flame',
    rarity: 'epic',
  },
  {
    id: 'aura_cryo_mist',
    name: 'Sub-Zero Cryo Frost',
    category: 'aura',
    price: 9400,
    description: 'Freezing cryogenic fog spilling from under the chassis with ice crystals.',
    previewColor: '#67e8f9',
    accentColor: '#a5f3fc',
    iconName: 'Sparkles',
    rarity: 'epic',
  },
  {
    id: 'aura_tesla_lightning',
    name: 'Tesla Electric Arc Field',
    category: 'aura',
    price: 12000,
    description: 'Crackling electrical lightning arcs encircling the paddle boundary.',
    previewColor: '#38bdf8',
    accentColor: '#93c5fd',
    iconName: 'Zap',
    rarity: 'legendary',
  },
  {
    id: 'aura_void_singularity',
    name: 'Void Singularity Swirl',
    category: 'aura',
    price: 19000,
    description: 'Gravitational purple event horizon with orbiting cosmic stardust.',
    previewColor: '#8b5cf6',
    accentColor: '#c084fc',
    iconName: 'Sparkles',
    rarity: 'legendary',
  },
  {
    id: 'aura_sakura_drift',
    name: 'Cherry Blossom Petals',
    category: 'aura',
    price: 24000,
    description: 'Ethereal glowing pink sakura petals floating gently around the paddle.',
    previewColor: '#f472b6',
    accentColor: '#fbcfe8',
    iconName: 'Sparkles',
    rarity: 'legendary',
  },
  {
    id: 'aura_solar_corona',
    name: 'Thermonuclear Solar Corona',
    category: 'aura',
    price: 32000,
    description: 'Blinding golden solar prominence flares erupting from beneath the paddle.',
    previewColor: '#eab308',
    accentColor: '#fde047',
    iconName: 'Flame',
    rarity: 'mythic',
  },
  {
    id: 'aura_champion_glory',
    name: '24K Champion Apex Radiance',
    category: 'aura',
    price: 65000,
    description: 'Golden halo crown beams and shimmering prestige champion sparkles.',
    previewColor: '#eab308',
    accentColor: '#ffffff',
    iconName: 'Trophy',
    rarity: 'mythic',
  },
  {
    id: 'aura_phoenix_fire',
    name: 'Solar Phoenix Flame Aura',
    category: 'aura',
    price: 75000,
    description: 'Surging incandescent solar fire plumes and rising thermal ember particles.',
    previewColor: '#f97316',
    accentColor: '#ef4444',
    iconName: 'Flame',
    rarity: 'mythic',
  },
  {
    id: 'aura_cyber_lightning',
    name: 'High-Voltage Electric Storm',
    category: 'aura',
    price: 85000,
    description: 'Violent continuous electric arc discharges wrapping around the entire chassis.',
    previewColor: '#38bdf8',
    accentColor: '#93c5fd',
    iconName: 'Zap',
    rarity: 'mythic',
  },
  {
    id: 'aura_cosmic_stardust',
    name: 'Prismatic Stardust Nebula',
    category: 'aura',
    price: 98000,
    description: 'Rotating multi-colored stardust ring emitting sparkling celestial micro-stars.',
    previewColor: '#ec4899',
    accentColor: '#67e8f9',
    iconName: 'Sparkles',
    rarity: 'mythic',
  },
  {
    id: 'aura_matrix_cascade',
    name: 'Digital Matrix Rain Code',
    category: 'aura',
    price: 125000,
    description: 'Cascading green digital glyph streams and phosphor code rain trailing underneath.',
    previewColor: '#22c55e',
    accentColor: '#4ade80',
    iconName: 'Zap',
    rarity: 'mythic',
  },
];

// 6. THEME PALETTES
export const THEME_PALETTES: StoreItem[] = [
  {
    id: 'theme_synth84',
    name: 'Synthwave 1984',
    category: 'palette',
    price: 0,
    description: 'Default neon magenta, cyan, and deep purple wireframe grid atmosphere.',
    previewColor: '#0f051d',
    accentColor: '#ec4899',
    rarity: 'common',
  },
  {
    id: 'theme_cyberpunk',
    name: 'Night City Matrix',
    category: 'palette',
    price: 800,
    description: 'Acid neon yellow, dark teal, and electric cyan dystopian contrast.',
    previewColor: '#09151c',
    accentColor: '#facc15',
    rarity: 'common',
  },
  {
    id: 'theme_tokyo_neon',
    name: 'Neo Tokyo Red Light',
    category: 'palette',
    price: 2400,
    description: 'Vibrant neon crimson, warm amber, and deep midnight black alleys.',
    previewColor: '#1a050d',
    accentColor: '#f43f5e',
    rarity: 'rare',
  },
  {
    id: 'theme_emerald_matrix',
    name: 'Phosphor Green Terminal',
    category: 'palette',
    price: 4500,
    description: 'Vintage 1982 green phosphor monochrome mainframe terminal.',
    previewColor: '#04180d',
    accentColor: '#22c55e',
    rarity: 'rare',
  },
  {
    id: 'theme_cotton_candy',
    name: 'Pastel Dreamscape',
    category: 'palette',
    price: 6800,
    description: 'Soft cotton candy mint, lavender, and peach dreamy retro aesthetic.',
    previewColor: '#160d21',
    accentColor: '#f472b6',
    rarity: 'epic',
  },
  {
    id: 'theme_glacier_ice',
    name: 'Cryo Glacier Blue',
    category: 'palette',
    price: 8400,
    description: 'Arctic permafrost blue with crystalline frost background grid.',
    previewColor: '#03131e',
    accentColor: '#38bdf8',
    rarity: 'epic',
  },
  {
    id: 'theme_hotline',
    name: 'Miami Sunset Hotline',
    category: 'palette',
    price: 10500,
    description: 'Vibrant hot pink, turquoise, and pastel orange arcade neon vibes.',
    previewColor: '#1a0b18',
    accentColor: '#06b6d4',
    rarity: 'legendary',
  },
  {
    id: 'theme_deep_void',
    name: 'Deep Void Ultraviolet',
    category: 'palette',
    price: 15000,
    description: 'Abyssal ultraviolet space with glowing violet distant nebulae.',
    previewColor: '#130424',
    accentColor: '#a855f7',
    rarity: 'legendary',
  },
  {
    id: 'theme_blood_eclipse',
    name: 'Crimson Blood Eclipse',
    category: 'palette',
    price: 19500,
    description: 'Ominous deep burgundy, ruby red, and fiery ember ash backdrop.',
    previewColor: '#1c0408',
    accentColor: '#ef4444',
    rarity: 'legendary',
  },
  {
    id: 'theme_gold_royale',
    name: 'Monaco Gold Royale',
    category: 'palette',
    price: 28000,
    description: 'Luxurious black velvet and champagne 24K gold borders.',
    previewColor: '#141005',
    accentColor: '#eab308',
    rarity: 'mythic',
  },
  {
    id: 'theme_holographic_chrome',
    name: 'Holographic Platinum Chrome',
    category: 'palette',
    price: 45000,
    description: 'Titanium silver mirror canvas with chromatic dispersion rainbow flares.',
    previewColor: '#0f172a',
    accentColor: '#e2e8f0',
    rarity: 'mythic',
  },
];

// 7. SOUND PACKS
export const SOUND_PACKS: StoreItem[] = [
  {
    id: 'sound_synthwave',
    name: 'FM Synthwave 80s',
    category: 'sound',
    price: 0,
    description: 'Warm analog sawtooth bass, lush pad chords, and resonant filters.',
    previewColor: '#06b6d4',
    accentColor: '#ec4899',
    rarity: 'common',
  },
  {
    id: 'sound_chiptune',
    name: '8-Bit NES Chiptune',
    category: 'sound',
    price: 1200,
    description: 'Square wave bleeps, triangle wave bass, and authentic NES noise bursts.',
    previewColor: '#22c55e',
    accentColor: '#4ade80',
    rarity: 'rare',
  },
  {
    id: 'sound_arcade_retro',
    name: 'Classic Arcade Bell',
    category: 'sound',
    price: 2000,
    description: 'Snappy metallic solenoid thuds, chime bells, and arcade mechanical clicks.',
    previewColor: '#eab308',
    accentColor: '#fbbf24',
    rarity: 'rare',
  },
  {
    id: 'sound_vaporwave',
    name: 'Vaporwave DX7 Lo-Fi',
    category: 'sound',
    price: 3200,
    description: 'Dreamy chorus electric piano chords, mellow retro tape delay tones.',
    previewColor: '#a855f7',
    accentColor: '#f472b6',
    rarity: 'rare',
  },
  {
    id: 'sound_laser_space',
    name: 'Space Invader Laser',
    category: 'sound',
    price: 5000,
    description: 'Pew-pew analog synth oscillators and extraterrestrial UFO warning sirens.',
    previewColor: '#06b6d4',
    accentColor: '#38bdf8',
    rarity: 'epic',
  },
  {
    id: 'sound_crystal_ambient',
    name: 'Crystal Ambient Bells',
    category: 'sound',
    price: 6800,
    description: 'Pristine glass chimes, ethereal resonance, and harp harmonics.',
    previewColor: '#67e8f9',
    accentColor: '#a5f3fc',
    rarity: 'epic',
  },
  {
    id: 'sound_heavy',
    name: 'Heavy Cyber Bass',
    category: 'sound',
    price: 8500,
    description: 'Distorted punchy sub kicks, heavy metallic clangs, and bass growls.',
    previewColor: '#ef4444',
    accentColor: '#f97316',
    rarity: 'epic',
  },
  {
    id: 'sound_super_arcade',
    name: '16-Bit Super Arcade',
    category: 'sound',
    price: 14000,
    description: 'Rich FM synth brass stabs, slap bass, and snappy drums.',
    previewColor: '#f59e0b',
    accentColor: '#fcd34d',
    rarity: 'legendary',
  },
  {
    id: 'sound_dark_synth',
    name: 'Cyberpunk Darksynth',
    category: 'sound',
    price: 25000,
    description: 'Menacing distorted saw waves, industrial percussion, and deep sub rumbles.',
    previewColor: '#7c3aed',
    accentColor: '#a78bfa',
    rarity: 'mythic',
  },
];

/**
 * Renders any paddle with its customized Shape, Skin, Attachment, and Aura.
 * Used universally across Singleplayer GameCanvas, Multiplayer CoopGameView, and the Armory Store Preview!
 */
export function renderCustomPaddle(
  ctx: CanvasRenderingContext2D,
  paddle: { x: number; y: number; width: number; height: number; isLaserActive?: boolean; isStickyActive?: boolean },
  skinId: string = 'skin_default',
  shapeId: string = 'shape_classic_capsule',
  attachmentId: string = 'attach_none',
  auraId: string = 'aura_none',
  isP2: boolean = false,
  timeMs: number = Date.now()
) {
  const { x, y, width: w, height: h } = paddle;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const halfW = w / 2;
  const halfH = h / 2;

  // Resolve Skin Item
  const skin = PADDLE_SKINS.find((s) => s.id === skinId) || PADDLE_SKINS[0];
  const primaryColor = isP2 ? '#ec4899' : skin.previewColor || '#06b6d4';
  const secondaryColor = isP2 ? '#f472b6' : skin.accentColor || '#38bdf8';

  // 1. RENDER UNDERGLOW AURA
  const aura = PADDLE_AURAS.find((a) => a.id === auraId);
  if (aura && aura.id !== 'aura_none') {
    ctx.save();
    const auraColor = aura.previewColor || primaryColor;
    const pulse = Math.sin(timeMs * 0.005) * 4;

    const underglow = ctx.createRadialGradient(cx, y + h, 4, cx, y + h + 10, halfW + 18 + pulse);
    underglow.addColorStop(0, auraColor);
    underglow.addColorStop(0.5, aura.accentColor || 'transparent');
    underglow.addColorStop(1, 'transparent');

    ctx.fillStyle = underglow;
    ctx.beginPath();
    ctx.ellipse(cx, y + h + 6, halfW + 16 + pulse, 14 + pulse * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Extra particle aura beams for high tier
    if (aura.id === 'aura_solar_corona' || aura.id === 'aura_champion_glory' || aura.id === 'aura_phoenix_fire') {
      for (let i = -3; i <= 3; i++) {
        const rayX = cx + (i * halfW) / 3.5;
        const rayH = 14 + Math.sin(timeMs * 0.008 + i) * 6;
        ctx.strokeStyle = aura.accentColor || '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(rayX, y + h);
        ctx.lineTo(rayX, y + h + rayH);
        ctx.stroke();
      }
    } else if (aura.id === 'aura_tesla_lightning' || aura.id === 'aura_cyber_lightning') {
      ctx.strokeStyle = aura.id === 'aura_cyber_lightning' ? '#38bdf8' : '#93c5fd';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, cy);
      ctx.lineTo(x + w * 0.25, y + h + 8);
      ctx.lineTo(cx, y + h + 3);
      ctx.lineTo(x + w * 0.75, y + h + 9);
      ctx.lineTo(x + w, cy);
      ctx.stroke();
    } else if (aura.id === 'aura_matrix_cascade') {
      ctx.fillStyle = '#22c55e';
      for (let i = 0; i < 5; i++) {
        const rx = x + (i * w) / 4;
        const ry = y + h + ((timeMs * 0.05 + i * 8) % 18);
        ctx.fillRect(rx, ry, 2, 4);
      }
    } else if (aura.id === 'aura_cosmic_stardust') {
      for (let i = 0; i < 4; i++) {
        const starAng = timeMs * 0.003 + (i * Math.PI) / 2;
        const sx = cx + Math.cos(starAng) * (halfW + 8);
        const sy = cy + Math.sin(starAng) * 10;
        ctx.fillStyle = i % 2 === 0 ? '#ec4899' : '#67e8f9';
        ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
      }
    }
    ctx.restore();
  }

  // 2. RENDER PADDLE CHASSIS GEOMETRY (BY SHAPE ID)
  ctx.save();
  ctx.shadowColor = secondaryColor;
  ctx.shadowBlur = 12;

  // Build chassis path based on selected shape
  ctx.beginPath();
  switch (shapeId) {
    case 'shape_cyber_beveled': {
      // Hexagonal beveled stealth wedge
      const chamfer = 6;
      ctx.moveTo(x + chamfer, y);
      ctx.lineTo(x + w - chamfer, y);
      ctx.lineTo(x + w, y + chamfer);
      ctx.lineTo(x + w - chamfer, y + h);
      ctx.lineTo(x + chamfer, y + h);
      ctx.lineTo(x, y + chamfer);
      ctx.closePath();
      break;
    }
    case 'shape_aerofoil_wedge': {
      // Supersonic swept delta wing profile
      ctx.moveTo(x + w * 0.15, y);
      ctx.lineTo(x + w * 0.85, y);
      ctx.lineTo(x + w, y + h * 0.7);
      ctx.lineTo(x + w * 0.9, y + h);
      ctx.lineTo(x + w * 0.1, y + h);
      ctx.lineTo(x, y + h * 0.7);
      ctx.closePath();
      break;
    }
    case 'shape_twin_hull': {
      // Twin hull catamaran (two outrigger hulls with glowing center bridge)
      const hullW = w * 0.28;
      // Left hull
      ctx.roundRect(x, y, hullW, h, 4);
      // Right hull
      ctx.roundRect(x + w - hullW, y, hullW, h, 4);
      // Center connecting bridge
      ctx.roundRect(x + hullW - 2, y + h * 0.35, w - hullW * 2 + 4, h * 0.35, 2);
      break;
    }
    case 'shape_curved_crescent': {
      // Plasma crescent forward bow
      ctx.moveTo(x, y + h * 0.7);
      ctx.quadraticCurveTo(cx, y - 2, x + w, y + h * 0.7);
      ctx.lineTo(x + w - 4, y + h);
      ctx.quadraticCurveTo(cx, y + h * 0.4, x + 4, y + h);
      ctx.closePath();
      break;
    }
    case 'shape_heavy_bastion': {
      // Industrial armored bastion ingot with corner bumper notches
      ctx.roundRect(x, y, w, h, 2);
      break;
    }
    case 'shape_diamond_faceted': {
      // Prismatic diamond facet
      ctx.moveTo(cx, y);
      ctx.lineTo(x + w, cy);
      ctx.lineTo(cx, y + h);
      ctx.lineTo(x, cy);
      ctx.closePath();
      break;
    }
    case 'shape_apex_arrow': {
      // Vector forward apex arrow chevron
      ctx.moveTo(cx, y - 2);
      ctx.lineTo(x + w, y + h * 0.5);
      ctx.lineTo(x + w - 8, y + h);
      ctx.lineTo(cx, y + h * 0.6);
      ctx.lineTo(x + 8, y + h);
      ctx.lineTo(x, y + h * 0.5);
      ctx.closePath();
      break;
    }
    case 'shape_arc_reactor': {
      // Toroid fusion reactor chassis
      ctx.roundRect(x, y + h * 0.25, w, h * 0.5, 4);
      break;
    }
    case 'shape_retro_blocky': {
      // 1984 stepped 8-bit arcade chunky notches
      const step = 4;
      ctx.moveTo(x + step, y);
      ctx.lineTo(x + w - step, y);
      ctx.lineTo(x + w - step, y + step);
      ctx.lineTo(x + w, y + step);
      ctx.lineTo(x + w, y + h - step);
      ctx.lineTo(x + w - step, y + h - step);
      ctx.lineTo(x + w - step, y + h);
      ctx.lineTo(x + step, y + h);
      ctx.lineTo(x + step, y + h - step);
      ctx.lineTo(x, y + h - step);
      ctx.lineTo(x, y + step);
      ctx.lineTo(x + step, y + step);
      ctx.closePath();
      break;
    }
    case 'shape_katana_blade': {
      // Sleek razor curved blade
      ctx.moveTo(x, y + h * 0.4);
      ctx.quadraticCurveTo(cx, y - 4, x + w, y + h * 0.4);
      ctx.lineTo(x + w - 4, y + h);
      ctx.lineTo(x + 4, y + h);
      ctx.closePath();
      break;
    }
    case 'shape_phoenix_wings': {
      // Phoenix feather glider with swept wingtips
      ctx.moveTo(cx, y);
      ctx.lineTo(x + w, y - 4);
      ctx.lineTo(x + w - 6, y + h);
      ctx.lineTo(cx, y + h * 0.7);
      ctx.lineTo(x + 6, y + h);
      ctx.lineTo(x, y - 4);
      ctx.closePath();
      break;
    }
    case 'shape_quantum_hyperion': {
      // Triangular ion wedge
      ctx.moveTo(cx, y - 5);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + w * 0.7, y + h * 0.75);
      ctx.lineTo(x + w * 0.3, y + h * 0.75);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      break;
    }
    case 'shape_cyber_mech': {
      // Reinforced exo armor chassis with vents
      ctx.roundRect(x, y, w, h, 3);
      break;
    }
    case 'shape_synthwave_cruiser': {
      // Wedge racer profile with hood scoop
      ctx.moveTo(x + 6, y);
      ctx.lineTo(x + w - 6, y);
      ctx.lineTo(x + w, y + h * 0.6);
      ctx.lineTo(x + w - 4, y + h);
      ctx.lineTo(x + 4, y + h);
      ctx.lineTo(x, y + h * 0.6);
      ctx.closePath();
      break;
    }
    case 'shape_singularity_rift': {
      // Dual split floating core
      const coreW = w * 0.36;
      ctx.roundRect(x, y, coreW, h, 4);
      ctx.roundRect(x + w - coreW, y, coreW, h, 4);
      break;
    }
    case 'shape_classic_capsule':
    default: {
      // Smooth capsule rounded pill
      ctx.roundRect(x, y, w, h, h / 2);
      break;
    }
  }

  // Base Gradient Fill
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.2, primaryColor);
  grad.addColorStop(0.85, secondaryColor);
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fill();

  // Pattern overlays for skins
  if (skin.patternType === 'carbon') {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 1.5;
    for (let px = x; px < x + w; px += 6) {
      ctx.beginPath();
      ctx.moveTo(px, y);
      ctx.lineTo(px + 4, y + h);
      ctx.stroke();
    }
  } else if (skin.patternType === 'circuit') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, cy);
    ctx.lineTo(x + w * 0.4, cy);
    ctx.lineTo(x + w * 0.5, y + 2);
    ctx.lineTo(x + w * 0.8, y + 2);
    ctx.stroke();
  } else if (skin.patternType === 'hex') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;
    for (let hx = x + 10; hx < x + w - 10; hx += 14) {
      ctx.strokeRect(hx, y + 2, 8, h - 4);
    }
  } else if (skin.patternType === 'gold') {
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Chassis Border Stroke
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Arc reactor central glowing loop
  if (shapeId === 'shape_arc_reactor') {
    ctx.save();
    ctx.fillStyle = secondaryColor;
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Laser cannons / Sticky active glow effects
  if (paddle.isLaserActive) {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x + 2, y - 6, 6, 8);
    ctx.fillRect(x + w - 8, y - 6, 6, 8);
    ctx.strokeStyle = '#fca5a5';
    ctx.strokeRect(x + 2, y - 6, 6, 8);
    ctx.strokeRect(x + w - 8, y - 6, 6, 8);
  }

  ctx.restore();

  // 3. RENDER PADDLE ATTACHMENTS (Mounted Hardware, Wings & Drones)
  const attach = PADDLE_ATTACHMENTS.find((a) => a.id === attachmentId);
  if (attach && attach.id !== 'attach_none') {
    ctx.save();
    const aCol = attach.accentColor || secondaryColor;
    ctx.fillStyle = attach.previewColor || primaryColor;
    ctx.strokeStyle = aCol;
    ctx.shadowColor = aCol;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 1.5;

    switch (attach.id) {
      case 'attach_spikes': {
        // Flank spikes
        ctx.beginPath();
        ctx.moveTo(x - 6, cy);
        ctx.lineTo(x, y + 2);
        ctx.lineTo(x, y + h - 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x + w + 6, cy);
        ctx.lineTo(x + w, y + 2);
        ctx.lineTo(x + w, y + h - 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'attach_wings':
      case 'attach_dragon_wings': {
        // Swept Aerofoil Fins
        ctx.beginPath();
        ctx.moveTo(x, y + 2);
        ctx.lineTo(x - 12, y - 4);
        ctx.lineTo(x - 4, y + h + 2);
        ctx.lineTo(x, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x + w, y + 2);
        ctx.lineTo(x + w + 12, y - 4);
        ctx.lineTo(x + w + 4, y + h + 2);
        ctx.lineTo(x + w, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'attach_hyper_spoiler': {
        // Rear Carbon Spoiler
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x + 8, y + h + 2, w - 16, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(x + 12, y + h + 4, w - 24, 2);
        break;
      }
      case 'attach_thrusters': {
        // Dual Rocket Cones
        const flamePulse = Math.sin(timeMs * 0.02) * 4;
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(x + w * 0.25 - 4, y + h);
        ctx.lineTo(x + w * 0.25 + 4, y + h);
        ctx.lineTo(x + w * 0.25, y + h + 8 + flamePulse);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(x + w * 0.75 - 4, y + h);
        ctx.lineTo(x + w * 0.75 + 4, y + h);
        ctx.lineTo(x + w * 0.75, y + h + 8 + flamePulse);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'attach_gauss_cannons': {
        // Dual Railgun Barrels
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x + 6, y - 8, 4, 10);
        ctx.fillRect(x + w - 10, y - 8, 4, 10);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x + 7, y - 9, 2, 2);
        ctx.fillRect(x + w - 9, y - 9, 2, 2);
        break;
      }
      case 'attach_antenna': {
        // Tesla Electrodes
        ctx.strokeStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(x + 4, y);
        ctx.lineTo(x + 4, y - 8);
        ctx.moveTo(x + w - 4, y);
        ctx.lineTo(x + w - 4, y - 8);
        ctx.stroke();
        ctx.fillStyle = '#93c5fd';
        ctx.beginPath();
        ctx.arc(x + 4, y - 9, 2.5, 0, Math.PI * 2);
        ctx.arc(x + w - 4, y - 9, 2.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'attach_crest': {
        // Rotating Holographic Insignia
        const rot = timeMs * 0.003;
        ctx.save();
        ctx.translate(cx, y - 10);
        ctx.rotate(rot);
        ctx.strokeStyle = '#ec4899';
        ctx.strokeRect(-5, -5, 10, 10);
        ctx.restore();
        break;
      }
      case 'attach_champion_crown':
      case 'attach_angelic_halos': {
        // Apex Champion Golden Crown
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.moveTo(cx - 10, y - 3);
        ctx.lineTo(cx - 12, y - 11);
        ctx.lineTo(cx - 5, y - 7);
        ctx.lineTo(cx, y - 14);
        ctx.lineTo(cx + 5, y - 7);
        ctx.lineTo(cx + 12, y - 11);
        ctx.lineTo(cx + 10, y - 3);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.stroke();
        break;
      }
      case 'attach_satellite_drones': {
        // Orbiting micro sensor probes
        const dAngle = timeMs * 0.004;
        const dX1 = x - 10 + Math.cos(dAngle) * 5;
        const dY1 = cy + Math.sin(dAngle) * 8;
        const dX2 = x + w + 10 + Math.cos(dAngle + Math.PI) * 5;
        const dY2 = cy + Math.sin(dAngle + Math.PI) * 8;

        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(dX1, dY1, 3.5, 0, Math.PI * 2);
        ctx.arc(dX2, dY2, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#6ee7b7';
        ctx.stroke();
        break;
      }
      case 'attach_plasma_katanas': {
        // Dual Sheathed Katanas
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x - 4, y + h + 2);
        ctx.lineTo(x + 12, y - 6);
        ctx.moveTo(x + w + 4, y + h + 2);
        ctx.lineTo(x + w - 12, y - 6);
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(x - 5, y + h, 3, 3);
        ctx.fillRect(x + w + 2, y + h, 3, 3);
        break;
      }
      case 'attach_phoenix_solar_crests': {
        // Phoenix feather wingtips
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 14, y - 6);
        ctx.lineTo(x - 6, y + h + 4);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + w, y);
        ctx.lineTo(x + w + 14, y - 6);
        ctx.lineTo(x + w + 6, y + h + 4);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'attach_quantum_drones': {
        // Tri-orbital quantum drones
        for (let i = 0; i < 3; i++) {
          const droneAngle = timeMs * 0.005 + (i * Math.PI * 2) / 3;
          const qx = cx + Math.cos(droneAngle) * (halfW + 14);
          const qy = cy + Math.sin(droneAngle) * 12;
          ctx.fillStyle = '#06b6d4';
          ctx.beginPath();
          ctx.arc(qx, qy, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#a855f7';
          ctx.stroke();
        }
        break;
      }
      case 'attach_laser_blade_projector': {
        // Forward plasma sabre emitter
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + 4, y - 2);
        ctx.lineTo(x + w - 4, y - 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
        break;
      }
    }
    ctx.restore();
  }
}
