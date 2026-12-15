/**
 * Catálogo maestro de 25 Poderes Anime 3D (Rimuru + Three.js + Audios Reales Japoneses)
 *  - 19 Alertas Principales: Megumin (Full Chant + Rápida), Shadow, Arise,
 *    SAO Alicization (Eugeo & Kirito: Enhance Armament + Release Recollection),
 *    Rimuru Tempest (Megiddo + Beelzebuth), Date A Live (9 Espíritus / Ángeles).
 *  - 6 Recompensas por Puntos de Visualización / Chat (Hollow Purple, Malevolent Shrine,
 *    Bankai, Kamehameha, Thunderclap & Flash, Za Warudo) — conservadas y 100% configurables.
 *  - Motor multiplataforma (Twitch, YouTube, Facebook, TikTok Live) + URL compacta OBS.
 */

export const STORAGE_KEY_POWERS = 'rolero_anime_powers_v4';

export const POWER_CATEGORIES = [
  { id: 'core', label: '⭐ Principales (Megumin • Shadow • Arise)' },
  { id: 'sao', label: '⚔️ SAO: Alicization (Eugeo & Kirito)' },
  { id: 'rimuru', label: '💧 Rimuru Tempest (Tensura)' },
  { id: 'dal', label: '🕰️ Date A Live (Todos los Espíritus)' },
  { id: 'legends', label: '🌟 Leyendas Anime (Naruto • AoT • Fate • One Piece • Overlord)' },
  { id: 'rewards', label: '🎁 Clásicos de Puntos (JJK • Bleach • DB • DS • JoJo)' },
];

const ALL_PLATS = { twitch: true, youtube: true, facebook: true, tiktok: true };

