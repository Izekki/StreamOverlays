import React from 'react';
import { motion } from 'framer-motion';
import { SoftHeartIcon } from '../base/DecorativeAccents';
import { RimuruMascot } from '../base/RimuruMascot';

/**
 * Escena Ending Stream (THANK YOU / またね！)
 * Soporta Horizontal 16:9 (fluido) y Vertical 9:16 (1080x1920 TikTok)
 */
export const EndingView = ({ isVertical = false }) => {
  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER MODO VERTICAL 9:16 (1080 x 1920) PARA TIKTOK / SHORTS
  // ═══════════════════════════════════════════════════════════════════════════
  if (isVertical) {
    return (
      <div className="w-[1080px] h-[1920px] bg-rolero-bg relative overflow-hidden flex flex-col items-center justify-between py-24 font-kosugi select-none">
        {/* Fondo con patrón de puntos */}
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #C4B5FD 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Destellos decorativos */}
        <div className="absolute top-[8%] left-[8%] text-rolero-pink/50 text-2xl animate-float pointer-events-none">✦</div>
        <div className="absolute top-[12%] right-[10%] text-rolero-purple/40 text-3xl animate-float-slow pointer-events-none">✧</div>
        <div className="absolute top-[32%] left-[6%] text-rolero-cyan/40 text-xl animate-sparkle pointer-events-none">✦</div>
        <div className="absolute bottom-[24%] right-[8%] text-rolero-pink/30 text-2xl animate-float pointer-events-none">✧</div>

        {/* 1. Header Superior */}
        <div className="flex flex-col items-center gap-3 z-10">
          <div className="flex items-center gap-2 px-6 py-2 rounded-full bg-white/85 border border-rolero-secondary/50 shadow-rolero-subtle">
            <span className="w-2.5 h-2.5 rounded-full bg-rolero-pink animate-pulse"></span>
            <span className="text-base font-extrabold text-rolero-deep/80 tracking-widest">STREAM ENDED</span>
            <span className="w-2.5 h-2.5 rounded-full bg-rolero-pink animate-pulse"></span>
          </div>
          <div className="flex items-center gap-3 text-rolero-pink font-serifJp">
            <span className="text-xl animate-sparkle">✦</span>
            <h2 className="font-kosugi font-extrabold text-rolero-deep text-3xl tracking-wider">
              またね！
            </h2>
            <span className="text-xl animate-sparkle">✦</span>
          </div>
        </div>

        {/* 2. Contenido Central: Rimuru Waving + Título */}
        <div className="flex flex-col items-center z-10 my-auto text-center px-8">
          <div className="relative flex flex-col items-center mb-6">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10"
            >
              <div className="absolute inset-0 bg-rolero-purple/25 blur-3xl rounded-full scale-110 -z-10 animate-pulse-slow" />
              <RimuruMascot
                variant="branding"
                isArmWaving={true}
                className="w-56 h-auto drop-shadow-lg"
              />
            </motion.div>
            <div
              className="w-48 h-4 rounded-full -mt-3 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(67, 47, 110, 0.5) 0%, transparent 75%)',
                filter: 'blur(2px)',
              }}
            />
          </div>

          <h1
            className="font-kosugi font-extrabold text-rolero-purple leading-tight select-none mb-3"
            style={{ fontSize: '92px', textShadow: '0 8px 40px rgba(167,139,250,0.3)' }}
          >
            THANK YOU
          </h1>

          <div className="flex items-center gap-2 text-rolero-pink font-serifJp text-2xl font-bold tracking-[0.3em] mb-6">
            <span>✦</span>
            <span>配信終了</span>
            <span>✦</span>
          </div>

          <div className="flex items-center gap-3 px-8 py-3.5 rounded-full bg-white/90 border-2 border-rolero-pink/40 shadow-rolero-glow">
            <span className="font-kosugi text-xl font-semibold text-rolero-deep tracking-wide">
              見てくれてありがとう！
            </span>
            <SoftHeartIcon className="text-rolero-pink text-2xl" />
          </div>
        </div>

        {/* 3. Footer con Redes y Nubes 1080px */}
        <div className="flex flex-col items-center w-full z-10">
          <div className="flex items-center gap-4 mb-6 px-7 py-2.5 rounded-full bg-white/80 border border-rolero-secondary/40 text-sm font-bold text-rolero-deep shadow-sm">
            <span className="text-rolero-purple font-extrabold">FOLLOW:</span>
            <span className="text-rolero-pink">@ROLERO</span>
            <span>✦</span>
            <span className="text-rolero-deep/70">Next stream soon ♡</span>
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
  // RENDER MODO HORIZONTAL 16:9 (ADAPTABLE A CUALQUIER MONITOR)
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div className="w-full h-full bg-rolero-bg relative overflow-hidden flex flex-col items-center justify-center font-kosugi select-none py-6">
      {/* Fondo con patrón de puntos */}
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, #C4B5FD 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Destellos flotantes */}
      <div className="absolute top-[10%] left-[7%] text-rolero-pink/50 text-2xl animate-float select-none pointer-events-none">✦</div>
      <div className="absolute top-[14%] right-[9%] text-rolero-purple/40 text-3xl animate-float-slow select-none pointer-events-none">✧</div>
      <div className="absolute bottom-[22%] left-[9%] text-rolero-cream/60 text-2xl animate-sparkle select-none pointer-events-none">✦</div>
      <div className="absolute bottom-[17%] right-[7%] text-rolero-purple/40 text-xl animate-float select-none pointer-events-none">✧</div>
      <div className="absolute top-[45%] left-[4%] text-rolero-secondary/50 text-2xl animate-float select-none pointer-events-none">◇</div>
      <div className="absolute top-[40%] right-[4%] text-rolero-secondary/50 text-2xl animate-float-slow select-none pointer-events-none">◇</div>

      {/* Contenido Central */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center justify-center text-center z-10"
      >
        {/* Badge superior */}
        <div className="flex items-center gap-2 mb-8 px-5 py-2 rounded-full bg-white/70 border border-rolero-secondary/50 shadow-rolero-subtle">
          <span className="w-2 h-2 rounded-full bg-rolero-pink animate-pulse"></span>
          <span className="text-sm font-bold text-rolero-deep/70 tracking-widest">ENDING STREAM</span>
          <span className="w-2 h-2 rounded-full bg-rolero-pink animate-pulse"></span>
        </div>

        {/* Título Principal */}
        <motion.h1
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="font-kosugi font-extrabold text-rolero-purple mb-4 select-none"
          style={{
            fontSize: 'clamp(70px, 10vw, 160px)',
            textShadow: '0 6px 30px rgba(167,139,250,0.25)',
          }}
        >
          THANK YOU
        </motion.h1>

        {/* Texto japonés */}
        <div className="flex items-center gap-4 mb-10">
          <span className="text-rolero-pink font-serifJp text-xl animate-sparkle">✦</span>
          <h2
            className="font-kosugi font-bold text-rolero-deep tracking-[0.3em]"
            style={{ fontSize: 'clamp(28px, 3.5vw, 52px)' }}
          >
            またね！
          </h2>
          <span className="text-rolero-pink font-serifJp text-xl animate-sparkle">✦</span>
        </div>

        {/* Badge de agradecimiento */}
        <div className="flex items-center gap-3 px-10 py-4 rounded-full bg-white/80 border-2 border-rolero-pink/40 shadow-rolero-glow mb-8">
          <span className="font-kosugi text-xl font-semibold text-rolero-deep">
            見てくれてありがとう！
          </span>
          <SoftHeartIcon className="text-rolero-pink text-2xl" />
        </div>

        {/* Redes sociales */}
        <div className="flex items-center gap-8 text-base font-kosugi text-rolero-deep/70">
          <span className="font-bold text-rolero-purple">FOLLOW ME</span>
          <span className="flex items-center gap-2"><span className="text-rolero-pink">✦</span> / ROLERO</span>
          <span className="flex items-center gap-2"><span className="text-rolero-pink">✦</span> @rolero_stream</span>
        </div>
      </motion.div>

      {/* Decoración inferior de nubes */}
      <div className="absolute bottom-0 left-0 w-full pointer-events-none">
        <svg viewBox="0 0 1920 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path d="M0 180 C200 120 400 200 600 160 C800 120 1000 180 1200 140 C1400 100 1600 160 1920 130 L1920 220 L0 220 Z" fill="#C4B5FD" fillOpacity="0.25" />
          <path d="M0 200 C300 150 500 210 700 170 C900 130 1100 190 1400 160 C1600 140 1750 175 1920 150 L1920 220 L0 220 Z" fill="#A78BFA" fillOpacity="0.18" />
          <path d="M0 215 C250 185 550 220 800 200 C1050 180 1300 215 1550 195 C1700 180 1820 205 1920 195 L1920 220 L0 220 Z" fill="#C4B5FD" fillOpacity="0.3" />
        </svg>
      </div>

      <div className="absolute bottom-2 left-6 text-[10px] text-rolero-deep/40 font-mono select-none">◇ ROLERO STREAM OVERLAY</div>
      <div className="absolute bottom-2 right-6 text-[10px] text-rolero-deep/40 font-mono select-none">STATUS: ENDING ♡</div>
    </div>
  );
};
