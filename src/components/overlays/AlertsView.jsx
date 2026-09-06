import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import io from 'socket.io-client';

// ─── Motor de Sonidos Sintetizados Pastel ROLERO (Web Audio API) ─────────────
let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

// Genera sonidos equivalentes por categoría entre Twitch y Facebook
function playAlertSound(category = 'follow') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Helper para crear una nota suave con envolvente
    const playTone = ({ freq, start, duration, type = 'sine', gainVal = 0.15 }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(gainVal, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.05);
    };

    switch (category) {
      // ═══════════════════════════════════════════════════════════════════════
      // 1. FOLLOW & LIKES: (Twitch Follow == Facebook Follow == FB Like)
      // Chime dulce y acogedor de bienvenida (Arpegio pentatónico suave)
      // ═══════════════════════════════════════════════════════════════════════
      case 'follow': {
        const notes = [659.25, 783.99, 987.77]; // Mi5, Sol5, Si5
        notes.forEach((freq, idx) => {
          playTone({
            freq,
            start: now + idx * 0.1,
            duration: 0.5,
            type: 'sine',
            gainVal: 0.16,
          });
        });
        break;
      }

      // ═══════════════════════════════════════════════════════════════════════
      // 2. SUBS & ASISTENCIAS: (Twitch Sub/Gift == Facebook Supporter/Gift)
      // Fanfarria triunfal festiva / Level-Up mágico indie
      // ═══════════════════════════════════════════════════════════════════════
      case 'sub': {
        const subNotes = [523.25, 659.25, 783.99, 1046.50]; // Do5, Mi5, Sol5, Do6
        subNotes.forEach((freq, idx) => {
          playTone({
            freq,
            start: now + idx * 0.09,
            duration: 0.65,
            type: idx === 3 ? 'triangle' : 'sine',
            gainVal: 0.20,
          });
        });
        // Acorde armónico de campana brillante resonante al final
        setTimeout(() => {
          try {
            playTone({ freq: 1046.50, start: ctx.currentTime, duration: 0.8, type: 'sine', gainVal: 0.12 });
            playTone({ freq: 1318.51, start: ctx.currentTime, duration: 0.8, type: 'sine', gainVal: 0.10 });
          } catch {
            // Ignorar
          }
        }, 360);
        break;
      }

      // ═══════════════════════════════════════════════════════════════════════
      // 3. BITS & ESTRELLAS: (Twitch Bits == Facebook Stars)
      // Tintineo de monedas / Gemas mágicas cristalinas ("coin sparkle")
      // ═══════════════════════════════════════════════════════════════════════
      case 'currency': {
        const coinPitches = [1318.51, 1567.98, 2093.00, 2637.02]; // Mi6, Sol6, Do7, Mi7
        coinPitches.forEach((freq, idx) => {
          playTone({
            freq,
            start: now + idx * 0.06,
            duration: 0.35,
            type: 'triangle',
            gainVal: 0.15,
          });
        });
        break;
      }

      // ═══════════════════════════════════════════════════════════════════════
      // 4. COMPARTIDOS & SOCIAL: (Facebook Share == Raids / Hosts)
      // Notificación sociable expansiva / Whoosh-pop brillante
      // ═══════════════════════════════════════════════════════════════════════
      case 'share': {
        const shareNotes = [440.00, 659.25, 880.00]; // La4, Mi5, La5
        shareNotes.forEach((freq, idx) => {
          playTone({
            freq,
            start: now + idx * 0.08,
            duration: 0.45,
            type: 'sine',
            gainVal: 0.16,
          });
        });
        break;
      }

      default:
        playTone({ freq: 659.25, start: now, duration: 0.4, type: 'sine', gainVal: 0.15 });
        break;
    }
  } catch {
    // Si el navegador o OBS bloquea audio antes de interacción de usuario, no interrumpe el flujo
  }
}