export const ANIME_POWERS = [
  // ═══════════════════════════════════════════════════════════════════════════
  // 1. PRINCIPALES (Megumin Full Chant, Megumin Rápida, Shadow, Arise)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'megumin_full',
    category: 'core',
    name: 'EXPLOSION!! (FULL CHANT)',
    jpName: '我が名はめぐみん！エクスプロージョン！！',
    chantJp: '我が名はめぐみん！紅魔族随一の魔法の使い手…',
    chantEs: 'ENCANTAMIENTO COMPLETO • MAGIA DE EXPLOSIÓN',
    originNote: 'Círculo mágico colosal bajo Rimuru y en el cielo + explosión termonuclear',
    anime: 'KonoSuba',
    character: 'Megumin (Encantamiento Completo)',
    icon: '💥',
    sfxUrl: '/sfx/megumin_full_chant.mp3',
    durationMs: 24900,
    boomT: 20.25,
    climaxT: 17.4,
    priority: 120,
    btnGradient: 'linear-gradient(135deg, #991B1B 0%, #DC2626 48%, #F59E0B 100%)',
    accentHex: '#F97316',
    rimuruMeltsAfter: true,
    defaultRule: {
      enabled: true,
      triggerRaid: true,
      minRaiders: 10,
      triggerBits: true,
      minBits: 50000,
      triggerDonation: true,
      minDonation: 500,
      triggerGiftSub: true,
      minGiftSubs: 50,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!meguminfull',
      customRewardId: '58f9718e-418f-47ed-bed3-f250b93a88d0',
      cooldownSec: 120,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'WAGA NA WA MEGUMIN • 50,000 BITS',
      name: 'ArchWizard_Megumin',
      subtitle: '¡Encantamiento completo! 我が名はめぐみん… エクスプロージョン！！ 💥',
    },
  },
  {
    id: 'explosion',
    category: 'core',
    name: 'EXPLOSION!!',
    jpName: 'エクスプロージョン！！',
    chantJp: '永劫の鉄槌は、我が許に下れ…',
    chantEs: 'MAGIA SUPREMA DE EXPLOSIÓN (RÁPIDA)',
    originNote: 'Círculo carmesí girando bajo y sobre Rimuru + detonación rápida',
    anime: 'KonoSuba',
    character: 'Megumin (Rápida)',
    icon: '🔥',
    sfxUrl: '/sfx/megumin_explosion.mp3',
    durationMs: 12100,
    boomT: 7.45,
    climaxT: 4.75,
    priority: 110,
    btnGradient: 'linear-gradient(135deg, #DC2626 0%, #EA580C 58%, #F59E0B 100%)',
    accentHex: '#FB923C',
    rimuruMeltsAfter: true,
    defaultRule: {
      enabled: true,
      triggerRaid: true,
      minRaiders: 1,
      triggerBits: true,
      minBits: 35000,
      triggerDonation: true,
      minDonation: 350,
      triggerGiftSub: false,
      minGiftSubs: 35,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!explosion',
      customRewardId: '1badeb22-23df-42a4-b9d7-37444e12f87a',
      cooldownSec: 90,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'RAID EXPLOSIVO • 150 RAIDERS',
      name: 'CrimsonMage_K',
      subtitle: '¡150 raiders invaden con magia de explosión! エクスプロージョン！！',
    },
  },
  {
    id: 'atomic',
    category: 'core',
    name: 'I AM ATOMIC',
    jpName: 'アイ・アム・アトミック',
    chantJp: 'アイ・アム・アトミック',
    chantEs: 'EL PODER DE LAS SOMBRAS',
    originNote: 'Jaula de energía implosiona al núcleo -> destello blanco-morado-blanco total',
    anime: 'The Eminence in Shadow',
    character: 'Shadow',
    icon: '⚛️',
    sfxUrl: '/sfx/shadow_atomic.mp3',
    durationMs: 11900,
    boomT: 7.45,
    climaxT: 3.65,
    priority: 105,
    btnGradient: 'linear-gradient(135deg, #3B0764 0%, #7C3AED 58%, #0284C7 100%)',
    accentHex: '#A855F7',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 50,
      triggerBits: true,
      minBits: 25000,
      triggerDonation: true,
      minDonation: 250,
      triggerGiftSub: true,
      minGiftSubs: 25,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!atomic',
      customRewardId: 'c6471c29-3169-4482-9c69-34e3d2aaad2b',
      cooldownSec: 90,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'I AM ATOMIC • 25,000 BITS',
      name: 'ShadowGarden_Cid',
      subtitle: '¡25,000 BITS! Destello atómico blanco y morado sobre todo el directo ⚛️',
    },
  },
  {
    id: 'arise',
    category: 'core',
    name: 'ARISE.',
    jpName: '起きろ',
    chantJp: '影の君主の命令…',
    chantEs: 'EXTRACCIÓN DE SOMBRAS • MONARCA',
    originNote: 'Pilares y niebla de sombras azul neón ascendiendo desde el suelo',
    anime: 'Solo Leveling',
    character: 'Sung Jin-Woo',
    icon: '🌌',
    sfxUrl: '/sfx/sl_arise.mp3',
    durationMs: 5400,
    boomT: 1.55,
    climaxT: 0.75,
    priority: 72,
    btnGradient: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 55%, #6366F1 100%)',
    accentHex: '#38BDF8',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 5,
      triggerBits: true,
      minBits: 1000,
      triggerDonation: true,
      minDonation: 10,
      triggerGiftSub: true,
      minGiftSubs: 5,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!arise',
      customRewardId: '9a7b5388-cf32-4d29-b63c-42ec441ef753',
      cooldownSec: 45,
      modOnly: false,
    },
    testSample: {
      platform: 'TikTok',
      badge: 'ARISE • 1,000 MONEDAS TIKTOK',
      name: 'ShadowMonarch_SJW',
      subtitle: '¡Levántate! Las sombras azules ascienden desde el abismo 🌌',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. SWORD ART ONLINE: ALICIZATION (Eugeo & Kirito — Enhance + Release)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'enhance_armament',
    category: 'sao',
    name: 'ENHANCE ARMAMENT!',
    jpName: 'エンハンス・アーマメント！！',
    chantJp: 'システムコール・エンハンス・アーマメント',
    chantEs: 'EUGEO • ESPADA DE LA ROSA AZUL',
    originNote: 'Estocada al suelo (parte inferior) -> escarcha y cristales brotan hacia arriba',
    anime: 'SAO: Alicization',
    character: 'Eugeo (Blue Rose Sword)',
    icon: '❄️',
    sfxUrl: '/sfx/sao_enhance_armament.mp3',
    durationMs: 8000,
    boomT: 4.15,
    climaxT: 2.25,
    priority: 82,
    btnGradient: 'linear-gradient(135deg, #0369A1 0%, #0EA5E9 55%, #67E8F9 100%)',
    accentHex: '#38BDF8',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 15,
      triggerBits: true,
      minBits: 3000,
      triggerDonation: true,
      minDonation: 30,
      triggerGiftSub: true,
      minGiftSubs: 8,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!eugeo',
      customRewardId: 'e4422431-faf6-488c-9677-f7d38a6717e9',
      cooldownSec: 45,
      modOnly: false,
    },
    testSample: {
      platform: 'YouTube',
      badge: 'EUGEO ENHANCE • $30 SUPERCHAT',
      name: 'Eugeo_BlueRose',
      subtitle: '¡La Espada de la Rosa Azul congela el suelo desde abajo hacia toda la pantalla! ❄️',
    },
  },
  {
    id: 'eugeo_release',
    category: 'sao',
    name: 'RELEASE RECOLLECTION! (EUGEO)',
    jpName: 'リリース・リコレクション！（青薔薇の剣）',
    chantJp: '咲け… 青薔薇！リリース・リコレクション！！',
    chantEs: 'FLORECIMIENTO DE LA ROSA AZUL • HIELO ABSOLUTO',
    originNote: 'Rosa azul gigante brota desde el suelo + espinas heladas trepan toda la pantalla',
    anime: 'SAO: Alicization',
    character: 'Eugeo (Release Recollection)',
    icon: '🌹',
    sfxUrl: '/sfx/sao_eugeo_release.mp3',
    durationMs: 12400,
    boomT: 4.0,
    climaxT: 1.8,
    priority: 92,
    btnGradient: 'linear-gradient(135deg, #0C4A6E 0%, #0284C7 50%, #BAE6FD 100%)',
    accentHex: '#7DD3FC',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 25,
      triggerBits: true,
      minBits: 8000,
      triggerDonation: true,
      minDonation: 80,
      triggerGiftSub: true,
      minGiftSubs: 12,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!bluerose',
      customRewardId: '7e1f462f-aebc-47be-aefe-46a1008c0901',
      cooldownSec: 60,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'EUGEO RELEASE RECOLLECTION • 8,000 BITS',
      name: 'Integrity_Eugeo',
      subtitle: '¡Florece, Rosa Azul! Enredaderas de hielo cristalino invaden la pantalla 🌹❄️',
    },
  },
  {
    id: 'kirito_enhance',
    category: 'sao',
    name: 'ENHANCE ARMAMENT! (KIRITO)',
    jpName: 'エンハンス・アーマメント（夜空の剣）',
    chantJp: 'システムコール… エンハンス・アーマメント',
    chantEs: 'KIRITO • ESPADA DEL CIELO NOCTURNO',
    originNote: 'Absorbe la luz ambiental hacia la hoja negra -> pilar sombrío del Cedro Gigas',
    anime: 'SAO: Alicization',
    character: 'Kirito (Night Sky Blade)',
    icon: '🖤',
    sfxUrl: '/sfx/sao_kirito_enhance.mp3',
    durationMs: 10800,
    boomT: 3.6,
    climaxT: 1.6,
    priority: 86,
    btnGradient: 'linear-gradient(135deg, #09090B 0%, #312E81 55%, #7C3AED 100%)',
    accentHex: '#818CF8',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 20,
      triggerBits: true,
      minBits: 5000,
      triggerDonation: true,
      minDonation: 50,
      triggerGiftSub: true,
      minGiftSubs: 10,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!kirito',
      customRewardId: 'fb2a478b-15b7-47e5-a3d6-2ef0fc3e2113',
      cooldownSec: 45,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'KIRITO ENHANCE • 5,000 BITS',
      name: 'BlackSwordsman_K',
      subtitle: 'La Espada del Cielo Nocturno absorbe la luz y libera la sombra del Cedro Gigas 🖤⚔️',
    },
  },
  {
    id: 'kirito_release',
    category: 'sao',
    name: 'RELEASE RECOLLECTION! (KIRITO)',
    jpName: 'リリース・リコレクション！（夜空の剣）',
    chantJp: '星々の記憶よ… リリース・リコレクション！！',
    chantEs: 'CIELO ESTRELLADO • LUZ DE SOLUS Y COSMOS',
    originNote: 'Estrellas doradas descienden desde el CIELO superior -> explosión galáctica',
    anime: 'SAO: Alicization',
    character: 'Kirito (Release Recollection)',
    icon: '✨',
    sfxUrl: '/sfx/sao_kirito_release.mp3',
    durationMs: 12100,
    boomT: 6.7,
    climaxT: 1.25,
    priority: 97,
    btnGradient: 'linear-gradient(135deg, #0F172A 0%, #4338CA 52%, #FBBF24 100%)',
    accentHex: '#FBBF24',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 35,
      triggerBits: true,
      minBits: 15000,
      triggerDonation: true,
      minDonation: 150,
      triggerGiftSub: true,
      minGiftSubs: 15,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!starburst',
      customRewardId: 'f3d7340f-ed2f-4fa8-b98f-956def9b63f3',
      cooldownSec: 60,
      modOnly: false,
    },
    testSample: {
      platform: 'YouTube',
      badge: 'KIRITO RELEASE RECOLLECTION • $150 SC',
      name: 'Kirito_Underworld',
      subtitle: '¡Luz estelar desciende del cielo nocturno y estalla en el cosmos! ✨🌌',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. RIMURU TEMPEST — TENSURA (Megiddo: Ira de Dios + Beelzebuth: Rey Glotón)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'rimuru_megiddo',
    category: 'rimuru',
    name: 'MEGIDDO: IRA DE DIOS',
    jpName: '神之怒（メギド）',
    chantJp: '神の光に焼き貫かれて… メギド！！',
    chantEs: 'RIMURU TEMPEST • LÁSERES SOLARES DESDE EL CIELO',
    originNote: 'Gotas de espíritu de agua flotan en lo ALTO del cielo y disparan láseres hacia ABAJO',
    anime: 'Tensura (Slime)',
    character: 'Rimuru Tempest (Megiddo)',
    icon: '💧',
    sfxUrl: '/sfx/rimuru_megiddo.mp3',
    durationMs: 12600,
    boomT: 4.25,
    climaxT: 1.6,
    priority: 102,
    btnGradient: 'linear-gradient(135deg, #0284C7 0%, #EA580C 52%, #FDE047 100%)',
    accentHex: '#FB923C',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 40,
      triggerBits: true,
      minBits: 20000,
      triggerDonation: true,
      minDonation: 200,
      triggerGiftSub: true,
      minGiftSubs: 20,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!megiddo',
      customRewardId: 'b1675122-412c-424b-9ce6-7eac5a434b8f',
      cooldownSec: 75,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'MEGIDDO: IRA DE DIOS • 20,000 BITS',
      name: 'TrueDemonLord_Rimuru',
      subtitle: '¡Lentes de agua en el cielo perforan todo con rayos solares! 神之怒 💧☀️',
    },
  },
  {
    id: 'rimuru_beelzebuth',
    category: 'rimuru',
    name: 'BEELZEBUTH: REY GLOTÓN',
    jpName: '暴食之王（ベルゼビュート）',
    chantJp: '喰らい尽くせ… ベルゼビュート！！',
    chantEs: 'RIMURU TEMPEST • VORÁGINE ABISMAL DEVORADORA',
    originNote: 'Agujero negro abisal brota detrás de Rimuru succionando TODAS las partículas hacia adentro',
    anime: 'Tensura (Slime)',
    character: 'Rimuru Tempest (Beelzebuth)',
    icon: '🕳️',
    sfxUrl: '/sfx/rimuru_beelzebuth.mp3',
    durationMs: 13100,
    boomT: 3.0,
    climaxT: 1.2,
    priority: 100,
    btnGradient: 'linear-gradient(135deg, #090314 0%, #581C87 52%, #BE123C 100%)',
    accentHex: '#C084FC',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 38,
      triggerBits: true,
      minBits: 18000,
      triggerDonation: true,
      minDonation: 180,
      triggerGiftSub: true,
      minGiftSubs: 18,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!beelzebuth',
      customRewardId: 'f438950e-c03e-4448-a7b5-4fd3b0eaeea2',
      cooldownSec: 75,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'BEELZEBUTH • 18,000 BITS',
      name: 'Tempest_SlimeKing',
      subtitle: '¡Devóralo todo, Rey Glotón Beelzebuth! 暴食之王 🕳️🟣',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. DATE A LIVE — TODOS LOS ESPÍRITUS Y ÁNGELES (9 Espíritus Oficiales)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'dal_ain_soph_aur',
    category: 'dal',
    name: 'AIN SOPH AUR',
    jpName: '万象聖堂（アイン・ソフ・オウル）',
    chantJp: 'アイン・ソフ・オウル… 咲き誇れ！',
    chantEs: 'MIO TAKAMIYA • FLOR DIVINA DE LUZ ETERNA',
    originNote: 'Flor celestial blanco-dorada florece detrás de Rimuru cubriendo toda la realidad',
    anime: 'Date A Live',
    character: 'Mio Takamiya (Espíritu 0)',
    icon: '🪷',
    sfxUrl: '/sfx/dal_ain_soph_aur.mp3',
    durationMs: 16600,
    boomT: 11.4,
    climaxT: 4.2,
    priority: 108,
    btnGradient: 'linear-gradient(135deg, #78350F 0%, #F59E0B 48%, #FEF9C3 100%)',
    accentHex: '#FDE047',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 45,
      triggerBits: true,
      minBits: 30000,
      triggerDonation: true,
      minDonation: 300,
      triggerGiftSub: true,
      minGiftSubs: 30,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!mio',
      customRewardId: '7154d660-502c-4fb4-81df-28db737a0548',
      cooldownSec: 90,
      modOnly: false,
    },
    testSample: {
      platform: 'YouTube',
      badge: 'AIN SOPH AUR • $300 SUPERCHAT',
      name: 'Deus_MioTakamiya',
      subtitle: '¡Florece, Ain Soph Aur! Luz celestial del Primer Espíritu 万象聖堂 🪷✨',
    },
  },
  {
    id: 'dal_zafkiel',
    category: 'dal',
    name: 'ZAFKIEL',
    jpName: '刻々帝（ザフキエル）',
    chantJp: 'おいでなさい… 刻々帝（ザフキエル）！！',
    chantEs: 'KURUMI TOKISAKI • EMPERADOR DEL TIEMPO',
    originNote: 'Reloj astronómico dorado-carmesí emerge detrás de Rimuru + sombras del suelo + disparo',
    anime: 'Date A Live',
    character: 'Kurumi Tokisaki (Nightmare)',
    icon: '🕰️',
    sfxUrl: '/sfx/dal_zafkiel.mp3',
    durationMs: 6900,
    boomT: 5.3,
    climaxT: 2.1,
    priority: 95,
    btnGradient: 'linear-gradient(135deg, #450A0A 0%, #B91C1C 52%, #EAB308 100%)',
    accentHex: '#F87171',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 30,
      triggerBits: true,
      minBits: 12000,
      triggerDonation: true,
      minDonation: 120,
      triggerGiftSub: true,
      minGiftSubs: 15,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!zafkiel',
      customRewardId: 'ef4f7050-5363-4501-8106-d70001c8ccac',
      cooldownSec: 60,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'ZAFKIEL • 12,000 BITS',
      name: 'Nightmare_Kurumi',
      subtitle: '¡Ven a mí, Zafkiel! Reloj carmesí y balas del tiempo 刻々帝 🕰️🔫',
    },
  },
  {
    id: 'dal_sandalphon',
    category: 'dal',
    name: 'SANDALPHON',
    jpName: '鏖殺公（サンダルフォン）',
    chantJp: '来い… 鏖殺公（サンダルフォン）！！',
    chantEs: 'TOHKA YATOGAMI • TRONO Y GRAN ESPADA',
    originNote: 'Trono cristalino emerge detrás + tajo diagonal gigante violeta-cian cruza la pantalla',
    anime: 'Date A Live',
    character: 'Tohka Yatogami (Princess)',
    icon: '⚔️',
    sfxUrl: '/sfx/dal_sandalphon.mp3',
    durationMs: 10600,
    boomT: 2.25,
    climaxT: 0.9,
    priority: 93,
    btnGradient: 'linear-gradient(135deg, #4C1D95 0%, #9333EA 52%, #38BDF8 100%)',
    accentHex: '#C084FC',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 26,
      triggerBits: true,
      minBits: 9000,
      triggerDonation: true,
      minDonation: 90,
      triggerGiftSub: false,
      minGiftSubs: 12,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!sandalphon',
      customRewardId: 'eca32e7a-65c5-4fe1-bde4-4078168d923f',
      cooldownSec: 60,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'SANDALPHON • 9,000 BITS',
      name: 'Princess_Tohka',
      subtitle: '¡SANDALPHON! Tajo creciente del trono de cristal 鏖殺公 ⚔️💜',
    },
  },
  {
    id: 'dal_camael',
    category: 'dal',
    name: 'CAMAEL: MEGIDDO',
    jpName: '灼爛殲鬼（カマエル・メギド）',
    chantJp: '灼爛殲鬼（カマエル）… 砲（メギド）！！',
    chantEs: 'KOTORI ITSUKA • LLAMAS DEL FÉNIX IFRIT',
    originNote: 'Plumas de fuego carmesí ascienden desde abajo -> cañón de llamas Megiddo',
    anime: 'Date A Live',
    character: 'Kotori Itsuka (Efreet)',
    icon: '🔥',
    sfxUrl: '/sfx/dal_camael.mp3',
    durationMs: 9900,
    boomT: 5.75,
    climaxT: 3.3,
    priority: 90,
    btnGradient: 'linear-gradient(135deg, #7F1D1D 0%, #EF4444 55%, #FB923C 100%)',
    accentHex: '#EF4444',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 22,
      triggerBits: true,
      minBits: 7000,
      triggerDonation: true,
      minDonation: 70,
      triggerGiftSub: false,
      minGiftSubs: 10,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!camael',
      customRewardId: '251895ac-0754-4cbb-af33-12231ab655e2',
      cooldownSec: 50,
      modOnly: false,
    },
    testSample: {
      platform: 'Facebook',
      badge: 'CAMAEL MEGIDDO • 7,000 ESTRELLAS',
      name: 'Commander_Kotori',
      subtitle: '¡Camael: Megiddo! Cañón de fuego del fénix Efreet 灼爛殲鬼 🔥🪶',
    },
  },
  {
    id: 'dal_metatron',
    category: 'dal',
    name: 'METATRON',
    jpName: '絶滅天使（メタトロン）',
    chantJp: '絶滅天使（メタトロン）… 羽（マルアク）！！',
    chantEs: 'ORIGAMI TOBIICHI • CORONA DE PILARES DE LUZ',
    originNote: 'Corona flotante de pilares dorados sobre la parte SUPERIOR disparando rayos hacia ABAJO',
    anime: 'Date A Live',
    character: 'Origami Tobiichi (Angel)',
    icon: '👼',
    sfxUrl: '/sfx/dal_metatron.mp3',
    durationMs: 4400,
    boomT: 1.45,
    climaxT: 0.55,
    priority: 88,
    btnGradient: 'linear-gradient(135deg, #92400E 0%, #FBBF24 55%, #FFFFFF 100%)',
    accentHex: '#FEF08A',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 18,
      triggerBits: true,
      minBits: 6000,
      triggerDonation: true,
      minDonation: 60,
      triggerGiftSub: false,
      minGiftSubs: 9,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!metatron',
      customRewardId: '56dbaad4-003b-4503-ba33-b049ae4386a1',
      cooldownSec: 45,
      modOnly: false,
    },
    testSample: {
      platform: 'YouTube',
      badge: 'METATRON • $60 SUPERCHAT',
      name: 'Angel_Origami',
      subtitle: '¡Metatron: Malakh! Lluvia vertical de pilares de luz celestial 絶滅天使 👼☀️',
    },
  },
  {
    id: 'dal_raphael',
    category: 'dal',
    name: 'RAPHAEL',
    jpName: '颶風騎士（ラファエル）',
    chantJp: '颶風騎士（ラファエル）！穿てエル・レエム！！',
    chantEs: 'KAGUYA & YUZURU YAMAI • HURACÁN GEMELO',
    originNote: 'Dos vórtices de viento esmeralda giran desde los laterales izquierdo y derecho',
    anime: 'Date A Live',
    character: 'Yamai Twins (Berserk)',
    icon: '🌪️',
    sfxUrl: '/sfx/dal_raphael.mp3',
    durationMs: 9200,
    boomT: 4.7,
    climaxT: 1.8,
    priority: 84,
    btnGradient: 'linear-gradient(135deg, #064E3B 0%, #10B981 55%, #6EE7B7 100%)',
    accentHex: '#34D399',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 16,
      triggerBits: true,
      minBits: 4000,
      triggerDonation: true,
      minDonation: 40,
      triggerGiftSub: false,
      minGiftSubs: 8,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!raphael',
      customRewardId: 'eb671032-cabb-4d02-ae5e-cb7b8e0e5569',
      cooldownSec: 45,
      modOnly: false,
    },
    testSample: {
      platform: 'TikTok',
      badge: 'RAPHAEL • 4,000 MONEDAS TIKTOK',
      name: 'Yamai_Twins',
      subtitle: '¡Raphael: El Re\'em & El Nahash! Huracán esmeralda gemelo 颶風騎士 🌪️💚',
    },
  },
  {
    id: 'dal_michael',
    category: 'dal',
    name: 'MICHAEL',
    jpName: '封解主（ミカエル）',
    chantJp: '封解主（ミカエル）… 開放（ラータイブ）！！',
    chantEs: 'MUKURO HOSHIMIYA • LLAVE CÓSMICA DE PORTALES',
    originNote: 'Sello de cerradura y llave cósmica dorada girando al centro -> portal estelar',
    anime: 'Date A Live',
    character: 'Mukuro Hoshimiya (Zodiac)',
    icon: '🗝️',
    sfxUrl: '/sfx/dal_michael.mp3',
    durationMs: 8400,
    boomT: 5.4,
    climaxT: 2.0,
    priority: 83,
    btnGradient: 'linear-gradient(135deg, #312E81 0%, #7C3AED 50%, #F59E0B 100%)',
    accentHex: '#F59E0B',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 14,
      triggerBits: true,
      minBits: 3500,
      triggerDonation: true,
      minDonation: 35,
      triggerGiftSub: false,
      minGiftSubs: 7,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!michael',
      customRewardId: '3f1d6798-a734-4e56-92fa-5a04c2c3970e',
      cooldownSec: 45,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'MICHAEL • 3,500 BITS',
      name: 'Zodiac_Mukuro',
      subtitle: '¡Michael: Rataibu! La llave cósmica desbloquea el portal estelar 封解主 🗝️🌌',
    },
  },
  {
    id: 'dal_haniel',
    category: 'dal',
    name: 'HANIEL',
    jpName: '贗造魔女（ハニエル）',
    chantJp: '変幻自在… 幻惑せよ、ハニエル！！',
    chantEs: 'NATSUMI • ESPEJO CALEIDOSCÓPICO DE BRUJA',
    originNote: 'Espejo mágico esmeralda giratorio y chispas prismáticas rodeando a Rimuru',
    anime: 'Date A Live',
    character: 'Natsumi (Witch)',
    icon: '🪞',
    sfxUrl: '/sfx/dal_haniel.mp3',
    durationMs: 13100,
    boomT: 9.4,
    climaxT: 5.0,
    priority: 80,
    btnGradient: 'linear-gradient(135deg, #14532D 0%, #22C55E 52%, #A3E635 100%)',
    accentHex: '#4ADE80',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 12,
      triggerBits: true,
      minBits: 2500,
      triggerDonation: true,
      minDonation: 25,
      triggerGiftSub: false,
      minGiftSubs: 6,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!haniel',
      customRewardId: '1171d31b-cff5-459b-be44-cf643c9c30e2',
      cooldownSec: 45,
      modOnly: false,
    },
    testSample: {
      platform: 'YouTube',
      badge: 'HANIEL • $25 SUPERCHAT',
      name: 'Witch_Natsumi',
      subtitle: '¡Hechicería caleidoscópica! El espejo mágico Haniel transforma la realidad 🪞💚',
    },
  },
  {
    id: 'dal_zadkiel',
    category: 'dal',
    name: 'ZADKIEL',
    jpName: '氷結傀儡（ザドキエル）',
    chantJp: 'よしのんお願い… 氷結傀儡（ザドキエル）！！',
    chantEs: 'YOSHINO • VENTISCA HELADA DE MARIONETA',
    originNote: 'Niebla helada sube desde el suelo inferior + ventisca de cristales azul hielo',
    anime: 'Date A Live',
    character: 'Yoshino (Hermit)',
    icon: '🧊',
    sfxUrl: '/sfx/dal_zadkiel.mp3',
    durationMs: 11600,
    boomT: 4.9,
    climaxT: 2.3,
    priority: 78,
    btnGradient: 'linear-gradient(135deg, #1E3A8A 0%, #0EA5E9 55%, #E0F2FE 100%)',
    accentHex: '#7DD3FC',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 10,
      triggerBits: true,
      minBits: 2000,
      triggerDonation: true,
      minDonation: 20,
      triggerGiftSub: false,
      minGiftSubs: 5,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!zadkiel',
      customRewardId: '99e59edf-ce8a-4718-b07d-6ac14acd6036',
      cooldownSec: 45,
      modOnly: false,
    },
    testSample: {
      platform: 'TikTok',
      badge: 'ZADKIEL • 2,000 MONEDAS TIKTOK',
      name: 'Hermit_Yoshino',
      subtitle: '¡Yoshinon, por favor! Ventisca helada de Zadkiel desde el suelo 氷結傀儡 🧊❄️',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. RECOMPENSAS POR PUNTOS DE VISUALIZACIÓN (Los 6 conservados — NO eliminados)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'hollow_purple',
    category: 'rewards',
    name: 'HOLLOW PURPLE',
    jpName: '虚式「茈」',
    chantJp: '順転と反転… 虚式「茈」',
    chantEs: 'TÉCNICA IMAGINARIA: PÚRPURA VACÍO',
    originNote: 'Orbe Azul y Orbe Rojo colisionan desde los lados -> masa púrpura destructora',
    anime: 'Jujutsu Kaisen',
    character: 'Satoru Gojo',
    icon: '🟣',
    sfxUrl: '/sfx/jjk_hollow_purple.mp3',
    durationMs: 8600,
    boomT: 1.95,
    climaxT: 1.05,
    priority: 65,
    btnGradient: 'linear-gradient(135deg, #1D4ED8 0%, #9333EA 50%, #DC2626 100%)',
    accentHex: '#C084FC',
    defaultRule: {
      enabled: false,
      triggerRaid: false,
      minRaiders: 35,
      triggerBits: true,
      minBits: 15000,
      triggerDonation: true,
      minDonation: 150,
      triggerGiftSub: false,
      minGiftSubs: 20,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!purple',
      customRewardId: '1c5f9a87-0f54-4037-94a0-a7932491cb39',
      cooldownSec: 45,
      modOnly: false,
    },
    testSample: {
      platform: 'Puntos del Canal',
      badge: 'RECOMPENSA • HOLLOW PURPLE',
      name: 'Gojo_SixEyes',
      subtitle: 'Canjeó Púrpura Vacío con puntos de visualización 🟣✨',
    },
  },
  {
    id: 'malevolent_shrine',
    category: 'rewards',
    name: 'MALEVOLENT SHRINE',
    jpName: '領域展開・伏魔御廚子',
    chantJp: '領域展開… 伏魔御廚子',
    chantEs: 'EXPANSIÓN DE DOMINIO: RELICARIO MALIGNO',
    originNote: 'Sello demoníaco carmesí + cortes Cleave & Dismantle por toda la pantalla',
    anime: 'Jujutsu Kaisen',
    character: 'Ryomen Sukuna',
    icon: '⛩️',
    sfxUrl: '/sfx/jjk_malevolent_shrine.mp3',
    durationMs: 7900,
    boomT: 5.55,
    climaxT: 4.35,
    priority: 64,
    btnGradient: 'linear-gradient(135deg, #450A0A 0%, #991B1B 55%, #EF4444 100%)',
    accentHex: '#EF4444',
    defaultRule: {
      enabled: false,
      triggerRaid: false,
      minRaiders: 30,
      triggerBits: true,
      minBits: 10000,
      triggerDonation: true,
      minDonation: 100,
      triggerGiftSub: false,
      minGiftSubs: 15,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!shrine',
      customRewardId: 'e23a1879-73a6-49a3-8798-ab434c202f3b',
      cooldownSec: 45,
      modOnly: false,
    },
    testSample: {
      platform: 'Puntos del Canal',
      badge: 'RECOMPENSA • MALEVOLENT SHRINE',
      name: 'KingOfCurses',
      subtitle: 'Activó la Expansión de Dominio con puntos del canal ⛩️🩸',
    },
  },
  {
    id: 'bankai',
    category: 'rewards',
    name: 'BANKAI: SENBONZAKURA',
    jpName: '卍解・千本桜景厳',
    chantJp: '散れ… 千本桜景厳',
    chantEs: 'TORMENTA DE MIL PÉTALOS DE CEREZO',
    originNote: 'Ciclón de 1,600 pétalos de cerezo metálicos rodeando el escenario',
    anime: 'Bleach',
    character: 'Byakuya Kuchiki',
    icon: '🌸',
    sfxUrl: '/sfx/bleach_bankai.mp3',
    durationMs: 6200,
    boomT: 2.35,
    climaxT: 0.65,
    priority: 63,
    btnGradient: 'linear-gradient(135deg, #9D174D 0%, #EC4899 58%, #FBCFE8 100%)',
    accentHex: '#F472B6',
    defaultRule: {
      enabled: false,
      triggerRaid: false,
      minRaiders: 15,
      triggerBits: true,
      minBits: 2500,
      triggerDonation: true,
      minDonation: 25,
      triggerGiftSub: false,
      minGiftSubs: 10,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!bankai',
      customRewardId: '975e161e-3b34-4a57-b769-ddd789c57b85',
      cooldownSec: 30,
      modOnly: false,
    },
    testSample: {
      platform: 'Puntos del Canal',
      badge: 'RECOMPENSA • BANKAI',
      name: 'Kuchiki_Capt6',
      subtitle: 'Desató Senbonzakura Kageyoshi con puntos de visualización 🌸',
    },
  },
  {
    id: 'kamehameha',
    category: 'rewards',
    name: 'KAMEHAMEHA!!',
    jpName: 'かめはめ波！！',
    chantJp: 'か… め… は… め…',
    chantEs: 'ONDA VITAL DE ENERGÍA KI',
    originNote: 'Esfera de plasma azul cargándose al centro -> haz de energía gigante',
    anime: 'Dragon Ball',
    character: 'Son Goku',
    icon: '🐉',
    sfxUrl: '/sfx/db_kamehameha.mp3',
    durationMs: 6700,
    boomT: 2.85,
    climaxT: 1.45,
    priority: 62,
    btnGradient: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 52%, #38BDF8 100%)',
    accentHex: '#60A5FA',
    defaultRule: {
      enabled: false,
      triggerRaid: false,
      minRaiders: 12,
      triggerBits: true,
      minBits: 1500,
      triggerDonation: true,
      minDonation: 15,
      triggerGiftSub: false,
      minGiftSubs: 8,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!kame',
      customRewardId: '17f512f2-1e50-4f64-9652-3033afdeb124',
      cooldownSec: 30,
      modOnly: false,
    },
    testSample: {
      platform: 'Puntos del Canal',
      badge: 'RECOMPENSA • KAMEHAMEHA!!',
      name: 'Saiyan_GokuZ',
      subtitle: 'Lanzó un Kamehameha canjeando puntos del canal 🐉💙',
    },
  },
  {
    id: 'thunderclap',
    category: 'rewards',
    name: 'THUNDERCLAP & FLASH',
    jpName: '雷の呼吸・霹靂一閃 六連',
    chantJp: '雷の呼吸 壱ノ型… 霹靂一閃',
    chantEs: 'RESPIRACIÓN DEL RAYO: SEIS VECES',
    originNote: '6 relámpagos dorados en zig-zag cruzan toda la pantalla a máxima velocidad',
    anime: 'Demon Slayer',
    character: 'Zenitsu Agatsuma',
    icon: '⚡',
    sfxUrl: '/sfx/ds_thunderclap.mp3',
    durationMs: 8400,
    boomT: 5.75,
    climaxT: 4.15,
    priority: 61,
    btnGradient: 'linear-gradient(135deg, #B45309 0%, #F59E0B 55%, #FDE047 100%)',
    accentHex: '#FACC15',
    defaultRule: {
      enabled: false,
      triggerRaid: false,
      minRaiders: 10,
      triggerBits: true,
      minBits: 1000,
      triggerDonation: true,
      minDonation: 10,
      triggerGiftSub: false,
      minGiftSubs: 5,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!rayo',
      customRewardId: '944e8c51-0aaf-4cb6-b306-58fc195e22e7',
      cooldownSec: 30,
      modOnly: false,
    },
    testSample: {
      platform: 'Puntos del Canal',
      badge: 'RECOMPENSA • THUNDERCLAP',
      name: 'Zenitsu_Flash',
      subtitle: 'Activó Hekireki Issen: Rokuren con puntos de visualización ⚡',
    },
  },
  {
    id: 'za_warudo',
    category: 'rewards',
    name: 'ZA WARUDO!!',
    jpName: 'ザ・ワールド！時よ止まれ！',
    chantJp: 'ザ・ワールド！！',
    chantEs: 'EL TIEMPO SE DETIENE',
    originNote: 'Reloj dorado detrás de Rimuru + domo de inversión negativa del tiempo',
    anime: "JoJo's Bizarre Adventure",
    character: 'DIO',
    icon: '⏱️',
    sfxUrl: '/sfx/jojo_za_warudo.mp3',
    durationMs: 5600,
    boomT: 1.55,
    climaxT: 0.55,
    priority: 60,
    btnGradient: 'linear-gradient(135deg, #78350F 0%, #CA8A04 52%, #FDE047 100%)',
    accentHex: '#FACC15',
    defaultRule: {
      enabled: false,
      triggerRaid: false,
      minRaiders: 3,
      triggerBits: true,
      minBits: 250,
      triggerDonation: true,
      minDonation: 3,
      triggerGiftSub: false,
      minGiftSubs: 3,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!zawarudo',
      customRewardId: 'f7a82592-5970-4961-ae70-7e677c39bb5a',
      cooldownSec: 30,
      modOnly: false,
    },
    testSample: {
      platform: 'Puntos del Canal',
      badge: 'RECOMPENSA • ZA WARUDO!!',
      name: 'Dio_Brando',
      subtitle: '¡Detuvo el tiempo del stream usando puntos de visualización! ⏱️',
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. LEYENDAS ANIME (Naruto • Attack on Titan • Fate • One Piece • Overlord)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'naruto_shinra_tensei',
    category: 'legends',
    name: 'SHINRA TENSEI!!',
    jpName: '神羅天征！！',
    chantJp: 'ここより、世界に痛みを… 神羅天征！！',
    chantEs: 'PAIN • EMPUJE TODOPODEROSO GRAVITACIONAL',
    originNote: 'Esfera de gravedad comprime el centro -> onda expansiva cataclísmica 360°',
    anime: 'Naruto Shippuden',
    character: 'Pain (Tendō)',
    icon: '🌀',
    sfxUrl: '/sfx/naruto_shinra_tensei.mp3',
    durationMs: 16100,
    boomT: 9.5,
    climaxT: 6.8,
    priority: 96,
    btnGradient: 'linear-gradient(135deg, #1F2937 0%, #6D28D9 52%, #F97316 100%)',
    accentHex: '#C084FC',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 20,
      triggerBits: true,
      minBits: 7500,
      triggerDonation: true,
      minDonation: 75,
      triggerGiftSub: false,
      minGiftSubs: 10,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!shinra',
      customRewardId: '9f6fc741-5a5a-4627-af2e-70f8c06be4f9',
      cooldownSec: 60,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'SHINRA TENSEI • PAIN',
      name: 'Akatsuki_Pain',
      subtitle: '¡El mundo conocerá el dolor! 神羅天征！！ 🌀💥',
    },
  },
  {
    id: 'aot_titan',
    category: 'legends',
    name: 'TITAN TRANSFORMATION!!',
    jpName: '巨人化・雷撃！！',
    chantJp: '駆逐してやる… 巨人化！！',
    chantEs: 'ATTACK ON TITAN • RELÁMPAGO DE TRANSFORMACIÓN',
    originNote: 'Colosal relámpago dorado-esmeralda cae RECTO DESDE EL CIELO sobre Rimuru + explosión de vapor',
    anime: 'Attack on Titan',
    character: 'Eren Jaeger (Titán de Ataque)',
    icon: '⚡',
    sfxUrl: '/sfx/aot_titan_transform.mp3',
    durationMs: 8400,
    boomT: 2.55,
    climaxT: 1.0,
    priority: 87,
    btnGradient: 'linear-gradient(135deg, #064E3B 0%, #CA8A04 52%, #FEF08A 100%)',
    accentHex: '#FACC15',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 15,
      triggerBits: true,
      minBits: 4500,
      triggerDonation: true,
      minDonation: 45,
      triggerGiftSub: false,
      minGiftSubs: 7,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!titan',
      customRewardId: '61c14de9-7c8d-488f-909a-412b5f46454d',
      cooldownSec: 50,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'TITAN TRANSFORMATION • AOT',
      name: 'Scout_Eren',
      subtitle: '¡Rayo dorado desde el cielo! Transformación Titán en directo ⚡🔥',
    },
  },
  {
    id: 'fate_excalibur',
    category: 'legends',
    name: 'EXCALIBUR!!',
    jpName: '約束された勝利の剣（エクスカリバー）！！',
    chantJp: '約束された勝利の剣… エクスカリバー！！',
    chantEs: 'SABER • ESPADA DE LA VICTORIA PROMETIDA',
    originNote: 'Luz sagrada dorada brota DESDE ABAJO alzándose hacia el cielo en un pilar gigante',
    anime: 'Fate/stay night',
    character: 'Saber (Artoria Pendragon)',
    icon: '🗡️',
    sfxUrl: '/sfx/fate_excalibur.mp3',
    durationMs: 13900,
    boomT: 5.8,
    climaxT: 3.4,
    priority: 98,
    btnGradient: 'linear-gradient(135deg, #1E3A8A 0%, #D97706 48%, #FEF08A 100%)',
    accentHex: '#FDE047',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 28,
      triggerBits: true,
      minBits: 11000,
      triggerDonation: true,
      minDonation: 110,
      triggerGiftSub: true,
      minGiftSubs: 12,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!excalibur',
      customRewardId: '6ba1d8d9-1be7-4069-9d10-5a85c6a4eff4',
      cooldownSec: 75,
      modOnly: false,
    },
    testSample: {
      platform: 'YouTube',
      badge: 'EXCALIBUR • FATE/STAY NIGHT',
      name: 'KingOfKnights_Saber',
      subtitle: '¡EX-CALIBUR!! Pilar dorado sagrado parte el cielo en dos 🗡️✨',
    },
  },
  {
    id: 'onepiece_gear5',
    category: 'legends',
    name: 'GEAR 5!!',
    jpName: 'ギア5・解放のドラム！！',
    chantJp: 'これが俺の最高地点だ… ギア5！！',
    chantEs: 'LUFFY • TAMBORES DE LA LIBERACIÓN (JOY BOY)',
    originNote: 'Aro de nubes blancas (Hagoromo) + rayos de Haki del Conquistador alrededor de Rimuru',
    anime: 'One Piece',
    character: 'Monkey D. Luffy (Gear 5)',
    icon: '🥁',
    sfxUrl: '/sfx/onepiece_gear5.mp3',
    durationMs: 13600,
    boomT: 7.8,
    climaxT: 5.6,
    priority: 101,
    btnGradient: 'linear-gradient(135deg, #475569 0%, #E2E8F0 48%, #EF4444 100%)',
    accentHex: '#F8FAFC',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 32,
      triggerBits: true,
      minBits: 13500,
      triggerDonation: true,
      minDonation: 135,
      triggerGiftSub: true,
      minGiftSubs: 15,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!gear5',
      customRewardId: '74813e31-f19a-4010-8899-68db252d6a95',
      cooldownSec: 75,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'GEAR 5 • DRUMS OF LIBERATION',
      name: 'JoyBoy_Luffy',
      subtitle: '¡Suenan los Tambores de la Liberación! ギア5・ニカ 🥁☁️⚡',
    },
  },
  {
    id: 'overlord_fallen_down',
    category: 'legends',
    name: 'FALLEN DOWN!!',
    jpName: '超位魔法・天空墜落（フォールン・ダウン）！！',
    chantJp: '超位魔法… フォールン・ダウン！！',
    chantEs: 'AINZ OOAL GOWN • MAGIA DE SÚPER NIVEL',
    originNote: 'Pilar celestial turquesa-blanco cae RECTO DESDE LO ALTO DEL CIELO con anillos rúnicos',
    anime: 'Overlord',
    character: 'Ainz Ooal Gown',
    icon: '💀',
    sfxUrl: '/sfx/overlord_fallen_down.mp3',
    durationMs: 13900,
    boomT: 7.5,
    climaxT: 5.0,
    priority: 104,
    btnGradient: 'linear-gradient(135deg, #083344 0%, #06B6D4 52%, #E0F2FE 100%)',
    accentHex: '#22D3EE',
    defaultRule: {
      enabled: true,
      triggerRaid: false,
      minRaiders: 40,
      triggerBits: true,
      minBits: 22000,
      triggerDonation: true,
      minDonation: 220,
      triggerGiftSub: true,
      minGiftSubs: 22,
      platforms: { ...ALL_PLATS },
      rewardEnabled: true,
      chatCommand: '!fallendown',
      customRewardId: '690619f2-dfa6-4656-b346-a3690958b422',
      cooldownSec: 90,
      modOnly: false,
    },
    testSample: {
      platform: 'Twitch',
      badge: 'FALLEN DOWN • SUPER-TIER MAGIC',
      name: 'SorcererKing_Ainz',
      subtitle: '¡Magia de Súper Nivel desde los cielos! フォールン・ダウン 💀🌌',
    },
  },
];

