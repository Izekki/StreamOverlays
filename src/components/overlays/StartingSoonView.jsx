import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { SoftHeartIcon } from '../base/DecorativeAccents';
import { RimuruMascot } from '../base/RimuruMascot';

/**
 * Escena Starting Soon (配信準備中) - 1920x1080 FULLSCREEN
 * Fondo: bg-rolero-bg (#F7F3FA) pastel que llena toda la pantalla
 * Incluye la mascota Rimuru con la máscara de Shizue adaptada a la estética Rolero
 */
export const StartingSoonView = ({ isObsSource = false, showControls = true, isVertical = false }) => {
  const [paletteMode, setPaletteMode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const paramVal = params.get('palette');
    if (paramVal) return paramVal;
    try {
      return localStorage.getItem('rolero_rimuru_palette') || 'branding';
    } catch {
      return 'branding';
    }
  });

  const [sizeMode, setSizeMode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const paramVal = params.get('size');
    if (paramVal) return paramVal;
    try {
      return localStorage.getItem('rolero_rimuru_size') || 'medium';
    } catch {
      return 'medium';
    }
  });

  const [autoJumpEnabled, setAutoJumpEnabled] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const paramVal = params.get('autojump');
    if (paramVal !== null) return paramVal !== 'false';
    try {
      const saved = localStorage.getItem('rolero_rimuru_autojump');
      return saved !== null ? saved === 'true' : true; // Por defecto activo para OBS y stream
    } catch {
      return true;
    }
  });

  const [autoJumpInterval, setAutoJumpInterval] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const paramVal = params.get('interval');
    if (paramVal) return parseInt(paramVal, 10) || 10;
    try {
      const saved = localStorage.getItem('rolero_rimuru_interval');
      return saved ? parseInt(saved, 10) || 10 : 10; // 10 segundos por defecto
    } catch {
      return 10;
    }
  });

  const [isObs] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return isObsSource || params.get('obs') === 'true' || Boolean(window.obsstudio);
    }
    return isObsSource;
  });
  const [isJumping, setIsJumping] = useState(false);
  const [isArmWaving, setIsArmWaving] = useState(false);
  const [isArmExtended, setIsArmExtended] = useState(false);
  const [isMelting, setIsMelting] = useState(false);
  const [isMeltedFlat, setIsMeltedFlat] = useState(false);
  const [streamAnimType, setStreamAnimType] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const paramVal = params.get('anim');
    if (paramVal) return paramVal;
    try {
      return localStorage.getItem('rolero_rimuru_anim') || 'alternate'; // Por defecto alternar
    } catch {
      return 'alternate';
    }
  });

  const jumpTimeoutRef = useRef(null);
  const hasInitialJumpedRef = useRef(false);
  const animCycleRef = useRef(0);

  const triggerJump = () => {
    if (isJumping || isArmWaving || isMelting) return;
    if (jumpTimeoutRef.current) {
      clearTimeout(jumpTimeoutRef.current);
      jumpTimeoutRef.current = null;
    }
    hasInitialJumpedRef.current = true;
    setIsJumping(true);
  };

  const triggerWave = () => {
    if (isArmWaving || isJumping || isMelting) return;
    if (jumpTimeoutRef.current) {
      clearTimeout(jumpTimeoutRef.current);
      jumpTimeoutRef.current = null;
    }
    hasInitialJumpedRef.current = true;
    setIsArmWaving(true);
  };

  const triggerMelt = () => {
    if (isMelting || isJumping || isArmWaving) return;
    if (jumpTimeoutRef.current) {
      clearTimeout(jumpTimeoutRef.current);
      jumpTimeoutRef.current = null;
    }
    hasInitialJumpedRef.current = true;
    setIsMelting(true);
  };

  const handleAnimationEnd = () => {
    setIsJumping(false);
  };

  const handleArmAnimationEnd = () => {
    setIsArmWaving(false);
  };

  const handleMeltAnimationEnd = () => {
    setIsMelting(false);
  };

  const toggleArmExtended = () => {
    setIsArmExtended((prev) => !prev);
  };

  const toggleMeltedFlat = () => {
    setIsMeltedFlat((prev) => !prev);
  };

  const handleAnimTypeChange = (type) => {
    setStreamAnimType(type);
    try {
      localStorage.setItem('rolero_rimuru_anim', type);
    } catch { }
  };

  // Temporizador para activar animaciones periódicamente de forma automática (ideal para OBS y stream)
  useEffect(() => {
    if (!autoJumpEnabled) {
      if (jumpTimeoutRef.current) {
        clearTimeout(jumpTimeoutRef.current);
        jumpTimeoutRef.current = null;
      }
      return;
    }

    if (!isJumping && !isArmWaving && !isMelting) {
      // La primera animación ocurre a los 3.5s tras cargar la escena; las siguientes cada 'autoJumpInterval' segundos
      const delay = hasInitialJumpedRef.current ? autoJumpInterval * 1000 : 3500;
      jumpTimeoutRef.current = setTimeout(() => {
        hasInitialJumpedRef.current = true;
        if (streamAnimType === 'wave') {
          setIsArmWaving(true);
        } else if (streamAnimType === 'jump') {
          setIsJumping(true);
        } else if (streamAnimType === 'melt') {
          setIsMelting(true);
        } else {
          // 'alternate': alterna entre salto, saludo y derretirse
          const step = animCycleRef.current % 3;
          if (step === 0) {
            setIsJumping(true);
          } else if (step === 1) {
            setIsArmWaving(true);
          } else {
            setIsMelting(true);
          }
          animCycleRef.current += 1;
        }
      }, delay);
    }

    return () => {
      if (jumpTimeoutRef.current) {
        clearTimeout(jumpTimeoutRef.current);
      }
    };
  }, [autoJumpEnabled, autoJumpInterval, isJumping, isArmWaving, isMelting, streamAnimType]);


  const handlePaletteChange = (mode) => {
    setPaletteMode(mode);
    try {
      localStorage.setItem('rolero_rimuru_palette', mode);
    } catch { }
  };

  const handleSizeChange = (size) => {
    setSizeMode(size);
    try {
      localStorage.setItem('rolero_rimuru_size', size);
    } catch { }
  };

  const handleIntervalSetting = (intervalSeconds) => {
    if (intervalSeconds === 0) {
      setAutoJumpEnabled(false);
      try {
        localStorage.setItem('rolero_rimuru_autojump', 'false');
      } catch { }
    } else {
      setAutoJumpEnabled(true);
      setAutoJumpInterval(intervalSeconds);
      try {
        localStorage.setItem('rolero_rimuru_autojump', 'true');
        localStorage.setItem('rolero_rimuru_interval', intervalSeconds.toString());
      } catch { }
    }
  };

  const sizeClasses = {
    small: isVertical ? 'w-36 h-auto' : 'w-40 md:w-44 h-auto',
    medium: isVertical ? 'w-44 h-auto' : 'w-48 md:w-52 h-auto',
    large: isVertical ? 'w-56 h-auto' : 'w-60 md:w-64 h-auto',
  };

  // Gradientes de sombra adaptados al color de Rimuru (+5% contraste y profundidad)
  const shadowGradients = {
    branding: 'radial-gradient(ellipse at center, rgba(67, 47, 110, 0.65) 0%, rgba(112, 82, 172, 0.42) 45%, rgba(196, 181, 253, 0.20) 70%, transparent 95%)',
    'branding-pink': 'radial-gradient(ellipse at center, rgba(110, 42, 86, 0.65) 0%, rgba(184, 85, 150, 0.42) 45%, rgba(242, 134, 210, 0.20) 70%, transparent 95%)',
    'branding-cyan': 'radial-gradient(ellipse at center, rgba(22, 72, 92, 0.65) 0%, rgba(49, 139, 174, 0.42) 45%, rgba(139, 223, 242, 0.20) 70%, transparent 95%)',
    original: 'radial-gradient(ellipse at center, rgba(6, 46, 98, 0.65) 0%, rgba(51, 128, 176, 0.42) 45%, rgba(117, 206, 249, 0.20) 70%, transparent 95%)',
  };

  const [showCustomizer, setShowCustomizer] = useState(false);

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER MODO VERTICAL 9:16 (1080 x 1920) PARA TIKTOK / SHORTS
  // ═══════════════════════════════════════════════════════════════════════════
  if (isVertical) {
    return (
      <div className="w-[1080px] h-[1920px] bg-rolero-bg relative overflow-hidden flex flex-col items-center justify-between py-24 font-kosugi select-none">
        {/* Patrón de fondo */}
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage: 'radial-gradient(circle, #C4B5FD 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Destellos decorativos */}
        <div className="absolute top-[8%] left-[8%] text-rolero-pink/50 text-2xl animate-float">✦</div>
        <div className="absolute top-[12%] right-[10%] text-rolero-purple/40 text-3xl animate-float-slow">✧</div>
        <div className="absolute top-[28%] left-[6%] text-rolero-cyan/40 text-xl animate-sparkle">✦</div>
        <div className="absolute bottom-[24%] right-[8%] text-rolero-pink/30 text-2xl animate-float">✧</div>

        {/* 1. Header / Badge */}
        <div className="flex flex-col items-center gap-3 z-10">
          <div className="flex items-center gap-2 px-6 py-2 rounded-full bg-white/85 border border-rolero-secondary/50 shadow-rolero-subtle">
            <span className="w-2.5 h-2.5 rounded-full bg-rolero-pink animate-pulse"></span>
            <span className="text-base font-extrabold text-rolero-deep/80 tracking-widest">STARTING SOON</span>
            <span className="w-2.5 h-2.5 rounded-full bg-rolero-pink animate-pulse"></span>
          </div>
          <div className="flex items-center gap-3 text-rolero-pink font-serifJp">
            <span className="text-xl animate-sparkle">✦</span>
            <h2 className="font-kosugi font-extrabold text-rolero-deep text-3xl tracking-wider">
              配信準備中
            </h2>
            <span className="text-xl animate-sparkle">✦</span>
          </div>
        </div>

        {/* 2. Centro: Rimuru Mascot + ROLERO Wordmark */}
        <div className="flex flex-col items-center z-10 my-auto">
          <div className="relative flex flex-col items-center mb-6">
            <motion.div
              animate={isJumping || isMelting ? { y: 0 } : isMeltedFlat ? { y: 0 } : { y: [0, -12, 0] }}
              transition={isJumping || isMelting || isMeltedFlat ? { duration: 0.1 } : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative cursor-pointer group z-10"
              onClick={triggerJump}
              title="Haz clic para hacer saltar a Rimuru"
            >
              <div className="absolute inset-0 bg-rolero-purple/25 blur-3xl rounded-full scale-110 -z-10 animate-pulse-slow" />
              <RimuruMascot
                variant={paletteMode}
                isJumping={isJumping}
                onAnimationEnd={handleAnimationEnd}
                isArmWaving={isArmWaving}
                isArmExtended={isArmExtended}
                onArmAnimationEnd={handleArmAnimationEnd}
                isMelting={isMelting}
                isMeltedFlat={isMeltedFlat}
                onMeltAnimationEnd={handleMeltAnimationEnd}
                className="w-64 h-auto drop-shadow-lg group-hover:scale-105 transition-transform"
              />
            </motion.div>

            {/* Sombra de suelo */}
            <div
              className={`rounded-full pointer-events-none ${
                isMeltedFlat ? 'w-64 h-5 -mt-3' : 'w-52 h-4.5 -mt-3.5'
              } ${isJumping ? 'rimuru-shadow-jump' : isMelting ? 'rimuru-shadow-melt' : ''}`}
              style={{
                background: shadowGradients[paletteMode] || shadowGradients.branding,
                filter: 'blur(2px)',
              }}
            />
          </div>

          <h1
            className="font-kosugi font-extrabold text-rolero-purple leading-none select-none mb-3"
            style={{ fontSize: '110px', textShadow: '0 8px 40px rgba(167,139,250,0.3)' }}
          >
            ROLERO
          </h1>

          <div className="flex items-center gap-2 text-rolero-pink font-serifJp text-2xl font-bold tracking-[0.3em] mb-6">
            <span>✦</span>
            <span>ロレロ</span>
            <span>✦</span>
          </div>

          <div className="flex items-center gap-3 px-8 py-3.5 rounded-full bg-white/90 border-2 border-rolero-pink/40 shadow-rolero-glow">
            <span className="font-kosugi text-xl font-semibold text-rolero-deep tracking-wide">
              しばらくお待ちください
            </span>
            <SoftHeartIcon className="text-rolero-pink text-2xl" />
          </div>
        </div>

        {/* 3. Footer con redes y nubes */}
        <div className="flex flex-col items-center w-full z-10">
          <div className="flex items-center gap-3 mb-6 px-6 py-2 rounded-full bg-white/75 border border-rolero-secondary/40 text-sm font-bold text-rolero-deep shadow-sm">
            <span className="text-rolero-purple font-extrabold">FOLLOW:</span>
            <span className="text-rolero-pink">@ROLERO</span>
            <span>✦</span>
            <span className="text-rolero-deep/70">#TikTokLive</span>
          </div>

          <div className="w-full pointer-events-none">
            <svg viewBox="0 0 1080 200" fill="none" className="w-full">
              <path d="M0 130 C180 80 360 140 540 100 C720 60 900 120 1080 90 L1080 200 L0 200 Z" fill="#C4B5FD" fillOpacity="0.25" />
              <path d="M0 150 C220 110 440 160 700 125 C960 90 1020 130 1080 120 L1080 200 L0 200 Z" fill="#A78BFA" fillOpacity="0.18" />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER MODO HORIZONTAL 16:9 (FULLSCREEN 1920x1080 MAJESTUOSO Y ORIGINAL)
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div className="w-full h-full bg-rolero-bg relative overflow-hidden flex flex-col items-center justify-center font-kosugi select-none">

      {/* === FONDO DECORATIVO === */}
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, #C4B5FD 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Destellos flotantes decorativos */}
      <div className="absolute top-[8%] left-[6%] text-rolero-pink/50 text-2xl animate-float select-none pointer-events-none">✦</div>
      <div className="absolute top-[12%] right-[8%] text-rolero-purple/40 text-3xl animate-float-slow select-none pointer-events-none">✧</div>
      <div className="absolute top-[6%] left-[30%] text-rolero-cyan/40 text-xl animate-sparkle select-none pointer-events-none">✦</div>
      <div className="absolute top-[18%] right-[25%] text-rolero-pink/30 text-lg animate-float select-none pointer-events-none">✧</div>
      <div className="absolute bottom-[20%] left-[8%] text-rolero-cream/60 text-2xl animate-sparkle select-none pointer-events-none">✦</div>
      <div className="absolute bottom-[15%] right-[6%] text-rolero-purple/40 text-xl animate-float select-none pointer-events-none">✧</div>
      <div className="absolute bottom-[25%] left-[40%] text-rolero-pink/30 text-lg animate-float-slow select-none pointer-events-none">✦</div>
      <div className="absolute top-[45%] left-[3%] text-rolero-secondary/50 text-2xl animate-float select-none pointer-events-none">◇</div>
      <div className="absolute top-[40%] right-[3%] text-rolero-secondary/50 text-2xl animate-float-slow select-none pointer-events-none">◇</div>

      {/* === CONTENIDO CENTRAL === */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center justify-center text-center z-10"
      >
        {/* Badge superior */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-2 mb-4 px-5 py-2 rounded-full bg-white/70 border border-rolero-secondary/50 shadow-rolero-subtle"
        >
          <span className="w-2 h-2 rounded-full bg-rolero-pink animate-pulse"></span>
          <span className="text-sm font-bold text-rolero-deep/70 tracking-widest">STARTING SOON</span>
          <span className="w-2 h-2 rounded-full bg-rolero-pink animate-pulse"></span>
        </motion.div>

        {/* Mascota Rimuru con Máscara de Shizue */}
        <div className="relative flex flex-col items-center">
          <motion.div
            animate={isJumping || isMelting ? { y: 0 } : isMeltedFlat ? { y: 0 } : { y: [0, -9, 0] }}
            transition={isJumping || isMelting || isMeltedFlat ? { duration: 0.1 } : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="mb-1 relative cursor-pointer group z-10"
            onClick={triggerJump}
            title="Haz clic para hacer saltar a Rimuru"
          >
            <div className="absolute inset-0 bg-rolero-purple/25 blur-2xl rounded-full scale-90 -z-10 animate-pulse-slow" />
            <RimuruMascot
              variant={paletteMode}
              isJumping={isJumping}
              onAnimationEnd={handleAnimationEnd}
              isArmWaving={isArmWaving}
              isArmExtended={isArmExtended}
              onArmAnimationEnd={handleArmAnimationEnd}
              isMelting={isMelting}
              isMeltedFlat={isMeltedFlat}
              onMeltAnimationEnd={handleMeltAnimationEnd}
              className={`${sizeClasses[sizeMode] || sizeClasses.medium} ${isJumping || isMelting ? '' : 'drop-shadow-md group-hover:scale-105 transition-transform'}`}
            />
          </motion.div>

          <div
            className={`rounded-full pointer-events-none ${
              isJumping
                ? 'rimuru-shadow-jump'
                : isMelting
                ? 'rimuru-shadow-melt'
                : ''
            } ${
              isMeltedFlat
                ? sizeMode === 'small'
                  ? 'w-42 h-3.5 -mt-2'
                  : sizeMode === 'large'
                  ? 'w-64 h-5 -mt-3'
                  : 'w-54 h-4.5 -mt-2.5'
                : sizeMode === 'small'
                ? 'w-32 h-3.5 -mt-3'
                : sizeMode === 'large'
                ? 'w-48 h-5 -mt-4'
                : 'w-40 h-4 -mt-3.5'
            }`}
            style={{
              background: shadowGradients[paletteMode] || shadowGradients.branding,
              filter: 'blur(2px)',
            }}
          />
        </div>

        {/* Wordmark ROLERO gigante */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="mb-4"
        >
          <h1
            className="font-kosugi font-extrabold text-rolero-purple leading-none select-none"
            style={{ fontSize: 'clamp(100px, 14vw, 220px)', textShadow: '0 8px 40px rgba(167,139,250,0.25)' }}
          >
            ROLERO
          </h1>
        </motion.div>

        {/* Subtexto ロレロ */}
        <div className="flex items-center gap-3 mb-10 text-rolero-pink font-serifJp">
          <span className="text-xl animate-sparkle">✦</span>
          <span className="text-2xl font-bold tracking-[0.3em]">ロレロ</span>
          <span className="text-xl animate-sparkle">✦</span>
        </div>

        {/* Texto japonés principal */}
        <div className="flex items-center gap-6 mb-10">
          <span className="text-rolero-pink/70 font-serifJp text-xl animate-sparkle">✦ ✦</span>
          <h2
            className="font-kosugi font-extrabold text-rolero-deep tracking-wider"
            style={{ fontSize: 'clamp(32px, 4vw, 60px)' }}
          >
            配信準備中
          </h2>
          <span className="text-rolero-pink/70 font-serifJp text-xl animate-sparkle">✦ ✦</span>
        </div>

        {/* Badge de espera */}
        <motion.div
          whileHover={{ scale: 1.03 }}
          className="flex items-center gap-3 px-10 py-4 rounded-full bg-white/80 border-2 border-rolero-pink/40 shadow-rolero-glow"
        >
          <span className="font-kosugi text-xl font-semibold text-rolero-deep tracking-wide">
            しばらくお待ちください
          </span>
          <SoftHeartIcon className="text-rolero-pink text-2xl" />
        </motion.div>
      </motion.div>

      {/* === DECORACIÓN INFERIOR DE NUBES/COLINAS === */}
      <div className="absolute bottom-0 left-0 w-full pointer-events-none">
        <svg viewBox="0 0 1920 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          {/* Capa trasera morada profunda */}
          <path d="M0 180 C200 120 450 200 700 140 C950 80 1200 180 1450 130 C1700 80 1850 160 1920 140 L1920 220 L0 220 Z" fill="#C4B5FD" fillOpacity="0.3" />
          {/* Capa intermedia lavanda */}
          <path d="M0 190 C300 150 550 210 850 170 C1150 130 1400 200 1650 160 C1800 140 1900 170 1920 165 L1920 220 L0 220 Z" fill="#A78BFA" fillOpacity="0.25" />
          {/* Capa frontal rosa suave */}
          <path d="M0 205 C250 185 500 215 750 195 C1000 175 1300 210 1600 190 C1780 180 1880 195 1920 195 L1920 220 L0 220 Z" fill="#F472B6" fillOpacity="0.2" />
        </svg>
      </div>

      {/* Footer con info del sistema */}
      <div className="absolute bottom-2 left-6 text-[10px] text-rolero-deep/40 font-mono select-none">
        ◇ ROLERO STREAM OVERLAY SYSTEM
      </div>
      <div className="absolute bottom-2 right-6 text-[10px] text-rolero-deep/40 font-mono select-none">
        STATUS: PREPARING ♡
      </div>

      {/* === PANEL PERSONALIZADOR MINIMIZABLE (SOLO EN NAVEGADOR NORMAL 16:9) === */}
      {!isObs && showControls && !isVertical && (
        <div className="absolute bottom-20 right-6 z-40 select-none">
          {!showCustomizer ? (
            <button
              onClick={() => setShowCustomizer(true)}
              className="px-3.5 py-2 rounded-2xl bg-white/95 backdrop-blur-md border-2 border-rolero-purple/40 shadow-rolero-glow text-xs font-bold text-rolero-deep flex items-center gap-2 hover:bg-white transition-all"
            >
              <span>🎭</span>
              <span>Personalizar Mascota</span>
              <span className="text-rolero-pink text-[10px]">✦</span>
            </button>
          ) : (
            <div className="bg-white/95 backdrop-blur-md px-4 py-3.5 rounded-2xl border-2 border-rolero-purple/40 shadow-rolero-glow flex flex-col gap-3 text-xs text-rolero-deep max-w-[290px] transition-all">
              <div className="flex items-center justify-between border-b border-rolero-secondary/40 pb-1.5 font-bold">
                <span className="flex items-center gap-1.5 text-xs text-rolero-deep font-bold">
                  <span>🎭</span> Personalizador Rimuru
                </span>
                <button
                  onClick={() => setShowCustomizer(false)}
                  className="w-5 h-5 rounded-full bg-rolero-bg hover:bg-rolero-pink/20 text-rolero-deep flex items-center justify-center font-bold"
                >
                  ✕
                </button>
              </div>

          {/* Escenario de vista previa interactiva con suelo */}
          <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-rolero-bg/80 border border-rolero-secondary/40 relative overflow-hidden">
            <div className="h-24 w-full flex flex-col items-center justify-end relative pb-1">
              {/* Resplandor ambiental de fondo */}
              <div className="absolute inset-0 bg-rolero-purple/10 rounded-xl" />
              {/* Línea de suelo de referencia (transform-origin: bottom center) */}
              <div className="absolute bottom-1 left-3 right-3 h-px border-b border-dashed border-rolero-purple/40" />

              <RimuruMascot
                variant={paletteMode}
                isJumping={isJumping}
                onAnimationEnd={handleAnimationEnd}
                isArmWaving={isArmWaving}
                isArmExtended={isArmExtended}
                onArmAnimationEnd={handleArmAnimationEnd}
                isMelting={isMelting}
                isMeltedFlat={isMeltedFlat}
                onMeltAnimationEnd={handleMeltAnimationEnd}
                className="w-24 h-auto relative z-10 cursor-pointer"
                onClick={triggerJump}
                title="Haz clic aquí o en los botones para probar las animaciones"
              />

              {/* Sombra de contacto en la vista previa (Sincronizada) */}
              <div
                className={`rounded-full pointer-events-none relative z-0 ${
                  isMeltedFlat ? 'w-24 h-1.5 -mt-0.5' : 'w-20 h-2 -mt-1'
                } ${isJumping ? 'rimuru-shadow-jump' : isMelting ? 'rimuru-shadow-melt' : ''}`}
                style={{
                  background: shadowGradients[paletteMode] || shadowGradients.branding,
                  filter: 'blur(1.5px)',
                }}
              />
            </div>
            <span className="text-[9px] text-rolero-deep/60 mt-1 font-mono">
              transform-origin: bottom center
            </span>
          </div>

          {/* Botones de acción de animación */}
          <div className="flex flex-col gap-1.5">
            <div className="grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={triggerJump}
                disabled={isJumping || isArmWaving || isMelting}
                className={`py-2 px-1 rounded-xl font-bold text-[11px] flex flex-col items-center justify-center gap-0.5 transition-all shadow-sm ${isJumping
                  ? 'bg-rolero-purple/50 text-white cursor-not-allowed scale-[0.98]'
                  : 'bg-gradient-to-r from-rolero-purple to-rolero-pink text-white hover:brightness-105 active:scale-95 shadow-rolero-subtle'
                  }`}
              >
                <span className="text-sm">{isJumping ? '💨' : '🦘'}</span>
                <span>{isJumping ? 'Saltando...' : 'Salto'}</span>
              </button>

              <button
                type="button"
                onClick={triggerWave}
                disabled={isJumping || isArmWaving || isMelting}
                className={`py-2 px-1 rounded-xl font-bold text-[11px] flex flex-col items-center justify-center gap-0.5 transition-all shadow-sm ${isArmWaving
                  ? 'bg-amber-500/50 text-white cursor-not-allowed scale-[0.98]'
                  : 'bg-gradient-to-r from-rolero-pink to-amber-500 text-white hover:brightness-105 active:scale-95 shadow-rolero-subtle'
                  }`}
              >
                <span className="text-sm">{isArmWaving ? '✨' : '👋'}</span>
                <span>{isArmWaving ? 'Saludando...' : 'Brazo'}</span>
              </button>

              <button
                type="button"
                onClick={triggerMelt}
                disabled={isJumping || isArmWaving || isMelting}
                className={`py-2 px-1 rounded-xl font-bold text-[11px] flex flex-col items-center justify-center gap-0.5 transition-all shadow-sm ${isMelting
                  ? 'bg-cyan-500/50 text-white cursor-not-allowed scale-[0.98]'
                  : 'bg-gradient-to-r from-rolero-cyan to-rolero-purple text-white hover:brightness-105 active:scale-95 shadow-rolero-subtle'
                  }`}
              >
                <span className="text-sm">{isMelting ? '💧' : '🫠'}</span>
                <span>{isMelting ? 'Derritiendo...' : 'Derretirse'}</span>
              </button>
            </div>

            {/* Fila de interruptores de estado continuo */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={toggleArmExtended}
                className={`py-1.5 px-2 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 transition-all border ${isArmExtended
                  ? 'bg-rolero-deep text-white border-rolero-deep shadow-sm'
                  : 'bg-rolero-bg hover:bg-rolero-secondary/20 text-rolero-deep border-rolero-secondary/40'
                  }`}
              >
                <span>{isArmExtended ? '🖐️' : '🤚'}</span>
                <span>{isArmExtended ? 'Brazo ON' : 'Brazo Ext.'}</span>
              </button>

              <button
                type="button"
                onClick={toggleMeltedFlat}
                className={`py-1.5 px-2 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 transition-all border ${isMeltedFlat
                  ? 'bg-rolero-purple text-white border-rolero-purple shadow-sm'
                  : 'bg-rolero-bg hover:bg-rolero-secondary/20 text-rolero-deep border-rolero-secondary/40'
                  }`}
              >
                <span>🫠</span>
                <span>{isMeltedFlat ? 'Charco ON' : 'Charco Plano'}</span>
              </button>
            </div>
          </div>

          {/* Control de Animaciones en OBS / Stream */}
          <div className="flex flex-col gap-2 p-2.5 rounded-2xl bg-rolero-bg/80 border border-rolero-secondary/40">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-rolero-deep/80 tracking-wider flex items-center gap-1">
                <span>🔄</span> En Stream / OBS:
              </span>
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold transition-all ${autoJumpEnabled ? 'bg-emerald-500/15 text-emerald-700 border border-emerald-500/30' : 'bg-rose-500/15 text-rose-700 border border-rose-500/30'
                }`}>
                {autoJumpEnabled ? `Activo (${autoJumpInterval}s)` : 'Pausado'}
              </span>
            </div>

            {/* Tipo de animación para OBS */}
            <div className="flex flex-col gap-1">
              <span className="text-[9px] text-rolero-deep/70 font-semibold">Tipo en directo:</span>
              <div className="grid grid-cols-4 gap-1">
                {[
                  { id: 'jump', label: '🦘 Salto' },
                  { id: 'wave', label: '👋 Brazo' },
                  { id: 'melt', label: '🫠 Derretir' },
                  { id: 'alternate', label: '✨ Alt. (3)' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleAnimTypeChange(t.id)}
                    className={`py-1 rounded-lg text-[9px] font-bold transition-all border ${streamAnimType === t.id
                      ? 'bg-rolero-purple text-white border-rolero-purple shadow-sm'
                      : 'bg-white hover:bg-rolero-secondary/20 text-rolero-deep border-rolero-secondary/40'
                      }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Frecuencia de repetición */}
            <div className="flex flex-col gap-1">
              <span className="text-[9px] text-rolero-deep/70 font-semibold">Frecuencia:</span>
              <div className="grid grid-cols-4 gap-1">
                {[
                  { label: '8s', val: 8, title: 'Cada 8 segundos' },
                  { label: '10s ★', val: 10, title: 'Cada 10 segundos' },
                  { label: '15s', val: 15, title: 'Cada 15 segundos' },
                  { label: 'Off', val: 0, title: 'Desactivar animación automática' },
                ].map((opt) => {
                  const isActive = (opt.val === 0 && !autoJumpEnabled) || (autoJumpEnabled && autoJumpInterval === opt.val);
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => handleIntervalSetting(opt.val)}
                      title={opt.title}
                      className={`py-1 rounded-lg text-[10px] font-bold transition-all border ${isActive
                        ? 'bg-rolero-purple text-white border-rolero-purple shadow-sm'
                        : 'bg-white hover:bg-rolero-secondary/20 text-rolero-deep border-rolero-secondary/40'
                        }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <span className="text-[9px] text-rolero-deep/60 leading-tight">
              {autoJumpEnabled
                ? streamAnimType === 'alternate'
                  ? `En OBS, Rimuru alternará entre saltar, saludar y derretirse cada ${autoJumpInterval}s.`
                  : streamAnimType === 'wave'
                    ? `En OBS, Rimuru saludará con su brazo cada ${autoJumpInterval}s.`
                    : streamAnimType === 'melt'
                      ? `En OBS, Rimuru se derretirá cada ${autoJumpInterval}s.`
                      : `En OBS, Rimuru saltará cada ${autoJumpInterval}s.`
                : 'Animación automática pausada. Solo se activará manualmente.'}
            </span>
          </div>

          {/* Color del Slime */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-rolero-deep/70 tracking-wider">
              Color Slime (Cara intacta):
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handlePaletteChange('branding')}
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1 border ${paletteMode === 'branding'
                  ? 'bg-rolero-purple text-white border-rolero-purple shadow-sm'
                  : 'bg-rolero-bg hover:bg-rolero-secondary/20 text-rolero-deep border-rolero-secondary/40'
                  }`}
              >
                <span>🟣</span> Rolero Pastel
              </button>
              <button
                type="button"
                onClick={() => handlePaletteChange('branding-pink')}
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1 border ${paletteMode === 'branding-pink'
                  ? 'bg-rolero-pink text-white border-rolero-pink shadow-sm'
                  : 'bg-rolero-bg hover:bg-rolero-secondary/20 text-rolero-deep border-rolero-secondary/40'
                  }`}
              >
                <span>🌸</span> Rosa Rolero
              </button>
              <button
                type="button"
                onClick={() => handlePaletteChange('branding-cyan')}
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1 border ${paletteMode === 'branding-cyan'
                  ? 'bg-rolero-cyan text-rolero-deep font-extrabold border-rolero-cyan shadow-sm'
                  : 'bg-rolero-bg hover:bg-rolero-secondary/20 text-rolero-deep border-rolero-secondary/40'
                  }`}
              >
                <span>💧</span> Cyan Rolero
              </button>
              <button
                type="button"
                onClick={() => handlePaletteChange('original')}
                className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center gap-1 border ${paletteMode === 'original'
                  ? 'bg-sky-500 text-white border-sky-500 shadow-sm'
                  : 'bg-rolero-bg hover:bg-rolero-secondary/20 text-rolero-deep border-rolero-secondary/40'
                  }`}
              >
                <span>✨</span> Original Azul
              </button>
            </div>
          </div>

          {/* Tamaño */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-bold text-rolero-deep/70 tracking-wider">
              Tamaño en Escena:
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => handleSizeChange('small')}
                className={`flex-1 py-1 rounded-xl text-[10px] font-bold transition-all border ${sizeMode === 'small'
                  ? 'bg-rolero-deep text-white border-rolero-deep'
                  : 'bg-rolero-bg hover:bg-rolero-secondary/20 text-rolero-deep border-rolero-secondary/40'
                  }`}
              >
                Pequeño
              </button>
              <button
                type="button"
                onClick={() => handleSizeChange('medium')}
                className={`flex-1 py-1 rounded-xl text-[10px] font-bold transition-all border ${sizeMode === 'medium'
                  ? 'bg-rolero-deep text-white border-rolero-deep'
                  : 'bg-rolero-bg hover:bg-rolero-secondary/20 text-rolero-deep border-rolero-secondary/40'
                  }`}
              >
                Mediano ★
              </button>
              <button
                type="button"
                onClick={() => handleSizeChange('large')}
                className={`flex-1 py-1 rounded-xl text-[10px] font-bold transition-all border ${sizeMode === 'large'
                  ? 'bg-rolero-deep text-white border-rolero-deep'
                  : 'bg-rolero-bg hover:bg-rolero-secondary/20 text-rolero-deep border-rolero-secondary/40'
                  }`}
              >
                Grande
              </button>
            </div>
          </div>
        </div>
          )}
        </div>
      )}
    </div>
  );
};