/**
 * Escena de Alertas en Tiempo Real (ALERTS) - Soporta 1920x1080 y 1080x1920 (Vertical TikTok)
 */
export const AlertsView = ({ socketToken = '', isObsSource = false, isVertical = false }) => {
  const envToken = import.meta.env.VITE_STREAMLABS_SOCKET_TOKEN || socketToken || '';
  const [activeAlert, setActiveAlert] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [showTestPanel, setShowTestPanel] = useState(false);
  const [platformTab, setPlatformTab] = useState('twitch');
  const alertTimeoutRef = useRef(null);

  const isObs = isObsSource || (typeof window !== 'undefined' && (
    new URLSearchParams(window.location.search).get('obs') === 'true' ||
    Boolean(window.obsstudio)
  ));

  const triggerAlert = (alertData) => {
    if (alertTimeoutRef.current) {
      clearTimeout(alertTimeoutRef.current);
    }
    setActiveAlert(alertData);

    // Intentar reanudar AudioContext si estaba dormido en OBS
    getAudioContext();

    // Reproducir el sonido correspondiente a la categoría del evento
    playAlertSound(alertData.soundCategory || 'follow');

    alertTimeoutRef.current = setTimeout(() => {
      setActiveAlert(null);
    }, 6000);
  };

  useEffect(() => {
    if (!envToken) return;

    const streamlabsSocket = io(`https://sockets.streamlabs.com?token=${envToken}`, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
    });

    streamlabsSocket.on('connect', () => {
      setIsConnected(true);
      console.log('⚡ Streamlabs Alerts WebSocket conectado!');
    });

    streamlabsSocket.on('event', (eventData) => {
      if (!eventData || !eventData.message || eventData.message.length === 0) return;

      const event = eventData.message[0];
      const alertType = eventData.type;

      // ─── 1. EVENTOS DE TWITCH ───
      if (alertType === 'follow') {
        triggerAlert({
          platform: 'Twitch',
          soundCategory: 'follow', // Sonido de Follow
          badge: 'NUEVO SEGUIDOR',
          name: event.name || event.username || 'Nuevo Seguidor',
          subtitle: 'フォローありがとう！ (¡Gracias por seguir!)',
          color: 'pink',
          icon: '♡',
        });
      } else if (alertType === 'subscription' || alertType === 'resub') {
        const subTier = event.sub_plan ? ` • TIER ${event.sub_plan / 1000}` : '';
        triggerAlert({
          platform: 'Twitch',
          soundCategory: 'sub', // Sonido de Subscripción
          badge: `SUSCRIPCIÓN${subTier}`,
          name: event.name || event.username || 'Nuevo Suscriptor',
          subtitle: event.months ? `${event.months} meses suscripto ♡` : 'サブスクありがとう！',
          color: 'purple',
          icon: '✦',
        });
      } else if (alertType === 'subgift') {
        triggerAlert({
          platform: 'Twitch',
          soundCategory: 'sub', // Mismo sonido festivo de Sub
          badge: 'SUB REGALADA',
          name: `${event.name || event.giver} ➔ ${event.recipient}`,
          subtitle: 'サブスクギフトありがとう！',
          color: 'pink',
          icon: '🎁',
        });
      } else if (alertType === 'bits') {
        triggerAlert({
          platform: 'Twitch',
          soundCategory: 'currency', // Sonido de Bits (Monedas/Gemas)
          badge: `${event.amount} BITS CHEER`,
          name: event.name || 'Cheerer',
          subtitle: event.message || 'ビッツありがとう！',
          color: 'purple',
          icon: '💎',
        });
      }
      // ─── 2. EVENTOS DE FACEBOOK GAMING ───
      else if (alertType === 'facebook_follow') {
        triggerAlert({
          platform: 'Facebook',
          soundCategory: 'follow', // MISMO sonido de follow que Twitch
          badge: 'FACEBOOK SEGUIDOR',
          name: event.name || 'Nuevo Seguidor FB',
          subtitle: 'Facebookフォロー感謝！',
          color: 'cyan',
          icon: '👍',
        });
      } else if (alertType === 'facebook_like') {
        triggerAlert({
          platform: 'Facebook',
          soundCategory: 'follow', // MISMO sonido amigable de follow/like
          badge: 'FACEBOOK ME GUSTA',
          name: event.name || 'Alguien dio Me Gusta',
          subtitle: 'いいね！ありがとう ♡',
          color: 'pink',
          icon: '💖',
        });
      } else if (alertType === 'stars') {
        triggerAlert({
          platform: 'Facebook',
          soundCategory: 'currency', // MISMO sonido de monedas/gemas que los Bits de Twitch
          badge: `${event.amount} ESTRELLAS`,
          name: event.name || 'Estrellas FB',
          subtitle: event.message || 'スターありがとう！',
          color: 'orange',
          icon: '⭐',
        });
      } else if (alertType === 'facebook_share') {
        triggerAlert({
          platform: 'Facebook',
          soundCategory: 'share', // Sonido sociable de Compartido
          badge: 'COMPARTIÓ EL STREAM',
          name: event.name || 'Compartido',
          subtitle: 'シェアありがとう！',
          color: 'cyan',
          icon: '🔁',
        });
      } else if (alertType === 'supporter' || alertType === 'facebook_supporter') {
        triggerAlert({
          platform: 'Facebook',
          soundCategory: 'sub', // MISMO sonido triunfal de sub que Twitch
          badge: 'NUEVA ASISTENCIA (SUPPORTER)',
          name: event.name || 'Nuevo Supporter',
          subtitle: 'サポートありがとう！',
          color: 'purple',
          icon: '🤝',
        });
      } else if (alertType === 'facebook_gift_supporter') {
        triggerAlert({
          platform: 'Facebook',
          soundCategory: 'sub', // MISMO sonido triunfal de sub que Twitch
          badge: 'OBSEQUIADOR DE ASISTENCIAS',
          name: `${event.name} regaló asistencias`,
          subtitle: 'ギフトサポートありがとう！',
          color: 'pink',
          icon: '🎁',
        });
      }
    });

    streamlabsSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    return () => {
      streamlabsSocket.disconnect();
    };
  }, [envToken]);

  // ─── Botones de Prueba con Sonidos Equivalentes ───
  // Twitch
  const testTwitchFollow = () => triggerAlert({
    platform: 'Twitch', soundCategory: 'follow', badge: 'NUEVO SEGUIDOR', name: 'PixelGamer_99', subtitle: 'フォローありがとう！ (¡Gracias por seguir!)', color: 'pink', icon: '♡',
  });
  const testTwitchSub = () => triggerAlert({
    platform: 'Twitch', soundCategory: 'sub', badge: 'NUEVA SUSCRIPCIÓN • TIER 1', name: 'Sakura_Streamer', subtitle: 'サブスクありがとう！ (¡Bienvenido a la comunidad!)', color: 'purple', icon: '✦',
  });
  const testTwitchBits = () => triggerAlert({
    platform: 'Twitch', soundCategory: 'currency', badge: '500 BITS CHEER', name: 'CheerMaster', subtitle: '¡Increíble jugada en directo! 💎', color: 'purple', icon: '💎',
  });

  // Facebook (Equivalentes)
  const testFbFollow = () => triggerAlert({
    platform: 'Facebook', soundCategory: 'follow', badge: 'FACEBOOK SEGUIDOR', name: 'JuanPerez_FB', subtitle: 'Facebookフォロー感謝！', color: 'cyan', icon: '👍',
  });
  const testFbStars = () => triggerAlert({
    platform: 'Facebook', soundCategory: 'currency', badge: '100 ESTRELLAS', name: 'Carlos_Gaming', subtitle: '¡Mucho éxito con el stream hoy! ⭐', color: 'orange', icon: '⭐',
  });
  const testFbSupporter = () => triggerAlert({
    platform: 'Facebook', soundCategory: 'sub', badge: 'NUEVA ASISTENCIA (SUPPORTER)', name: 'AlexGamer', subtitle: 'サポートありがとう！ (¡Gracias por el apoyo!)', color: 'purple', icon: '🤝',
  });
  const testFbShare = () => triggerAlert({
    platform: 'Facebook', soundCategory: 'share', badge: 'COMPARTIÓ EL STREAM', name: 'Ana_Gaming', subtitle: 'シェアありがとう！', color: 'cyan', icon: '🔁',
  });

  return (
    <div
      className="w-full h-full relative bg-transparent overflow-hidden font-kosugi select-none pointer-events-none"
      style={{
        ...(isVertical ? { width: '1080px', height: '1920px' } : {}),
        background: 'transparent'
      }}
    >
      {/* ═════════════════════════════════════════════════════════════════════════
          PANEL DE CONTROL DE PRUEBAS (SOLO EN NAVEGADOR NORMAL, NUNCA EN OBS)
      ═════════════════════════════════════════════════════════════════════════ */}
      {!isObs && (
        <div className="absolute top-4 left-4 z-50 pointer-events-auto">
          <button
            onClick={() => setShowTestPanel(!showTestPanel)}
            className="px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-rolero-secondary/50 text-xs font-bold text-rolero-deep flex items-center gap-2 shadow-rolero-subtle hover:bg-white transition-all"
          >
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
            <span>{isConnected ? 'Alerts Online' : 'Alerts Offline'}</span>
            <span className="text-[11px] text-rolero-pink">🔊 Probar Sonidos</span>
          </button>

          {showTestPanel && (
            <div className="mt-2 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border-2 border-rolero-secondary/50 shadow-rolero-glow max-w-sm text-xs text-rolero-deep">
              <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-rolero-secondary/30">
                <span className="font-bold">Sonidos Equivalentes</span>
                <span className="text-[10px] text-emerald-500 font-mono font-bold">● Web Audio API</span>
              </div>

              {/* Selector Twitch vs Facebook */}
              <div className="flex items-center gap-1 mb-2.5 bg-rolero-bg p-1 rounded-xl border border-rolero-secondary/30">
                <button
                  onClick={() => setPlatformTab('twitch')}
                  className={`flex-1 py-1 text-[11px] font-bold rounded-lg transition-all ${
                    platformTab === 'twitch' ? 'bg-rolero-purple text-white shadow-sm' : 'text-rolero-deep hover:bg-rolero-secondary/20'
                  }`}
                >
                  👾 Twitch
                </button>
                <button
                  onClick={() => setPlatformTab('facebook')}
                  className={`flex-1 py-1 text-[11px] font-bold rounded-lg transition-all ${
                    platformTab === 'facebook' ? 'bg-rolero-cyan text-rolero-deep shadow-sm' : 'text-rolero-deep hover:bg-rolero-secondary/20'
                  }`}
                >
                  🔷 Facebook
                </button>
              </div>

              {/* Botones de Twitch */}
              {platformTab === 'twitch' && (
                <div className="flex flex-col gap-1.5">
                  <div className="text-[10px] text-rolero-deep/70 mb-0.5">
                    Sonido 1: <strong className="text-rolero-pink">Chime de bienvenida</strong>
                  </div>
                  <button
                    onClick={testTwitchFollow}
                    className="w-full text-left px-3 py-1.5 bg-rolero-pink/15 text-rolero-pink rounded-xl font-bold hover:bg-rolero-pink/30 text-[11px] transition-colors flex items-center justify-between"
                  >
                    <span>♡ Follow Twitch</span>
                    <span className="text-[9px] bg-white/80 px-1.5 py-0.5 rounded text-rolero-deep">Chime 1</span>
                  </button>

                  <div className="text-[10px] text-rolero-deep/70 mt-1 mb-0.5">
                    Sonido 2: <strong className="text-rolero-purple">Fanfarria de victoria</strong>
                  </div>
                  <button
                    onClick={testTwitchSub}
                    className="w-full text-left px-3 py-1.5 bg-rolero-purple/15 text-rolero-purple rounded-xl font-bold hover:bg-rolero-purple/30 text-[11px] transition-colors flex items-center justify-between"
                  >
                    <span>✦ Subcripción Twitch</span>
                    <span className="text-[9px] bg-white/80 px-1.5 py-0.5 rounded text-rolero-deep">Fanfarria 2</span>
                  </button>

                  <div className="text-[10px] text-rolero-deep/70 mt-1 mb-0.5">
                    Sonido 3: <strong className="text-rolero-deep">Tintineo de Monedas / Bits</strong>
                  </div>
                  <button
                    onClick={testTwitchBits}
                    className="w-full text-left px-3 py-1.5 bg-rolero-purple/20 text-rolero-deep rounded-xl font-bold hover:bg-rolero-purple/35 text-[11px] transition-colors flex items-center justify-between"
                  >
                    <span>💎 Cheer Bits (Twitch)</span>
                    <span className="text-[9px] bg-white/80 px-1.5 py-0.5 rounded text-rolero-deep">Gemas 3</span>
                  </button>
                </div>
              )}

              {/* Botones de Facebook (Mismos sonidos equivalentes) */}
              {platformTab === 'facebook' && (
                <div className="flex flex-col gap-1.5">
                  <div className="text-[10px] text-rolero-deep/70 mb-0.5">
                    Equivalente Follow: <strong className="text-rolero-cyan">Mismo Chime que Twitch</strong>
                  </div>
                  <button
                    onClick={testFbFollow}
                    className="w-full text-left px-3 py-1.5 bg-rolero-cyan/20 text-rolero-deep rounded-xl font-bold hover:bg-rolero-cyan/35 text-[11px] transition-colors flex items-center justify-between"
                  >
                    <span>👍 Seguidor Facebook</span>
                    <span className="text-[9px] bg-white/80 px-1.5 py-0.5 rounded text-rolero-deep">= Follow Chime</span>
                  </button>

                  <div className="text-[10px] text-rolero-deep/70 mt-1 mb-0.5">
                    Equivalente Sub: <strong className="text-rolero-purple">Misma Fanfarria que Twitch</strong>
                  </div>
                  <button
                    onClick={testFbSupporter}
                    className="w-full text-left px-3 py-1.5 bg-rolero-purple/15 text-rolero-purple rounded-xl font-bold hover:bg-rolero-purple/30 text-[11px] transition-colors flex items-center justify-between"
                  >
                    <span>🤝 Asistencia / Supporter FB</span>
                    <span className="text-[9px] bg-white/80 px-1.5 py-0.5 rounded text-rolero-deep">= Sub Fanfarria</span>
                  </button>

                  <div className="text-[10px] text-rolero-deep/70 mt-1 mb-0.5">
                    Equivalente Bits: <strong className="text-rolero-orange">Mismo Tintineo de Monedas</strong>
                  </div>
                  <button
                    onClick={testFbStars}
                    className="w-full text-left px-3 py-1.5 bg-rolero-orange/20 text-rolero-deep rounded-xl font-bold hover:bg-rolero-orange/35 text-[11px] transition-colors flex items-center justify-between"
                  >
                    <span>⭐ Estrellas FB</span>
                    <span className="text-[9px] bg-white/80 px-1.5 py-0.5 rounded text-rolero-deep">= Bits Gemas</span>
                  </button>

                  <button
                    onClick={testFbShare}
                    className="w-full text-left px-3 py-1.5 bg-rolero-cyan/15 text-rolero-deep rounded-xl font-bold hover:bg-rolero-cyan/30 text-[11px] transition-colors flex items-center justify-between mt-1"
                  >
                    <span>🔁 Compartido Facebook</span>
                    <span className="text-[9px] bg-white/80 px-1.5 py-0.5 rounded text-rolero-deep">Social Pop</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════════
          ALERTA ANIMADA POP-IN (SOLO SE VE CUANDO HAY ALERTA ACTIVA)
      ═════════════════════════════════════════════════════════════════════════ */}
      <div className={`w-full h-full flex items-start justify-center ${isVertical ? 'pt-32 px-4' : 'pt-24 px-6'} pointer-events-none`}>
        <AnimatePresence>
          {activeAlert && (
            <motion.div
              key="active-alert-box"
              initial={{ opacity: 0, y: -70, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -40, scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className={`relative z-50 flex flex-col items-center w-full ${isVertical ? 'max-w-[860px]' : 'max-w-[500px]'}`}
            >
              {/* Destellos flotantes */}
              <div className="absolute -top-4 -left-6 text-rolero-pink text-2xl animate-float">✦</div>
              <div className="absolute -top-3 -right-6 text-rolero-purple text-3xl animate-float-slow">✧</div>
              <div className="absolute -bottom-3 left-8 text-rolero-cyan text-xl animate-sparkle">✦</div>
              <div className="absolute -bottom-4 right-8 text-rolero-pink text-2xl animate-sparkle">♡</div>

              {/* Tarjeta de Alerta */}
              <div
                className={`w-full bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-6 border-[3.5px] shadow-rolero-glow flex items-center gap-4 sm:gap-5 select-none ${
                  activeAlert.color === 'pink'
                    ? 'border-rolero-pink shadow-rolero-glow'
                    : activeAlert.color === 'purple'
                    ? 'border-rolero-purple shadow-rolero-soft'
                    : activeAlert.color === 'orange'
                    ? 'border-rolero-orange shadow-rolero-soft'
                    : 'border-rolero-cyan shadow-rolero-soft'
                }`}
              >
                {/* Icono animado */}
                <motion.div
                  animate={{ scale: [1, 1.12, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-black shrink-0 ${
                    activeAlert.color === 'pink'
                      ? 'bg-rolero-pink/20 text-rolero-pink'
                      : activeAlert.color === 'purple'
                      ? 'bg-rolero-purple/20 text-rolero-purple'
                      : activeAlert.color === 'orange'
                      ? 'bg-rolero-orange/25 text-rolero-deep'
                      : 'bg-rolero-cyan/30 text-rolero-deep'
                  }`}
                >
                  {activeAlert.icon}
                </motion.div>

                {/* Contenido textual */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-[11px] font-bold tracking-widest font-kosugi uppercase ${
                        activeAlert.color === 'pink'
                          ? 'text-rolero-pink'
                          : activeAlert.color === 'purple'
                          ? 'text-rolero-purple'
                          : activeAlert.color === 'orange'
                          ? 'text-rolero-orange'
                          : 'text-rolero-deep'
                      }`}
                    >
                      ✦ {activeAlert.badge} ✦
                    </span>
                    <span className="text-[10px] text-rolero-deep/40 font-mono">
                      ({activeAlert.platform})
                    </span>
                  </div>

                  <h2 className="font-kosugi text-2xl font-extrabold text-rolero-deep truncate leading-tight">
                    {activeAlert.name}
                  </h2>

                  <p className="text-xs font-serifJp text-rolero-deep/80 truncate mt-1">
                    {activeAlert.subtitle}
                  </p>
                </div>

                <div className="text-rolero-pink text-xl shrink-0 animate-pulse">
                  ♡
                </div>
              </div>

              {/* Barra de progreso de tiempo */}
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 6, ease: 'linear' }}
                className="h-1 rounded-full bg-gradient-to-r from-rolero-purple to-rolero-pink mt-2 max-w-md w-full opacity-60"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