export const ANIME_POWER_MAP = Object.fromEntries(ANIME_POWERS.map((p) => [p.id, p]));

export function buildDefaultSystemConfig() {
  const defaultTwitchChannel =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_TWITCH_CHANNEL) || '';
  const powers = {};
  ANIME_POWERS.forEach((p) => {
    powers[p.id] = {
      ...p.defaultRule,
      platforms: { ...p.defaultRule.platforms },
    };
  });
  return {
    volume: 85,
    animeSparkleOnRegular: true,
    tikfinityEnabled: true,
    tikfinityUrl: 'ws://localhost:21213',
    twitchRewardsEnabled: true,
    twitchChannel: defaultTwitchChannel,
    powers,
  };
}

/**
 * Codifica diferencias respecto a defaults en una cadena URL-safe compacta
 * para que OBS reciba tanto las reglas de Alertas como las de Recompensas de Puntos.
 */
export function encodeConfigForUrl(config) {
  try {
    const def = buildDefaultSystemConfig();
    const diff = {};
    if (config.volume !== def.volume) diff.v = config.volume;
    if (config.animeSparkleOnRegular !== def.animeSparkleOnRegular) diff.s = config.animeSparkleOnRegular ? 1 : 0;
    if (config.tikfinityEnabled !== def.tikfinityEnabled) diff.tf = config.tikfinityEnabled ? 1 : 0;
    if (config.tikfinityUrl && config.tikfinityUrl !== def.tikfinityUrl) diff.tfu = config.tikfinityUrl;
    if (config.twitchRewardsEnabled !== def.twitchRewardsEnabled) diff.tw = config.twitchRewardsEnabled ? 1 : 0;
    if (config.twitchChannel !== def.twitchChannel) diff.twc = config.twitchChannel || '';

    const pDiff = {};
    ANIME_POWERS.forEach((p) => {
      const cur = config.powers?.[p.id];
      const base = def.powers[p.id];
      if (!cur) return;
      const entry = {};
      if (cur.enabled !== base.enabled) entry.e = cur.enabled ? 1 : 0;
      if (cur.triggerRaid !== base.triggerRaid) entry.tr = cur.triggerRaid ? 1 : 0;
      if (cur.minRaiders !== base.minRaiders) entry.mr = cur.minRaiders;
      if (cur.triggerBits !== base.triggerBits) entry.tb = cur.triggerBits ? 1 : 0;
      if (cur.minBits !== base.minBits) entry.mb = cur.minBits;
      if (cur.triggerDonation !== base.triggerDonation) entry.td = cur.triggerDonation ? 1 : 0;
      if (cur.minDonation !== base.minDonation) entry.md = cur.minDonation;
      if (cur.triggerGiftSub !== base.triggerGiftSub) entry.tg = cur.triggerGiftSub ? 1 : 0;
      if (cur.minGiftSubs !== base.minGiftSubs) entry.mg = cur.minGiftSubs;
      if (cur.rewardEnabled !== base.rewardEnabled) entry.re = cur.rewardEnabled ? 1 : 0;
      if (cur.chatCommand !== base.chatCommand) entry.rc = cur.chatCommand || '';
      if (cur.customRewardId !== base.customRewardId) entry.ri = cur.customRewardId || '';
      if (cur.cooldownSec !== base.cooldownSec) entry.cd = cur.cooldownSec;
      if (cur.modOnly !== base.modOnly) entry.mo = cur.modOnly ? 1 : 0;
      if (cur.platforms) {
        const platMask =
          (cur.platforms.twitch ? 1 : 0) |
          (cur.platforms.youtube ? 2 : 0) |
          (cur.platforms.facebook ? 4 : 0) |
          (cur.platforms.tiktok ? 8 : 0);
        if (platMask !== 15) entry.pl = platMask;
      }
      if (Object.keys(entry).length > 0) pDiff[p.id] = entry;
    });

    if (Object.keys(pDiff).length > 0) diff.p = pDiff;
    if (Object.keys(diff).length === 0) return '';
    return btoa(unescape(encodeURIComponent(JSON.stringify(diff))));
  } catch {
    return '';
  }
}

