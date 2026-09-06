import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';
import { Wordmark } from '../base/Wordmark';
import { WindowControls } from '../base/DecorativeAccents';

// ─── Componente Mensaje de Chat Compacto ───────────────────────────────────────
const ChatMessage = ({ msg }) => {
  const color = msg.color || '#A78BFA';
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 15, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 15, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 350, damping: 28 }}
      className="flex items-start gap-2 bg-white/85 backdrop-blur-sm rounded-xl p-2.5 border border-rolero-secondary/40 shadow-sm"
    >
      <div
        className="mt-1 w-2 h-2 rounded-full flex-shrink-0"
        style={{ backgroundColor: color, boxShadow: `0 0 5px ${color}88` }}
      />
      <div className="flex flex-col min-w-0 flex-1">
        <span className="font-kosugi font-bold text-[11px] truncate" style={{ color }}>
          {msg.name}
        </span>
        <span className="font-kosugi text-xs text-gray-800 leading-snug break-words">
          {msg.message}
        </span>
      </div>
    </motion.div>
  );
};

// ─── Hook Streamlabs Chat (Socket API) ─────────────────────────────────────────
function useStreamlabsChat() {
  const [messages, setMessages] = useState([
    { id: 'm1', name: 'PlayerOne', message: 'ナイスプレイ！ (¡Buena jugada!)', color: '#A78BFA' },
    { id: 'm2', name: 'PixelAngel', message: 'いい感じ！ ✦', color: '#F286D2' },
    { id: 'm3', name: 'StarrySky', message: 'GG!! ✦', color: '#8BDFF2' },
  ]);
  const socketRef = useRef(null);
  const token = import.meta.env.VITE_STREAMLABS_SOCKET_TOKEN;

  useEffect(() => {
    if (!token) return;

    try {
      socketRef.current = io(`https://sockets.streamlabs.com?token=${token}`, {
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
      });

      socketRef.current.on('event', (data) => {
        if (!data || !data.type) return;

        if (data.type === 'chatmessage' && Array.isArray(data.message)) {
          data.message.forEach((msg) => {
            if (!msg || !msg.message) return;
            setMessages((prev) => [
              ...prev.slice(-30),
              {
                id: `${Date.now()}-${Math.random()}`,
                name: msg.name || msg.displayName || 'Anon',
                message: msg.message,
                color: msg.color || '#A78BFA',
              },
            ]);
          });
        }
      });
    } catch (e) {
      console.error('[Streamlabs Chat] Error:', e);
    }

    return () => {
      socketRef.current?.disconnect();
    };
  }, [token]);

  return { messages };
}

/**
 * Escena 3. GAMEPLAY OVERLAY
 * Soporta Horizontal 16:9 (1920x1080) y Vertical 9:16 (1080x1920 para TikTok / Shorts)
 */
