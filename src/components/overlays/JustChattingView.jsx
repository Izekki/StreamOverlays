import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';
import { Wordmark } from '../base/Wordmark';
import { WindowControls, SoftHeartIcon } from '../base/DecorativeAccents';

// ─── Componente Mensaje de Chat ───────────────────────────────────────────────
const ChatMessage = ({ msg }) => {
  const badgeColors = {
    moderator: '#7C3AED',
    subscriber: '#F286D2',
    vip: '#8BDFF2',
    broadcaster: '#A78BFA',
  };

  const getBadgeColor = (badges) => {
    if (!badges || !badges.length) return null;
    const found = Object.keys(badgeColors).find((k) =>
      badges.some((b) => b.type === k || b.id === k)
    );
    return found ? badgeColors[found] : null;
  };

  const badgeColor = getBadgeColor(msg.badges);
  const color = msg.color || '#A78BFA';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -20, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 350, damping: 26 }}
      className="flex items-start gap-2.5 bg-white/85 backdrop-blur-sm rounded-2xl p-3 border border-rolero-secondary/40 shadow-sm"
    >
      <div
        className="mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}88` }}
      />
      <div className="flex flex-col gap-0.5 min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {badgeColor && (
            <span
              className="text-[9px] font-bold px-1.5 py-0.5 rounded text-white"
              style={{ backgroundColor: badgeColor }}
            >
              MOD
            </span>
          )}
          <span className="font-kosugi font-bold text-xs truncate" style={{ color }}>
            {msg.name}
          </span>
        </div>
        <p className="font-kosugi text-xs text-gray-800 leading-snug break-words">
          {msg.message}
        </p>
      </div>
    </motion.div>
  );
};