export function loadSystemConfig() {
  const base = buildDefaultSystemConfig();

  // 1. Cargar desde localStorage
  try {
    const raw = localStorage.getItem(STORAGE_KEY_POWERS);
    if (raw) {
      const saved = JSON.parse(raw);
      if (typeof saved.volume === 'number') base.volume = Math.max(0, Math.min(100, saved.volume));
      if (typeof saved.animeSparkleOnRegular === 'boolean') base.animeSparkleOnRegular = saved.animeSparkleOnRegular;
      if (typeof saved.tikfinityEnabled === 'boolean') base.tikfinityEnabled = saved.tikfinityEnabled;
      if (typeof saved.tikfinityUrl === 'string' && saved.tikfinityUrl) base.tikfinityUrl = saved.tikfinityUrl;
      if (typeof saved.twitchRewardsEnabled === 'boolean') base.twitchRewardsEnabled = saved.twitchRewardsEnabled;
      if (typeof saved.twitchChannel === 'string') base.twitchChannel = saved.twitchChannel;
      if (saved.powers && typeof saved.powers === 'object') {
        ANIME_POWERS.forEach((p) => {
          if (saved.powers[p.id]) {
            base.powers[p.id] = {
              ...base.powers[p.id],
              ...saved.powers[p.id],
              platforms: {
                ...base.powers[p.id].platforms,
                ...(saved.powers[p.id].platforms || {}),
              },
            };
          }
        });
      }
    }
  } catch {
    // Usar defaults
  }

  // 2. Sobreescribir con parámetros de URL (OBS Browser Source)
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const cfgParam = params.get('cfg');
    if (cfgParam) {
      try {
        const diff = JSON.parse(decodeURIComponent(escape(atob(cfgParam))));
        if (typeof diff.v === 'number') base.volume = Math.max(0, Math.min(100, diff.v));
        if (diff.s !== undefined) base.animeSparkleOnRegular = Boolean(diff.s);
        if (diff.tf !== undefined) base.tikfinityEnabled = Boolean(diff.tf);
        if (typeof diff.tfu === 'string') base.tikfinityUrl = diff.tfu;
        if (diff.tw !== undefined) base.twitchRewardsEnabled = Boolean(diff.tw);
        if (typeof diff.twc === 'string') base.twitchChannel = diff.twc;
        if (diff.p && typeof diff.p === 'object') {
          Object.entries(diff.p).forEach(([id, entry]) => {
            if (!base.powers[id]) return;
            const r = base.powers[id];
            if (entry.e !== undefined) r.enabled = Boolean(entry.e);
            if (entry.tr !== undefined) r.triggerRaid = Boolean(entry.tr);
            if (entry.mr !== undefined) r.minRaiders = Number(entry.mr) || 1;
            if (entry.tb !== undefined) r.triggerBits = Boolean(entry.tb);
            if (entry.mb !== undefined) r.minBits = Number(entry.mb) || 1;
            if (entry.td !== undefined) r.triggerDonation = Boolean(entry.td);
            if (entry.md !== undefined) r.minDonation = Number(entry.md) || 1;
            if (entry.tg !== undefined) r.triggerGiftSub = Boolean(entry.tg);
            if (entry.mg !== undefined) r.minGiftSubs = Number(entry.mg) || 1;
            if (entry.re !== undefined) r.rewardEnabled = Boolean(entry.re);
            if (typeof entry.rc === 'string') r.chatCommand = entry.rc;
            if (typeof entry.ri === 'string') r.customRewardId = entry.ri;
            if (entry.cd !== undefined) r.cooldownSec = Math.max(0, Number(entry.cd) || 0);
            if (entry.mo !== undefined) r.modOnly = Boolean(entry.mo);
            if (typeof entry.pl === 'number') {
              r.platforms = {
                twitch: Boolean(entry.pl & 1),
                youtube: Boolean(entry.pl & 2),
                facebook: Boolean(entry.pl & 4),
                tiktok: Boolean(entry.pl & 8),
              };
            }
          });
        }
      } catch {
        // Ignorar cfg inválido
      }
    }
    const volParam = params.get('vol');
    if (volParam !== null && !Number.isNaN(Number(volParam))) {
      base.volume = Math.max(0, Math.min(100, Number(volParam)));
    }
    const channelParam = params.get('channel');
    if (channelParam) {
      base.twitchChannel = channelParam.replace(/^#/, '').trim();
    }
  }

  return base;
}

