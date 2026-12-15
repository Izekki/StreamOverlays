import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import io from 'socket.io-client';
import { UltimateAlertOverlay } from './UltimateAlertOverlay';
import {
  ANIME_POWERS,
  ANIME_POWER_MAP,
  POWER_CATEGORIES,
  STORAGE_KEY_POWERS,
  buildDefaultSystemConfig,
  loadSystemConfig,
  encodeConfigForUrl,
  resolveAnimePower,
  resolveRewardPower,
} from '../../config/animePowers';

// ─── Motor de Sonidos Sintetizados Pastel + Chime Anime (Web Audio API) ──────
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

function playAnimeSparkleSfx(volume = 0.5) {
  try {
    const audio = new Audio('/sfx/anime_sparkle.mp3');
    audio.volume = Math.max(0, Math.min(1, volume * 0.45));
    audio.play().catch(() => {});
  } catch {
    // Ignorar si autoplay bloqueado
  }
}

function playAlertSound(category = 'follow', volumePct = 85, withAnimeSparkle = true) {
  const volScale = Math.max(0, Math.min(1, volumePct / 100));
  if (volScale <= 0.01) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const playTone = ({ freq, start, duration, type = 'sine', gainVal = 0.15 }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(gainVal * volScale, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    };

    switch (category) {
      case 'follow': {
        [659.25, 783.99, 987.77].forEach((freq, idx) =>
          playTone({ freq, start: now + idx * 0.1, duration: 0.5, type: 'sine', gainVal: 0.16 })
        );
        break;
      }
      case 'sub': {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) =>
          playTone({
            freq,
            start: now + idx * 0.09,
            duration: 0.65,
            type: idx === 3 ? 'triangle' : 'sine',
            gainVal: 0.2,
          })
        );
        if (withAnimeSparkle) playAnimeSparkleSfx(volScale);
        setTimeout(() => {
          try {
            playTone({ freq: 1046.5, start: ctx.currentTime, duration: 0.8, type: 'sine', gainVal: 0.12 });
            playTone({ freq: 1318.51, start: ctx.currentTime, duration: 0.8, type: 'sine', gainVal: 0.1 });
          } catch {
            // Ignorar
          }
        }, 360);
        break;
      }
      case 'currency': {
        [1318.51, 1567.98, 2093.0, 2637.02].forEach((freq, idx) =>
          playTone({ freq, start: now + idx * 0.06, duration: 0.35, type: 'triangle', gainVal: 0.15 })
        );
        if (withAnimeSparkle) playAnimeSparkleSfx(volScale);
        break;
      }
      case 'share': {
        [440.0, 659.25, 880.0].forEach((freq, idx) =>
          playTone({ freq, start: now + idx * 0.08, duration: 0.45, type: 'sine', gainVal: 0.16 })
        );
        break;
      }
      default:
        playTone({ freq: 659.25, start: now, duration: 0.4, type: 'sine', gainVal: 0.15 });
        break;
    }
  } catch {
    // Silencioso si el navegador bloquea audio
  }
}

/**
 * Parser ligero de líneas IRCv3 de Twitch (`PRIVMSG`) para extraer tags (`custom-reward-id`,
 * `display-name`, `badges`, `mod`) y el texto del mensaje sin dependencias de Node.
 */
function parseTwitchPrivmsg(rawLine) {
  let idx = 0;
  const tags = {};
  if (rawLine.startsWith('@')) {
    const spaceIdx = rawLine.indexOf(' ');
    if (spaceIdx === -1) return null;
    const tagStr = rawLine.slice(1, spaceIdx);
    tagStr.split(';').forEach((pair) => {
      const eq = pair.indexOf('=');
      if (eq !== -1) {
        tags[pair.slice(0, eq)] = pair.slice(eq + 1);
      }
    });
    idx = spaceIdx + 1;
  }

  const privIdx = rawLine.indexOf(' PRIVMSG #', idx);
  if (privIdx === -1) return null;

  const prefix = rawLine.slice(idx, privIdx);
  const bangIdx = prefix.indexOf('!');
  const login = prefix.startsWith(':') && bangIdx !== -1 ? prefix.slice(1, bangIdx) : 'Viewer';

  const msgColon = rawLine.indexOf(' :', privIdx + 10);
  if (msgColon === -1) return null;
  const message = rawLine.slice(msgColon + 2).trim();

  const badges = tags.badges || '';
  const isPrivileged =
    tags.mod === '1' ||
    badges.includes('broadcaster/') ||
    badges.includes('moderator/') ||
    badges.includes('vip/');

  return {
    user: tags['display-name'] || login,
    message,
    customRewardId: tags['custom-reward-id'] || '',
    isPrivileged,
  };
}

function getInitialDebugAlert() {
  if (typeof window === 'undefined') return null;
  const p = new URLSearchParams(window.location.search);
  const tu = p.get('testUltimate');
  const tVal = p.get('t');
  const debugTime =
    tVal !== null && tVal !== '' && !Number.isNaN(Number(tVal)) ? Number(tVal) : null;

  if (tu && ANIME_POWER_MAP[tu]) {
    const power = ANIME_POWER_MAP[tu];
    return {
      id: `debug-${tu}`,
      platform: power.testSample.platform,
      ultimateType: tu,
      badge: power.testSample.badge,
      name: power.testSample.name,
      subtitle: power.testSample.subtitle,
      icon: power.icon,
      debugTime,
    };
  }
  return null;
}

function summarizeRule(rule) {
  if (!rule || !rule.enabled) {
    return rule?.rewardEnabled ? `🎁 Puntos (${rule.chatCommand || 'ID'})` : 'Desactivado';
  }
  const parts = [];
  if (rule.triggerRaid) parts.push(`Raids ≥${rule.minRaiders}`);
  if (rule.triggerBits) parts.push(`≥${Number(rule.minBits).toLocaleString()} Bits/Coins`);
  if (rule.triggerDonation) parts.push(`≥$${rule.minDonation}`);
  if (rule.triggerGiftSub) parts.push(`≥${rule.minGiftSubs} GiftSubs`);
  return parts.length > 0 ? parts.join(' • ') : 'Solo manual';
}

/**
 * Escena de Alertas Multiplataforma (Twitch, YouTube, Facebook y TikTok Live)
 * + Sistema de Recompensas por Puntos de Visualización / Chat (Twitch IRCv3 + TikFinity)
 * Soporta 16:9 (1920x1080) y 9:16 Móvil/TikTok (1080x1920).
 */