// ─── Hook Streamlabs Chat (Socket API) ─────────────────────────────────────────
function useStreamlabsChat() {
  const [messages, setMessages] = useState([
    { id: 'm1', name: 'PlayerOne', message: 'ナイスプレイ！ (¡Buena jugada!)', color: '#A78BFA' },
    { id: 'm2', name: 'PixelAngel', message: 'いい感じ！ ✦', color: '#F286D2' },
    { id: 'm3', name: 'GameNeko', message: 'がんばって！ (¡Ánimo!)', color: '#8BDFF2' },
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
            const newMsg = {
              id: `${Date.now()}-${Math.random()}`,
              name: msg.name || msg.displayName || 'Anon',
              message: msg.message,
              color: msg.color || '#A78BFA',
              badges: msg.badges || [],
            };
            setMessages((prev) => [...prev.slice(-35), newMsg]);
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
 * Escena 2. JUST CHATTING
 * Soporta Horizontal 16:9 (1920x1080) y Vertical 9:16 (1080x1920 para TikTok / Shorts)
 */
export const JustChattingView = ({ isVertical = false }) => {
  const { messages } = useStreamlabsChat();
  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER MODO VERTICAL 9:16 (1080 x 1920) PARA TIKTOK / SHORTS
  // ═══════════════════════════════════════════════════════════════════════════
  if (isVertical) {
    return (
      <div
        className="w-full h-full relative overflow-hidden font-kosugi select-none"
        style={{ width: '1080px', height: '1920px', background: 'transparent' }}
      >
        {/* Destellos flotantes decorativos en zonas libres */}
        <div className="absolute top-[5%] left-[4%] text-rolero-pink text-xl animate-float pointer-events-none">✦</div>
        <div className="absolute top-[5%] right-[4%] text-rolero-purple/50 text-2xl animate-float-slow pointer-events-none">✧</div>
        <div className="absolute top-[32%] left-[2%] text-rolero-cyan/60 text-lg animate-sparkle pointer-events-none">✦</div>
        <div className="absolute top-[32%] right-[2%] text-rolero-pink/40 text-xl animate-float pointer-events-none">✧</div>


        {/* ─── BARRA SUPERIOR (HEADER TIKTOK CHATTING) ─── */}
        <div className="absolute top-5 left-8 right-8 h-14 bg-white/95 backdrop-blur-md px-5 rounded-2xl border-2 border-rolero-secondary/60 shadow-rolero-subtle flex items-center justify-between z-30">
          <div className="flex items-center gap-3">
            <Wordmark variant="compact" size="sm" />
            <span className="px-2.5 py-0.5 bg-rolero-purple text-white rounded-full text-[10px] font-black tracking-widest uppercase shadow-sm">
              JUST CHATTING
            </span>
          </div>
          <div className="flex items-center gap-2 bg-rolero-bg px-3 py-1 rounded-full border border-rolero-secondary/50 text-xs font-bold text-rolero-deep">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>雑談 LIVE (9:16)</span>
            <span className="text-rolero-pink ml-1">♡</span>
          </div>
        </div>

        {/* ─── 1. MARCO PROTAGONISTA DE CÁMARA (16:9 EXACTO: 960 x 540 px) ─── */}
        <div
          className="absolute z-10 pointer-events-none"
          style={{
            left: '60px',
            top: '95px',
            width: '960px',
            height: '540px',
          }}
        >
          <div className="w-full h-full relative rounded-3xl border-[4px] border-rolero-purple shadow-rolero-glow overflow-hidden">
            {/* Header del marco de cámara */}
            <div className="absolute top-0 left-0 right-0 h-9 bg-white/95 backdrop-blur-md border-b-2 border-rolero-purple/30 flex items-center justify-between px-4 z-20">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-bold text-rolero-deep tracking-wider">
                  WEBCAM STREAM (16:9)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-rolero-pink/20 text-rolero-pink text-[10px] font-bold">
                  LIVE
                </span>
                <div className="flex items-center gap-1.5 text-xs text-rolero-deep/60 font-bold">
                  <span>─</span>
                  <span>▢</span>
                  <span className="text-rolero-pink">✕</span>
                </div>
              </div>
            </div>

            {/* Esquinas angulares retro */}
            <div className="absolute top-11 left-3 w-7 h-7 border-t-[3px] border-l-[3px] border-rolero-pink rounded-tl z-20"></div>
            <div className="absolute top-11 right-3 w-7 h-7 border-t-[3px] border-r-[3px] border-rolero-pink rounded-tr z-20"></div>
            <div className="absolute bottom-9 left-3 w-7 h-7 border-b-[3px] border-l-[3px] border-rolero-pink rounded-bl z-20"></div>
            <div className="absolute bottom-9 right-3 w-7 h-7 border-b-[3px] border-r-[3px] border-rolero-pink rounded-br z-20"></div>

            {/* Barra inferior del marco */}
            <div className="absolute bottom-0 left-0 right-0 h-8 bg-white/90 backdrop-blur-md border-t-2 border-rolero-secondary/40 flex items-center justify-between px-4 z-20 text-[11px] font-bold text-rolero-deep/70">
              <span className="flex items-center gap-1.5">
                <span className="text-rolero-pink">✦</span>
                <span>ROLERO • STREAM FEED</span>
              </span>
              <span className="text-rolero-pink">♡ ♡ ♡</span>
            </div>
            {/* El interior es 100% transparente para que la cámara en OBS encaje debajo */}
          </div>
        </div>

        {/* ─── 2. PANEL DE CHAT VERTICAL (960 x 1180 px) ─── */}
        <div
          className="absolute z-20 flex flex-col pointer-events-auto"
          style={{
            left: '60px',
            top: '665px',
            width: '960px',
            height: '1210px',
          }}
        >
          <div className="w-full h-full bg-white/95 backdrop-blur-md rounded-3xl border-[3.5px] border-rolero-secondary shadow-rolero-soft flex flex-col overflow-hidden">
            {/* Header del Chat */}
            <div className="px-5 py-3.5 bg-rolero-bg/85 border-b border-rolero-secondary/40 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-rolero-pink text-base animate-sparkle">✦</span>
                <span className="font-kosugi text-sm font-bold text-rolero-deep">
                  TIKTOK CHAT / コメント
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-rolero-deep/70">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>STREAMLABS LIVE</span>
              </div>
            </div>

            {/* Subtítulo de bienvenida */}
            <div className="px-5 py-2.5 bg-rolero-bg/40 border-b border-rolero-secondary/30 flex items-center justify-between">
              <span className="text-xs font-bold text-rolero-deep/80">
                チャットに参加してね！ (¡Escribe en el chat!)
              </span>
              <span className="text-xs text-rolero-pink">✦ ✧ ✦</span>
            </div>

            {/* Mensajes en tiempo real con scroll suave */}
            <div ref={chatContainerRef} className="flex-1 p-5 overflow-y-auto no-scrollbar flex flex-col gap-3">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <ChatMessage key={msg.id} msg={msg} />
                ))}
              </AnimatePresence>
            </div>

            {/* Footer del chat */}
            <div className="px-6 py-4 bg-rolero-bg/90 border-t border-rolero-secondary/40 flex items-center justify-between text-xs font-kosugi text-rolero-deep">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-rolero-purple">FOLLOW:</span>
                <span className="text-rolero-pink font-bold">@ROLERO</span>
              </div>
              <div className="flex items-center gap-2 font-serifJp text-rolero-deep/70">
                <span>見てくれてありがとう！</span>
                <SoftHeartIcon className="text-rolero-pink text-sm" />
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
  // Coordenadas fijas para la cámara 16:9:
  // Ancho: 1280px, Alto: 720px
  // Posición: Left: 60px, Top: 130px
  const CAM_W = 1280;
  const CAM_H = 720;
  const CAM_L = 60;
  const CAM_T = 130;

  return (
    <div
      className="w-full h-full relative overflow-hidden font-kosugi select-none"
      style={{ width: '1920px', height: '1080px', background: 'transparent' }}
    >
      {/* ═════════════════════════════════════════════════════════════════════════
          CAPAS DE FONDO PASTEL (#F7F3FA) QUE RODEAN LA CÁMARA (SIN TAPARLA)
          El hueco [CAM_L, CAM_T, CAM_W, CAM_H] = [60, 130, 1280, 720] es 100% transparente.
      ═════════════════════════════════════════════════════════════════════════ */}

      {/* 1. Franja Superior (1920 x 130px) */}
      <div
        className="absolute top-0 left-0 w-full bg-rolero-bg z-0"
        style={{ height: `${CAM_T}px` }}
      >
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage: 'radial-gradient(circle, #C4B5FD 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        {/* Destellos decorativos */}
        <div className="absolute top-6 left-12 text-rolero-pink text-xl animate-float">✦</div>
        <div className="absolute top-8 left-96 text-rolero-purple/40 text-2xl animate-float-slow">✧</div>
        <div className="absolute top-5 right-72 text-rolero-cyan/60 text-lg animate-sparkle">✦</div>
      </div>

      {/* 2. Franja Inferior (1920 x 230px = 1080 - 130 - 720) */}
      <div
        className="absolute left-0 w-full bg-rolero-bg z-0"
        style={{ top: `${CAM_T + CAM_H}px`, height: `${1080 - (CAM_T + CAM_H)}px` }}
      >
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage: 'radial-gradient(circle, #C4B5FD 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        {/* Colinas decorativas SVG en la parte baja */}
        <div className="absolute bottom-0 left-0 w-full pointer-events-none">
          <svg viewBox="0 0 1920 180" fill="none" className="w-full">
            <path
              d="M0 130 C300 90 600 150 900 110 C1200 70 1500 130 1920 100 L1920 180 L0 180 Z"
              fill="#C4B5FD"
              fillOpacity="0.22"
            />
            <path
              d="M0 150 C350 120 700 165 1100 135 C1500 105 1750 145 1920 130 L1920 180 L0 180 Z"
              fill="#A78BFA"
              fillOpacity="0.18"
            />
            <text x="140" y="145" fontSize="14" fill="#F286D2" fillOpacity="0.6">✦</text>
            <text x="960" y="130" fontSize="16" fill="#F286D2" fillOpacity="0.5">✦</text>
            <text x="1700" y="140" fontSize="14" fill="#8BDFF2" fillOpacity="0.6">✧</text>
          </svg>
        </div>

        {/* Footer info */}
        <div className="absolute bottom-3 left-10 flex items-center gap-6 text-xs text-rolero-deep/70">
          <span className="font-bold text-rolero-purple text-sm">ROLERO</span>
          <span className="font-serifJp text-rolero-pink">ロレロ</span>
          <span className="opacity-40">|</span>
          <span>✦ TWITCH: /ROLERO</span>
          <span>✦ FACEBOOK: /ROLERO</span>
        </div>
        <div className="absolute bottom-3 right-10 text-xs font-serifJp text-rolero-deep/60 flex items-center gap-2">
          <span className="text-rolero-pink animate-sparkle">✦</span>
          <span>楽しい時間を一緒に！</span>
          <SoftHeartIcon className="text-rolero-pink" />
        </div>
      </div>

      {/* 3. Franja Lateral Izquierda (60px x 720px) */}
      <div
        className="absolute left-0 bg-rolero-bg z-0"
        style={{ top: `${CAM_T}px`, width: `${CAM_L}px`, height: `${CAM_H}px` }}
      >
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage: 'radial-gradient(circle, #C4B5FD 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="absolute top-24 left-4 text-rolero-secondary text-lg animate-float">◇</div>
        <div className="absolute bottom-24 left-4 text-rolero-pink/50 text-base animate-sparkle">✦</div>
      </div>

      {/* 4. Franja Lateral Derecha (Detrás y alrededor del Chat) */}
      <div
        className="absolute right-0 bg-rolero-bg z-0"
        style={{
          top: `${CAM_T}px`,
          left: `${CAM_L + CAM_W}px`,
          width: `${1920 - (CAM_L + CAM_W)}px`,
          height: `${CAM_H}px`,
        }}
      >
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage: 'radial-gradient(circle, #C4B5FD 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
      </div>

      {/* ═════════════════════════════════════════════════════════════════════════
          HEADER SUPERIOR DE LA ESCENA
      ═════════════════════════════════════════════════════════════════════════ */}
      <div className="absolute top-0 left-0 w-full h-[110px] px-10 flex items-center justify-between z-20 pointer-events-none">
        <div className="flex items-center gap-4">
          <Wordmark variant="compact" size="md" />
          <span className="px-3.5 py-1 bg-rolero-purple text-white rounded-full text-xs font-bold font-kosugi shadow-sm">
            2. JUST CHATTING
          </span>
          <span className="font-serifJp text-sm text-rolero-pink font-semibold">
            ロレロとおしゃべり！
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-rolero-deep/70 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-rolero-secondary/50 shadow-rolero-subtle">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-bold">LIVE CHAT SESSION</span>
            <span className="text-rolero-pink">♡</span>
          </div>
          {/* Botones estilo ventana retro */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 border border-rolero-secondary/40 text-rolero-deep/60 text-xs font-bold">
            <span className="w-3.5 h-3.5 rounded-full hover:bg-rolero-purple/20 flex items-center justify-center">─</span>
            <span className="w-3.5 h-3.5 rounded-full hover:bg-rolero-purple/20 flex items-center justify-center">▢</span>
            <span className="w-3.5 h-3.5 rounded-full hover:bg-rolero-pink/30 text-rolero-pink flex items-center justify-center">✕</span>
          </div>
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════════════
          MARCO DE LA WEBCAM (16:9 EXACTO: 1280 x 720 px)
          El interior es 100% TRANSPARENTE para que tu cámara en OBS se vea por debajo.
      ═════════════════════════════════════════════════════════════════════════ */}
      <div
        className="absolute z-10 pointer-events-none"
        style={{
          left: `${CAM_L}px`,
          top: `${CAM_T}px`,
          width: `${CAM_W}px`,
          height: `${CAM_H}px`,
        }}
      >
        {/* Contenedor del marco con borde lavanda 3px */}
        <div className="w-full h-full relative rounded-3xl border-[3.5px] border-rolero-secondary shadow-rolero-soft overflow-hidden">
          {/* Barra de título superior del marco */}
          <div className="absolute top-0 left-0 right-0 h-10 bg-white/85 backdrop-blur-md border-b-2 border-rolero-secondary/40 flex items-center justify-between px-5 z-20">
            <div className="flex items-center gap-2">
              <span className="text-rolero-pink text-sm animate-sparkle">✦</span>
              <span className="font-kosugi text-xs font-bold text-rolero-deep tracking-wider">
                WEBCAM FRAME / LIVE FEED
              </span>
              <span className="text-[10px] text-rolero-deep/50 font-mono">(16:9 HD)</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-0.5 rounded-full bg-rolero-pink/20 text-rolero-pink text-[10px] font-bold">
                1920 × 1080 RATIO
              </span>
              <div className="flex items-center gap-1.5 text-xs text-rolero-deep/60 font-bold">
                <span>─</span>
                <span>▢</span>
                <span className="text-rolero-pink">✕</span>
              </div>
            </div>
          </div>

          {/* Esquinas interiores estilo retícula/mira */}
          <div className="absolute top-14 left-4 w-8 h-8 border-t-4 border-l-4 border-rolero-purple/70 rounded-tl-lg z-20"></div>
          <div className="absolute top-14 right-4 w-8 h-8 border-t-4 border-r-4 border-rolero-purple/70 rounded-tr-lg z-20"></div>
          <div className="absolute bottom-12 left-4 w-8 h-8 border-b-4 border-l-4 border-rolero-purple/70 rounded-bl-lg z-20"></div>
          <div className="absolute bottom-12 right-4 w-8 h-8 border-b-4 border-r-4 border-rolero-purple/70 rounded-br-lg z-20"></div>

          {/* Badge flotante LIVE centrado */}
          <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-rolero-purple/90 text-white shadow-md">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[10px] font-bold font-kosugi tracking-widest">LIVE CAM</span>
          </div>

          {/* Barra inferior del marco */}
          <div className="absolute bottom-0 left-0 right-0 h-9 bg-white/80 backdrop-blur-md border-t-2 border-rolero-secondary/40 flex items-center justify-between px-5 z-20">
            <div className="flex items-center gap-2 text-[11px] font-kosugi text-rolero-deep/80 font-bold">
              <span className="text-rolero-pink">✦</span>
              <span>ROLERO / CAM</span>
            </div>
            <div className="flex items-center gap-1 text-rolero-pink text-xs">
              <span>♡</span>
              <span>♡</span>
              <span>♡</span>
            </div>
          </div>

          {/* ÁREA TRANSPARENTE: El fondo es transparent, sin elementos que tapen */}
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════════════
          PANEL DE CHAT LATERAL (DERECHA: 480 px de ancho)
      ═════════════════════════════════════════════════════════════════════════ */}
      <div
        className="absolute z-20 flex flex-col pointer-events-auto"
        style={{
          left: `${CAM_L + CAM_W + 40}px`,
          top: `${CAM_T}px`,
          width: `${1920 - (CAM_L + CAM_W + 40) - 60}px`, // ~480px
          height: `${CAM_H}px`,
        }}
      >
        <div className="w-full h-full bg-white/90 backdrop-blur-md rounded-3xl border-[3px] border-rolero-secondary shadow-rolero-soft flex flex-col overflow-hidden">
          {/* Header del Chat */}
          <WindowControls title="ROLERO / CHAT" className="bg-rolero-bg/80" />

          {/* Subtítulo del Chat */}
          <div className="px-4 py-2.5 bg-rolero-bg/50 border-b border-rolero-secondary/30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-rolero-deep">CHAT</span>
              <span className="text-[11px] font-serifJp text-rolero-pink font-semibold">
                ロレロとおしゃべり！
              </span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-rolero-deep/60">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>EN VIVO</span>
            </div>
          </div>

          {/* Lista de Mensajes con auto-scroll */}
          <div ref={chatContainerRef} className="flex-1 p-3.5 overflow-y-auto no-scrollbar flex flex-col gap-2">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <ChatMessage key={msg.id} msg={msg} />
              ))}
            </AnimatePresence>
          </div>

          {/* Footer del Chat */}
          <div className="px-4 py-2.5 bg-rolero-bg/80 border-t border-rolero-secondary/30 flex items-center justify-between text-[11px] font-kosugi text-rolero-deep/70">
            <span className="flex items-center gap-1">
              <span className="text-rolero-pink">♡</span> STREAM CHAT
            </span>
            <span className="font-serifJp text-[10px] text-rolero-pink">
              楽しい時間を！
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