/**
 * Resuelve qué poder anime corresponde a una alerta monetaria o raid en vivo.
 * Selecciona el poder habilitado con el UMBRAL MÁS ALTO cumplido (y desempata por prioridad).
 */
export function resolveAnimePower(category, amount, platformKey, systemConfig) {
  const numAmount = Number(amount) || 0;
  const plat = (platformKey || 'twitch').toLowerCase();
  const matches = [];

  for (const power of ANIME_POWERS) {
    const rule = systemConfig?.powers?.[power.id];
    if (!rule || !rule.enabled) continue;
    if (rule.platforms && rule.platforms[plat] === false) continue;

    if (category === 'raid' && rule.triggerRaid && numAmount >= (rule.minRaiders || 1)) {
      matches.push({ power, threshold: rule.minRaiders || 1 });
    } else if (category === 'bits' && rule.triggerBits && numAmount >= (rule.minBits || 1)) {
      matches.push({ power, threshold: rule.minBits || 1 });
    } else if (category === 'donation' && rule.triggerDonation && numAmount >= (rule.minDonation || 1)) {
      matches.push({ power, threshold: rule.minDonation || 1 });
    } else if (category === 'gift_sub' && rule.triggerGiftSub && numAmount >= (rule.minGiftSubs || 1)) {
      matches.push({ power, threshold: rule.minGiftSubs || 1 });
    }
  }

  if (matches.length === 0) return null;

  matches.sort((a, b) => {
    if (b.threshold !== a.threshold) return b.threshold - a.threshold;
    return (b.power.priority || 0) - (a.power.priority || 0);
  });

  return matches[0].power;
}

