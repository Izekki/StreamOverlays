import React from 'react';

/**
 * Escena Exclusiva: Overlay de Cámara ROLERO (Webcam Frame / LIVE FEED)
 * URLs soportadas: ?scene=overlaycam | ?scene=webcam | ?scene=cam | ?scene=camoverlay
 * Soporta Horizontal (16:9) y Vertical (9:16 para TikTok Live)
 */
export const WebcamFrameView = ({ isVertical = false }) => {
  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER MODO VERTICAL 9:16 (1080 x 1920) PARA TIKTOK / SHORTS
  // ═══════════════════════════════════════════════════════════════════════════
  if (isVertical) {
    return (
      <div
        className="w-[1080px] h-[1920px] relative p-6 font-kosugi select-none overflow-hidden bg-transparent"
      >
        <div
          className="w-full h-full relative rounded-3xl border-[5px] border-rolero-purple overflow-hidden flex flex-col justify-between pointer-events-none"
          style={{
            boxShadow: '0 0 0 3px rgba(109, 90, 168, 0.4), 0 12px 32px rgba(109, 90, 168, 0.35)',
          }}
        >
          {/* Header Superior Proporcional */}
          <div className="w-full h-16 bg-white/95 backdrop-blur-md border-b-[3px] border-rolero-purple/40 flex items-center justify-between px-6 z-20 shrink-0 shadow-sm">
            <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-rolero-purple text-white shadow-sm">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-sm font-black font-kosugi tracking-widest">
                LIVE
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm text-rolero-deep/80 font-bold">
              <span className="text-rolero-pink animate-sparkle">✦</span>
              <span>VERTICAL CAM FEED (9:16)</span>
            </div>

            <div className="flex items-center gap-2 text-sm font-bold">
              <span className="w-6 h-6 rounded-full bg-rolero-bg border border-rolero-secondary/50 text-rolero-deep flex items-center justify-center">─</span>
              <span className="w-6 h-6 rounded-full bg-rolero-bg border border-rolero-secondary/50 text-rolero-deep flex items-center justify-center">▢</span>
              <span className="w-6 h-6 rounded-full bg-rolero-pink/20 border border-rolero-pink/40 text-rolero-pink flex items-center justify-center">✕</span>
            </div>
          </div>

          {/* Esquinas angulares retro reforzadas */}
          <div className="absolute top-20 left-4 w-12 h-12 border-t-[5px] border-l-[5px] border-rolero-pink rounded-tl-lg z-20 pointer-events-none drop-shadow"></div>
          <div className="absolute top-20 right-4 w-12 h-12 border-t-[5px] border-r-[5px] border-rolero-pink rounded-tr-lg z-20 pointer-events-none drop-shadow"></div>
          <div className="absolute bottom-24 left-4 w-12 h-12 border-b-[5px] border-l-[5px] border-rolero-pink rounded-bl-lg z-20 pointer-events-none drop-shadow"></div>
          <div className="absolute bottom-24 right-4 w-12 h-12 border-b-[5px] border-r-[5px] border-rolero-pink rounded-br-lg z-20 pointer-events-none drop-shadow"></div>

          {/* Centro: 100% Transparente para la cámara de OBS */}
          <div className="flex-1 w-full bg-transparent pointer-events-none" />

          {/* Barra inferior Nameplate */}
          <div className="w-full relative bg-white/95 backdrop-blur-md border-t-[3px] border-rolero-purple/40 px-6 py-3 flex items-center justify-between z-20 shrink-0 shadow-sm">
            <div className="flex items-center gap-2 text-rolero-pink text-base">
              <span>♡</span>
              <span>♡</span>
            </div>

            <div className="flex items-center gap-3 px-6 py-1.5 rounded-full bg-rolero-bg border-2 border-rolero-purple/60 shadow-inner">
              <span className="text-rolero-pink text-base animate-sparkle">✦</span>
              <span
                className="font-kosugi text-xl font-extrabold text-rolero-deep tracking-wider"
                style={{ textShadow: '0 1px 2px rgba(109, 90, 168, 0.2)' }}
              >
                ROLERO
              </span>
              <span className="text-rolero-secondary font-bold text-base">•</span>
              <span className="font-serifJp text-lg font-bold text-rolero-pink tracking-widest">
                ロレロ
              </span>
              <span className="text-rolero-pink text-base animate-sparkle">✦</span>
            </div>

            <div className="flex items-center gap-2 text-rolero-pink text-base">
              <span>♡</span>
              <span>♡</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER MODO HORIZONTAL 16:9
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div
      className="w-full h-full relative p-2 font-kosugi select-none overflow-hidden bg-transparent"
    >
      <div
        className="w-full h-full relative rounded-2xl md:rounded-3xl border-[4px] border-rolero-purple/90 overflow-hidden flex flex-col justify-between pointer-events-none"
        style={{
          boxShadow: '0 0 0 2px rgba(109, 90, 168, 0.4), 0 8px 24px rgba(109, 90, 168, 0.35)',
        }}
      >
        {/* Header Retro */}
        <div className="w-full h-7 sm:h-9 bg-white/95 backdrop-blur-md border-b-[2.5px] border-rolero-purple/40 flex items-center justify-between px-3 sm:px-4 z-20 shrink-0 shadow-sm">
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rolero-purple text-white shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[10px] sm:text-xs font-black font-kosugi tracking-widest">
              LIVE
            </span>
          </div>

          <div className="hidden xs:flex items-center gap-1 text-[10px] text-rolero-deep/70 font-bold">
            <span className="text-rolero-pink animate-sparkle">✦</span>
            <span>WEBCAM FEED</span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold">
            <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-rolero-bg border border-rolero-secondary/50 text-rolero-deep flex items-center justify-center">─</span>
            <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-rolero-bg border border-rolero-secondary/50 text-rolero-deep flex items-center justify-center">▢</span>
            <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-rolero-pink/20 border border-rolero-pink/40 text-rolero-pink flex items-center justify-center">✕</span>
          </div>
        </div>

        {/* Esquinas angulares */}
        <div className="absolute top-9 sm:top-11 left-2 w-5 h-5 sm:w-7 sm:h-7 border-t-[3px] border-l-[3px] border-rolero-pink rounded-tl-md z-20 pointer-events-none drop-shadow-sm"></div>
        <div className="absolute top-9 sm:top-11 right-2 w-5 h-5 sm:w-7 sm:h-7 border-t-[3px] border-r-[3px] border-rolero-pink rounded-tr-md z-20 pointer-events-none drop-shadow-sm"></div>
        <div className="absolute bottom-10 sm:bottom-12 left-2 w-5 h-5 sm:w-7 sm:h-7 border-b-[3px] border-l-[3px] border-rolero-pink rounded-bl-md z-20 pointer-events-none drop-shadow-sm"></div>
        <div className="absolute bottom-10 sm:bottom-12 right-2 w-5 h-5 sm:w-7 sm:h-7 border-b-[3px] border-r-[3px] border-rolero-pink rounded-br-md z-20 pointer-events-none drop-shadow-sm"></div>

        {/* Centro 100% Transparente */}
        <div className="flex-1 w-full bg-transparent pointer-events-none" />

        {/* Barra inferior Nameplate */}
        <div className="w-full relative bg-white/95 backdrop-blur-md border-t-[2.5px] border-rolero-purple/40 px-3 py-1 sm:py-1.5 flex items-center justify-between z-20 shrink-0 shadow-sm">
          <div className="flex items-center gap-1 text-rolero-pink text-xs sm:text-sm">
            <span>♡</span>
            <span className="hidden sm:inline">♡</span>
          </div>

          <div className="flex items-center gap-2 px-3 sm:px-4 py-0.5 rounded-full bg-rolero-bg border-[1.5px] border-rolero-purple/60 shadow-inner">
            <span className="text-rolero-pink text-xs sm:text-sm animate-sparkle">✦</span>
            <span
              className="font-kosugi text-xs sm:text-sm md:text-base font-extrabold text-rolero-deep tracking-wider"
              style={{ textShadow: '0 1px 2px rgba(109, 90, 168, 0.2)' }}
            >
              ROLERO
            </span>
            <span className="text-rolero-secondary font-bold text-xs">•</span>
            <span className="font-serifJp text-xs sm:text-sm font-bold text-rolero-pink tracking-widest">
              ロレロ
            </span>
            <span className="text-rolero-pink text-xs sm:text-sm animate-sparkle">✦</span>
          </div>

          <div className="flex items-center gap-1 text-rolero-pink text-xs sm:text-sm">
            <span className="hidden sm:inline">♡</span>
            <span>♡</span>
          </div>
        </div>
      </div>
    </div>
  );
};