export const GameplayView = ({ isVertical = false }) => {
  const { messages } = useStreamlabsChat();
  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Dimensiones matemáticas para 16:9 exactos (Horizontal):
  // Pantalla de juego: 1360 x 765 px (1360 / 765 = 16 / 9)
  const GAME_W = 1360;
  const GAME_H = 765;
  const GAME_L = 40;
  const GAME_T = 110;

  // Cámara Webcam: 448 x 252 px (448 / 252 = 16 / 9 exacto)
  const CAM_W = 448;
  const CAM_H = 252;
  const CAM_L = 1432;
  const CAM_T = 110;

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER MODO VERTICAL 9:16 (1080 x 1920) PARA TIKTOK LIVE
  // ═══════════════════════════════════════════════════════════════════════════
  if (isVertical) {
    return (
      <div
        className="w-full h-full relative overflow-hidden font-kosugi select-none"
        style={{ width: '1080px', height: '1920px', background: 'transparent' }}
      >
        {/* Destellos flotantes decorativos en esquinas libres */}
        <div className="absolute top-[3%] left-[4%] text-rolero-pink text-xl animate-float pointer-events-none">✦</div>
        <div className="absolute top-[3%] right-[4%] text-rolero-purple/50 text-2xl animate-float-slow pointer-events-none">✧</div>
        <div className="absolute top-[32%] left-[2%] text-rolero-cyan/60 text-lg animate-sparkle pointer-events-none">✦</div>
        <div className="absolute top-[32%] right-[2%] text-rolero-pink/40 text-xl animate-float pointer-events-none">✧</div>


        {/* ─── BARRA SUPERIOR (HEADER TIKTOK) ─── */}
        <div className="absolute top-5 left-8 right-8 h-14 bg-white/95 backdrop-blur-md px-5 rounded-2xl border-2 border-rolero-secondary/60 shadow-rolero-subtle flex items-center justify-between z-30">
          <div className="flex items-center gap-3">
            <Wordmark variant="compact" size="sm" />
            <span className="px-2.5 py-0.5 bg-rolero-pink text-white rounded-full text-[10px] font-black tracking-widest uppercase shadow-sm">
              TIKTOK LIVE
            </span>
          </div>
          <div className="flex items-center gap-2 bg-rolero-bg px-3 py-1 rounded-full border border-rolero-secondary/50 text-xs font-bold text-rolero-deep">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>GAMEPLAY 9:16</span>
            <span className="text-rolero-pink ml-1">♡</span>
          </div>
        </div>

        {/* ─── 1. ZONA DE WEBCAM / AVATAR (16:9 EXACTO: 960 x 540 px) ─── */}
        <div
          className="absolute z-10 pointer-events-none"
          style={{
            left: '60px',
            top: '95px',
            width: '960px',
            height: '540px',
          }}
        >
          <div className="w-full h-full relative rounded-3xl border-[3.5px] border-rolero-purple/90 shadow-rolero-soft overflow-hidden">
            {/* Header del marco de la cámara */}
            <div className="absolute top-0 left-0 right-0 h-8 bg-white/90 backdrop-blur-md border-b-2 border-rolero-purple/30 flex items-center justify-between px-4 z-20">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-[11px] font-bold text-rolero-deep">WEBCAM / VTUBER FEED</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-rolero-purple/15 text-rolero-purple text-[9px] font-bold">
                  16:9 HD
                </span>
                <div className="flex items-center gap-1 text-[10px] text-rolero-deep/60 font-bold">
                  <span>─</span>
                  <span>▢</span>
                  <span className="text-rolero-pink">✕</span>
                </div>
              </div>
            </div>

            {/* Esquinas angulares retro */}
            <div className="absolute top-10 left-3 w-6 h-6 border-t-2 border-l-2 border-rolero-pink rounded-tl z-20"></div>
            <div className="absolute top-10 right-3 w-6 h-6 border-t-2 border-r-2 border-rolero-pink rounded-tr z-20"></div>
            <div className="absolute bottom-8 left-3 w-6 h-6 border-b-2 border-l-2 border-rolero-pink rounded-bl z-20"></div>
            <div className="absolute bottom-8 right-3 w-6 h-6 border-b-2 border-r-2 border-rolero-pink rounded-br z-20"></div>

            {/* Barra inferior */}
            <div className="absolute bottom-0 left-0 right-0 h-7 bg-white/85 backdrop-blur-md border-t-2 border-rolero-secondary/40 flex items-center justify-between px-4 z-20 text-[10px] font-bold text-rolero-deep/70">
              <span>ROLERO • ロレロ</span>
              <span className="text-rolero-pink">✦ ✧ ✦</span>
            </div>
            {/* El hueco es 100% transparente para OBS */}
          </div>
        </div>

        {/* ─── 2. ZONA DE JUEGO (16:9 EXACTO: 960 x 540 px) ─── */}
        <div
          className="absolute z-10 pointer-events-none"
          style={{
            left: '60px',
            top: '665px',
            width: '960px',
            height: '540px',
          }}
        >
          <div className="w-full h-full relative rounded-3xl border-[3.5px] border-rolero-secondary/80 shadow-rolero-soft overflow-hidden">
            <div className="absolute top-3 left-3 w-8 h-8 border-t-4 border-l-4 border-rolero-purple/80 rounded-tl-lg z-20"></div>
            <div className="absolute top-3 right-3 w-8 h-8 border-t-4 border-r-4 border-rolero-purple/80 rounded-tr-lg z-20"></div>
            <div className="absolute bottom-3 left-3 w-8 h-8 border-b-4 border-l-4 border-rolero-purple/80 rounded-bl-lg z-20"></div>
            <div className="absolute bottom-3 right-3 w-8 h-8 border-b-4 border-r-4 border-rolero-purple/80 rounded-br-lg z-20"></div>

            <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-black/40 backdrop-blur-sm text-white/90 text-[10px] font-mono border border-white/20 z-20">
              GAME FEED (16:9 RATIO)
            </div>
            {/* El hueco es 100% transparente para el juego en OBS */}
          </div>
        </div>

        {/* ─── 3. ZONA DE CHAT STREAMLABS & ACCENTOS (960 x 640 px) ─── */}
        <div
          className="absolute z-20 flex flex-col pointer-events-auto"
          style={{
            left: '60px',
            top: '1235px',
            width: '960px',
            height: '650px',
          }}
        >
          <div className="w-full h-full bg-white/95 backdrop-blur-md rounded-3xl border-[3px] border-rolero-secondary shadow-rolero-soft flex flex-col overflow-hidden">
            <div className="px-5 py-3 bg-rolero-bg/80 border-b border-rolero-secondary/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-rolero-pink text-sm animate-sparkle">✦</span>
                <span className="font-kosugi text-xs font-bold text-rolero-deep">
                  LIVE CHAT / コメント
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-rolero-deep/70">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>STREAMLABS CONNECTED</span>
              </div>
            </div>

            <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto no-scrollbar flex flex-col gap-2.5">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <ChatMessage key={msg.id} msg={msg} />
                ))}
              </AnimatePresence>
            </div>

            <div className="px-5 py-3 bg-rolero-bg/90 border-t border-rolero-secondary/30 flex items-center justify-between text-xs font-kosugi text-rolero-deep">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-rolero-purple">FOLLOW:</span>
                <span className="text-rolero-pink font-bold">@ROLERO</span>
              </div>
              <div className="flex items-center gap-3 text-rolero-deep/70 text-[11px]">
                <span>#TikTokLive</span>
                <span>✦</span>
                <span>#RoleroStream</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER MODO HORIZONTAL 16:9 (1920 x 1080)
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div
      className="w-full h-full relative overflow-hidden font-kosugi select-none"
      style={{ width: '1920px', height: '1080px', background: 'transparent' }}
    >
      {/* ═════════════════════════════════════════════════════════════════════════
          BARRA SUPERIOR (HEADER DEL OVERLAY)
      ═════════════════════════════════════════════════════════════════════════ */}
      <div className="absolute top-4 left-10 right-10 h-16 bg-white/90 backdrop-blur-md px-6 rounded-2xl border-2 border-rolero-secondary/60 shadow-rolero-subtle flex items-center justify-between z-30">
        <div className="flex items-center gap-4">
          <Wordmark variant="compact" size="sm" />
          <span className="px-3 py-1 bg-rolero-purple/15 text-rolero-deep rounded-full text-xs font-bold font-kosugi border border-rolero-purple/30">
            3. GAMEPLAY OVERLAY
          </span>
        </div>

        {/* Centro: Badge de Modo Juego */}
        <div className="flex items-center gap-2 bg-rolero-bg px-4 py-1.5 rounded-full border border-rolero-secondary/50">
          <span className="text-rolero-pink text-xs animate-sparkle">✦</span>
          <span className="text-xs font-bold text-rolero-deep">GAMEPLAY MODE</span>
          <div className="flex items-center gap-1 text-rolero-pink text-xs ml-1">
            <span>♡</span>
            <span>♡</span>
            <span>♡</span>
          </div>
        </div>

        {/* Botones estilo ventana retro */}
        <div className="flex items-center gap-1.5 text-rolero-deep/60 text-xs font-bold">
          <span className="w-4 h-4 rounded-full bg-rolero-bg hover:bg-rolero-purple/20 flex items-center justify-center">─</span>
          <span className="w-4 h-4 rounded-full bg-rolero-bg hover:bg-rolero-purple/20 flex items-center justify-center">▢</span>
          <span className="w-4 h-4 rounded-full bg-rolero-bg hover:bg-rolero-pink/30 text-rolero-pink flex items-center justify-center">✕</span>
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════════════
          1. RECUADRO DE JUEGO (16:9 EXACTO: 1360 x 765 px)
          El interior es 100% TRANSPARENTE para que el juego en OBS se vea por debajo.
      ═════════════════════════════════════════════════════════════════════════ */}
      <div
        className="absolute z-10 pointer-events-none"
        style={{
          left: `${GAME_L}px`,
          top: `${GAME_T}px`,
          width: `${GAME_W}px`,
          height: `${GAME_H}px`,
        }}
      >
        <div className="w-full h-full relative rounded-3xl border-[3.5px] border-rolero-secondary/80 shadow-rolero-soft overflow-hidden">
          {/* Esquinas decorativas estilo retícula de juego */}
          <div className="absolute top-3 left-3 w-8 h-8 border-t-4 border-l-4 border-rolero-purple/80 rounded-tl-lg z-20"></div>
          <div className="absolute top-3 right-3 w-8 h-8 border-t-4 border-r-4 border-rolero-purple/80 rounded-tr-lg z-20"></div>
          <div className="absolute bottom-3 left-3 w-8 h-8 border-b-4 border-l-4 border-rolero-purple/80 rounded-bl-lg z-20"></div>
          <div className="absolute bottom-3 right-3 w-8 h-8 border-b-4 border-r-4 border-rolero-purple/80 rounded-br-lg z-20"></div>

          {/* Badge 16:9 sutil en la esquina superior del juego */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-black/40 backdrop-blur-sm text-white/90 text-[10px] font-mono border border-white/20 z-20">
            GAME FEED (16:9 RATIO)
          </div>

          {/* Fondo transparente para el juego */}
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════════════
          2. MARCO DE CÁMARA / WEBCAM FRAME (16:9 EXACTO: 448 x 252 px)
          El interior es 100% TRANSPARENTE para que la cara del streamer se vea debajo.
      ═════════════════════════════════════════════════════════════════════════ */}
      <div
        className="absolute z-20 pointer-events-none"
        style={{
          left: `${CAM_L}px`,
          top: `${CAM_T}px`,
          width: `${CAM_W}px`,
          height: `${CAM_H}px`,
        }}
      >
        <div className="w-full h-full relative rounded-2xl border-[3px] border-rolero-secondary shadow-rolero-soft overflow-hidden">
          {/* Header del marco de la cámara */}
          <div className="absolute top-0 left-0 right-0 h-8 bg-white/90 backdrop-blur-md border-b-2 border-rolero-secondary/40 flex items-center justify-between px-3 z-20">
            <div className="flex items-center gap-1.5">
              <span className="text-rolero-pink text-xs animate-sparkle">✦</span>
              <span className="font-kosugi text-[11px] font-bold text-rolero-deep">
                WEBCAM / CAM
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-rolero-pink/20 text-rolero-pink text-[9px] font-bold">
                16:9 HD
              </span>
              <div className="flex items-center gap-1 text-[10px] text-rolero-deep/60 font-bold">
                <span>─</span>
                <span>▢</span>
                <span className="text-rolero-pink">✕</span>
              </div>
            </div>
          </div>

          {/* Esquinas interiores de la cámara */}
          <div className="absolute top-10 left-2 w-5 h-5 border-t-2 border-l-2 border-rolero-pink/70 rounded-tl z-20"></div>
          <div className="absolute top-10 right-2 w-5 h-5 border-t-2 border-r-2 border-rolero-pink/70 rounded-tr z-20"></div>
          <div className="absolute bottom-8 left-2 w-5 h-5 border-b-2 border-l-2 border-rolero-pink/70 rounded-bl z-20"></div>
          <div className="absolute bottom-8 right-2 w-5 h-5 border-b-2 border-r-2 border-rolero-pink/70 rounded-br z-20"></div>

          {/* Barra inferior del marco de la cámara */}
          <div className="absolute bottom-0 left-0 right-0 h-7 bg-white/85 backdrop-blur-md border-t-2 border-rolero-secondary/40 flex items-center justify-between px-3 z-20 text-[10px] font-bold text-rolero-deep/70">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>ROLERO</span>
            </span>
            <span className="text-rolero-pink">♡ ♡ ♡</span>
          </div>

          {/* ÁREA TRANSPARENTE: la cámara va debajo en OBS */}
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════════════
          3. PANEL DE CHAT (DEBAJO DE LA WEBCAM: 448 px ancho)
      ═════════════════════════════════════════════════════════════════════════ */}
      <div
        className="absolute z-20 flex flex-col pointer-events-auto"
        style={{
          left: `${CAM_L}px`,
          top: `${CAM_T + CAM_H + 16}px`,
          width: `${CAM_W}px`,
          height: `${GAME_H - CAM_H - 16}px`, // ~497px de chat
        }}
      >
        <div className="w-full h-full bg-white/90 backdrop-blur-md rounded-2xl border-[3px] border-rolero-secondary shadow-rolero-soft flex flex-col overflow-hidden">
          {/* Header del Chat */}
          <WindowControls title="ROLERO / CHAT" className="bg-rolero-bg/80" />

          {/* Subtítulo */}
          <div className="px-3 py-2 bg-rolero-bg/50 border-b border-rolero-secondary/30 flex items-center justify-between">
            <span className="text-xs font-bold text-rolero-deep">CHAT</span>
            <span className="text-[10px] font-serifJp text-rolero-pink font-semibold">
              ロレロとおしゃべり！
            </span>
          </div>

          {/* Mensajes en tiempo real con scroll */}
          <div ref={chatContainerRef} className="flex-1 p-3 overflow-y-auto no-scrollbar flex flex-col gap-2">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <ChatMessage key={msg.id} msg={msg} />
              ))}
            </AnimatePresence>
          </div>

          {/* Footer del chat */}
          <div className="px-3 py-2 bg-rolero-bg/80 border-t border-rolero-secondary/30 text-center text-[10px] font-serifJp text-rolero-deep/70">
            楽しい時間を一緒に！
          </div>
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════════════
          BARRA INFERIOR (FOOTER CON "NOW PLAYING" Y REDES)
      ═════════════════════════════════════════════════════════════════════════ */}
      <div className="absolute bottom-4 left-10 right-10 h-16 bg-white/90 backdrop-blur-md px-6 rounded-2xl border-2 border-rolero-secondary/60 shadow-rolero-subtle flex items-center justify-between z-30">
        {/* Widget NOW PLAYING */}
        <div className="flex items-center gap-3">
          <span className="p-2 rounded-xl bg-rolero-pink/20 text-rolero-pink text-base">🎮</span>
          <div className="flex flex-col">
            <span className="text-[10px] font-serifJp text-rolero-pink font-bold">
              NOW PLAYING / お気に入りのゲーム
            </span>
            <span className="text-xs font-kosugi font-extrabold text-rolero-deep">
              Indie Adventure Game
            </span>
          </div>
        </div>

        {/* Corazones y Estrellitas */}
        <div className="flex items-center gap-3 text-rolero-pink text-sm">
          <span>♡</span>
          <span className="text-rolero-purple">✦</span>
          <span>♡</span>
          <span className="text-rolero-cyan">✧</span>
          <span>♡</span>
        </div>

        {/* Redes Sociales */}
        <div className="flex items-center gap-5 text-xs font-kosugi text-rolero-deep">
          <span className="font-extrabold text-rolero-purple">FOLLOW ME</span>
          <span className="flex items-center gap-1.5 opacity-90">
            <span className="text-rolero-pink">✦</span> / ROLERO
          </span>
          <span className="opacity-40">|</span>
          <span className="font-serifJp text-[11px] text-rolero-deep/70">
            見てくれてありがとう！
          </span>
        </div>
      </div>
    </div>
  );
};