export const AlertsView = ({ socketToken = '', isObsSource = false, isVertical = false }) => {
  const envToken = import.meta.env.VITE_STREAMLABS_SOCKET_TOKEN || socketToken || '';
  const [activeAlert, setActiveAlert] = useState(getInitialDebugAlert);
  const [queueCount, setQueueCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [tikTokConnected, setTikTokConnected] = useState(false);
  const [twitchConnected, setTwitchConnected] = useState(false);
  const [lastDetectedReward, setLastDetectedReward] = useState(null);
  const [showTestPanel, setShowTestPanel] = useState(false);
  const [activeTab, setActiveTab] = useState('alerts');
  const [alertCategoryFilter, setAlertCategoryFilter] = useState('all');
  const [configCategoryFilter, setConfigCategoryFilter] = useState('core');
  const [expandedPowerId, setExpandedPowerId] = useState('megumin_full');
  const [copiedObsUrl, setCopiedObsUrl] = useState(false);
  const [systemConfig, setSystemConfig] = useState(loadSystemConfig);

  const alertTimeoutRef = useRef(null);
  const alertQueueRef = useRef([]);
  const activeAlertRef = useRef(activeAlert);
  const configRef = useRef(systemConfig);
  const processNextRef = useRef(null);
  const rewardCooldownRef = useRef(new Map());

  const isObs =
    isObsSource ||
    (typeof window !== 'undefined' &&
      (new URLSearchParams(window.location.search).get('obs') === 'true' ||
        Boolean(window.obsstudio)));

  useEffect(() => {
    configRef.current = systemConfig;
    try {
      localStorage.setItem(STORAGE_KEY_POWERS, JSON.stringify(systemConfig));
    } catch {
      // Ignorar errores de cuota
    }
  }, [systemConfig]);

  const clearAlertTimer = () => {
    if (alertTimeoutRef.current) {
      clearTimeout(alertTimeoutRef.current);
      alertTimeoutRef.current = null;
    }
  };

  const processNextInQueue = useCallback(() => {
    clearAlertTimer();
    if (alertQueueRef.current.length > 0) {
      const next = alertQueueRef.current.shift();
      setQueueCount(alertQueueRef.current.length);
      activeAlertRef.current = next;
      setActiveAlert(next);

      getAudioContext();
      if (!next.ultimateType) {
        playAlertSound(
          next.soundCategory || 'follow',
          configRef.current.volume,
          configRef.current.animeSparkleOnRegular
        );
        alertTimeoutRef.current = setTimeout(() => {
          processNextRef.current?.();
        }, 6000);
      }
    } else {
      activeAlertRef.current = null;
      setActiveAlert(null);
      setQueueCount(0);
    }
  }, []);

  useEffect(() => {
    processNextRef.current = processNextInQueue;
  }, [processNextInQueue]);

  const enqueueAlert = useCallback((alertData, { forceImmediate = false } = {}) => {
    const enriched = {
      ...alertData,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };

    if (forceImmediate) {
      clearAlertTimer();
      alertQueueRef.current = [];
      setQueueCount(0);
      activeAlertRef.current = enriched;
      setActiveAlert(enriched);

      getAudioContext();
      if (!enriched.ultimateType) {
        playAlertSound(
          enriched.soundCategory || 'follow',
          configRef.current.volume,
          configRef.current.animeSparkleOnRegular
        );
        alertTimeoutRef.current = setTimeout(() => {
          processNextRef.current?.();
        }, 6000);
      }
      return;
    }

    if (!activeAlertRef.current) {
      activeAlertRef.current = enriched;
      setActiveAlert(enriched);

      getAudioContext();
      if (!enriched.ultimateType) {
        playAlertSound(
          enriched.soundCategory || 'follow',
          configRef.current.volume,
          configRef.current.animeSparkleOnRegular
        );
        alertTimeoutRef.current = setTimeout(() => {
          processNextRef.current?.();
        }, 6000);
      }
    } else {
      alertQueueRef.current.push(enriched);
      setQueueCount(alertQueueRef.current.length);
    }
  }, []);

  const stopActiveAlert = useCallback(() => {
    clearAlertTimer();
    alertQueueRef.current = [];
    setQueueCount(0);
    activeAlertRef.current = null;
    setActiveAlert(null);
  }, []);

  useEffect(() => {
    return () => {
      clearAlertTimer();
    };
  }, []);

  // ─── 1. CONEXIÓN STREAMLABS (Twitch, YouTube, Facebook y TikTok vía Streamlabs) ───
  useEffect(() => {
    if (!envToken) return undefined;

    const streamlabsSocket = io(`https://sockets.streamlabs.com?token=${envToken}`, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
    });

    streamlabsSocket.on('connect', () => {
      setIsConnected(true);
    });

    streamlabsSocket.on('event', (eventData) => {
      if (!eventData || !eventData.message || eventData.message.length === 0) return;

      const event = eventData.message[0];
      const alertType = eventData.type;
      const cfg = configRef.current;
      const rawFor = (eventData.for || '').toLowerCase();

      const platKey = rawFor.includes('youtube')
        ? 'youtube'
        : rawFor.includes('facebook')
        ? 'facebook'
        : rawFor.includes('tiktok')
        ? 'tiktok'
        : 'twitch';

      const platLabel =
        platKey === 'youtube'
          ? 'YouTube'
          : platKey === 'facebook'
          ? 'Facebook'
          : platKey === 'tiktok'
          ? 'TikTok'
          : 'Twitch';

      // A. RAIDS (Twitch / YouTube)
      if (alertType === 'raid' || alertType === 'youtube_raid') {
        const raiders = Number(event.raiders || event.viewers || 1);
        const user = event.name || event.from || 'Raider';
        const matched = resolveAnimePower('raid', raiders, platKey, cfg);
        if (matched) {
          enqueueAlert({
            platform: platLabel,
            ultimateType: matched.id,
            badge: `${matched.name} • RAID ${raiders.toLocaleString()} RAIDERS`,
            name: user,
            subtitle: `¡${user} llega con ${raiders.toLocaleString()} raiders! ${matched.jpName}`,
            icon: matched.icon,
          });
        } else {
          enqueueAlert({
            platform: platLabel,
            soundCategory: 'share',
            badge: `RAID • ${raiders} RAIDERS`,
            name: user,
            subtitle: 'レイドありがとう！ (¡Gracias por la raid!)',
            color: 'purple',
            icon: '🚀',
          });
        }
        return;
      }

      // B. BITS (Twitch) / ESTRELLAS (Facebook) / TIKTOK GIFTS
      if (alertType === 'bits' || alertType === 'stars' || alertType === 'tiktok_gift') {
        const amount = Number(event.amount || event.coins || event.diamonds || 0);
        const user = event.name || event.nickname || 'Supporter';
        const msg = event.message || '';
        const unitLabel =
          alertType === 'stars' ? 'ESTRELLAS' : alertType === 'tiktok_gift' ? 'MONEDAS' : 'BITS';
        const resolvedPlatKey =
          alertType === 'stars' ? 'facebook' : alertType === 'tiktok_gift' ? 'tiktok' : 'twitch';
        const resolvedPlatLabel =
          resolvedPlatKey === 'facebook' ? 'Facebook' : resolvedPlatKey === 'tiktok' ? 'TikTok' : 'Twitch';

        const matched = resolveAnimePower('bits', amount, resolvedPlatKey, cfg);
        if (matched) {
          enqueueAlert({
            platform: resolvedPlatLabel,
            ultimateType: matched.id,
            badge: `${matched.name} • ${amount.toLocaleString()} ${unitLabel}`,
            name: user,
            subtitle: msg || `${matched.jpName} — ¡Apoyo legendario!`,
            icon: matched.icon,
          });
        } else {
          enqueueAlert({
            platform: resolvedPlatLabel,
            soundCategory: 'currency',
            badge: `${amount.toLocaleString()} ${unitLabel}`,
            name: user,
            subtitle: msg || (alertType === 'stars' ? 'スターありがとう！' : 'ビッツありがとう！'),
            color: alertType === 'stars' ? 'orange' : 'purple',
            icon: alertType === 'stars' ? '⭐' : alertType === 'tiktok_gift' ? '🎁' : '💎',
          });
        }
        return;
      }

      // C. DONACIONES & YOUTUBE SUPERCHAT
      if (alertType === 'donation' || alertType === 'superchat') {
        let rawAmount = Number(event.amount || 0);
        if (alertType === 'superchat' && rawAmount > 100000) {
          rawAmount = rawAmount / 1000000;
        }
        const formatted = event.formatted_amount || event.displayString || `$${rawAmount.toFixed(2)}`;
        const user = event.name || event.from || 'Donador';
        const msg = event.message || event.comment || '';
        const pKey = alertType === 'superchat' ? 'youtube' : platKey;
        const pLabel = alertType === 'superchat' ? 'YouTube' : 'Donación';

        const matched = resolveAnimePower('donation', rawAmount, pKey, cfg);
        if (matched) {
          enqueueAlert({
            platform: pLabel,
            ultimateType: matched.id,
            badge: `${matched.name} • ${formatted}`,
            name: user,
            subtitle: msg || `${matched.jpName} — ¡Donación épica!`,
            icon: matched.icon,
          });
        } else {
          enqueueAlert({
            platform: pLabel,
            soundCategory: 'currency',
            badge: `${alertType === 'superchat' ? 'SUPERCHAT' : 'DONACIÓN'} ${formatted}`,
            name: user,
            subtitle: msg || 'スパチャありがとう！ (¡Muchas gracias por tu apoyo!)',
            color: 'orange',
            icon: '✨',
          });
        }
        return;
      }

      // D. GIFT SUBS / GIFT SUPPORTERS
      if (alertType === 'subgift' || alertType === 'facebook_gift_supporter') {
        const giftCount = Number(event.gift_count || event.count || event.amount || 1);
        const giver = event.name || event.giver || 'Héroe';
        const matched = resolveAnimePower('gift_sub', giftCount, platKey, cfg);
        if (matched) {
          enqueueAlert({
            platform: platLabel,
            ultimateType: matched.id,
            badge: `${matched.name} • ${giftCount} SUBS REGALADAS`,
            name: giver,
            subtitle: `¡${giver} regaló ${giftCount} suscripciones! ${matched.jpName}`,
            icon: matched.icon,
          });
        } else {
          enqueueAlert({
            platform: platLabel,
            soundCategory: 'sub',
            badge: giftCount > 1 ? `${giftCount} SUBS REGALADAS` : 'SUB REGALADA',
            name: event.recipient ? `${giver} ➔ ${event.recipient}` : giver,
            subtitle: 'サブスクギフトありがとう！',
            color: 'pink',
            icon: '🎁',
          });
        }
        return;
      }

      // E. EVENTOS ESTÁNDAR
      if (alertType === 'follow' || alertType === 'youtube_follow' || alertType === 'tiktok_follow') {
        enqueueAlert({
          platform: platLabel,
          soundCategory: 'follow',
          badge: 'NUEVO SEGUIDOR',
          name: event.name || event.username || 'Nuevo Seguidor',
          subtitle: 'フォローありがとう！ (¡Gracias por seguir!)',
          color: 'pink',
          icon: '♡',
        });
      } else if (alertType === 'subscription' || alertType === 'resub' || alertType === 'sponsor') {
        const subTier = event.sub_plan ? ` • TIER ${event.sub_plan / 1000}` : '';
        enqueueAlert({
          platform: platLabel,
          soundCategory: 'sub',
          badge: alertType === 'sponsor' ? 'NUEVO MIEMBRO YT' : `SUSCRIPCIÓN${subTier}`,
          name: event.name || event.username || 'Nuevo Suscriptor',
          subtitle: event.months ? `${event.months} meses suscripto ♡` : 'サブスクありがとう！',
          color: 'purple',
          icon: '✦',
        });
      } else if (alertType === 'facebook_follow') {
        enqueueAlert({
          platform: 'Facebook',
          soundCategory: 'follow',
          badge: 'FACEBOOK SEGUIDOR',
          name: event.name || 'Nuevo Seguidor FB',
          subtitle: 'Facebookフォロー感謝！',
          color: 'cyan',
          icon: '👍',
        });
      } else if (alertType === 'facebook_like') {
        enqueueAlert({
          platform: 'Facebook',
          soundCategory: 'follow',
          badge: 'FACEBOOK ME GUSTA',
          name: event.name || 'Alguien dio Me Gusta',
          subtitle: 'いいね！ありがとう ♡',
          color: 'pink',
          icon: '💖',
        });
      } else if (alertType === 'facebook_share') {
        enqueueAlert({
          platform: 'Facebook',
          soundCategory: 'share',
          badge: 'COMPARTIÓ EL STREAM',
          name: event.name || 'Compartido',
          subtitle: 'シェアありがとう！',
          color: 'cyan',
          icon: '🔁',
        });
      } else if (alertType === 'supporter' || alertType === 'facebook_supporter') {
        enqueueAlert({
          platform: 'Facebook',
          soundCategory: 'sub',
          badge: 'NUEVA ASISTENCIA (SUPPORTER)',
          name: event.name || 'Nuevo Supporter',
          subtitle: 'サポートありがとう！',
          color: 'purple',
          icon: '🤝',
        });
      }
    });

    streamlabsSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    return () => {
      streamlabsSocket.disconnect();
    };
  }, [envToken, enqueueAlert]);

  // ─── 2. PUENTE DIRECTO TIKTOK LIVE (TikFinity WebSocket Local + Chat Comandos) ───
  useEffect(() => {
    if (!systemConfig.tikfinityEnabled || !systemConfig.tikfinityUrl) {
      return undefined;
    }

    let ws = null;
    let reconnectTimer = null;
    let unmounted = false;

    const connectTikFinity = () => {
      if (unmounted) return;
      try {
        ws = new WebSocket(systemConfig.tikfinityUrl);
        ws.onopen = () => {
          if (!unmounted) setTikTokConnected(true);
        };
        ws.onmessage = (evt) => {
          try {
            const payload = JSON.parse(evt.data);
            const evType = payload.event;
            const d = payload.data || {};
            const user = d.nickname || d.uniqueId || 'TikToker';
            const cfg = configRef.current;

            if (evType === 'gift') {
              if (d.giftType === 1 && d.repeatEnd === false) return;
              const repeat = Number(d.repeatCount || 1);
              const diamonds = Number(d.diamondCount || 1);
              const totalCoins = diamonds * repeat;
              const giftName = d.giftName || 'Regalo';

              const matched = resolveAnimePower('bits', totalCoins, 'tiktok', cfg);
              if (matched) {
                enqueueAlert({
                  platform: 'TikTok',
                  ultimateType: matched.id,
                  badge: `${matched.name} • ${totalCoins.toLocaleString()} MONEDAS`,
                  name: user,
                  subtitle: `Envió ${repeat > 1 ? `${repeat}x ` : ''}${giftName} en TikTok Live! ${matched.jpName}`,
                  icon: matched.icon,
                });
              } else {
                enqueueAlert({
                  platform: 'TikTok',
                  soundCategory: 'currency',
                  badge: `${repeat > 1 ? `${repeat}x ` : ''}${giftName} (${totalCoins} 🪙)`,
                  name: user,
                  subtitle: 'TikTokギフトありがとう！ (¡Gracias por el regalo!)',
                  color: 'pink',
                  icon: '🎁',
                });
              }
            } else if (evType === 'chat') {
              const msg = d.comment || d.message || '';
              const isPriv = Boolean(d.isModerator || d.isSubscriber);
              const rewardMatch = resolveRewardPower(
                msg,
                '',
                isPriv,
                cfg,
                rewardCooldownRef.current
              );
              if (rewardMatch) {
                const { power, triggerSource } = rewardMatch;
                enqueueAlert({
                  platform: 'TikTok Chat',
                  ultimateType: power.id,
                  badge: `RECOMPENSA • ${power.name}`,
                  name: user,
                  subtitle: `Activó ${power.jpName} vía ${triggerSource}`,
                  icon: power.icon,
                });
              }
            } else if (evType === 'follow') {
              enqueueAlert({
                platform: 'TikTok',
                soundCategory: 'follow',
                badge: 'SEGUIDOR TIKTOK LIVE',
                name: user,
                subtitle: 'TikTokフォローありがとう！',
                color: 'pink',
                icon: '🎵',
              });
            } else if (evType === 'share') {
              enqueueAlert({
                platform: 'TikTok',
                soundCategory: 'share',
                badge: 'COMPARTIÓ TIKTOK LIVE',
                name: user,
                subtitle: 'シェアありがとう！',
                color: 'cyan',
                icon: '🔁',
              });
            } else if (evType === 'subscribe') {
              enqueueAlert({
                platform: 'TikTok',
                soundCategory: 'sub',
                badge: 'SUSCRIPTOR TIKTOK LIVE',
                name: user,
                subtitle: 'サブスクありがとう！',
                color: 'purple',
                icon: '✦',
              });
            }
          } catch {
            // Ignorar tramas no-JSON
          }
        };
        ws.onclose = () => {
          if (!unmounted) {
            setTikTokConnected(false);
            reconnectTimer = setTimeout(connectTikFinity, 8000);
          }
        };
        ws.onerror = () => {
          try {
            ws?.close();
          } catch {
            // Ignorar
          }
        };
      } catch {
        if (!unmounted) {
          setTikTokConnected(false);
          reconnectTimer = setTimeout(connectTikFinity, 10000);
        }
      }
    };

    connectTikFinity();

    return () => {
      unmounted = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      try {
        ws?.close();
      } catch {
        // Ignorar
      }
    };
  }, [systemConfig.tikfinityEnabled, systemConfig.tikfinityUrl, enqueueAlert]);

  // ─── 3. PUENTE TWITCH IRCv3 (RECOMPENSAS POR PUNTOS DEL CANAL + !COMANDOS) ───
  useEffect(() => {
    const channel = (systemConfig.twitchChannel || '').replace(/^#/, '').trim().toLowerCase();
    if (!systemConfig.twitchRewardsEnabled || !channel) {
      return undefined;
    }

    let ws = null;
    let reconnectTimer = null;
    let unmounted = false;

    const connectTwitchIrc = () => {
      if (unmounted) return;
      try {
        ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443');
        ws.onopen = () => {
          if (unmounted) return;
          const randNick = `justinfan${Math.floor(10000 + Math.random() * 89999)}`;
          ws.send('CAP REQ :twitch.tv/tags twitch.tv/commands');
          ws.send('PASS SCHMOOPIIE');
          ws.send(`NICK ${randNick}`);
          ws.send(`JOIN #${channel}`);
          setTwitchConnected(true);
        };

        ws.onmessage = (evt) => {
          const lines = String(evt.data || '').split('\r\n');
          for (const line of lines) {
            if (!line) continue;
            if (line.startsWith('PING')) {
              try {
                ws.send(line.replace('PING', 'PONG'));
              } catch {
                // Ignorar
              }
              continue;
            }
            if (!line.includes(' PRIVMSG #')) continue;

            const parsed = parseTwitchPrivmsg(line);
            if (!parsed) continue;

            if (parsed.customRewardId) {
              setLastDetectedReward({
                id: parsed.customRewardId,
                user: parsed.user,
                message: parsed.message,
              });
            }

            const rewardMatch = resolveRewardPower(
              parsed.message,
              parsed.customRewardId,
              parsed.isPrivileged,
              configRef.current,
              rewardCooldownRef.current
            );

            if (rewardMatch) {
              const { power, triggerSource } = rewardMatch;
              enqueueAlert({
                platform: 'Twitch Puntos',
                ultimateType: power.id,
                badge: `RECOMPENSA • ${power.name}`,
                name: parsed.user,
                subtitle: parsed.message && !parsed.message.startsWith('!')
                  ? `${parsed.message} (${triggerSource})`
                  : `Canjeó ${power.jpName} vía ${triggerSource}`,
                icon: power.icon,
              });
            }
          }
        };

        ws.onclose = () => {
          if (!unmounted) {
            setTwitchConnected(false);
            reconnectTimer = setTimeout(connectTwitchIrc, 6000);
          }
        };
        ws.onerror = () => {
          try {
            ws?.close();
          } catch {
            // Ignorar
          }
        };
      } catch {
        if (!unmounted) {
          setTwitchConnected(false);
          reconnectTimer = setTimeout(connectTwitchIrc, 8000);
        }
      }
    };

    connectTwitchIrc();

    return () => {
      unmounted = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      try {
        ws?.close();
      } catch {
        // Ignorar
      }
    };
  }, [systemConfig.twitchRewardsEnabled, systemConfig.twitchChannel, enqueueAlert]);

  // ─── Helpers de Configuración ───
  const updatePowerRule = (powerId, patch) => {
    setSystemConfig((prev) => ({
      ...prev,
      powers: {
        ...prev.powers,
        [powerId]: {
          ...prev.powers[powerId],
          ...patch,
        },
      },
    }));
  };

  const togglePowerPlatform = (powerId, plat) => {
    setSystemConfig((prev) => {
      const cur = prev.powers[powerId];
      return {
        ...prev,
        powers: {
          ...prev.powers,
          [powerId]: {
            ...cur,
            platforms: {
              ...cur.platforms,
              [plat]: !cur.platforms[plat],
            },
          },
        },
      };
    });
  };

  const triggerPowerTest = (power) => {
    enqueueAlert(
      {
        platform: power.testSample.platform,
        ultimateType: power.id,
        badge: power.testSample.badge,
        name: power.testSample.name,
        subtitle: power.testSample.subtitle,
        icon: power.icon,
      },
      { forceImmediate: true }
    );
  };

  const handleCopyAlertsObsUrl = () => {
    const baseUrl = window.location.origin + window.location.pathname;
    const aspectParam = isVertical ? '&aspect=vertical' : '';
    const encoded = encodeConfigForUrl(systemConfig);
    const cfgParam = encoded ? `&cfg=${encodeURIComponent(encoded)}` : '';
    const fullUrl = `${baseUrl}?scene=alerts${aspectParam}&obs=true&bg=transparent${cfgParam}`;
    navigator.clipboard?.writeText(fullUrl).catch(() => {});
    setCopiedObsUrl(true);
    setTimeout(() => setCopiedObsUrl(false), 2400);
  };

  const isTikTokOnline = systemConfig.tikfinityEnabled && tikTokConnected;
  const isTwitchOnline =
    systemConfig.twitchRewardsEnabled &&
    Boolean((systemConfig.twitchChannel || '').trim()) &&
    twitchConnected;

  const mainAlertPowers = ANIME_POWERS.filter((p) => p.category !== 'rewards');
  const filteredMainAlerts =
    alertCategoryFilter === 'all'
      ? mainAlertPowers
      : mainAlertPowers.filter((p) => p.category === alertCategoryFilter);

  const rewardPowers = ANIME_POWERS.filter(
    (p) => p.category === 'rewards' || systemConfig.powers?.[p.id]?.rewardEnabled
  );
  const nonRewardPowers = ANIME_POWERS.filter(
    (p) => p.category !== 'rewards' && !systemConfig.powers?.[p.id]?.rewardEnabled
  );
  const configPowers = ANIME_POWERS.filter((p) => p.category === configCategoryFilter);

  return (
    <div
      className="w-full h-full relative bg-transparent overflow-hidden font-kosugi select-none pointer-events-none"
      style={{
        ...(isVertical ? { width: '1080px', height: '1920px' } : {}),
        background: 'transparent',
      }}
    >
      {/* ═════════════════════════════════════════════════════════════════════════
          PANEL CONFIGURADOR DE 25 PODERES ANIME + PUNTOS (SOLO EN NAVEGADOR)
      ═════════════════════════════════════════════════════════════════════════ */}
      {!isObs && (
        <div className="absolute top-4 left-4 z-50 pointer-events-auto">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowTestPanel(!showTestPanel)}
              className="px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-rolero-secondary/60 text-xs font-bold text-rolero-deep flex items-center gap-2 shadow-rolero-subtle hover:bg-white transition-all"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isConnected || isTwitchOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              ></span>
              <span>30 Poderes Anime & Puntos</span>
              <span className="text-[11px] text-rolero-pink">⚡ Probar & Configurar</span>
            </button>

            {activeAlert && (
              <button
                onClick={stopActiveAlert}
                className="px-3 py-1.5 rounded-full bg-rose-500/95 text-white text-xs font-bold shadow-md hover:bg-rose-600 transition-all"
              >
                ⏹ Detener
              </button>
            )}

            {queueCount > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-rolero-purple text-white text-[10px] font-bold shadow-sm">
                +{queueCount} en cola
              </span>
            )}
          </div>

          {showTestPanel && (
            <div className="mt-2 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border-2 border-rolero-secondary/60 shadow-rolero-glow w-[415px] max-h-[82vh] flex flex-col text-xs text-rolero-deep">
              {/* Header + Estado Multiplataforma */}
              <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-rolero-secondary/30 shrink-0">
                <div>
                  <span className="font-bold block">Alertas Anime 3D (30 Poderes + Puntos)</span>
                  <span className="text-[9px] text-rolero-deep/65">
                    Twitch • YouTube • Facebook • TikTok ({isVertical ? '9:16 Móvil' : '16:9 HD'})
                  </span>
                </div>
                <div className="flex flex-col items-end gap-0.5 text-[9px] font-mono font-bold">
                  <span className={isConnected ? 'text-emerald-600' : 'text-amber-600'}>
                    ● SL: {isConnected ? 'Online' : 'Offline'}
                  </span>
                  <span className={isTwitchOnline ? 'text-purple-600' : 'text-slate-400'}>
                    ● Puntos: {isTwitchOnline ? `#${systemConfig.twitchChannel}` : 'Standby'}
                  </span>
                  <span className={isTikTokOnline ? 'text-emerald-600' : 'text-slate-400'}>
                    ● TikTok: {isTikTokOnline ? 'TikFinity' : 'Standby'}
                  </span>
                </div>
              </div>

              {/* 4 Pestañas */}
              <div className="grid grid-cols-4 gap-1 mb-2.5 bg-rolero-bg p-1 rounded-xl border border-rolero-secondary/30 shrink-0">
                {[
                  { id: 'alerts', label: '🏆 Alertas' },
                  { id: 'rewards', label: '🎁 Puntos' },
                  { id: 'config', label: '⚙️ Reglas' },
                  { id: 'normal', label: '💬 Normales' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                      activeTab === tab.id
                        ? tab.id === 'alerts'
                          ? 'bg-gradient-to-r from-orange-500 via-purple-600 to-sky-500 text-white shadow-sm'
                          : tab.id === 'rewards'
                          ? 'bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white shadow-sm'
                          : 'bg-rolero-purple text-white shadow-sm'
                        : 'text-rolero-deep hover:bg-rolero-secondary/20'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* ─── TAB 1: LANZADOR RÁPIDO DE LAS 19 ALERTAS PRINCIPALES ─── */}
              {activeTab === 'alerts' && (
                <div className="flex flex-col gap-2 overflow-hidden flex-1">
                  {/* Filtro rápido por franquicia */}
                  <div className="flex items-center gap-1 flex-wrap shrink-0">
                    {[
                      { id: 'all', label: 'Todas (24)' },
                      { id: 'core', label: '⭐ Core (4)' },
                      { id: 'sao', label: '⚔️ SAO (4)' },
                      { id: 'rimuru', label: '💧 Rimuru (2)' },
                      { id: 'dal', label: '🕰️ Date A Live (9)' },
                      { id: 'legends', label: '🌟 Leyendas (5)' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setAlertCategoryFilter(f.id)}
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold border transition-all ${
                          alertCategoryFilter === f.id
                            ? 'bg-rolero-purple text-white border-rolero-purple'
                            : 'bg-rolero-bg text-rolero-deep/75 border-rolero-secondary/40 hover:bg-rolero-secondary/20'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col gap-1.5 overflow-y-auto pr-1 flex-1">
                    {filteredMainAlerts.map((power, idx) => {
                      const rule = systemConfig.powers[power.id];
                      return (
                        <div
                          key={power.id}
                          className={`rounded-xl p-2 flex items-center justify-between gap-2 text-white shadow-sm transition-all ${
                            rule?.enabled ? 'opacity-100' : 'opacity-55 grayscale-[35%]'
                          }`}
                          style={{ background: power.btnGradient }}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm">{power.icon}</span>
                              <span className="font-extrabold text-[11px] truncate">
                                {idx + 1}. {power.name}
                              </span>
                            </div>
                            <div className="text-[9px] text-white/90 truncate">
                              {power.anime} ({power.character})
                            </div>
                            <div className="text-[8.5px] text-white/80 truncate mt-0.5">
                              📍 {power.originNote}
                            </div>
                            <div className="text-[9px] bg-black/30 inline-block px-1.5 py-0.5 rounded mt-0.5 font-mono truncate max-w-full">
                              {summarizeRule(rule)}
                            </div>
                          </div>
                          <button
                            onClick={() => triggerPowerTest(power)}
                            className="px-2.5 py-1.5 rounded-lg bg-white/95 text-slate-900 font-extrabold text-[10px] hover:bg-white shadow shrink-0"
                          >
                            ▶ Probar
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ─── TAB 2: RECOMPENSAS POR PUNTOS DE VISUALIZACIÓN / CHAT ─── */}
              {activeTab === 'rewards' && (
                <div className="flex flex-col gap-2 overflow-y-auto pr-1 flex-1 text-[10px]">
                  {/* Conexión Twitch IRC + Detector de Puntos del Canal */}
                  <div className="bg-purple-50/90 p-2.5 rounded-xl border border-purple-200 space-y-1.5">
                    <label className="flex items-center justify-between font-bold text-purple-950 cursor-pointer">
                      <span>🎁 Escuchar Puntos de Canal / Chat (Twitch)</span>
                      <input
                        type="checkbox"
                        checked={systemConfig.twitchRewardsEnabled}
                        onChange={(e) =>
                          setSystemConfig((prev) => ({
                            ...prev,
                            twitchRewardsEnabled: e.target.checked,
                          }))
                        }
                        className="accent-purple-600"
                      />
                    </label>
                    {systemConfig.twitchRewardsEnabled && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] text-purple-900 font-bold shrink-0">Canal:</span>
                        <input
                          type="text"
                          value={systemConfig.twitchChannel}
                          onChange={(e) =>
                            setSystemConfig((prev) => ({
                              ...prev,
                              twitchChannel: e.target.value.replace(/^#/, '').trim(),
                            }))
                          }
                          placeholder="tu_canal_twitch"
                          className="flex-1 px-2 py-1 rounded-lg border border-purple-300 bg-white font-mono text-[10px]"
                        />
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            isTwitchOnline
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {isTwitchOnline ? 'Conectado' : 'Offline'}
                        </span>
                      </div>
                    )}
                    <p className="text-[9px] text-purple-900/75 leading-snug">
                      Funciona sin OAuth con <strong>!comandos</strong> (puedes enlazarlos desde Streamer.bot / StreamElements / MixItUp / TikTok Chat) o directo con el{' '}
                      <strong>ID de Recompensa de Puntos de Twitch</strong> (requiere que la recompensa pida texto al viewer).
                    </p>

                    {lastDetectedReward && (
                      <div className="bg-white/95 border border-emerald-300 rounded-lg p-1.5 text-[9px] text-emerald-900">
                        <div className="font-bold">
                          ✨ Último canje de Puntos detectado ({lastDetectedReward.user}):
                        </div>
                        <div className="font-mono text-[8.5px] truncate text-emerald-700">
                          ID: {lastDetectedReward.id}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Lista de Recompensas Activas (los 6 conservados + cualquiera extra) */}
                  {rewardPowers.map((power) => {
                    const rule = systemConfig.powers[power.id];
                    if (!rule) return null;
                    return (
                      <div
                        key={power.id}
                        className="rounded-xl border border-rolero-secondary/50 bg-white overflow-hidden shadow-sm"
                      >
                        <div
                          className="px-2.5 py-1.5 flex items-center justify-between gap-2 text-white"
                          style={{ background: power.btnGradient }}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-extrabold text-[11px] truncate">
                              {power.icon} {power.name}
                            </div>
                            <div className="text-[8.5px] text-white/90 truncate">
                              {power.anime} ({power.character})
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => triggerPowerTest(power)}
                              className="px-2 py-1 rounded-lg bg-white/95 text-slate-900 font-extrabold text-[9.5px] hover:bg-white shadow"
                            >
                              ▶ Probar
                            </button>
                            <input
                              type="checkbox"
                              checked={Boolean(rule.rewardEnabled)}
                              onChange={(e) =>
                                updatePowerRule(power.id, { rewardEnabled: e.target.checked })
                              }
                              title="Activar/Desactivar como Recompensa de Puntos"
                              className="accent-white"
                            />
                          </div>
                        </div>

                        <div className="p-2 space-y-1.5 bg-rolero-bg/40">
                          <div className="grid grid-cols-2 gap-1.5">
                            <label className="flex flex-col gap-0.5">
                              <span className="text-[8.5px] font-bold text-rolero-deep/70">
                                Comando de Chat
                              </span>
                              <input
                                type="text"
                                value={rule.chatCommand || ''}
                                onChange={(e) =>
                                  updatePowerRule(power.id, { chatCommand: e.target.value })
                                }
                                placeholder="!comando"
                                className="px-1.5 py-0.5 rounded border border-rolero-secondary/50 bg-white font-mono text-[10px]"
                              />
                            </label>
                            <label className="flex flex-col gap-0.5">
                              <span className="text-[8.5px] font-bold text-rolero-deep/70">
                                Cooldown (segundos)
                              </span>
                              <input
                                type="number"
                                min={0}
                                value={rule.cooldownSec ?? 30}
                                onChange={(e) =>
                                  updatePowerRule(power.id, {
                                    cooldownSec: Math.max(0, Number(e.target.value) || 0),
                                  })
                                }
                                className="px-1.5 py-0.5 rounded border border-rolero-secondary/50 bg-white font-mono text-[10px]"
                              />
                            </label>
                          </div>

                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={rule.customRewardId || ''}
                              onChange={(e) =>
                                updatePowerRule(power.id, { customRewardId: e.target.value })
                              }
                              placeholder="Twitch custom-reward-id (opcional)"
                              className="flex-1 px-1.5 py-0.5 rounded border border-rolero-secondary/50 bg-white font-mono text-[9px]"
                            />
                            {lastDetectedReward && (
                              <button
                                onClick={() =>
                                  updatePowerRule(power.id, {
                                    customRewardId: lastDetectedReward.id,
                                  })
                                }
                                className="px-1.5 py-0.5 rounded bg-emerald-600 text-white font-bold text-[8.5px] hover:bg-emerald-700 shrink-0"
                              >
                                Asignar ID
                              </button>
                            )}
                          </div>

                          <label className="flex items-center gap-1.5 text-[9px] text-rolero-deep/80 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(rule.modOnly)}
                              onChange={(e) =>
                                updatePowerRule(power.id, { modOnly: e.target.checked })
                              }
                              className="accent-rolero-purple"
                            />
                            <span>Solo Mods / VIPs / Bots (para StreamElements o Streamer.bot)</span>
                          </label>
                        </div>
                      </div>
                    );
                  })}

                  {/* Añadir cualquier otro poder también como recompensa */}
                  {nonRewardPowers.length > 0 && (
                    <div className="bg-rolero-bg/80 p-2 rounded-xl border border-rolero-secondary/40 flex items-center gap-1.5">
                      <span className="text-[9px] font-bold shrink-0">➕ Añadir otro poder:</span>
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          if (!e.target.value) return;
                          updatePowerRule(e.target.value, { rewardEnabled: true });
                          e.target.value = '';
                        }}
                        className="flex-1 px-1.5 py-1 rounded border border-rolero-secondary/50 bg-white text-[9.5px]"
                      >
                        <option value="">Seleccionar poder...</option>
                        {nonRewardPowers.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.icon} {p.name} ({p.anime})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {/* ─── TAB 3: CONFIGURADOR COMPLETO DE REGLAS Y UMBRALES (25 PODERES) ─── */}
              {activeTab === 'config' && (
                <div className="flex flex-col gap-2 overflow-y-auto pr-1 flex-1 text-[11px]">
                  {/* Controles Globales: Volumen y TikTok Live (TikFinity) */}
                  <div className="bg-rolero-bg/90 p-2.5 rounded-xl border border-rolero-secondary/40 space-y-2">
                    <label className="flex flex-col gap-0.5">
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span>🔊 Volumen Global Audios Anime</span>
                        <span className="font-mono text-rolero-purple">{systemConfig.volume}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={systemConfig.volume}
                        onChange={(e) =>
                          setSystemConfig((prev) => ({ ...prev, volume: Number(e.target.value) }))
                        }
                        className="accent-rolero-purple"
                      />
                    </label>

                    <div className="pt-1 border-t border-rolero-secondary/30 space-y-1">
                      <label className="flex items-center justify-between cursor-pointer text-[10px] font-bold">
                        <span>🎵 Puente TikTok Live (TikFinity WS)</span>
                        <input
                          type="checkbox"
                          checked={systemConfig.tikfinityEnabled}
                          onChange={(e) =>
                            setSystemConfig((prev) => ({
                              ...prev,
                              tikfinityEnabled: e.target.checked,
                            }))
                          }
                          className="accent-rolero-pink"
                        />
                      </label>
                      {systemConfig.tikfinityEnabled && (
                        <input
                          type="text"
                          value={systemConfig.tikfinityUrl}
                          onChange={(e) =>
                            setSystemConfig((prev) => ({ ...prev, tikfinityUrl: e.target.value }))
                          }
                          placeholder="ws://localhost:21213"
                          className="w-full px-2 py-1 rounded-lg border border-rolero-secondary/50 bg-white font-mono text-[10px]"
                        />
                      )}
                    </div>
                  </div>

                  {/* Selector de categoría para editar reglas limpiamente */}
                  <div className="flex items-center gap-1 flex-wrap">
                    {POWER_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setConfigCategoryFilter(cat.id)}
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold border transition-all ${
                          configCategoryFilter === cat.id
                            ? 'bg-rolero-purple text-white border-rolero-purple'
                            : 'bg-rolero-bg text-rolero-deep/75 border-rolero-secondary/40'
                        }`}
                      >
                        {cat.label.split(' ')[0]} {cat.label.split(' ')[1]}
                      </button>
                    ))}
                  </div>

                  {configPowers.map((power) => {
                    const rule = systemConfig.powers[power.id];
                    const isOpen = expandedPowerId === power.id;
                    return (
                      <div
                        key={power.id}
                        className="rounded-xl border border-rolero-secondary/50 bg-white overflow-hidden"
                      >
                        <div className="flex items-center justify-between px-2.5 py-1.5 bg-rolero-bg/70">
                          <button
                            onClick={() => setExpandedPowerId(isOpen ? null : power.id)}
                            className="flex items-center gap-1.5 text-left flex-1 min-w-0"
                          >
                            <span>{power.icon}</span>
                            <span className="font-bold text-[10px] truncate">{power.name}</span>
                            <span className="text-[9px] text-rolero-deep/55 ml-auto mr-1">
                              {isOpen ? '▲' : '▼'}
                            </span>
                          </button>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => triggerPowerTest(power)}
                              title="Probar este poder"
                              className="px-1.5 py-0.5 rounded bg-rolero-purple/15 text-rolero-purple font-bold text-[9px] hover:bg-rolero-purple/25"
                            >
                              ▶
                            </button>
                            <input
                              type="checkbox"
                              checked={Boolean(rule?.enabled)}
                              onChange={(e) =>
                                updatePowerRule(power.id, { enabled: e.target.checked })
                              }
                              title="Activar/Desactivar como Alerta Principal"
                              className="accent-rolero-purple"
                            />
                          </div>
                        </div>

                        {isOpen && rule && (
                          <div className="p-2.5 space-y-2 border-t border-rolero-secondary/30 text-[10px]">
                            <div className="text-[9px] text-rolero-deep/75">
                              {power.anime} — <strong>{power.character}</strong>
                              <div className="text-[8.5px] text-rolero-purple/80 mt-0.5">
                                📍 {power.originNote}
                              </div>
                            </div>

                            {/* Modo: Alerta vs Recompensa */}
                            <div className="flex items-center gap-2 flex-wrap bg-rolero-bg/70 p-1.5 rounded-lg">
                              <label className="flex items-center gap-1 text-[9px] font-bold cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(rule.enabled)}
                                  onChange={(e) =>
                                    updatePowerRule(power.id, { enabled: e.target.checked })
                                  }
                                  className="accent-rolero-purple"
                                />
                                <span>🏆 Alerta (Bits/Subs/Raids)</span>
                              </label>
                              <label className="flex items-center gap-1 text-[9px] font-bold cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(rule.rewardEnabled)}
                                  onChange={(e) =>
                                    updatePowerRule(power.id, { rewardEnabled: e.target.checked })
                                  }
                                  className="accent-fuchsia-600"
                                />
                                <span>🎁 Recompensa Puntos</span>
                              </label>
                            </div>

                            {/* Plataformas activas */}
                            <div className="flex items-center gap-1 flex-wrap">
                              {[
                                { key: 'twitch', label: 'Twitch' },
                                { key: 'youtube', label: 'YouTube' },
                                { key: 'facebook', label: 'Facebook' },
                                { key: 'tiktok', label: 'TikTok' },
                              ].map((pl) => (
                                <button
                                  key={pl.key}
                                  onClick={() => togglePowerPlatform(power.id, pl.key)}
                                  className={`px-2 py-0.5 rounded-full font-bold text-[9px] border transition-all ${
                                    rule.platforms?.[pl.key]
                                      ? 'bg-rolero-purple text-white border-rolero-purple'
                                      : 'bg-rolero-bg text-rolero-deep/50 border-rolero-secondary/40'
                                  }`}
                                >
                                  {pl.label}
                                </button>
                              ))}
                            </div>

                            {/* Reglas de Umbrales */}
                            <div className="grid grid-cols-2 gap-1.5">
                              <div className="bg-rolero-bg/70 p-1.5 rounded-lg border border-rolero-secondary/30">
                                <label className="flex items-center gap-1 font-bold text-[9px] mb-1">
                                  <input
                                    type="checkbox"
                                    checked={rule.triggerBits}
                                    onChange={(e) =>
                                      updatePowerRule(power.id, { triggerBits: e.target.checked })
                                    }
                                    className="accent-rolero-purple"
                                  />
                                  <span>Bits / Stars / Coins ≥</span>
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  step={100}
                                  disabled={!rule.triggerBits}
                                  value={rule.minBits}
                                  onChange={(e) =>
                                    updatePowerRule(power.id, {
                                      minBits: Math.max(1, Number(e.target.value) || 1),
                                    })
                                  }
                                  className="w-full px-1.5 py-0.5 rounded border border-rolero-secondary/50 bg-white font-mono text-[10px] disabled:opacity-40"
                                />
                              </div>

                              <div className="bg-rolero-bg/70 p-1.5 rounded-lg border border-rolero-secondary/30">
                                <label className="flex items-center gap-1 font-bold text-[9px] mb-1">
                                  <input
                                    type="checkbox"
                                    checked={rule.triggerDonation}
                                    onChange={(e) =>
                                      updatePowerRule(power.id, {
                                        triggerDonation: e.target.checked,
                                      })
                                    }
                                    className="accent-rolero-purple"
                                  />
                                  <span>Donación / SC (USD ≥)</span>
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  step={5}
                                  disabled={!rule.triggerDonation}
                                  value={rule.minDonation}
                                  onChange={(e) =>
                                    updatePowerRule(power.id, {
                                      minDonation: Math.max(1, Number(e.target.value) || 1),
                                    })
                                  }
                                  className="w-full px-1.5 py-0.5 rounded border border-rolero-secondary/50 bg-white font-mono text-[10px] disabled:opacity-40"
                                />
                              </div>

                              <div className="bg-rolero-bg/70 p-1.5 rounded-lg border border-rolero-secondary/30">
                                <label className="flex items-center gap-1 font-bold text-[9px] mb-1">
                                  <input
                                    type="checkbox"
                                    checked={rule.triggerRaid}
                                    onChange={(e) =>
                                      updatePowerRule(power.id, { triggerRaid: e.target.checked })
                                    }
                                    className="accent-orange-500"
                                  />
                                  <span>Raids (Raiders ≥)</span>
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  disabled={!rule.triggerRaid}
                                  value={rule.minRaiders}
                                  onChange={(e) =>
                                    updatePowerRule(power.id, {
                                      minRaiders: Math.max(1, Number(e.target.value) || 1),
                                    })
                                  }
                                  className="w-full px-1.5 py-0.5 rounded border border-rolero-secondary/50 bg-white font-mono text-[10px] disabled:opacity-40"
                                />
                              </div>

                              <div className="bg-rolero-bg/70 p-1.5 rounded-lg border border-rolero-secondary/30">
                                <label className="flex items-center gap-1 font-bold text-[9px] mb-1">
                                  <input
                                    type="checkbox"
                                    checked={rule.triggerGiftSub}
                                    onChange={(e) =>
                                      updatePowerRule(power.id, {
                                        triggerGiftSub: e.target.checked,
                                      })
                                    }
                                    className="accent-rolero-pink"
                                  />
                                  <span>Gift Subs (≥)</span>
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  disabled={!rule.triggerGiftSub}
                                  value={rule.minGiftSubs}
                                  onChange={(e) =>
                                    updatePowerRule(power.id, {
                                      minGiftSubs: Math.max(1, Number(e.target.value) || 1),
                                    })
                                  }
                                  className="w-full px-1.5 py-0.5 rounded border border-rolero-secondary/50 bg-white font-mono text-[10px] disabled:opacity-40"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* ─── TAB 4: ALERTAS NORMALES ─── */}
              {activeTab === 'normal' && (
                <div className="flex flex-col gap-1.5 overflow-y-auto pr-1 flex-1">
                  <button
                    onClick={() =>
                      enqueueAlert(
                        {
                          platform: 'Twitch',
                          soundCategory: 'follow',
                          badge: 'NUEVO SEGUIDOR',
                          name: 'PixelGamer_99',
                          subtitle: 'フォローありがとう！ (¡Gracias por seguir!)',
                          color: 'pink',
                          icon: '♡',
                        },
                        { forceImmediate: true }
                      )
                    }
                    className="w-full text-left px-3 py-1.5 bg-rolero-pink/15 text-rolero-pink rounded-xl font-bold hover:bg-rolero-pink/25 text-[11px] flex justify-between"
                  >
                    <span>♡ Follow Twitch</span>
                    <span className="text-[9px] bg-white px-1.5 py-0.5 rounded text-rolero-deep">Chime</span>
                  </button>

                  <button
                    onClick={() =>
                      enqueueAlert(
                        {
                          platform: 'Twitch',
                          soundCategory: 'sub',
                          badge: 'NUEVA SUSCRIPCIÓN • TIER 1',
                          name: 'Sakura_Streamer',
                          subtitle: 'サブスクありがとう！ (¡Bienvenido!)',
                          color: 'purple',
                          icon: '✦',
                        },
                        { forceImmediate: true }
                      )
                    }
                    className="w-full text-left px-3 py-1.5 bg-rolero-purple/15 text-rolero-purple rounded-xl font-bold hover:bg-rolero-purple/25 text-[11px] flex justify-between"
                  >
                    <span>✦ Suscripción Twitch (Normal)</span>
                    <span className="text-[9px] bg-white px-1.5 py-0.5 rounded text-rolero-deep">Fanfarria</span>
                  </button>

                  <button
                    onClick={() =>
                      enqueueAlert(
                        {
                          platform: 'YouTube',
                          soundCategory: 'currency',
                          badge: 'SUPERCHAT $2.00',
                          name: 'Yuki_YT',
                          subtitle: '¡Saludos desde YouTube Live! ✨',
                          color: 'orange',
                          icon: '✨',
                        },
                        { forceImmediate: true }
                      )
                    }
                    className="w-full text-left px-3 py-1.5 bg-red-500/15 text-red-700 rounded-xl font-bold hover:bg-red-500/25 text-[11px] flex justify-between"
                  >
                    <span>▶️ SuperChat YouTube ($2)</span>
                    <span className="text-[9px] bg-white px-1.5 py-0.5 rounded text-rolero-deep">Gemas</span>
                  </button>

                  <button
                    onClick={() =>
                      enqueueAlert(
                        {
                          platform: 'Facebook',
                          soundCategory: 'currency',
                          badge: '100 ESTRELLAS FB',
                          name: 'Carlos_Gaming',
                          subtitle: '¡Mucho éxito en Facebook Gaming! ⭐',
                          color: 'orange',
                          icon: '⭐',
                        },
                        { forceImmediate: true }
                      )
                    }
                    className="w-full text-left px-3 py-1.5 bg-sky-500/15 text-sky-800 rounded-xl font-bold hover:bg-sky-500/25 text-[11px] flex justify-between"
                  >
                    <span>🔷 Estrellas Facebook (100)</span>
                    <span className="text-[9px] bg-white px-1.5 py-0.5 rounded text-rolero-deep">Gemas</span>
                  </button>

                  <button
                    onClick={() =>
                      enqueueAlert(
                        {
                          platform: 'TikTok',
                          soundCategory: 'currency',
                          badge: '5x Rosa (50 🪙)',
                          name: 'Kawaii_TikTok',
                          subtitle: 'TikTokギフトありがとう！ 🎵',
                          color: 'pink',
                          icon: '🎁',
                        },
                        { forceImmediate: true }
                      )
                    }
                    className="w-full text-left px-3 py-1.5 bg-fuchsia-500/15 text-fuchsia-800 rounded-xl font-bold hover:bg-fuchsia-500/25 text-[11px] flex justify-between"
                  >
                    <span>🎵 Regalo TikTok Live (50 Coins)</span>
                    <span className="text-[9px] bg-white px-1.5 py-0.5 rounded text-rolero-deep">Gemas</span>
                  </button>
                </div>
              )}

              {/* Footer con Copiar URL OBS + Reset */}
              <div className="mt-2.5 pt-2 border-t border-rolero-secondary/30 flex items-center justify-between gap-2 shrink-0">
                <button
                  onClick={handleCopyAlertsObsUrl}
                  className={`flex-1 py-1.5 rounded-xl font-bold text-[10px] transition-all ${
                    copiedObsUrl
                      ? 'bg-emerald-500 text-white'
                      : 'bg-rolero-purple text-white hover:bg-rolero-deep'
                  }`}
                >
                  {copiedObsUrl
                    ? '✓ ¡URL OBS copiada con todas tus reglas y puntos!'
                    : `📋 Copiar URL OBS (${isVertical ? '9:16 Móvil' : '16:9'})`}
                </button>
                {(activeTab === 'config' || activeTab === 'rewards') && (
                  <button
                    onClick={() => setSystemConfig(buildDefaultSystemConfig())}
                    className="px-2.5 py-1.5 rounded-xl bg-rolero-bg border border-rolero-secondary/50 text-[10px] font-bold hover:bg-rolero-secondary/20 shrink-0"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════════
          CAPA A: ALERTAS ULTIMATE ANIME 3D & RECOMPENSAS DE PUNTOS (25 PODERES)
      ═════════════════════════════════════════════════════════════════════════ */}
      {activeAlert?.ultimateType && (
        <UltimateAlertOverlay
          key={activeAlert.id}
          alert={activeAlert}
          isVertical={isVertical}
          volume={systemConfig.volume / 100}
          debugTime={activeAlert.debugTime ?? null}
          onComplete={processNextInQueue}
        />
      )}

      {/* ═════════════════════════════════════════════════════════════════════════
          CAPA B: ALERTA ESTÁNDAR POP-IN (Follow, Sub, Regalos/Bits menores)
      ═════════════════════════════════════════════════════════════════════════ */}
      <div
        className={`w-full h-full flex items-start justify-center ${
          isVertical ? 'pt-32 px-4' : 'pt-24 px-6'
        } pointer-events-none`}
      >
        <AnimatePresence>
          {activeAlert && !activeAlert.ultimateType && (
            <motion.div
              key={activeAlert.id}
              initial={{ opacity: 0, y: -70, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -40, scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className={`relative z-50 flex flex-col items-center w-full ${
                isVertical ? 'max-w-[860px]' : 'max-w-[500px]'
              }`}
            >
              <div className="absolute -top-4 -left-6 text-rolero-pink text-2xl animate-float">✦</div>
              <div className="absolute -top-3 -right-6 text-rolero-purple text-3xl animate-float-slow">
                ✧
              </div>
              <div className="absolute -bottom-3 left-8 text-rolero-cyan text-xl animate-sparkle">
                ✦
              </div>
              <div className="absolute -bottom-4 right-8 text-rolero-pink text-2xl animate-sparkle">
                ♡
              </div>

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

                <div className="text-rolero-pink text-xl shrink-0 animate-pulse">♡</div>
              </div>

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
