import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * Avatar VTuber 2D Vectorial SVG Puro (Front Bust - Pectoral Cut)
 * Renderizado vectorial nítido a cualquier resolución (1080p, 4K, 8K) sin pixelación.
 * Cortado exactamente a la mitad del logo pectoral, tal como se especificó en la referencia.
 * 
 * Rigging Facial:
 * - Ojos: Abiertos anime, parpadeo natural (arcos), guiño, forma feliz (^ ^).
 * - Boca Paramétrica: Sincronización labial fluida con micrófono (0 cerrado a 1 abierto).
 * - Lentes: Montura redonda frontal con destello anime diagonal opcional.
 * - Movimiento: Respiración idle y balanceo suave al hablar.
 */
export const UrbanVtuberAvatar = ({
  mouthOpen = 0, // 0 (cerrado) a 1 (máxima apertura)
  isBlinking = false, // Parpadeo activo
  expression = 'neutral', // 'neutral' | 'happy' | 'cool' | 'surprised' | 'wink' | 'thinking'
  glassesGleam = false, // Brillo anime en lentes
  blush = false, // Rubor anime
  palette = 'original', // 'original' | 'cyberpunk' | 'stealth' | 'rolero'
  scale = 1,
  className = '',
  style = {},
  enableIdle = true, // Respiración idle
  isSpeaking = false, // Rebote al hablar
}) => {
  // Paletas de color sólidas (Flat Colors)
  const colors = useMemo(() => {
    switch (palette) {
      case 'cyberpunk':
        return {
          jacketBase: '#0d1117',
          jacketShoulder: '#161b22',
          jacketAccent1: '#00f2fe',
          jacketAccent2: '#fe0979',
          zipper: '#4ef2bb',
          cords: '#fe0979',
          crestBg: '#fe0979',
          crestGlyph: '#00f2fe',
          skin: '#d89f7f',
          skinShadow: '#b87c5d',
          hair: '#111418',
          hairHighlight: '#232b35',
          glassesFrame: '#00f2fe',
        };
      case 'stealth':
        return {
          jacketBase: '#18191c',
          jacketShoulder: '#282a30',
          jacketAccent1: '#36373d',
          jacketAccent2: '#4a4b54',
          zipper: '#8b8d99',
          cords: '#727480',
          crestBg: '#e63946',
          crestGlyph: '#ffffff',
          skin: '#cf9878',
          skinShadow: '#b0795b',
          hair: '#141517',
          hairHighlight: '#2d2e33',
          glassesFrame: '#4a4b54',
        };
      case 'rolero':
        return {
          jacketBase: '#332747',
          jacketShoulder: '#473663',
          jacketAccent1: '#a78bfa',
          jacketAccent2: '#f286d2',
          zipper: '#c4b5fd',
          cords: '#f286d2',
          crestBg: '#f286d2',
          crestGlyph: '#ffffff',
          skin: '#d7a282',
          skinShadow: '#b87f61',
          hair: '#241e30',
          hairHighlight: '#3c324f',
          glassesFrame: '#c4b5fd',
        };
      case 'original':
      default:
        return {
          jacketBase: '#1e2133', // Navy oscuro principal
          jacketShoulder: '#4a2559', // Triángulos morados en hombros
          jacketAccent1: '#3b2047',
          jacketAccent2: '#df5890',
          zipper: '#5a627a',
          cords: '#df5890',
          crestBg: '#df5890', // Rosa del emblema
          crestGlyph: '#ffffff',
          skin: '#cf9676', // Tono cálido de piel
          skinShadow: '#b67a57',
          hair: '#1e2228', // Cabello negro carbón
          hairHighlight: '#323945',
          glassesFrame: '#211d24',
        };
    }
  }, [palette]);

  // Cálculo del estado de los ojos
  const leftEyeClosed = isBlinking || expression === 'happy' || (expression === 'wink' && false);
  const rightEyeClosed = isBlinking || expression === 'happy' || expression === 'wink';

  // Apertura de boca interpolada
  const mouthScaleY = Math.max(0.08, Math.min(mouthOpen * 1.6, 1.4));
  const mouthScaleX = 0.9 + Math.min(mouthOpen * 0.35, 0.45);

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{
        transform: `scale(${scale})`,
        transformOrigin: 'bottom center',
        ...style,
      }}
    >
      <motion.svg
        viewBox="0 0 500 520"
        className="w-full h-auto max-h-[80vh] overflow-hidden drop-shadow-2xl"
        animate={
          enableIdle
            ? {
                y: isSpeaking ? [0, -8, 0, -5, 0] : [0, -5, 0],
                scale: isSpeaking ? [1, 1.015, 1] : [1, 1.004, 1],
                rotate: isSpeaking ? [0, 0.35, -0.35, 0] : [0, 0.1, 0],
              }
            : {}
        }
        transition={
          isSpeaking
            ? { duration: 0.36, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        <defs>
          {/* Brillo especular anime en lentes */}
          <linearGradient id="glassesGleamGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="80%" stopColor="#ffffff" stopOpacity="0.0" />
          </linearGradient>

          {/* Gradiente interior de boca */}
          <linearGradient id="mouthInnerGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f121a" />
            <stop offset="70%" stopColor="#82202c" />
            <stop offset="100%" stopColor="#d94559" />
          </linearGradient>

          {/* Filtro Glow para lentes anime */}
          <filter id="animeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* =========================================================
            1. TORSO, SUDADERA Y HOMBROS (Frontal - Corte en Pectoral)
           ========================================================= */}
        <g id="torso-hoodie">
          {/* Silueta principal de la sudadera (Llega hasta Y=520 cortando a la mitad del pecho) */}
          <path
            d="M -20 520 L -20 420 L 50 395 L 160 365 L 250 375 L 340 365 L 450 395 L 520 420 L 520 520 Z"
            fill={colors.jacketBase}
          />

          {/* Paneles triangulares de los hombros (Morado profundo en ambos lados) */}
          {/* Panel hombro derecho (viewer izquierda) */}
          <path
            d="M 50 395 L 160 365 L 135 440 L 40 435 Z"
            fill={colors.jacketShoulder}
          />
          {/* Panel hombro izquierdo (viewer derecha) */}
          <path
            d="M 450 395 L 340 365 L 365 440 L 460 435 Z"
            fill={colors.jacketShoulder}
          />

          {/* Líneas de costura de hombro limpias */}
          <path d="M 160 365 L 50 395" stroke="#12141e" strokeWidth="2.5" />
          <path d="M 340 365 L 450 395" stroke="#12141e" strokeWidth="2.5" />
          <path d="M 160 365 L 135 440" stroke="#12141e" strokeWidth="2.5" />
          <path d="M 340 365 L 365 440" stroke="#12141e" strokeWidth="2.5" />

          {/* Cierre central frontal (Zipper) */}
          <g id="front-zipper">
            {/* Tira del cierre */}
            <line x1="250" y1="365" x2="250" y2="520" stroke="#12141e" strokeWidth="10" />
            <line x1="250" y1="365" x2="250" y2="520" stroke={colors.zipper} strokeWidth="5" strokeDasharray="5 2" />
            
            {/* Tirador del cierre metálico */}
            <rect x="246" y="380" width="8" height="18" rx="3" fill="#8d94a5" stroke="#12141e" strokeWidth="1.5" />
            <circle cx="250" cy="385" r="2" fill="#12141e" />
          </g>

          {/* Cordones de la Capucha (Hanging Drawstrings) */}
          <motion.g
            id="hoodie-drawstrings"
            animate={isSpeaking ? { rotate: [0, 1.2, -1.2, 0] } : { rotate: [0, 0.4, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Cordón derecho (viewer izquierda) */}
            <path
              d="M 205 372 L 205 490"
              stroke={colors.cords}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <rect x="202.5" y="488" width="5" height="13" rx="2" fill={colors.crestBg} stroke="#12141e" strokeWidth="1" />

            {/* Cordón izquierdo (viewer derecha) */}
            <path
              d="M 295 372 L 295 490"
              stroke={colors.cords}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <rect x="292.5" y="488" width="5" height="13" rx="2" fill={colors.crestBg} stroke="#12141e" strokeWidth="1" />
          </motion.g>

          {/* EMBLEMA PECTORAL ROSA (Corte exacto al 50% en el borde inferior Y=520) */}
          <g id="chest-crest" transform="translate(345, 520)">
            {/* Flor / Estrella festoneada cortada por el borde inferior Y=520 */}
            <circle cx="0" cy="0" r="38" fill={colors.crestBg} stroke="#12141e" strokeWidth="2.5" />
            <path
              d="M 0 -38 L 8 -20 L 26 -27 L 20 -8 L 38 0 L 20 8 L 26 27 L 8 20 L 0 38 L -8 20 L -26 27 L -20 8 L -38 0 L -20 -8 L -26 -27 L -8 -20 Z"
              fill={colors.crestBg}
              stroke="#12141e"
              strokeWidth="2"
            />
            {/* Borde interior */}
            <circle cx="0" cy="0" r="34" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.5" />

            {/* Glifo estilizado kanji / carácter (mitad superior visible) */}
            <path
              d="M -14 -16 L 14 -16 M 0 -16 L 0 10 M -16 0 Q -2 6 12 2 M -10 10 L -18 20 M 6 8 Q 14 16 16 22"
              stroke={colors.crestGlyph}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>

          {/* Cuello y abertura de la capucha envolviendo el cuello */}
          <g id="hoodie-collar-rim">
            {/* Fondo oscuro interior de la capucha */}
            <path
              d="M 175 365 C 175 315, 325 315, 325 365 Z"
              fill="#10121a"
            />
            {/* Borde exterior del cuello de la sudadera */}
            <path
              d="M 160 365 C 160 290, 340 290, 340 365 C 320 375, 180 375, 160 365 Z"
              fill={colors.jacketBase}
              stroke="#12141e"
              strokeWidth="3"
            />
            {/* Doblez interior del cuello */}
            <path
              d="M 175 365 C 185 320, 315 320, 325 365"
              fill="none"
              stroke="#12141e"
              strokeWidth="3.5"
            />
          </g>
        </g>

        {/* =========================================================
            2. CUELLO Y ROSTRO
           ========================================================= */}
        <motion.g
          id="head-and-face"
          animate={
            isSpeaking
              ? { y: [0, -2.5, 0], rotate: [0, 0.3, -0.3, 0] }
              : { y: [0, -1.2, 0] }
          }
          transition={{ duration: 0.35, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Cuello */}
          <g id="neck">
            <path
              d="M 215 285 L 215 365 C 235 375, 265 375, 285 365 L 285 285 Z"
              fill={colors.skin}
              stroke="#12141e"
              strokeWidth="2.5"
            />
            {/* Sombra bajo la barbilla */}
            <path
              d="M 215 285 C 235 305, 265 305, 285 285 C 275 315, 225 315, 215 285 Z"
              fill={colors.skinShadow}
            />
            {/* Líneas suaves de anatomía en el cuello */}
            <path d="M 245 325 L 245 355" stroke={colors.skinShadow} strokeWidth="2" strokeLinecap="round" />
            <path d="M 255 325 L 255 355" stroke={colors.skinShadow} strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Orejas */}
          <g id="ears">
            {/* Oreja derecha */}
            <path
              d="M 160 210 C 135 215, 135 255, 162 260 Z"
              fill={colors.skin}
              stroke="#12141e"
              strokeWidth="2.5"
            />
            <path d="M 152 225 C 144 230, 145 248, 155 250" fill="none" stroke={colors.skinShadow} strokeWidth="2" />

            {/* Oreja izquierda */}
            <path
              d="M 340 210 C 365 215, 365 255, 338 260 Z"
              fill={colors.skin}
              stroke="#12141e"
              strokeWidth="2.5"
            />
            <path d="M 348 225 C 356 230, 355 248, 345 250" fill="none" stroke={colors.skinShadow} strokeWidth="2" />
          </g>

          {/* Mandíbula y Rostro frontal */}
          <g id="face-shape">
            <path
              d="M 162 205 
                 C 162 245, 175 285, 220 310 
                 L 250 318 
                 L 280 310 
                 C 325 285, 338 245, 338 205 
                 C 338 140, 162 140, 162 205 Z"
              fill={colors.skin}
              stroke="#12141e"
              strokeWidth="3"
            />

            {/* Rubor Anime opcional (Blush) */}
            {(blush || expression === 'happy') && (
              <g id="blush-layer" opacity="0.65">
                <ellipse cx="188" cy="250" rx="15" ry="7" fill="#ff4d6d" filter="url(#animeGlow)" />
                <ellipse cx="312" cy="250" rx="15" ry="7" fill="#ff4d6d" filter="url(#animeGlow)" />
              </g>
            )}

            {/* Nariz anime frontal limpia */}
            <g id="nose">
              <path
                d="M 247 248 L 250 255 L 254 255"
                stroke="#12141e"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </g>
          </g>

          {/* =========================================================
              3. OJOS ANIME RIGGED (Abiertos, Parpadeo, Iris Ámbar)
             ========================================================= */}
          <g id="eyes-rig">
            {/* OJO DERECHO (viewer izquierda) */}
            <g id="eye-right" transform="translate(202, 225)">
              {rightEyeClosed ? (
                /* Ojo Cerrado / Pestañeo natural */
                <path
                  d="M -18 4 Q 0 -6 18 4"
                  stroke="#12141e"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : (
                /* Ojo Abierto Anime */
                <g>
                  {/* Esclerótica (blanco del ojo) */}
                  <path
                    d="M -18 3 C -15 -9, 15 -9, 18 3 C 14 11, -14 11, -18 3 Z"
                    fill="#ffffff"
                    stroke="#12141e"
                    strokeWidth="1.5"
                  />
                  {/* Iris Ámbar / Castaño anime */}
                  <ellipse cx="0" cy="2" rx="11" ry="12" fill="#7a3a14" />
                  <ellipse cx="0" cy="5" rx="9" ry="6" fill="#e28c38" />
                  <ellipse cx="0" cy="1" rx="4.5" ry="5.5" fill="#140a04" />
                  {/* Brillos especulares anime (Catchlights) */}
                  <circle cx="-4" cy="-3" r="3.2" fill="#ffffff" />
                  <circle cx="3" cy="4" r="1.8" fill="#ffffff" />
                  {/* Pestaña superior gruesa */}
                  <path
                    d="M -20 4 C -12 -11, 14 -11, 20 4"
                    stroke="#12141e"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Pestaña inferior sutil */}
                  <path d="M -10 9 Q 0 12 10 9" stroke="#12141e" strokeWidth="1.5" fill="none" />
                </g>
              )}
            </g>

            {/* OJO IZQUIERDO (viewer derecha) */}
            <g id="eye-left" transform="translate(298, 225)">
              {leftEyeClosed ? (
                /* Ojo Cerrado */
                <path
                  d="M -18 4 Q 0 -6 18 4"
                  stroke="#12141e"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : (
                /* Ojo Abierto */
                <g>
                  {/* Esclerótica */}
                  <path
                    d="M -18 3 C -15 -9, 15 -9, 18 3 C 14 11, -14 11, -18 3 Z"
                    fill="#ffffff"
                    stroke="#12141e"
                    strokeWidth="1.5"
                  />
                  {/* Iris */}
                  <ellipse cx="0" cy="2" rx="11" ry="12" fill="#7a3a14" />
                  <ellipse cx="0" cy="5" rx="9" ry="6" fill="#e28c38" />
                  <ellipse cx="0" cy="1" rx="4.5" ry="5.5" fill="#140a04" />
                  {/* Brillos */}
                  <circle cx="-4" cy="-3" r="3.2" fill="#ffffff" />
                  <circle cx="3" cy="4" r="1.8" fill="#ffffff" />
                  {/* Pestaña superior */}
                  <path
                    d="M -20 4 C -14 -11, 12 -11, 20 4"
                    stroke="#12141e"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Pestaña inferior */}
                  <path d="M -10 9 Q 0 12 10 9" stroke="#12141e" strokeWidth="1.5" fill="none" />
                </g>
              )}
            </g>

            {/* Cejas Anime Responsivas */}
            <g id="eyebrows">
              {/* Ceja derecha */}
              <motion.path
                d={
                  expression === 'surprised'
                    ? "M 182 198 Q 205 185 224 198"
                    : expression === 'thinking' || expression === 'cool'
                    ? "M 184 206 Q 206 202 226 205"
                    : "M 184 204 Q 204 197 226 205"
                }
                stroke="#12141e"
                strokeWidth="3.8"
                strokeLinecap="round"
                fill="none"
              />
              {/* Ceja izquierda */}
              <motion.path
                d={
                  expression === 'surprised'
                    ? "M 276 198 Q 295 185 318 198"
                    : expression === 'thinking'
                    ? "M 274 205 Q 294 195 316 204"
                    : "M 274 205 Q 296 197 316 204"
                }
                stroke="#12141e"
                strokeWidth="3.8"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          </g>

          {/* =========================================================
              4. BOCA PARAMÉTRICA (Lip-sync con Voz/Micrófono)
             ========================================================= */}
          <g id="mouth-rig" transform="translate(250, 286)">
            {mouthOpen < 0.08 ? (
              /* Boca Cerrada (Línea de sonrisa limpia) */
              <path
                d={
                  expression === 'happy'
                    ? "M -14 -1 Q 0 8 14 -1"
                    : expression === 'surprised'
                    ? "M -5 0 A 5 5 0 1 0 5 0 A 5 5 0 1 0 -5 0"
                    : "M -12 0 Q 0 3 12 0"
                }
                stroke="#42181b"
                strokeWidth="3"
                strokeLinecap="round"
                fill={expression === 'surprised' ? '#4f121a' : 'none'}
              />
            ) : (
              /* Boca Abierta Paramétrica con Dientes y Lengua */
              <g
                style={{
                  transform: `scale(${mouthScaleX}, ${mouthScaleY})`,
                  transformOrigin: '0px 0px',
                }}
              >
                {/* Cavidad */}
                <path
                  d="M -16 -3 C -10 18, 10 18, 16 -3 Q 0 1 -16 -3 Z"
                  fill="url(#mouthInnerGrad)"
                  stroke="#42181b"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                {/* Dientes */}
                <path d="M -12 -2 Q 0 2 12 -2 L 10 2 Q 0 5 -10 2 Z" fill="#ffffff" />
                {/* Lengua */}
                <path d="M -8 7 Q 0 3 10 7 C 7 14, -5 14, -8 7 Z" fill="#f7687f" />
              </g>
            )}
          </g>

          {/* =========================================================
              5. GAFAS REDONDAS FRONTALES Y DESTELLO ANIME
             ========================================================= */}
          <g id="glasses-rig">
            {/* Lente Derecho */}
            <circle
              cx="202"
              cy="225"
              r="38"
              fill="none"
              stroke={colors.glassesFrame}
              strokeWidth="4.5"
            />
            {/* Lente Izquierdo */}
            <circle
              cx="298"
              cy="225"
              r="38"
              fill="none"
              stroke={colors.glassesFrame}
              strokeWidth="4.5"
            />
            {/* Puente nasal */}
            <path
              d="M 240 222 Q 250 216 260 222"
              stroke={colors.glassesFrame}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Patillas hacia las orejas */}
            <path d="M 164 225 L 152 222" stroke={colors.glassesFrame} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M 336 225 L 348 222" stroke={colors.glassesFrame} strokeWidth="3.5" strokeLinecap="round" />

            {/* Efecto de Brillo Anime Diagonal (Glasses Gleam / Cool) */}
            {(glassesGleam || expression === 'cool') && (
              <g id="glasses-gleam" filter="url(#animeGlow)">
                <path
                  d="M 180 248 L 224 204 L 232 212 L 188 256 Z"
                  fill="url(#glassesGleamGrad)"
                />
                <circle cx="222" cy="206" r="3.5" fill="#ffffff" />
                <path
                  d="M 276 248 L 320 204 L 328 212 L 284 256 Z"
                  fill="url(#glassesGleamGrad)"
                />
                <circle cx="318" cy="206" r="3.5" fill="#ffffff" />
              </g>
            )}
          </g>

          {/* =========================================================
              6. CABELLO DESMECHADO ANIME (Capas Frontales y Flequillo)
             ========================================================= */}
          <g id="anime-hair">
            {/* Volumen trasero y corona */}
            <path
              d="M 160 210 
                 C 140 170, 150 120, 185 85 
                 C 220 50, 280 50, 315 85 
                 C 350 120, 360 170, 340 210 
                 C 348 190, 345 160, 330 140 
                 C 325 170, 310 190, 305 175 
                 C 295 200, 275 220, 265 210 
                 C 255 170, 245 170, 235 210 
                 C 225 220, 205 200, 195 175 
                 C 190 190, 175 170, 170 140 
                 C 155 160, 152 190, 160 210 Z"
              fill={colors.hair}
              stroke="#12141e"
              strokeWidth="3"
            />

            {/* Mechones de flequillo desmechados frontales sobre la frente */}
            {/* Mechón central largo */}
            <path
              d="M 235 120 Q 250 170 252 212 Q 258 170 270 120 Z"
              fill={colors.hair}
              stroke="#12141e"
              strokeWidth="2.5"
            />
            {/* Mechón izquierdo sobre el ojo derecho */}
            <path
              d="M 200 130 Q 212 175 220 206 Q 226 168 238 135 Z"
              fill={colors.hair}
              stroke="#12141e"
              strokeWidth="2.5"
            />
            {/* Mechón derecho sobre el ojo izquierdo */}
            <path
              d="M 265 135 Q 274 168 280 206 Q 288 175 300 130 Z"
              fill={colors.hair}
              stroke="#12141e"
              strokeWidth="2.5"
            />
            {/* Mechón lateral derecho */}
            <path
              d="M 168 150 Q 182 185 190 220 Q 192 180 205 140 Z"
              fill={colors.hair}
              stroke="#12141e"
              strokeWidth="2.5"
            />
            {/* Mechón lateral izquierdo */}
            <path
              d="M 295 140 Q 308 180 310 220 Q 318 185 332 150 Z"
              fill={colors.hair}
              stroke="#12141e"
              strokeWidth="2.5"
            />

            {/* Puntas externas de cabello despeinado */}
            <path d="M 148 165 Q 138 148 152 135" stroke="#12141e" strokeWidth="2.8" fill="none" />
            <path d="M 170 95 Q 165 78 182 72" stroke="#12141e" strokeWidth="2.8" fill="none" />
            <path d="M 330 95 Q 335 78 318 72" stroke="#12141e" strokeWidth="2.8" fill="none" />
            <path d="M 352 165 Q 362 148 348 135" stroke="#12141e" strokeWidth="2.8" fill="none" />

            {/* Brillo sutil de volumen en el cabello */}
            <path
              d="M 190 105 Q 250 85 310 105"
              stroke={colors.hairHighlight}
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
              opacity="0.8"
            />
          </g>
        </motion.g>
      </motion.svg>
    </div>
  );
};
