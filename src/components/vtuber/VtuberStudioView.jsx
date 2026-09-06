import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, 
  MicOff, 
  Sliders, 
  Sparkles, 
  Smile, 
  Glasses, 
  Layers, 
  Monitor, 
  Copy, 
  Check, 
  HelpCircle,
  EyeOff
} from 'lucide-react';

/**
 * Estudio y Panel de Control Dedicado para el Avatar VTuber 2D
 * Admite:
 * - Detección y Lip-sync en tiempo real mediante Web Audio API (Micrófono)
 * - Simulación de habla automática para pruebas rápidas
 * - Múltiples expresiones faciales y efectos anime (lentes con destello, blush, guiño)
 * - Personalización de paleta y fondo (Transparente para OBS, Dark Studio, Chroma Verde)
 * - Modo OBS Browser Source 100% limpio
 */
export const VtuberStudioView = ({ isObsSource = false, onBackToScenes = null }) => {
  // Configuración inicial leída de parámetros de URL (para OBS Browser Source)
  const [params] = useState(() => new URLSearchParams(window.location.search));
  
  // Estados de Audio / Lip-sync
  const [micActive, setMicActive] = useState(false);
  const [micVolume, setMicVolume] = useState(0); // 0 a 1
  const [mouthOpen, setMouthOpen] = useState(0); // 0 a 1
  const [sensitivity, setSensitivity] = useState(() => {
    return parseFloat(params.get('sens')) || parseFloat(localStorage.getItem('vtuber_sensitivity') || '0') || 2.4;
  });
  const [noiseGate, setNoiseGate] = useState(() => {
    // 0.16 es el filtro robusto anti-ruido de fondo predeterminado
    return parseFloat(params.get('gate')) || parseFloat(localStorage.getItem('vtuber_noise_gate') || '0') || 0.16;
  });
  const [autoSpeech, setAutoSpeech] = useState(() => {
    return params.get('autotalk') === 'true';
  });

  // Expresiones y Rigging
  const [expression, setExpression] = useState(() => {
    return params.get('exp') || 'neutral';
  });
  const [glassesGleam, setGlassesGleam] = useState(() => {
    return params.get('gleam') === 'true';
  });
  const [blush, setBlush] = useState(() => {
    return params.get('blush') === 'true';
  });
  const [isBlinking, setIsBlinking] = useState(false);
  const [autoBlink, setAutoBlink] = useState(true);

  // Apariencia y Entorno
  const [palette, setPalette] = useState(() => {
    return params.get('palette') || localStorage.getItem('vtuber_palette') || 'original';
  });
  const [bgMode, setBgMode] = useState(() => {
    // Si viene explícitamente ?bg=... o ?obs=true, respeta eso. Si no, usa 'studio-dark'
    if (params.get('bg')) return params.get('bg');
    if (params.get('obs') === 'true') return 'transparent';
    return isObsSource ? 'transparent' : 'studio-dark';
  });
  const [framing, setFraming] = useState(() => {
    // 'close' (Primer Plano) como encuadre predeterminado
    return params.get('framing') || localStorage.getItem('vtuber_framing') || 'close';
  });
  const [enableIdle, setEnableIdle] = useState(true);

  // Interfaz de Usuario: visible en navegador normal, oculta sólo en OBS puro
  const [showControls, setShowControls] = useState(() => {
    if (params.get('obs') === 'true' || params.get('bg') === 'transparent') return false;
    return true;
  });
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [micError, setMicError] = useState(null);

  // Referencias de Audio y Sincronización en Vivo
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const animationFrameRef = useRef(null);
  const smoothedVolumeRef = useRef(0);
  const lastBroadcastTimeRef = useRef(0);
  const wasSpeakingRef = useRef(false);
  const broadcastChannelRef = useRef(null);
  const isGateOpenRef = useRef(false);
  const gateHoldTimerRef = useRef(0);

  const isObs = isObsSource || params.get('obs') === 'true' || params.get('bg') === 'transparent';

  // Inicializar BroadcastChannel (comunicación inmediata entre pestañas locales)
  useEffect(() => {
    try {
      broadcastChannelRef.current = new BroadcastChannel('vtuber_sync_channel');
    } catch (_e) {
      // BroadcastChannel no soportado
    }
    return () => {
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.close();
      }
    };
  }, []);

  // Función unificada para transmitir cambios en tiempo real a OBS (Vite WS + BroadcastChannel)
  const broadcastSync = (data) => {
    if (import.meta.hot) {
      try {
        import.meta.hot.send('vtuber:client-state', data);
      } catch (_e) {}
    }
    if (broadcastChannelRef.current) {
      try {
        broadcastChannelRef.current.postMessage(data);
      } catch (_e) {}
    }
  };

  // Receptor de sincronización en tiempo real (Recibe voz y cambios en OBS)
  useEffect(() => {
    const handleIncomingSync = (data) => {
      if (!data) return;

      // Si somos la fuente de OBS o no tenemos el micrófono encendido en esta pestaña,
      // adoptamos los movimientos de boca y volumen que transmite la consola de control
      if (isObs || !micActive) {
        if (typeof data.mouthOpen === 'number') {
          setMouthOpen(data.mouthOpen);
        }
        if (typeof data.micVolume === 'number') {
          setMicVolume(data.micVolume);
        }
      }

      // Sincronizar expresiones, encuadre y paleta en OBS
      if (data.expression !== undefined) setExpression(data.expression);
      if (data.glassesGleam !== undefined) setGlassesGleam(data.glassesGleam);
      if (data.blush !== undefined) setBlush(data.blush);
      if (data.framing !== undefined) setFraming(data.framing);
      if (data.palette !== undefined) setPalette(data.palette);
      if (data.enableIdle !== undefined) setEnableIdle(data.enableIdle);
    };

    if (import.meta.hot) {
      import.meta.hot.on('vtuber:server-sync', handleIncomingSync);
    }
    const bc = broadcastChannelRef.current;
    if (bc) {
      bc.onmessage = (event) => handleIncomingSync(event.data);
    }

    return () => {
      if (import.meta.hot) {
        import.meta.hot.off('vtuber:server-sync', handleIncomingSync);
      }
    };
  }, [isObs, micActive]);

  // Manejadores sincronizados de estado con persistencia
  const handleSetExpression = (newExp) => {
    setExpression(newExp);
    broadcastSync({ expression: newExp });
  };

  const handleToggleGlassesGleam = () => {
    setGlassesGleam((prev) => {
      const next = !prev;
      broadcastSync({ glassesGleam: next });
      return next;
    });
  };

  const handleToggleBlush = () => {
    setBlush((prev) => {
      const next = !prev;
      broadcastSync({ blush: next });
      return next;
    });
  };

  const handleSetFraming = (newFraming) => {
    setFraming(newFraming);
    try { localStorage.setItem('vtuber_framing', newFraming); } catch (_e) {}
    broadcastSync({ framing: newFraming });
  };

  const handleSetPalette = (newPalette) => {
    setPalette(newPalette);
    try { localStorage.setItem('vtuber_palette', newPalette); } catch (_e) {}
    broadcastSync({ palette: newPalette });
  };

  const updateSensitivity = (val) => {
    setSensitivity(val);
    try { localStorage.setItem('vtuber_sensitivity', val.toString()); } catch (_e) {}
  };

  const updateNoiseGate = (val) => {
    setNoiseGate(val);
    try { localStorage.setItem('vtuber_noise_gate', val.toString()); } catch (_e) {}
  };

  // 1. GESTIÓN DEL MICRÓFONO Y WEB AUDIO API
  const startMicrophone = async () => {
    try {
      setMicError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      mediaStreamRef.current = stream;

      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.4;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      setMicActive(true);
      processAudio();
    } catch (err) {
      console.error('Error al conectar el micrófono:', err);
      setMicError('No se pudo acceder al micrófono. Verifica los permisos del navegador.');
      setMicActive(false);
    }
  };

  const stopMicrophone = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setMicActive(false);
    setMicVolume(0);
    setMouthOpen(0);
    broadcastSync({
      mouthOpen: 0,
      micVolume: 0,
      isSpeaking: false,
    });
  };

  const processAudio = () => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    // 1. Filtrado de frecuencias: enfocado en la voz humana (300 Hz a 3500 Hz)
    // Con fftSize=512 a 48kHz, cada bin mide ~93.75 Hz.
    // startBin=3 (~280 Hz) descarta ruidos graves (ventiladores, golpes en la mesa, zumbidos).
    // endBin=38 (~3560 Hz) descarta ruidos ultrasónicos o siseos de fondo.
    let sum = 0;
    const startBin = 3;
    const endBin = Math.min(dataArray.length, 38);
    const count = endBin - startBin;
    for (let i = startBin; i < endBin; i++) {
      sum += dataArray[i] * dataArray[i];
    }
    const rms = count > 0 ? (Math.sqrt(sum / count) / 128) : 0; // Escala 0 a ~1.5

    // 2. Compuerta de Ruido con Histéresis y Retención (Anti-falsos positivos)
    // - Umbral de Apertura: noiseGate (por defecto 0.16)
    // - Umbral de Cierre: noiseGate * 0.70 (para no cortar finales suaves de palabras)
    // - Retención (Hold): 100ms para pausas entre sílabas
    const openThreshold = noiseGate;
    const closeThreshold = noiseGate * 0.70;
    const now = Date.now();

    if (rms >= openThreshold) {
      isGateOpenRef.current = true;
      gateHoldTimerRef.current = now + 100;
    } else if (rms < closeThreshold && now > gateHoldTimerRef.current) {
      isGateOpenRef.current = false;
    }

    // 3. Cálculo de volumen solo si la compuerta está abierta
    let rawVol = 0;
    if (isGateOpenRef.current && rms > closeThreshold) {
      rawVol = (rms - closeThreshold) * sensitivity;
    }

    // Suavizado (Attack rápido 0.65, Decay suave 0.22 para movimientos orgánicos)
    const attack = 0.65;
    const decay = 0.22;
    if (rawVol > smoothedVolumeRef.current) {
      smoothedVolumeRef.current += (rawVol - smoothedVolumeRef.current) * attack;
    } else {
      smoothedVolumeRef.current += (rawVol - smoothedVolumeRef.current) * decay;
    }

    const clampedVol = Math.max(0, Math.min(smoothedVolumeRef.current, 1.2));
    setMicVolume(Math.min(clampedVol, 1));
    setMouthOpen(clampedVol);

    // Transmitir en tiempo real a OBS a ~33 FPS
    const isSpeaking = clampedVol > 0.08;
    if (isSpeaking) {
      wasSpeakingRef.current = true;
      if (now - lastBroadcastTimeRef.current >= 30) {
        lastBroadcastTimeRef.current = now;
        broadcastSync({
          mouthOpen: clampedVol,
          micVolume: Math.min(clampedVol, 1),
          isSpeaking: true,
        });
      }
    } else if (wasSpeakingRef.current) {
      wasSpeakingRef.current = false;
      broadcastSync({
        mouthOpen: 0,
        micVolume: 0,
        isSpeaking: false,
      });
    }

    animationFrameRef.current = requestAnimationFrame(processAudio);
  };

  // 2. SIMULACIÓN DE HABLA AUTOMÁTICA (Para pruebas o stream sin micro)
  useEffect(() => {
    if (!autoSpeech || micActive) return;

    let timer;
    const speechCycle = () => {
      // Simula ritmo silábico de conversación
      const randomVol = Math.random() > 0.35 ? Math.random() * 0.85 + 0.15 : 0;
      setMouthOpen(randomVol);
      setMicVolume(randomVol);
      broadcastSync({
        mouthOpen: randomVol,
        micVolume: randomVol,
        isSpeaking: randomVol > 0.08,
      });
      const nextDelay = Math.random() * 120 + 70;
      timer = setTimeout(speechCycle, nextDelay);
    };

    speechCycle();
    return () => clearTimeout(timer);
  }, [autoSpeech, micActive]);

  // 3. AUTO-PESTAÑEO ALEATORIO (Cada 2.5s a 4.5s)
  useEffect(() => {
    if (!autoBlink) return;

    let blinkTimeout;
    const scheduleNextBlink = () => {
      const delay = Math.random() * 2500 + 2500; // Entre 2.5s y 5s
      blinkTimeout = setTimeout(() => {
        setIsBlinking(true);
        // Duración natural del parpadeo: ~140ms
        setTimeout(() => {
          setIsBlinking(false);
          scheduleNextBlink();
        }, 140);
      }, delay);
    };

    scheduleNextBlink();
    return () => clearTimeout(blinkTimeout);
  }, [autoBlink]);

  // 4. ATAJOS DE TECLADO GLOBALES
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return;

      const key = e.key.toLowerCase();
      if (key === '1') handleSetExpression('neutral');
      if (key === '2') handleSetExpression('happy');
      if (key === '3') handleSetExpression('cool');
      if (key === '4') handleSetExpression('surprised');
      if (key === '5') handleSetExpression('wink');
      if (key === '6') handleSetExpression('thinking');
      if (key === 'g') handleToggleGlassesGleam();
      if (key === 'b') handleToggleBlush();
      if (key === 'h' || key === 'm') setShowControls((prev) => !prev);
      if (key === ' ') {
        // Barra espaciadora: hablar manual
        e.preventDefault();
        setMouthOpen(0.85);
        setMicVolume(0.85);
        broadcastSync({ mouthOpen: 0.85, micVolume: 0.85, isSpeaking: true });
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === ' ' && !micActive && !autoSpeech) {
        setMouthOpen(0);
        setMicVolume(0);
        broadcastSync({ mouthOpen: 0, micVolume: 0, isSpeaking: false });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [micActive, autoSpeech]);

  // Limpieza al desmontar
  useEffect(() => {
    return () => {
      stopMicrophone();
    };
  }, []);

  // Generador de URL optimizada para OBS Browser Source (100% limpia sin controles)
  const getObsUrl = () => {
    const baseUrl = window.location.origin + window.location.pathname;
    return `${baseUrl}?scene=vtuber&obs=true&bg=transparent&framing=${framing}&gate=${noiseGate}&sens=${sensitivity}`;
  };

  const handleCopyObsUrl = () => {
    const url = getObsUrl();
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  // Fondo del estudio
  const getBgClass = () => {
    switch (bgMode) {
      case 'chroma':
        return 'bg-[#00FF00]'; // Croma verde puro
      case 'transparent':
        return 'bg-transparent';
      case 'rolero':
        return 'bg-rolero-bg';
      case 'studio-dark':
      default:
        return 'bg-[#0e1017] bg-[radial-gradient(#24283b_1px,transparent_1px)] [background-size:24px_24px]';
    }
  };

  // Renderizado dinámico de boca anime en forma de "D" directamente sobre el SVG
  const renderOpenMouth = () => {
    if (mouthOpen <= 0.08) return null;

    // Normalizar apertura de 0 a 1.2
    const openAmount = Math.min(1.2, Math.max(0, (mouthOpen - 0.08) / 0.92));
    
    // Ancho y alto de la cavidad bucal
    const isHappy = expression === 'happy';
    const isSurprised = expression === 'surprised';
    
    const w = isSurprised ? (18 + openAmount * 4) : (23 + openAmount * (isHappy ? 5.5 : 4.5));
    const h = isSurprised ? (6.5 + openAmount * 11) : (4.2 + openAmount * 9.5);
    
    // Posición exacta sobre los labios reales del personaje
    // (X desplazado ~2% a la derecha a 512.5, Y bajado de la nariz a los labios a 170.5)
    const xCenter = 512.5;
    const yTop = 170.5;
    const xL = xCenter - w / 2;
    const xR = xCenter + w / 2;
    const cpY = yTop + h * (isSurprised ? 1.48 : 1.35);
    
    // Forma "D" anime: labio superior en arco sutil, vientre inferior redondeado
    const mouthPath = `M ${xL.toFixed(2)} ${yTop.toFixed(2)} Q ${xCenter} ${(yTop - (isHappy ? 1.4 : 0.8)).toFixed(2)} ${xR.toFixed(2)} ${yTop.toFixed(2)} C ${(xR + 0.8).toFixed(2)} ${cpY.toFixed(2)} ${(xL - 0.8).toFixed(2)} ${cpY.toFixed(2)} ${xL.toFixed(2)} ${yTop.toFixed(2)} Z`;
    
    // Dientes superiores limpios
    const teethHeight = Math.min(3.6, h * 0.38);
    const teethPath = `M ${(xL + 2.2).toFixed(2)} ${yTop.toFixed(2)} Q ${xCenter} ${(yTop - 0.5).toFixed(2)} ${(xR - 2.2).toFixed(2)} ${yTop.toFixed(2)} Q ${xCenter} ${(yTop + teethHeight).toFixed(2)} ${(xL + 2.2).toFixed(2)} ${yTop.toFixed(2)} Z`;
    
    // Lengua anime en el fondo de la "D"
    const tongueRadius = Math.min(6.8, w * 0.32);
    const tongueTop = yTop + h - Math.min(5.0, h * 0.45);
    const tonguePath = `M ${(xCenter - tongueRadius).toFixed(2)} ${(yTop + h).toFixed(2)} Q ${xCenter} ${tongueTop.toFixed(2)} ${(xCenter + tongueRadius).toFixed(2)} ${(yTop + h).toFixed(2)} Z`;

    return (
      <g id="vtuberOpenMouth" className="transition-opacity duration-75">
        {/* Parche de piel para cubrir las líneas de labios cerrados */}
        <ellipse
          cx={xCenter}
          cy={yTop + h * 0.45}
          rx={w / 2 + 2}
          ry={Math.max(4.5, h / 2 + 1.5)}
          fill="#cb8c61"
          opacity="0.99"
        />

        <defs>
          <clipPath id="mouthInnerClip">
            <path d={mouthPath} />
          </clipPath>
        </defs>

        {/* Cavidad bucal en forma de "D" anime */}
        <path
          d={mouthPath}
          fill="#3e131e"
          stroke="#1a0d07"
          strokeWidth="1.2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Interior: Dientes superiores y Lengua */}
        <g clipPath="url(#mouthInnerClip)">
          {/* Dientes */}
          <path d={teethPath} fill="#ffffff" />
          <path d={teethPath} fill="none" stroke="#dedbd9" strokeWidth="0.5" />

          {/* Lengua rosada anime */}
          {h > 4.5 && (
            <path d={tonguePath} fill="#ea6b83" />
          )}
        </g>

        {/* Comisura superior sutil para acabado nítido */}
        <path
          d={`M ${(xL - 0.8).toFixed(2)} ${(yTop + 0.3).toFixed(2)} Q ${xCenter} ${(yTop - (isHappy ? 1.5 : 0.9)).toFixed(2)} ${(xR + 0.8).toFixed(2)} ${(yTop + 0.3).toFixed(2)}`}
          fill="none"
          stroke="#1a0d07"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </g>
    );
  };

  return (
    <div className={`w-full h-full min-h-screen relative overflow-hidden select-none font-kosugi ${getBgClass()}`}>
      
      {/* =========================================================
          ÁREA CENTRAL DEL AVATAR VTUBER (VECTOR SVG PURO ORIGINAL)
         ========================================================= */}
      <div className={`w-full h-full flex items-center justify-center pointer-events-none ${isObs ? 'p-0' : 'pb-8 pt-4'}`}>
        <motion.div
          className="relative flex items-center justify-center"
          animate={
            enableIdle
              ? {
                  y: mouthOpen > 0.15 ? [0, -9, 0, -4, 0] : isBlinking ? 1.5 : [0, -5, 0],
                  scale: mouthOpen > 0.15 ? [1, 1.018, 1] : isBlinking ? [1, 0.998, 1] : [1, 1.004, 1],
                  rotate: mouthOpen > 0.15 ? [0, 0.35, -0.35, 0] : [0, 0.15, 0],
                }
              : {}
          }
          transition={
            mouthOpen > 0.15
              ? { duration: 0.35, repeat: Infinity, ease: 'easeInOut' }
              : isBlinking
              ? { duration: 0.14 }
              : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{
            transformOrigin: 'bottom center',
          }}
        >
          <img
            src={framing === 'full' ? '/urban_vtuber_tpose_flat_transparent.svg' : '/urban_vtuber_bust_flat.svg'}
            alt="Urban VTuber Avatar SVG"
            className={`object-contain drop-shadow-2xl select-none pointer-events-none transition-all duration-300 ${
              framing === 'close'
                ? 'h-[92vh] max-w-[95vw] scale-135 origin-[50%_35%]'
                : framing === 'full'
                ? 'h-[84vh] max-w-[90vw]'
                : 'h-[75vh] max-w-[85vw]'
            }`}
            style={{
              aspectRatio: framing === 'full' ? '1 / 1' : '256 / 295',
            }}
            draggable="false"
          />

          {/* Capa de boca reactiva vectorial en forma de "D" sobre el rostro */}
          <svg
            viewBox={framing === 'full' ? '0 0 1024 1024' : '384 10 256 295'}
            className={`absolute inset-0 w-full h-full pointer-events-none select-none transition-all duration-300 ${
              framing === 'close' ? 'scale-135 origin-[50%_35%]' : ''
            }`}
            style={{
              aspectRatio: framing === 'full' ? '1 / 1' : '256 / 295',
            }}
          >
            {renderOpenMouth()}
          </svg>
          {glassesGleam && framing !== 'full' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: [0.7, 1, 0.7], scale: [0.95, 1.05, 0.95] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className={`absolute inset-x-0 flex justify-center items-center gap-12 pointer-events-none ${
                framing === 'close' ? 'top-[22%] scale-135 origin-center' : 'top-[28%]'
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-white/40 blur-[1px] border border-white/70 shadow-[0_0_12px_rgba(255,255,255,0.9)] rotate-45 transform" />
              <div className="w-8 h-8 rounded-full bg-white/40 blur-[1px] border border-white/70 shadow-[0_0_12px_rgba(255,255,255,0.9)] rotate-45 transform" />
            </motion.div>
          )}

          {/* Rubor anime suave */}
          {blush && framing !== 'full' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              className={`absolute inset-x-0 flex justify-center items-center gap-16 pointer-events-none ${
                framing === 'close' ? 'top-[33%] scale-135 origin-center' : 'top-[38%]'
              }`}
            >
              <div className="w-9 h-3.5 rounded-full bg-rose-500/45 blur-sm" />
              <div className="w-9 h-3.5 rounded-full bg-rose-500/45 blur-sm" />
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Indicador discreto para alternar menú cuando está oculto */}
      {!showControls && !isObsSource && (
        <button
          onClick={() => setShowControls(true)}
          className="fixed bottom-4 right-4 z-40 px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md border border-white/20 text-white/80 text-xs hover:text-white hover:bg-black/80 transition-all flex items-center gap-1.5 shadow-lg"
        >
          <Sliders className="w-3.5 h-3.5 text-rolero-pink" />
          <span>Abrir Panel (M)</span>
        </button>
      )}

      {/* =========================================================
          PANEL DE CONTROL DEL ESTUDIO (STUDIO CONTROL HUB)
          NUNCA visible en OBS
         ========================================================= */}
      <AnimatePresence>
        {!isObsSource && showControls && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-x-0 bottom-3 z-50 px-4 flex justify-center pointer-events-none"
          >
            <div className="bg-white/95 dark:bg-[#161822]/95 backdrop-blur-xl p-4 rounded-3xl border-2 border-rolero-purple/50 shadow-2xl max-w-5xl w-full pointer-events-auto text-rolero-deep dark:text-gray-100 flex flex-col gap-3">
              
              {/* Encabezado del Panel */}
              <div className="flex items-center justify-between border-b border-rolero-purple/20 pb-2.5">
                <div className="flex items-center gap-3">
                  {onBackToScenes && (
                    <button
                      onClick={onBackToScenes}
                      className="px-2.5 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-bold transition-all flex items-center gap-1.5 border border-gray-300 dark:border-gray-700"
                      title="Volver a los overlays de stream"
                    >
                      <span>←</span>
                      <span>Overlays</span>
                    </button>
                  )}
                  <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-rolero-purple to-rolero-pink flex items-center justify-center text-white shadow-sm">
                    <Glasses className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-sm tracking-wide flex items-center gap-2">
                      <span>VTuber Studio 2D</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-rolero-pink/15 text-rolero-pink font-mono font-bold">
                        SVG RIG
                      </span>
                    </h2>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Control interactivo de voz, expresiones y captura para OBS
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Indicador de Transmisión Activa a OBS */}
                  <div 
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold"
                    title="Tu voz y expresiones se sincronizan en vivo con OBS mediante WebSocket local"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Sincronizado con OBS</span>
                  </div>

                  {/* Botón Copiar URL para OBS */}
                  <button
                    onClick={handleCopyObsUrl}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm ${
                      copiedUrl
                        ? 'bg-emerald-500 text-white'
                        : 'bg-rolero-purple text-white hover:bg-rolero-deep'
                    }`}
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>¡URL Copiada!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar URL para OBS</span>
                      </>
                    )}
                  </button>

                  {/* Ocultar Panel */}
                  <button
                    onClick={() => setShowControls(false)}
                    className="p-1.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-800 dark:hover:text-white transition-colors"
                    title="Ocultar panel (Atajo: H o M)"
                  >
                    <EyeOff className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Controles Principales en Cuadrícula */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                
                {/* 1. MÓDULO DE AUDIO / MICRÓFONO */}
                <div className="p-3 rounded-2xl bg-gray-50 dark:bg-[#1f2230] border border-gray-200 dark:border-gray-700/60 flex flex-col justify-between gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold flex items-center gap-1.5 text-rolero-purple">
                      <Mic className="w-3.5 h-3.5" />
                      <span>Audio & Micrófono</span>
                    </span>
                    <span className={`w-2 h-2 rounded-full ${micActive ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
                  </div>

                  {/* Botón de Encendido de Micrófono */}
                  <button
                    onClick={micActive ? stopMicrophone : startMicrophone}
                    className={`w-full py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-sm ${
                      micActive
                        ? 'bg-rose-500 hover:bg-rose-600 text-white'
                        : 'bg-gradient-to-r from-rolero-purple to-rolero-pink hover:opacity-90 text-white'
                    }`}
                  >
                    {micActive ? (
                      <>
                        <MicOff className="w-4 h-4" />
                        <span>Desconectar Mic</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" />
                        <span>Conectar Micrófono</span>
                      </>
                    )}
                  </button>

                  {/* Medidor de Volumen (VU Meter) */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                      <span>Nivel de Voz:</span>
                      <span>{Math.round(micVolume * 100)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-emerald-400 via-yellow-400 to-rose-500 h-full transition-all duration-75"
                        style={{ width: `${Math.min(micVolume * 100, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Sensibilidad */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-gray-500">Sensibilidad:</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="range"
                        min="0.8"
                        max="4.5"
                        step="0.1"
                        value={sensitivity}
                        onChange={(e) => updateSensitivity(parseFloat(e.target.value))}
                        className="w-20 accent-rolero-purple cursor-pointer h-1.5"
                      />
                      <span className="text-[10px] font-mono text-gray-400 w-6 text-right">{sensitivity.toFixed(1)}</span>
                    </div>
                  </div>

                  {/* Noise Gate & Presets */}
                  <div className="space-y-1.5 pt-1 border-t border-gray-200 dark:border-gray-700/50">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300">Filtro Anti-Ruido:</span>
                      <span className="text-[10px] font-mono text-rolero-pink font-bold">
                        {noiseGate >= 0.15 ? '🛡️ Robusto' : noiseGate >= 0.10 ? '⚖️ Normal' : '🎙️ Sensible'} ({Math.round(noiseGate * 100)}%)
                      </span>
                    </div>

                    {/* Botones de preajuste rápido */}
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { label: '🛡️ Robusto', val: 0.16, desc: 'Filtra ventiladores, teclado y ambiente' },
                        { label: '⚖️ Normal', val: 0.11, desc: 'Balance equilibrado' },
                        { label: '🎙️ Sensible', val: 0.06, desc: 'Ambientes silenciosos' },
                      ].map((preset) => (
                        <button
                          key={preset.val}
                          type="button"
                          onClick={() => updateNoiseGate(preset.val)}
                          title={preset.desc}
                          className={`py-0.5 px-1 rounded text-[9px] font-bold transition-all truncate ${
                            Math.abs(noiseGate - preset.val) < 0.02
                              ? 'bg-rolero-pink text-white shadow-sm'
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <input
                      type="range"
                      min="0.04"
                      max="0.30"
                      step="0.01"
                      value={noiseGate}
                      onChange={(e) => updateNoiseGate(parseFloat(e.target.value))}
                      className="w-full accent-rolero-pink cursor-pointer h-1.5 mt-1"
                    />
                  </div>

                  {/* Simulación automática y Parpadeo */}
                  <div className="pt-1 border-t border-gray-200 dark:border-gray-700 flex flex-col gap-1 text-[11px]">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoSpeech}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setAutoSpeech(checked);
                          if (!checked) {
                            setMouthOpen(0);
                            broadcastSync({ mouthOpen: 0, micVolume: 0, isSpeaking: false });
                          }
                        }}
                        className="rounded accent-rolero-pink"
                      />
                      <span>Simular voz automática</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-gray-500">
                      <input
                        type="checkbox"
                        checked={autoBlink}
                        onChange={(e) => setAutoBlink(e.target.checked)}
                        className="rounded accent-rolero-purple"
                      />
                      <span>Parpadeo natural automático</span>
                    </label>

                    {/* Botón rápido para alternar boca abierta :D */}
                    <button
                      type="button"
                      onClick={() => {
                        setMouthOpen((prev) => {
                          const next = prev > 0.1 ? 0 : 0.85;
                          broadcastSync({
                            mouthOpen: next,
                            micVolume: next,
                            isSpeaking: next > 0.1,
                          });
                          return next;
                        });
                      }}
                      className={`w-full py-1 px-2 rounded-lg font-bold text-[10px] flex items-center justify-center gap-1.5 transition-all ${
                        mouthOpen > 0.08
                          ? 'bg-rolero-pink text-white shadow-sm'
                          : 'bg-gray-200 dark:bg-gray-700/70 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                      }`}
                    >
                      <span>{mouthOpen > 0.08 ? 'Boca abierta activa [ :D ]' : 'Probar boca abierta [ :D ]'}</span>
                    </button>
                  </div>

                  {micError && (
                    <p className="text-[10px] text-rose-500 leading-tight">{micError}</p>
                  )}
                </div>

                {/* 2. EXPRESIONES FACIALES */}
                <div className="p-3 rounded-2xl bg-gray-50 dark:bg-[#1f2230] border border-gray-200 dark:border-gray-700/60 flex flex-col justify-between gap-2">
                  <span className="font-bold flex items-center gap-1.5 text-rolero-purple">
                    <Smile className="w-3.5 h-3.5" />
                    <span>Expresiones [1-6]</span>
                  </span>

                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'neutral', label: 'Neutro (1)' },
                      { id: 'happy', label: 'Feliz (2)' },
                      { id: 'cool', label: 'Cool (3)' },
                      { id: 'surprised', label: 'Sorpresa (4)' },
                      { id: 'wink', label: 'Guiño (5)' },
                      { id: 'thinking', label: 'Pensativo (6)' },
                    ].map((exp) => (
                      <button
                        key={exp.id}
                        onClick={() => handleSetExpression(exp.id)}
                        className={`py-1.5 px-1 rounded-lg text-[10px] font-bold transition-all truncate text-center ${
                          expression === exp.id
                            ? 'bg-rolero-purple text-white shadow-sm'
                            : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-rolero-purple/20'
                        }`}
                      >
                        {exp.label}
                      </button>
                    ))}
                  </div>

                  {/* Efectos Adicionales */}
                  <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={handleToggleGlassesGleam}
                      className={`py-1 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
                        glassesGleam
                          ? 'bg-rolero-pink text-white shadow-sm'
                          : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Lentes (G)</span>
                    </button>

                    <button
                      onClick={handleToggleBlush}
                      className={`py-1 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
                        blush
                          ? 'bg-rose-500 text-white shadow-sm'
                          : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      <span>Rubor (B)</span>
                    </button>
                  </div>
                </div>

                {/* 3. PALETA DE COLORES DE LA SUDADERA */}
                <div className="p-3 rounded-2xl bg-gray-50 dark:bg-[#1f2230] border border-gray-200 dark:border-gray-700/60 flex flex-col justify-between gap-2">
                  <span className="font-bold flex items-center gap-1.5 text-rolero-purple">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Outfit & Estilo</span>
                  </span>

                  <div className="space-y-1.5">
                    {[
                      { id: 'original', name: 'Original Streetwear', colors: ['#1e2133', '#582b6b', '#df5890'] },
                      { id: 'cyberpunk', name: 'Cyberpunk Neon', colors: ['#0d1117', '#00f2fe', '#fe0979'] },
                      { id: 'stealth', name: 'Stealth Carbon', colors: ['#18191c', '#36373d', '#e63946'] },
                      { id: 'rolero', name: 'Rolero Pastel', colors: ['#332747', '#a78bfa', '#f286d2'] },
                    ].map((pal) => (
                      <button
                        key={pal.id}
                        onClick={() => handleSetPalette(pal.id)}
                        className={`w-full p-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center justify-between border ${
                          palette === pal.id
                            ? 'border-rolero-purple bg-rolero-purple/10 font-bold'
                            : 'border-transparent bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <span className="truncate">{pal.name}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          {pal.colors.map((c, i) => (
                            <span
                              key={i}
                              className="w-2.5 h-2.5 rounded-full border border-black/20"
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer text-[10px] text-gray-500 pt-1">
                    <input
                      type="checkbox"
                      checked={enableIdle}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setEnableIdle(checked);
                        broadcastSync({ enableIdle: checked });
                      }}
                      className="rounded accent-rolero-purple"
                    />
                    <span>Respiración y balanceo activo</span>
                  </label>
                </div>

                {/* 4. ENCUADRE Y FONDO (OBS READY) */}
                <div className="p-3 rounded-2xl bg-gray-50 dark:bg-[#1f2230] border border-gray-200 dark:border-gray-700/60 flex flex-col justify-between gap-2">
                  <span className="font-bold flex items-center gap-1.5 text-rolero-purple">
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Encuadre & Fondo OBS</span>
                  </span>

                  {/* Selector de Zoom / Encuadre */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-500">Tamaño en pantalla:</span>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'medium', label: 'Busto (Pecho)' },
                        { id: 'close', label: 'Primer Plano' },
                        { id: 'full', label: 'Cuerpo T-Pose' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => handleSetFraming(f.id)}
                          className={`py-1 rounded-lg text-[10px] font-bold transition-all ${
                            framing === f.id
                              ? 'bg-rolero-purple text-white shadow-sm'
                              : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Selector de Fondo */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-500">Fondo visual:</span>
                    <div className="grid grid-cols-2 gap-1">
                      {[
                        { id: 'transparent', label: 'Transparente (OBS)' },
                        { id: 'studio-dark', label: 'Dark Grid' },
                        { id: 'rolero', label: 'Rolero Pastel' },
                        { id: 'chroma', label: 'Croma Verde' },
                      ].map((bg) => (
                        <button
                          key={bg.id}
                          onClick={() => setBgMode(bg.id)}
                          className={`py-1 px-1 rounded-lg text-[10px] font-bold transition-all truncate ${
                            bgMode === bg.id
                              ? 'bg-rolero-pink text-white shadow-sm'
                              : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                          }`}
                        >
                          {bg.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-1 text-[10px] text-gray-400 flex items-center gap-1">
                    <HelpCircle className="w-3 h-3 text-rolero-purple shrink-0" />
                    <span>Presiona <strong>Espacio</strong> para hablar manualmente.</span>
                  </div>
                </div>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