/**
 * Resuelve si un mensaje de chat o canje de Puntos del Canal (custom-reward-id)
 * dispara una recompensa anime, respetando permisos y cooldown por poder.
 */
export function resolveRewardPower(messageText, customRewardId, isPrivileged, systemConfig, cooldownMap) {
  const text = (messageText || '').trim().toLowerCase();
  const firstWord = text.split(/\s+/)[0] || '';
  const rewardId = (customRewardId || '').trim();
  const now = Date.now();

  for (const power of ANIME_POWERS) {
    const rule = systemConfig?.powers?.[power.id];
    if (!rule || !rule.rewardEnabled) continue;

    const idMatch = Boolean(rewardId && rule.customRewardId && rewardId === rule.customRewardId.trim());
    const cmd = (rule.chatCommand || '').trim().toLowerCase();
    const cmdMatch = Boolean(cmd && firstWord === cmd);

    if (!idMatch && !cmdMatch) continue;
    if (!idMatch && rule.modOnly && !isPrivileged) continue;

    const cdMs = Math.max(0, Number(rule.cooldownSec || 0)) * 1000;
    const lastFired = cooldownMap?.get(power.id) || 0;
    if (!isPrivileged && cdMs > 0 && now - lastFired < cdMs) {
      continue;
    }

    cooldownMap?.set(power.id, now);
    return { power, triggerSource: idMatch ? 'Puntos del Canal' : `Comando ${rule.chatCommand}` };
  }

  return null;
}
