import React, { useState, useEffect, useRef } from 'react';
import { StartingSoonView } from './components/overlays/StartingSoonView';
import { JustChattingView } from './components/overlays/JustChattingView';
import { GameplayView } from './components/overlays/GameplayView';
import { BRBView } from './components/overlays/BRBView';
import { EndingView } from './components/overlays/EndingView';
import { IntermissionView } from './components/overlays/IntermissionView';
import { AlertsView } from './components/overlays/AlertsView';
import { WebcamFrameView } from './components/overlays/WebcamFrameView';
import { VtuberStudioView } from './components/vtuber/VtuberStudioView';
import { Wordmark } from './components/base/Wordmark';
import { exportElementToPng, exportElementToGif, exportAllScenesZip } from './utils/exportUtils';
import { loadSystemConfig, encodeConfigForUrl } from './config/animePowers';

export default function App() {
  const [aspect, setAspect] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const aspectParam = params.get('aspect') || params.get('format') || params.get('orientation');
      if (aspectParam === 'vertical' || params.get('vertical') === 'true') return 'vertical';
      const sceneParam = (params.get('scene') || '').toLowerCase();
      if (sceneParam.endsWith('-vertical') || sceneParam.endsWith('_vertical')) return 'vertical';
    }
    return 'horizontal';
  });

  const isVertical = aspect === 'vertical';

  const [currentScene, setCurrentScene] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      let sceneParam = params.get('scene');
      if (sceneParam) {
        sceneParam = sceneParam.toLowerCase().replace(/-vertical$|_vertical$/, '');
        return sceneParam;
      }
    }
    return 'starting';
  });

  const [isObsSource, setIsObsSource] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const isObsEnvironment = Boolean(window.obsstudio) || Boolean(window.OBS) || /OBS\//i.test(navigator?.userAgent || '');
      const isExplicitObs = params.get('obs') === 'true' || params.get('bg') === 'transparent' || params.get('hide_ui') === 'true';
      return isObsEnvironment || isExplicitObs;
    }
    return false;
  });

  const [showControlHub, setShowControlHub] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('obs') === 'true' || params.get('bg') === 'transparent' || params.get('hide_ui') === 'true') return false;
    }
    return true;
  });

  const [showUrlModal, setShowUrlModal] = useState(false);
  const [urlModalTab, setUrlModalTab] = useState(aspect);
  const [showObsGuide, setShowObsGuide] = useState(false);
  const [copiedScene, setCopiedScene] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState('');
  const [windowHeight, setWindowHeight] = useState(() => typeof window !== 'undefined' ? window.innerHeight : 1080);
  const [windowWidth, setWindowWidth] = useState(() => typeof window !== 'undefined' ? window.innerWidth : 1920);
  
  const sceneRef = useRef(null);

  // Escuchar redimensionamiento de ventana para escalar previsualizaciones
  useEffect(() => {
    const handleResize = () => {
      setWindowHeight(window.innerHeight);
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Sincronizar parámetros si cambian en caliente sin recargar
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      let sceneParam = params.get('scene');
      const aspectParam = params.get('aspect') || params.get('format') || params.get('orientation');
      if (aspectParam === 'vertical' || params.get('vertical') === 'true' || (sceneParam && (sceneParam.endsWith('-vertical') || sceneParam.endsWith('_vertical')))) {
        setAspect('vertical');
      } else if (aspectParam === 'horizontal') {
        setAspect('horizontal');
      }

      if (sceneParam) {
        sceneParam = sceneParam.toLowerCase().replace(/-vertical$|_vertical$/, '');
        setCurrentScene(sceneParam);
      }
      setIsObsSource(params.get('obs') === 'true');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Atajo de teclado global: Presiona 'H' o 'M' para alternar la visibilidad del menú
  useEffect(() => {
    if (isObsSource) return;

    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'h' || key === 'm') {
        e.preventDefault();
        setShowControlHub((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isObsSource]);

  const handleToggleAspect = (newAspect) => {
    setAspect(newAspect);
    setUrlModalTab(newAspect);
    try {
      const url = new URL(window.location.href);
      if (newAspect === 'vertical') {
        url.searchParams.set('aspect', 'vertical');
      } else {
        url.searchParams.delete('aspect');
        url.searchParams.delete('format');
        url.searchParams.delete('orientation');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignorar errores de URL
    }
  };

  const getSceneUrl = (sceneName, targetAspect = aspect) => {
    const baseUrl = window.location.origin + window.location.pathname;
    const aspectParam = targetAspect === 'vertical' ? '&aspect=vertical' : '';
    let extraParams = '';
    if (sceneName === 'alerts') {
      const encoded = encodeConfigForUrl(loadSystemConfig());
      if (encoded) extraParams = `&cfg=${encodeURIComponent(encoded)}`;
    }
    return `${baseUrl}?scene=${sceneName}${aspectParam}&obs=true&bg=transparent${extraParams}`;
  };

  const handleCopyUrl = (sceneName, targetAspect = aspect) => {
    const fullUrl = getSceneUrl(sceneName, targetAspect);
    navigator.clipboard.writeText(fullUrl);
    setCopiedScene(`${sceneName}-${targetAspect}`);
    setTimeout(() => setCopiedScene(null), 2500);
  };

  const handleDownloadPng = async () => {
    if (!sceneRef.current) return;
    setIsExporting(true);
    const suffix = isVertical ? 'TIKTOK_VERTICAL_1080x1920' : 'HORIZONTAL_1920x1080';
    setExportProgress(`Generando imagen PNG (${isVertical ? '1080x1920' : '1920x1080'})...`);
    try {
      await exportElementToPng(sceneRef.current, `ROLERO_${currentScene.toUpperCase()}_${suffix}.png`);
    } catch (e) {
      alert('Error al descargar PNG: ' + e.message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadGif = async () => {
    if (!sceneRef.current) return;
    setIsExporting(true);
    setExportProgress('Preparando captura de GIF animado...');
    try {
      await exportElementToGif(
        sceneRef.current, 
        `ROLERO_${currentScene.toUpperCase()}_${isVertical ? 'vertical' : 'horizontal'}_animado.gif`,
        (msg) => setExportProgress(msg)
      );
    } catch (e) {
      alert('Error al descargar GIF: ' + e.message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadAllZip = async () => {
    if (!sceneRef.current) return;
    setIsExporting(true);
    setExportProgress('Iniciando exportación del paquete completo...');

    const scenesMap = {
      starting: { name: '1_Starting_Soon', element: sceneRef.current, hasAnimation: true },
      chatting: { name: '2_Just_Chatting', element: sceneRef.current, hasAnimation: true },
      gameplay: { name: '3_Gameplay_Overlay', element: sceneRef.current, hasAnimation: true },
      brb: { name: '4_Be_Right_Back', element: sceneRef.current, hasAnimation: true },
      ending: { name: '5_Ending_Stream', element: sceneRef.current, hasAnimation: true },
      intermission: { name: '7_Intermission', element: sceneRef.current, hasAnimation: true },
      alerts: { name: '6_Alerts_Notifications', element: sceneRef.current, hasAnimation: true },
    };

    try {
      await exportAllScenesZip(scenesMap, (msg) => setExportProgress(msg));
    } catch (e) {
      alert('Error al generar ZIP: ' + e.message);
    } finally {
      setIsExporting(false);
    }
  };

  const renderScene = () => {
    switch (currentScene) {
      case 'starting':
      case 'startingsoon':
        return (
          <StartingSoonView 
            transparentBg={true} 
            isObsSource={isObsSource} 
            showControls={showControlHub} 
            isVertical={isVertical} 
          />
        );
      case 'chatting':
      case 'justchatting':
        return <JustChattingView isVertical={isVertical} />;
      case 'gameplay':
        return <GameplayView isVertical={isVertical} />;
      case 'brb':
        return <BRBView transparentBg={true} isVertical={isVertical} />;
      case 'ending':
        return <EndingView transparentBg={true} isVertical={isVertical} />;
      case 'intermission':
        return <IntermissionView transparentBg={true} isVertical={isVertical} />;
      case 'alerts':
        return <AlertsView type="all" isObsSource={isObsSource} isVertical={isVertical} />;
      case 'overlaycam':
      case 'camoverlay':
      case 'webcam':
      case 'cam':
        return <WebcamFrameView isVertical={isVertical} />;
      case 'vtuber':
      case 'avatar':
      case 'vtuberstudio':
        return (
          <VtuberStudioView 
            isObsSource={isObsSource} 
            onBackToScenes={() => setCurrentScene('starting')}
            isVertical={isVertical}
          />
        );
      default:
        return (
          <StartingSoonView 
            transparentBg={true} 
            isObsSource={isObsSource} 
            showControls={!isObsSource && showControlHub} 
            isVertical={isVertical} 
          />
        );
    }
  };

  const scenesList = [
    { id: 'starting', name: 'Starting Soon', desc: 'Pantalla de inicio (配信準備中)', descVert: 'Inicio vertical TikTok con Rimuru' },
    { id: 'chatting', name: 'Just Chatting', desc: 'Marco Webcam 16:9 + Chat lateral', descVert: 'Cámara superior + Chat TikTok amplio' },
    { id: 'gameplay', name: 'Gameplay Overlay', desc: 'Juego 16:9 + Webcam 16:9 + Chat', descVert: 'Stack: Cam 16:9 + Juego 16:9 + Chat TikTok' },
    { id: 'vtuber', name: 'VTuber Studio 2D', desc: 'Avatar reactivo al micrófono con lip-sync', descVert: 'VTuber 2D reactivo en vivo' },
    { id: 'overlaycam', name: 'Overlay de Cámara', desc: 'Marco 16:9 para colocar sobre webcam', descVert: 'Marco para cámara vertical' },
    { id: 'alerts', name: 'Alertas Live', desc: '10 Poderes Anime 3D + Twitch/YT/FB/TikTok', descVert: '10 Poderes Anime 3D adaptados a 9:16 móvil' },
    { id: 'brb', name: 'Be Right Back', desc: 'Pantalla de receso (ちょっと休憩)', descVert: 'Pausa vertical para celular' },
    { id: 'ending', name: 'Ending Stream', desc: 'Cierre de stream (THANK YOU / またね！)', descVert: 'Agradecimiento final en 9:16' },
    { id: 'intermission', name: 'Intermission', desc: 'Pausa corta (インターバル)', descVert: 'Pausa corta adaptada a TikTok' },
  ];

  // Cálculo de escala de previsualización en navegador para modo vertical (deja amplio margen para el Control Hub inferior)
  const previewHeight = Math.max(300, Math.min(windowHeight - 180, 780));
  const previewScale = previewHeight / 1920;
  const previewWidth = previewScale * 1080;

  // Escala para escenas fijas 16:9 (gameplay, chatting) si la ventana del navegador es menor a 1080p
  const horizontalScale = Math.min(1, windowWidth / 1920, Math.max(0.4, (windowHeight - 90) / 1080));

  return (
    <div className="w-screen h-screen relative bg-transparent overflow-hidden font-kosugi select-none">
      
      {/* Modal de Progreso de Exportación */}
      {isExporting && (
        <div className="fixed inset-0 z-[100] bg-rolero-deep/40 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white rounded-3xl p-8 border-2 border-rolero-purple/50 shadow-rolero-glow max-w-md w-full text-center">
            <div className="w-12 h-12 rounded-full bg-rolero-pink/20 text-rolero-pink text-2xl flex items-center justify-center mx-auto mb-4 animate-spin">
              ✦
            </div>
            <h3 className="font-bold text-lg text-rolero-deep mb-2">Procesando Descarga</h3>
            <p className="text-xs text-rolero-deep/70 font-mono mb-4">{exportProgress}</p>
            <div className="w-full bg-rolero-bg h-2 rounded-full overflow-hidden border border-rolero-secondary/40">
              <div className="bg-gradient-to-r from-rolero-purple to-rolero-pink h-full w-full animate-pulse"></div>
            </div>
          </div>
        </div>
      )}

      {/* Modal interactivo de Extractor de URLs para OBS */}
      {showUrlModal && (
        <div className="fixed inset-0 z-[90] bg-rolero-deep/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 border-2 border-rolero-purple/60 shadow-rolero-glow max-w-2xl w-full text-rolero-deep relative max-h-[92vh] flex flex-col">
            
            {/* Header del Modal */}
            <div className="flex items-center justify-between pb-3 border-b border-rolero-secondary/30 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-rolero-purple text-xl">🔗</span>
                <div>
                  <h3 className="font-bold text-base">Extractor de URLs para OBS Browser Source</h3>
                  <p className="text-[11px] text-rolero-deep/60">Transmisión multiplataforma: Twitch, YouTube, TikTok y Shorts</p>
                </div>
              </div>
              <button 
                onClick={() => setShowUrlModal(false)}
                className="w-8 h-8 rounded-full bg-rolero-bg text-rolero-deep font-bold hover:bg-rolero-pink/20 transition-colors flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Pestañas: Horizontal 16:9 vs Vertical 9:16 TikTok */}
            <div className="flex items-center gap-2 mt-4 p-1.5 bg-rolero-bg rounded-2xl border border-rolero-secondary/40 shrink-0">
              <button
                onClick={() => setUrlModalTab('horizontal')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  urlModalTab === 'horizontal'
                    ? 'bg-rolero-purple text-white shadow-sm'
                    : 'text-rolero-deep hover:bg-white/60'
                }`}
              >
                <span>🖥️</span>
                <span>Horizontal 16:9 (1920x1080)</span>
                <span className="text-[10px] opacity-80">Twitch / YouTube / FB</span>
              </button>

              <button
                onClick={() => setUrlModalTab('vertical')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  urlModalTab === 'vertical'
                    ? 'bg-gradient-to-r from-rolero-purple to-rolero-pink text-white shadow-sm'
                    : 'text-rolero-deep hover:bg-white/60'
                }`}
              >
                <span>📱</span>
                <span>Vertical 9:16 (1080x1920)</span>
                <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-md font-extrabold">TikTok / Shorts</span>
              </button>
            </div>

            {/* Acordeón explicativo: ¿Cómo funciona sin abrir el navegador? */}
            <div className="mt-3 bg-rolero-bg/80 border border-rolero-secondary/40 rounded-2xl overflow-hidden shrink-0">
              <button
                onClick={() => setShowObsGuide(!showObsGuide)}
                className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-rolero-secondary/20 transition-colors"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-rolero-purple">
                  <span>💡</span>
                  <span>¿Por qué NO necesitas tener abierto el navegador para que funcione?</span>
                </div>
                <span className="text-xs text-rolero-purple">{showObsGuide ? '▲ Menos info' : '▼ Ver explicación'}</span>
              </button>

              {showObsGuide && (
                <div className="px-4 pb-3.5 pt-1 text-xs text-rolero-deep/80 space-y-2 border-t border-rolero-secondary/30">
                  <p>
                    <strong>OBS Studio y TikTok Live Studio tienen su propio navegador integrado (CEF).</strong> Al pegar la URL en una <em>Fuente de Navegador</em>, OBS ejecuta la página en memoria directamente.
                  </p>
                  <div className="bg-white/90 p-2.5 rounded-xl border border-rolero-secondary/40 text-[11px] space-y-1">
                    <p className="font-bold text-rolero-deep">⚙️ Configuración clave en OBS para evitar que las alertas se duerman:</p>
                    <p>1. Resolución: <code className="bg-rolero-bg px-1 rounded text-rolero-purple font-mono">{urlModalTab === 'vertical' ? 'Ancho: 1080, Alto: 1920' : 'Ancho: 1920, Alto: 1080'}</code></p>
                    <p>2. ✅ <strong>Desmarcar</strong> la casilla: <em>"Apagar la fuente cuando no sea visible"</em> (así las alertas y el chat siguen activos al cambiar de escena).</p>
                    <p>3. ✅ <strong>Marcar</strong> la casilla: <em>"Controlar audio vía OBS"</em> (si deseas que el sonido de las alertas salga por el mezclador de volumen de OBS).</p>
                    <p>4. <strong>Una vez desplegado en Vercel o Netlify:</strong> ¡No necesitas abrir ninguna terminal ni navegador! Abres OBS y todo funciona automáticamente.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Lista de escenas con selector de URL */}
            <div className="space-y-2 overflow-y-auto pr-1 mt-3 flex-1">
              {scenesList.map((sc) => {
                const copyKey = `${sc.id}-${urlModalTab}`;
                const isCopied = copiedScene === copyKey;
                return (
                  <div key={sc.id} className="p-2.5 rounded-2xl bg-rolero-bg border border-rolero-secondary/40 flex items-center justify-between gap-3">
                    <div className="flex-1 overflow-hidden">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-rolero-purple">{sc.name}</span>
                        <span className="text-[10px] text-rolero-deep/60">
                          ({urlModalTab === 'vertical' ? sc.descVert : sc.desc})
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white text-rolero-deep/70 border border-rolero-secondary/30">
                          {urlModalTab === 'vertical' ? '1080x1920' : '1920x1080'}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-rolero-deep/80 truncate mt-0.5 select-all bg-white/80 px-2 py-0.5 rounded-md border border-rolero-secondary/30">
                        {getSceneUrl(sc.id, urlModalTab)}
                      </div>
                    </div>

                    <button
                      onClick={() => handleCopyUrl(sc.id, urlModalTab)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shrink-0 ${
                        isCopied
                          ? 'bg-emerald-500 text-white shadow-sm' 
                          : urlModalTab === 'vertical'
                          ? 'bg-gradient-to-r from-rolero-purple to-rolero-pink text-white hover:brightness-105 shadow-sm'
                          : 'bg-rolero-purple text-white hover:bg-rolero-deep shadow-sm'
                      }`}
                    >
                      {isCopied ? '✓ ¡Copiado!' : '📋 Copiar URL'}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Footer del modal */}
            <div className="mt-3 pt-3 border-t border-rolero-secondary/30 flex items-center justify-between text-[11px] text-rolero-deep/60 shrink-0">
              <span>
                Dominio: <code className="bg-rolero-bg px-1.5 py-0.5 rounded text-rolero-purple font-mono">{window.location.origin}</code>
              </span>
              <span className="text-rolero-pink font-bold">
                {urlModalTab === 'vertical' ? '📱 Formato TikTok Live Studio / Aitum 9:16' : '🖥️ Formato Estándar 16:9'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Renderizado de la Escena seleccionada */}
      {!isObsSource && isVertical ? (
        // Modo Previsualización Vertical en Navegador: Centrado en maqueta móvil de celular
        <div className="w-full h-full flex items-center justify-center p-4 pb-24 bg-rolero-deep/15 backdrop-blur-sm overflow-hidden">
          <div
            className="relative rounded-3xl shadow-2xl border-4 border-rolero-purple/50 overflow-hidden bg-rolero-bg flex-shrink-0"
            style={{
              width: `${previewWidth}px`,
              height: `${previewHeight}px`,
            }}
          >
            <div
              ref={sceneRef}
              id="overlay-scene-container"
              style={{
                width: '1080px',
                height: '1920px',
                transform: `scale(${previewScale})`,
                transformOrigin: 'top left',
              }}
            >
              {renderScene()}
            </div>

            {/* Insignia flotante de modo previsualización colocada fuera de la pantalla */}
            <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-40 px-2.5 py-0.5 rounded-full bg-rolero-deep/75 backdrop-blur-sm text-[10px] text-white font-mono pointer-events-none border border-white/20 whitespace-nowrap shadow-sm">
              📱 TikTok Preview (1080x1920)
            </div>
          </div>
        </div>
      ) : !isObsSource && !isVertical && currentScene !== 'vtuber' ? (
        // Modo Previsualización Horizontal para escenas 16:9 (1920x1080)
        // Se escala proporcionalmente para mantener la tipografía gigante y que TODO quepa sin recorte
        <div className="w-full h-full flex items-center justify-center overflow-hidden bg-rolero-deep/5 pb-20">
          <div
            style={{
              width: `${1920 * horizontalScale}px`,
              height: `${1080 * horizontalScale}px`,
              position: 'relative',
              flexShrink: 0,
            }}
          >
            <div
              ref={sceneRef}
              id="overlay-scene-container"
              style={{
                width: '1920px',
                height: '1080px',
                transform: `scale(${horizontalScale})`,
                transformOrigin: 'top left',
              }}
            >
              {renderScene()}
            </div>
          </div>
        </div>
      ) : (
        // Modo OBS a pantalla completa nativa 1920x1080 o VTuber Studio fluido
        <div 
          ref={sceneRef} 
          id="overlay-scene-container" 
          className="w-full h-full relative z-0"
        >
          {renderScene()}
        </div>
      )}

      {/* Selector / Control Hub Flotante (NUNCA en OBS ni tampoco superpuesto en VTuber Studio) */}
      {!isObsSource && showControlHub && currentScene !== 'vtuber' && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-300">
          <div className="bg-white/95 backdrop-blur-md px-5 py-3 rounded-2xl border-2 border-rolero-purple/50 shadow-rolero-glow flex flex-wrap items-center gap-2 select-none">
            <Wordmark variant="compact" size="sm" className="mr-2" />

            {/* Alternador de Orientación: 16:9 Horizontal vs 9:16 Vertical TikTok */}
            <div className="flex items-center gap-1 bg-rolero-purple/10 p-1 rounded-xl border border-rolero-purple/30 mr-1">
              <button
                onClick={() => handleToggleAspect('horizontal')}
                title="Modo Horizontal 16:9 (1920x1080) para Twitch/YouTube"
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1 ${
                  !isVertical 
                    ? 'bg-rolero-purple text-white shadow-sm' 
                    : 'text-rolero-deep hover:bg-rolero-purple/20'
                }`}
              >
                <span>🖥️</span>
                <span>16:9</span>
              </button>

              <button
                onClick={() => handleToggleAspect('vertical')}
                title="Modo Vertical 9:16 (1080x1920) para TikTok Live / Shorts"
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1 ${
                  isVertical 
                    ? 'bg-gradient-to-r from-rolero-purple to-rolero-pink text-white shadow-sm' 
                    : 'text-rolero-deep hover:bg-rolero-pink/20'
                }`}
              >
                <span>📱</span>
                <span>TikTok 9:16</span>
              </button>
            </div>

            <div className="h-6 w-px bg-rolero-secondary/50 mx-1"></div>

            {/* Selector de Escenas */}
            <div className="flex items-center gap-1.5 bg-rolero-bg p-1 rounded-xl border border-rolero-secondary/40">
              <button 
                onClick={() => setCurrentScene('starting')} 
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${currentScene === 'starting' ? 'bg-rolero-purple text-white shadow-sm' : 'text-rolero-deep hover:bg-rolero-secondary/30'}`}
              >
                Starting
              </button>

              <button 
                onClick={() => setCurrentScene('chatting')} 
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${currentScene === 'chatting' ? 'bg-rolero-purple text-white shadow-sm' : 'text-rolero-deep hover:bg-rolero-secondary/30'}`}
              >
                Chatting
              </button>

              <button 
                onClick={() => setCurrentScene('gameplay')} 
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${currentScene === 'gameplay' ? 'bg-rolero-purple text-white shadow-sm' : 'text-rolero-deep hover:bg-rolero-secondary/30'}`}
              >
                Gameplay
              </button>

              <button 
                onClick={() => setCurrentScene('overlaycam')} 
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${currentScene === 'overlaycam' || currentScene === 'webcam' ? 'bg-rolero-purple text-white shadow-sm' : 'text-rolero-deep hover:bg-rolero-secondary/30'}`}
              >
                Overlay Cam
              </button>

              <button 
                onClick={() => setCurrentScene('brb')} 
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${currentScene === 'brb' ? 'bg-rolero-purple text-white shadow-sm' : 'text-rolero-deep hover:bg-rolero-secondary/30'}`}
              >
                BRB
              </button>

              <button 
                onClick={() => setCurrentScene('ending')} 
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${currentScene === 'ending' ? 'bg-rolero-purple text-white shadow-sm' : 'text-rolero-deep hover:bg-rolero-secondary/30'}`}
              >
                Ending
              </button>

              <button 
                onClick={() => setCurrentScene('alerts')} 
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${currentScene === 'alerts' ? 'bg-rolero-purple text-white shadow-sm' : 'text-rolero-deep hover:bg-rolero-secondary/30'}`}
              >
                Alerts
              </button>

              <button 
                onClick={() => setCurrentScene('vtuber')} 
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${currentScene === 'vtuber' ? 'bg-gradient-to-r from-rolero-purple to-rolero-pink text-white shadow-sm' : 'text-rolero-deep hover:bg-rolero-pink/20'}`}
              >
                <span>🕶️</span> VTuber 2D
              </button>
            </div>

            <div className="h-6 w-px bg-rolero-secondary/50 mx-1"></div>

            <button 
              onClick={() => {
                setUrlModalTab(aspect);
                setShowUrlModal(true);
              }}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-rolero-purple/15 text-rolero-purple border border-rolero-purple/40 hover:bg-rolero-purple/30 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <span>🔗</span> Copiar URLs OBS
            </button>

            <div className="h-6 w-px bg-rolero-secondary/50 mx-1"></div>

            <div className="flex items-center gap-2">
              <button 
                onClick={handleDownloadPng}
                disabled={isExporting}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rolero-bg text-rolero-deep border border-rolero-secondary/60 hover:bg-rolero-secondary/40 transition-all flex items-center gap-1 shadow-sm"
              >
                <span>📷</span> PNG
              </button>

              <button 
                onClick={handleDownloadGif}
                disabled={isExporting}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rolero-pink/15 text-rolero-deep border border-rolero-pink/40 hover:bg-rolero-pink/30 transition-all flex items-center gap-1 shadow-sm"
              >
                <span>🎞️</span> GIF
              </button>

              <button 
                onClick={handleDownloadAllZip}
                disabled={isExporting}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-rolero-purple to-rolero-pink text-white shadow-rolero-subtle hover:brightness-105 transition-all flex items-center gap-1.5"
              >
                <span>📦</span> Descargar ZIP
              </button>
            </div>

            <div className="h-6 w-px bg-rolero-secondary/50 mx-1"></div>

            <button 
              onClick={() => setShowControlHub(false)}
              title="Ocultar menú (Presiona la tecla 'H' o 'M' para alternar)"
              className="px-2 py-1 rounded-lg text-xs font-bold text-rolero-deep/70 hover:text-rolero-deep hover:bg-rolero-secondary/30 transition-all flex items-center gap-1.5"
            >
              <span>Ocultar</span>
              <kbd className="text-[10px] bg-rolero-bg border border-rolero-secondary/50 px-1.5 py-0.5 rounded text-rolero-purple font-mono font-bold shadow-sm">
                H
              </kbd>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
