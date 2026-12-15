import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(x) {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
}

function easeOutExpo(x) {
  const t = clamp01(x);
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

// ═════════════════════════════════════════════════════════════════════════════
// GENERADORES PROCEDURALES DE TEXTURAS 1024x1024 PARA LOS 25 PODERES ANIME
// ═════════════════════════════════════════════════════════════════════════════

function drawGlowRing(ctx, radius, lineWidth, color, glow, dash = []) {
  ctx.save();
  ctx.beginPath();
  ctx.setLineDash(dash);
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.shadowColor = glow;
  ctx.shadowBlur = 22;
  ctx.stroke();
  ctx.restore();
}

function drawGlowPoly(ctx, sides, radius, rot, lineWidth, color, glow) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= sides; i++) {
    const a = rot + (i / sides) * Math.PI * 2;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.shadowColor = glow;
  ctx.shadowBlur = 18;
  ctx.stroke();
  ctx.restore();
}

function createCircleCanvas(type, variant = 'primary') {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(size / 2, size / 2);

  // 1. EXPLOSION (Megumin Rápida & Full Chant) + CAMAEL (Kotori)
  if (type === 'explosion' || type === 'megumin_full' || type === 'dal_camael') {
    const isGold = variant === 'primary';
    const isCamael = type === 'dal_camael';
    const main = isCamael ? '#EF4444' : isGold ? '#FF9F1C' : '#F43F5E';
    const bright = isCamael ? '#FDE047' : isGold ? '#FFF7CC' : '#FDE047';
    const glow = isCamael ? '#DC2626' : isGold ? '#FF4500' : '#E11D48';

    drawGlowRing(ctx, 478, 8, main, glow);
    drawGlowRing(ctx, 464, 3, bright, glow);
    drawGlowRing(ctx, 418, 6, main, glow);
    drawGlowRing(ctx, 408, 2.5, bright, glow, [16, 10]);
    drawGlowRing(ctx, 312, 5, main, glow);
    drawGlowRing(ctx, 178, 4, bright, glow);

    const runes = isCamael
      ? ['灼', '爛', '殲', '鬼', '炎', '鳳', '✦', '⟐', '火', '砲', '◈', '紅']
      : ['炎', '爆', '紅', '蓮', '✦', '⟐', '◈', '魔', '法', '陣', '烈', '火'];
    ctx.font = 'bold 30px "Noto Serif JP", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = bright;
    ctx.shadowColor = glow;
    ctx.shadowBlur = 14;
    for (let i = 0; i < 24; i++) {
      ctx.save();
      ctx.rotate((i / 24) * Math.PI * 2 + Math.PI / 2);
      ctx.fillText(runes[i % runes.length], 0, -441);
      ctx.restore();
    }

    drawGlowPoly(ctx, 3, 408, -Math.PI / 2, 7, main, glow);
    drawGlowPoly(ctx, 3, 408, Math.PI / 2, 7, main, glow);
    drawGlowPoly(ctx, 6, 312, 0, 4, bright, glow);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      ctx.save();
      ctx.translate(Math.cos(a) * 356, Math.sin(a) * 356);
      drawGlowRing(ctx, 48, 4.5, bright, glow);
      drawGlowPoly(ctx, 3, 34, a, 2.5, bright, glow);
      drawGlowPoly(ctx, 3, 34, a + Math.PI, 2.5, main, glow);
      ctx.restore();
    }
  }

  // 2. EUGEO (Enhance Armament & Release Recollection) + YOSHINO (Zadkiel)
  else if (type === 'enhance_armament' || type === 'eugeo_release' || type === 'dal_zadkiel') {
    const isRelease = type === 'eugeo_release';
    const main = variant === 'primary' ? '#38BDF8' : '#7DD3FC';
    const bright = '#F0F9FF';
    const glow = '#0284C7';

    drawGlowRing(ctx, 476, 6, main, glow);
    drawGlowRing(ctx, 460, 2.5, bright, glow, [24, 10]);
    drawGlowRing(ctx, 396, 5, main, glow);
    drawGlowRing(ctx, 278, 4, bright, glow);
    drawGlowRing(ctx, 140, 3.5, main, glow);

    const petalCount = isRelease ? 12 : 6;
    for (let i = 0; i < petalCount; i++) {
      ctx.save();
      ctx.rotate((i / petalCount) * Math.PI * 2);
      ctx.strokeStyle = i % 2 === 0 ? bright : main;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 18;
      ctx.lineWidth = isRelease ? 3.8 : 4.5;
      ctx.beginPath();
      ctx.moveTo(0, 60);
      ctx.lineTo(0, 460);
      ctx.stroke();

      [180, 280, 365].forEach((r, idx) => {
        const len = 68 - idx * 14;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, r);
        ctx.lineTo(-len * 0.65, r + len * 0.65);
        ctx.moveTo(0, r);
        ctx.lineTo(len * 0.65, r + len * 0.65);
        ctx.stroke();
      });

      // Pétalos de la Rosa Azul
      ctx.beginPath();
      ctx.strokeStyle = main;
      ctx.lineWidth = 4;
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-90, 95, -75, 220, 0, isRelease ? 340 : 270);
      ctx.bezierCurveTo(75, 220, 90, 95, 0, 0);
      ctx.stroke();
      ctx.restore();
    }

    drawGlowPoly(ctx, 6, 396, 0, 4, main, glow);
    drawGlowPoly(ctx, 6, 396, Math.PI / 6, 3, bright, glow);
  }

  // 3. KIRITO (Night Sky Blade — Enhance Armament & Release Recollection)
  else if (type === 'kirito_enhance' || type === 'kirito_release') {
    const isRelease = type === 'kirito_release';
    const main = isRelease ? '#FBBF24' : '#818CF8';
    const sec = isRelease ? '#6366F1' : '#A855F7';
    const bright = isRelease ? '#FEF9C3' : '#E0E7FF';
    const glow = isRelease ? '#D97706' : '#4F46E5';

    drawGlowRing(ctx, 478, 7, main, glow);
    drawGlowRing(ctx, 456, 3, bright, glow, [40, 14, 8, 14]);
    drawGlowRing(ctx, 376, 6, sec, glow);
    drawGlowRing(ctx, 240, 4.5, main, glow);

    // Estrellas de 8 puntas del Cielo Nocturno
    drawGlowPoly(ctx, 4, 440, 0, 5, main, glow);
    drawGlowPoly(ctx, 4, 440, Math.PI / 4, 5, sec, glow);
    drawGlowPoly(ctx, 8, 320, Math.PI / 8, 3.5, bright, glow);

    // Constelaciones y estrellas brillantes en la órbita
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = i % 2 === 0 ? 416 : 300;
      ctx.save();
      ctx.translate(Math.cos(a) * r, Math.sin(a) * r);
      ctx.fillStyle = bright;
      ctx.shadowColor = main;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, 0, i % 2 === 0 ? 9 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 4. RIMURU — MEGIDDO (Sello de Lentes Solares de Espíritu de Agua)
  else if (type === 'rimuru_megiddo') {
    const gold = variant === 'primary' ? '#FDE047' : '#38BDF8';
    const crimson = '#FB923C';
    const bright = '#FFFFFF';
    const glow = '#EA580C';

    drawGlowRing(ctx, 476, 6, gold, glow);
    drawGlowRing(ctx, 452, 2.5, '#38BDF8', '#0284C7', [30, 14]);
    drawGlowRing(ctx, 370, 5, crimson, glow);
    drawGlowRing(ctx, 230, 4, bright, glow);

    // 12 Lentes de agua prismáticas alrededor del círculo
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.save();
      ctx.translate(Math.cos(a) * 412, Math.sin(a) * 412);
      drawGlowRing(ctx, 30, 3.5, '#BAE6FD', '#0284C7');
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fillStyle = bright;
      ctx.shadowColor = gold;
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.restore();
    }
    drawGlowPoly(ctx, 6, 370, 0, 4.5, gold, glow);
    drawGlowPoly(ctx, 6, 370, Math.PI / 6, 3.5, '#7DD3FC', '#0284C7');
  }

  // 5. RIMURU — BEELZEBUTH (Sello Abisal Voraz / Horizonte de Sucesos)
  else if (type === 'rimuru_beelzebuth') {
    const violet = variant === 'primary' ? '#9333EA' : '#BE123C';
    const edge = '#F0ABFC';
    const glow = '#581C87';

    drawGlowRing(ctx, 478, 11, violet, glow);
    drawGlowRing(ctx, 444, 4, edge, glow, [22, 12]);
    drawGlowRing(ctx, 360, 8, '#BE123C', '#9F1239');
    drawGlowRing(ctx, 250, 5, edge, glow);

    // Brazos espirales devoradores hacia el centro
    ctx.save();
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i / 8) * Math.PI * 2);
      ctx.strokeStyle = i % 2 === 0 ? edge : '#F43F5E';
      ctx.shadowColor = violet;
      ctx.shadowBlur = 22;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -140);
      ctx.bezierCurveTo(130, -210, 220, -340, 110, -455);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    const kanji = ['暴', '食', '之', '王', '捕', '食', '虚', '無'];
    ctx.font = '900 34px "Noto Serif JP", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = edge;
    ctx.shadowColor = violet;
    ctx.shadowBlur = 18;
    for (let i = 0; i < 16; i++) {
      ctx.save();
      ctx.rotate((i / 16) * Math.PI * 2 + Math.PI / 2);
      ctx.fillText(kanji[i % kanji.length], 0, -402);
      ctx.restore();
    }
  }

  // 6. KURUMI (ZAFKIEL) & DIO (ZA WARUDO) — Reloj Astronómico con Romanos
  else if (type === 'dal_zafkiel' || type === 'za_warudo') {
    const isZafkiel = type === 'dal_zafkiel';
    const gold = isZafkiel
      ? variant === 'primary'
        ? '#F59E0B'
        : '#EF4444'
      : variant === 'primary'
      ? '#FDE047'
      : '#F59E0B';
    const whiteGold = isZafkiel ? '#FEF3C7' : '#FEF9C3';
    const glow = isZafkiel ? '#B91C1C' : '#CA8A04';

    drawGlowRing(ctx, 480, 12, gold, glow);
    drawGlowRing(ctx, 456, 3.5, whiteGold, glow);
    drawGlowRing(ctx, 368, 8, isZafkiel ? '#DC2626' : gold, glow);
    drawGlowRing(ctx, 348, 3, whiteGold, glow, [12, 8]);
    drawGlowRing(ctx, 215, 7, gold, glow);
    drawGlowRing(ctx, 90, 5, whiteGold, glow);

    // Engranajes de reloj
    ctx.save();
    ctx.strokeStyle = gold;
    ctx.shadowColor = glow;
    ctx.shadowBlur = 16;
    ctx.lineWidth = 10;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 215, Math.sin(a) * 215);
      ctx.lineTo(Math.cos(a) * 258, Math.sin(a) * 258);
      ctx.stroke();
    }
    ctx.restore();

    // Números Romanos I - XII
    const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    ctx.font = '900 44px "Cinzel", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = whiteGold;
    ctx.shadowColor = glow;
    ctx.shadowBlur = 20;
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((i / 12) * Math.PI * 2);
      ctx.fillText(romans[i], 0, -412);
      ctx.restore();
    }

    // Manecillas del reloj (en Zafkiel estilizadas como mosquete largo y pistola)
    ctx.save();
    ctx.strokeStyle = whiteGold;
    ctx.shadowColor = isZafkiel ? '#EF4444' : '#FFFFFF';
    ctx.shadowBlur = 24;
    ctx.lineCap = 'round';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(0, 36);
    ctx.lineTo(0, -335);
    ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(195, -145);
    ctx.stroke();
    ctx.restore();
  }

  // 7. MIO TAKAMIYA (AIN SOPH AUR — Flor Celestial Divina de 12 Pétalos)
  else if (type === 'dal_ain_soph_aur') {
    const gold = variant === 'primary' ? '#FDE047' : '#FEF9C3';
    const white = '#FFFFFF';
    const glow = '#F59E0B';

    drawGlowRing(ctx, 476, 6, gold, glow);
    drawGlowRing(ctx, 440, 2.5, white, glow, [28, 12]);
    drawGlowRing(ctx, 310, 4, gold, glow);
    drawGlowRing(ctx, 145, 4, white, glow);

    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((i / 12) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-85, -140, -60, -350, 0, -458);
      ctx.bezierCurveTo(60, -350, 85, -140, 0, 0);
      ctx.strokeStyle = i % 2 === 0 ? white : gold;
      ctx.lineWidth = 4.5;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 24;
      ctx.stroke();
      ctx.restore();
    }
    drawGlowPoly(ctx, 12, 310, 0, 3.5, white, glow);
  }

  // 8. ORIGAMI (METATRON — Halo Celestial de Corona)
  else if (type === 'dal_metatron') {
    const gold = '#FDE047';
    const white = '#FFFFFF';
    const glow = '#F59E0B';

    drawGlowRing(ctx, 478, 8, white, glow);
    drawGlowRing(ctx, 444, 4, gold, glow, [36, 12]);
    drawGlowRing(ctx, 340, 5, white, glow);
    drawGlowRing(ctx, 180, 4, gold, glow);
    drawGlowPoly(ctx, 6, 444, 0, 4.5, white, glow);
    drawGlowPoly(ctx, 6, 444, Math.PI / 6, 4.5, gold, glow);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.save();
      ctx.strokeStyle = white;
      ctx.shadowColor = gold;
      ctx.shadowBlur = 22;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 180, Math.sin(a) * 180);
      ctx.lineTo(Math.cos(a) * 478, Math.sin(a) * 478);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 9. MUKURO (MICHAEL — Cerradura y Sello Cósmico)
  else if (type === 'dal_michael') {
    const gold = '#FBBF24';
    const violet = '#A855F7';
    const bright = '#FEF9C3';
    const glow = '#7C3AED';

    drawGlowRing(ctx, 478, 8, gold, glow);
    drawGlowRing(ctx, 442, 3.5, bright, glow, [24, 10]);
    drawGlowRing(ctx, 345, 6, violet, glow);
    drawGlowPoly(ctx, 8, 442, 0, 4.5, gold, glow);
    drawGlowPoly(ctx, 4, 345, Math.PI / 4, 4.5, bright, glow);

    // Símbolo de cerradura (Keyhole) central
    ctx.save();
    ctx.strokeStyle = bright;
    ctx.shadowColor = gold;
    ctx.shadowBlur = 26;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, -60, 72, Math.PI * 0.25, Math.PI * 0.75, true);
    ctx.lineTo(-58, 170);
    ctx.lineTo(58, 170);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  // 10. NATSUMI (HANIEL — Espejo Octagonal Caleidoscópico) + YAMAI (RAPHAEL)
  else if (type === 'dal_haniel' || type === 'dal_raphael') {
    const isHaniel = type === 'dal_haniel';
    const main = isHaniel ? '#4ADE80' : '#34D399';
    const sec = isHaniel ? '#A3E635' : '#6EE7B7';
    const bright = '#ECFDF5';
    const glow = '#059669';

    drawGlowRing(ctx, 476, 7, main, glow);
    drawGlowRing(ctx, 444, 3, bright, glow, [26, 12]);
    drawGlowRing(ctx, 355, 5, sec, glow);
    drawGlowRing(ctx, 200, 4, bright, glow);

    if (isHaniel) {
      drawGlowPoly(ctx, 8, 444, Math.PI / 8, 6, bright, glow);
      drawGlowPoly(ctx, 8, 355, 0, 4.5, main, glow);
      drawGlowPoly(ctx, 4, 290, 0, 4, sec, glow);
      drawGlowPoly(ctx, 4, 290, Math.PI / 4, 4, bright, glow);
    } else {
      // Espirales de huracán gemelo para Raphael
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i / 6) * Math.PI * 2);
        ctx.strokeStyle = i % 2 === 0 ? bright : main;
        ctx.shadowColor = glow;
        ctx.shadowBlur = 22;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, -100);
        ctx.quadraticCurveTo(180, -220, 60, -455);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // 11. MALEVOLENT SHRINE (Sukuna)
  else if (type === 'malevolent_shrine') {
    const red = variant === 'primary' ? '#EF4444' : '#DC2626';
    const whiteRed = '#FECACA';
    const glow = '#991B1B';

    drawGlowRing(ctx, 476, 9, red, glow);
    drawGlowRing(ctx, 444, 3, whiteRed, glow, [28, 12]);
    drawGlowRing(ctx, 355, 6, red, glow);
    drawGlowRing(ctx, 195, 5, whiteRed, glow);

    const kanji = ['伏', '魔', '御', '廚', '子', '解', '捌', '領域'];
    ctx.font = '900 34px "Noto Serif JP", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = whiteRed;
    ctx.shadowColor = red;
    ctx.shadowBlur = 18;
    for (let i = 0; i < 16; i++) {
      ctx.save();
      ctx.rotate((i / 16) * Math.PI * 2 + Math.PI / 2);
      ctx.fillText(kanji[i % kanji.length], 0, -402);
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = whiteRed;
    ctx.shadowColor = red;
    ctx.shadowBlur = 20;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.lineWidth = i % 2 === 0 ? 5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 195, Math.sin(a) * 195);
      ctx.lineTo(Math.cos(a) * 476, Math.sin(a) * 476);
      ctx.stroke();
    }
    ctx.restore();
    drawGlowPoly(ctx, 4, 355, Math.PI / 4, 6, red, glow);
    drawGlowPoly(ctx, 4, 355, 0, 4, whiteRed, glow);
  }

  // 12. BANKAI: SENBONZAKURA (Bleach)
  else if (type === 'bankai') {
    const pink = variant === 'primary' ? '#F472B6' : '#EC4899';
    const whitePink = '#FDF2F8';
    const glow = '#DB2777';

    drawGlowRing(ctx, 476, 6, pink, glow);
    drawGlowRing(ctx, 452, 2.5, whitePink, glow, [36, 16]);
    drawGlowRing(ctx, 360, 5, pink, glow);
    drawGlowRing(ctx, 215, 4, whitePink, glow);

    for (let i = 0; i < 10; i++) {
      ctx.save();
      ctx.rotate((i / 10) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -230);
      ctx.quadraticCurveTo(-54, -330, -14, -442);
      ctx.lineTo(0, -418);
      ctx.lineTo(14, -442);
      ctx.quadraticCurveTo(54, -330, 0, -230);
      ctx.strokeStyle = i % 2 === 0 ? whitePink : pink;
      ctx.lineWidth = 4;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.restore();
    }
    drawGlowPoly(ctx, 5, 360, -Math.PI / 2, 3.5, whitePink, glow);
  }

  // 13. THUNDERCLAP & FLASH (Demon Slayer)
  else if (type === 'thunderclap') {
    const gold = variant === 'primary' ? '#FACC15' : '#38BDF8';
    const bright = '#FEFCE8';
    const glow = variant === 'primary' ? '#EA580C' : '#0284C7';

    drawGlowRing(ctx, 478, 7, gold, glow);
    drawGlowRing(ctx, 456, 3, bright, glow, [22, 12]);
    drawGlowRing(ctx, 364, 5, gold, glow);
    drawGlowRing(ctx, 210, 4, bright, glow);

    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((i / 12) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -456);
      ctx.lineTo(-34, -372);
      ctx.lineTo(34, -372);
      ctx.closePath();
      ctx.strokeStyle = bright;
      ctx.lineWidth = 4;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i / 6) * Math.PI * 2);
      ctx.strokeStyle = bright;
      ctx.lineWidth = 4.5;
      ctx.shadowColor = gold;
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.moveTo(0, 80);
      ctx.lineTo(-22, 165);
      ctx.lineTo(24, 245);
      ctx.lineTo(-18, 325);
      ctx.lineTo(0, 364);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 14. ARISE (Solo Leveling)
  else if (type === 'arise') {
    const cyan = variant === 'primary' ? '#38BDF8' : '#818CF8';
    const core = '#E0F2FE';
    const glow = '#2563EB';

    drawGlowRing(ctx, 478, 7, cyan, glow);
    drawGlowRing(ctx, 446, 3, core, glow, [50, 18, 10, 18]);
    drawGlowRing(ctx, 360, 6, '#6366F1', glow);
    drawGlowRing(ctx, 230, 4, core, glow);
    drawGlowPoly(ctx, 6, 446, 0, 5, cyan, glow);
    drawGlowPoly(ctx, 6, 360, Math.PI / 6, 4, core, glow);
    drawGlowPoly(ctx, 3, 230, -Math.PI / 2, 4.5, cyan, glow);
    drawGlowPoly(ctx, 3, 230, Math.PI / 2, 4.5, '#818CF8', glow);

    const runes = ['起', 'き', 'ろ', '影', '君', '主', '◈', '✦'];
    ctx.font = '900 32px "Noto Serif JP", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = core;
    ctx.shadowColor = cyan;
    ctx.shadowBlur = 20;
    for (let i = 0; i < 16; i++) {
      ctx.save();
      ctx.rotate((i / 16) * Math.PI * 2 + Math.PI / 2);
      ctx.fillText(runes[i % runes.length], 0, -402);
      ctx.restore();
    }
  }

  // 14B. NARUTO — SHINRA TENSEI (Anillos concéntricos del Rinnegan)
  else if (type === 'naruto_shinra_tensei') {
    const purple = variant === 'primary' ? '#C084FC' : '#A855F7';
    const white = '#F5F3FF';
    const glow = '#6D28D9';
    [478, 412, 344, 276, 208, 138, 72].forEach((r, idx) => {
      drawGlowRing(ctx, r, idx === 0 ? 10 : 6, idx % 2 === 0 ? purple : white, glow);
    });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(245,243,255,0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 138, Math.sin(a) * 138);
      ctx.lineTo(Math.cos(a) * 478, Math.sin(a) * 478);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 14C. ONE PIECE — GEAR 5 (Nubes blancas del Dios del Sol Nika + Rayos de Sol)
  else if (type === 'onepiece_gear5') {
    const white = '#FFFFFF';
    const accent = variant === 'primary' ? '#F8FAFC' : '#F87171';
    const glow = variant === 'primary' ? '#CBD5E1' : '#EF4444';
    drawGlowRing(ctx, 474, 8, white, glow);
    drawGlowRing(ctx, 405, 5, accent, glow, [32, 16]);
    drawGlowRing(ctx, 270, 4, white, glow);
    // 16 arcos de nubes Hagoromo alrededor del círculo
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.save();
      ctx.translate(Math.cos(a) * 350, Math.sin(a) * 350);
      drawGlowRing(ctx, 64, 5, white, glow);
      ctx.restore();
    }
    drawGlowPoly(ctx, 8, 270, 0, 4.5, accent, glow);
  }

  // 14D. OVERLORD — FALLEN DOWN (Sello Super-Tier YGGDRASIL turquesa-blanco)
  else if (type === 'overlord_fallen_down') {
    const cyan = variant === 'primary' ? '#22D3EE' : '#38BDF8';
    const white = '#ECFEFF';
    const glow = '#0891B2';
    drawGlowRing(ctx, 478, 9, cyan, glow);
    drawGlowRing(ctx, 450, 3, white, glow, [20, 8, 6, 8]);
    drawGlowRing(ctx, 372, 6, cyan, glow);
    drawGlowRing(ctx, 250, 5, white, glow);
    drawGlowPoly(ctx, 6, 450, 0, 5, cyan, glow);
    drawGlowPoly(ctx, 6, 450, Math.PI / 6, 4, white, glow);
    drawGlowPoly(ctx, 12, 372, 0, 3.5, cyan, glow);
    const runes = ['超', '位', '魔', '法', '天', '空', '墜', '落'];
    ctx.font = '900 34px "Noto Serif JP", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = white;
    ctx.shadowColor = cyan;
    ctx.shadowBlur = 22;
    for (let i = 0; i < 16; i++) {
      ctx.save();
      ctx.rotate((i / 16) * Math.PI * 2 + Math.PI / 2);
      ctx.fillText(runes[i % runes.length], 0, -412);
      ctx.restore();
    }
  }

  // 14E. FATE — EXCALIBUR & AOT — TITAN TRANSFORMATION (Sellos dorados de luz sagrada / Caminos)
  else if (type === 'fate_excalibur' || type === 'aot_titan') {
    const isTitan = type === 'aot_titan';
    const gold = '#FACC15';
    const sec = isTitan ? '#34D399' : '#38BDF8';
    const bright = '#FEFCE8';
    const glow = isTitan ? '#10B981' : '#D97706';
    drawGlowRing(ctx, 478, 8, gold, glow);
    drawGlowRing(ctx, 450, 3, bright, glow, [34, 14]);
    drawGlowRing(ctx, 360, 6, sec, glow);
    drawGlowRing(ctx, 210, 4, bright, glow);
    drawGlowPoly(ctx, 4, 450, 0, 5, gold, glow);
    drawGlowPoly(ctx, 4, 450, Math.PI / 4, 5, bright, glow);
    drawGlowPoly(ctx, 8, 360, Math.PI / 8, 4, sec, glow);
  }

  // 15. SANDALPHON (Tohka) / KAMEHAMEHA / HOLLOW PURPLE / ATOMIC
  else {
    const isViolet = type === 'atomic' || type === 'hollow_purple' || type === 'dal_sandalphon';
    const primary = isViolet
      ? variant === 'primary'
        ? '#A855F7'
        : '#38BDF8'
      : variant === 'primary'
      ? '#38BDF8'
      : '#60A5FA';
    const secondary = type === 'hollow_purple' ? '#F43F5E' : isViolet ? '#38BDF8' : '#FDE047';
    const coreWhite = '#FFFFFF';
    const glow = isViolet ? '#7C3AED' : '#2563EB';

    drawGlowRing(ctx, 480, 5.5, primary, glow);
    drawGlowRing(ctx, 464, 2.5, coreWhite, glow, [42, 14, 12, 14]);
    drawGlowRing(ctx, 430, 4, secondary, glow, [90, 24]);
    drawGlowRing(ctx, 378, 6, primary, glow);
    drawGlowRing(ctx, 272, 4, secondary, glow, [22, 12]);
    drawGlowRing(ctx, 205, 3, coreWhite, glow);

    drawGlowPoly(ctx, 4, 378, 0, 4.5, primary, glow);
    drawGlowPoly(ctx, 4, 378, Math.PI / 6, 3.5, secondary, glow);
    drawGlowPoly(ctx, 4, 378, Math.PI / 3, 3.5, coreWhite, glow);
    drawGlowPoly(ctx, 6, 272, Math.PI / 6, 3, primary, glow);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 205, Math.sin(a) * 205);
      ctx.lineTo(Math.cos(a) * 430, Math.sin(a) * 430);
      ctx.strokeStyle = i % 2 === 0 ? primary : secondary;
      ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 378, Math.sin(a) * 378, i % 3 === 0 ? 8 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = coreWhite;
      ctx.shadowBlur = 20;
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
  return canvas;
}

function createGlowSpriteCanvas() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.24, 'rgba(255, 255, 255, 0.85)');
  g.addColorStop(0.54, 'rgba(255, 255, 255, 0.25)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

function createSakuraPetalCanvas() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(-0.35);

  const grad = ctx.createLinearGradient(0, -48, 0, 48);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.35, '#FBCFE8');
  grad.addColorStop(0.8, '#F472B6');
  grad.addColorStop(1, '#EC4899');

  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.bezierCurveTo(-34, 22, -32, -26, -10, -46);
  ctx.lineTo(0, -32);
  ctx.lineTo(10, -46);
  ctx.bezierCurveTo(32, -26, 34, 22, 0, 48);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.shadowColor = '#F472B6';
  ctx.shadowBlur = 14;
  ctx.fill();
  ctx.restore();
  return canvas;
}

function createFeatherCanvas(tipHex = '#FEF08A', baseHex = '#EF4444') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(-0.4);
  const grad = ctx.createLinearGradient(0, -54, 0, 54);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.3, tipHex);
  grad.addColorStop(1, baseHex);
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.bezierCurveTo(22, -22, 18, 28, 0, 52);
  ctx.bezierCurveTo(-18, 28, -22, -22, 0, -52);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.shadowColor = baseHex;
  ctx.shadowBlur = 16;
  ctx.fill();
  ctx.restore();
  return canvas;
}

function createPillarCanvas(topColor, midColor, bottomColor) {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const hGrad = ctx.createLinearGradient(0, 0, w, 0);
  hGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
  hGrad.addColorStop(0.18, 'rgba(255,255,255,0.06)');
  hGrad.addColorStop(0.36, topColor);
  hGrad.addColorStop(0.5, midColor);
  hGrad.addColorStop(0.64, bottomColor);
  hGrad.addColorStop(0.82, 'rgba(255,255,255,0.06)');
  hGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'destination-in';
  const vMask = ctx.createLinearGradient(0, 0, 0, h);
  vMask.addColorStop(0, 'rgba(255,255,255,0)');
  vMask.addColorStop(0.14, 'rgba(255,255,255,0.92)');
  vMask.addColorStop(0.5, 'rgba(255,255,255,1)');
  vMask.addColorStop(0.86, 'rgba(255,255,255,0.92)');
  vMask.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = vMask;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
  return canvas;
}

function createSlashTextureCanvas(coreColor, edgeColor) {
  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.save();
  ctx.translate(w / 2, h / 2);
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.2, edgeColor);
  g.addColorStop(0.5, coreColor);
  g.addColorStop(0.8, edgeColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');

  ctx.beginPath();
  ctx.moveTo(-w * 0.48, 0);
  ctx.quadraticCurveTo(0, -24, w * 0.48, 0);
  ctx.quadraticCurveTo(0, 24, -w * 0.48, 0);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.shadowColor = edgeColor;
  ctx.shadowBlur = 24;
  ctx.fill();
  ctx.restore();
  return canvas;
}

function getPaletteForType(type) {
  switch (type) {
    case 'explosion':
    case 'megumin_full':
      return ['#FFF7CC', '#FDE047', '#FB923C', '#EF4444', '#C084FC'];
    case 'atomic':
      return ['#FFFFFF', '#E9D5FF', '#A855F7', '#7C3AED', '#38BDF8'];
    case 'enhance_armament':
    case 'eugeo_release':
    case 'dal_zadkiel':
      return ['#FFFFFF', '#E0F2FE', '#7DD3FC', '#38BDF8', '#0284C7'];
    case 'kirito_enhance':
      return ['#E0E7FF', '#A5B4FC', '#6366F1', '#7C3AED', '#312E81'];
    case 'kirito_release':
      return ['#FFFFFF', '#FEF08A', '#FBBF24', '#818CF8', '#38BDF8'];
    case 'rimuru_megiddo':
      return ['#FFFFFF', '#FEF08A', '#FB923C', '#EF4444', '#38BDF8'];
    case 'rimuru_beelzebuth':
      return ['#F5D0FE', '#C084FC', '#9333EA', '#BE123C', '#4C1D95'];
    case 'dal_zafkiel':
      return ['#FEF3C7', '#FBBF24', '#EF4444', '#B91C1C', '#7F1D1D'];
    case 'dal_sandalphon':
      return ['#FFFFFF', '#E9D5FF', '#A855F7', '#38BDF8', '#6D28D9'];
    case 'dal_camael':
      return ['#FFFBEB', '#FDE047', '#FB923C', '#EF4444', '#B91C1C'];
    case 'dal_metatron':
    case 'dal_ain_soph_aur':
      return ['#FFFFFF', '#FEFCE8', '#FEF08A', '#FBBF24', '#F59E0B'];
    case 'dal_raphael':
      return ['#FFFFFF', '#D1FAE5', '#6EE7B7', '#10B981', '#059669'];
    case 'dal_michael':
      return ['#FFFFFF', '#FEF08A', '#F59E0B', '#A855F7', '#4F46E5'];
    case 'dal_haniel':
      return ['#FFFFFF', '#ECFCCB', '#A3E635', '#4ADE80', '#16A34A'];
    case 'hollow_purple':
      return ['#FFFFFF', '#3B82F6', '#EF4444', '#A855F7', '#D946EF'];
    case 'malevolent_shrine':
      return ['#FFFFFF', '#FCA5A5', '#EF4444', '#DC2626', '#7F1D1D'];
    case 'za_warudo':
      return ['#FFFFFF', '#FEF08A', '#FACC15', '#F59E0B', '#D97706'];
    case 'bankai':
      return ['#FFFFFF', '#FDF2F8', '#FBCFE8', '#F472B6', '#EC4899'];
    case 'thunderclap':
      return ['#FFFFFF', '#FEF08A', '#FACC15', '#FB923C', '#38BDF8'];
    case 'arise':
      return ['#FFFFFF', '#E0F2FE', '#38BDF8', '#6366F1', '#4338CA'];
    case 'kamehameha':
      return ['#FFFFFF', '#E0F2FE', '#38BDF8', '#3B82F6', '#FDE047'];
    case 'naruto_shinra_tensei':
      return ['#FFFFFF', '#E9D5FF', '#A855F7', '#FB923C', '#6D28D9'];
    case 'aot_titan':
      return ['#FFFFFF', '#FEF08A', '#FACC15', '#34D399', '#EA580C'];
    case 'fate_excalibur':
      return ['#FFFFFF', '#FEFCE8', '#FDE047', '#F59E0B', '#38BDF8'];
    case 'onepiece_gear5':
      return ['#FFFFFF', '#F8FAFC', '#E2E8F0', '#F87171', '#FDE047'];
    case 'overlord_fallen_down':
      return ['#FFFFFF', '#ECFEFF', '#67E8F9', '#22D3EE', '#0284C7'];
    default:
      return ['#FFFFFF', '#C084FC', '#38BDF8', '#F472B6', '#FDE047'];
  }
}

function getPillarColorsForType(type) {
  switch (type) {
    case 'explosion':
    case 'megumin_full':
    case 'dal_camael':
      return ['rgba(251,146,60,0.58)', 'rgba(254,240,138,0.92)', 'rgba(239,68,68,0.58)'];
    case 'atomic':
      return ['rgba(56,189,248,0.52)', 'rgba(255,255,255,0.9)', 'rgba(168,85,247,0.58)'];
    case 'enhance_armament':
    case 'eugeo_release':
    case 'dal_zadkiel':
      return ['rgba(14,165,233,0.48)', 'rgba(240,249,255,0.92)', 'rgba(56,189,248,0.55)'];
    case 'kirito_enhance':
      return ['rgba(49,46,129,0.68)', 'rgba(199,210,254,0.85)', 'rgba(124,58,237,0.62)'];
    case 'kirito_release':
      return ['rgba(251,191,36,0.58)', 'rgba(255,255,255,0.95)', 'rgba(99,102,241,0.58)'];
    case 'rimuru_megiddo':
      return ['rgba(239,68,68,0.65)', 'rgba(255,255,255,0.98)', 'rgba(251,146,60,0.65)'];
    case 'rimuru_beelzebuth':
      return ['rgba(88,28,135,0.68)', 'rgba(240,171,252,0.82)', 'rgba(190,18,60,0.64)'];
    case 'dal_zafkiel':
      return ['rgba(185,28,28,0.62)', 'rgba(254,243,199,0.88)', 'rgba(245,158,11,0.58)'];
    case 'dal_sandalphon':
      return ['rgba(147,51,234,0.58)', 'rgba(243,232,255,0.95)', 'rgba(56,189,248,0.58)'];
    case 'dal_metatron':
    case 'dal_ain_soph_aur':
      return ['rgba(251,191,36,0.55)', 'rgba(255,255,255,0.98)', 'rgba(253,224,71,0.58)'];
    case 'dal_raphael':
      return ['rgba(5,150,105,0.55)', 'rgba(236,253,245,0.92)', 'rgba(52,211,153,0.55)'];
    case 'dal_michael':
      return ['rgba(124,58,237,0.55)', 'rgba(254,249,195,0.94)', 'rgba(245,158,11,0.58)'];
    case 'dal_haniel':
      return ['rgba(22,163,74,0.52)', 'rgba(236,252,203,0.92)', 'rgba(163,230,53,0.55)'];
    case 'hollow_purple':
      return ['rgba(59,130,246,0.52)', 'rgba(233,213,255,0.9)', 'rgba(220,38,38,0.52)'];
    case 'malevolent_shrine':
      return ['rgba(153,27,27,0.55)', 'rgba(254,202,202,0.82)', 'rgba(220,38,38,0.6)'];
    case 'za_warudo':
      return ['rgba(202,138,4,0.52)', 'rgba(254,249,195,0.9)', 'rgba(245,158,11,0.52)'];
    case 'bankai':
      return ['rgba(236,72,153,0.48)', 'rgba(253,242,248,0.92)', 'rgba(244,114,182,0.55)'];
    case 'thunderclap':
      return ['rgba(245,158,11,0.55)', 'rgba(254,249,195,0.95)', 'rgba(56,189,248,0.52)'];
    case 'arise':
      return ['rgba(67,56,202,0.58)', 'rgba(186,230,253,0.9)', 'rgba(14,165,233,0.55)'];
    case 'kamehameha':
      return ['rgba(37,99,235,0.58)', 'rgba(255,255,255,0.96)', 'rgba(56,189,248,0.65)'];
    case 'naruto_shinra_tensei':
      return ['rgba(109,40,217,0.58)', 'rgba(245,243,255,0.92)', 'rgba(249,115,22,0.52)'];
    case 'aot_titan':
      return ['rgba(16,185,129,0.55)', 'rgba(254,249,195,0.98)', 'rgba(250,204,21,0.68)'];
    case 'fate_excalibur':
      return ['rgba(245,158,11,0.62)', 'rgba(255,255,255,0.98)', 'rgba(253,224,71,0.68)'];
    case 'onepiece_gear5':
      return ['rgba(226,232,240,0.62)', 'rgba(255,255,255,0.98)', 'rgba(239,68,68,0.48)'];
    case 'overlord_fallen_down':
      return ['rgba(6,182,212,0.65)', 'rgba(255,255,255,0.98)', 'rgba(56,189,248,0.65)'];
    default:
      return ['rgba(168,85,247,0.5)', 'rgba(255,255,255,0.85)', 'rgba(56,189,248,0.5)'];
  }
}

/**
 * Motor VFX 3D en Three.js con orígenes canónicos fieles a cada anime (16:9 y 9:16 móvil)
 * - Eugeo (Enhance/Release): brotan desde el suelo inferior (estocada al piso) hacia arriba
 * - Kirito Enhance: absorbe luz hacia adentro -> pilar oscuro del Cedro Gigas desde abajo
 * - Kirito Release: luz estelar de Solus cae desde el cielo superior -> explosión cósmica
 * - Rimuru Megiddo: 22 lentes de agua flotan en lo alto del cielo disparando láseres hacia abajo
 * - Rimuru Beelzebuth: agujero negro abisal detrás de Rimuru succiona TODAS las partículas
 * - Date A Live (9 Espíritus): reloj detrás (Kurumi), trono + tajo (Tohka), plumas fuego (Kotori),
 *   corona láser superior (Origami), niebla inferior (Yoshino), huracán gemelo (Yamai),
 *   cerradura cósmica (Mukuro), espejo bruja (Natsumi) y flor celestial (Mio).
 */
export const AnimeUltimateVfx = ({
  type = 'explosion',
  elapsedRef,
  isVertical = false,
  boomT = 7.45,
  durationSec = 12.0,
}) => {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let rafId = null;
    let cleanupFn = null;

    const getSize = () => ({
      width: Math.max(1, container.clientWidth || (isVertical ? 1080 : 1920)),
      height: Math.max(1, container.clientHeight || (isVertical ? 1920 : 1080)),
    });

    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
        premultipliedAlpha: true,
      });
    } catch {
      renderer = null;
    }

    if (renderer) {
      const { width, height } = getSize();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(isVertical ? 58 : 48, width / height, 0.1, 100);
      camera.position.set(0, 0, isVertical ? 12.2 : 9.8);

      const disposables = [];
      const trackTex = (c) => {
        const tex = new THREE.CanvasTexture(c);
        tex.needsUpdate = true;
        disposables.push(tex);
        return tex;
      };
      const trackGeo = (g) => {
        disposables.push(g);
        return g;
      };
      const trackMat = (m) => {
        disposables.push(m);
        return m;
      };

      const particleSprite = trackTex(
        type === 'bankai'
          ? createSakuraPetalCanvas()
          : type === 'dal_camael'
          ? createFeatherCanvas('#FDE047', '#EF4444')
          : type === 'dal_zafkiel'
          ? createFeatherCanvas('#F87171', '#450A0A')
          : createGlowSpriteCanvas()
      );
      const circleTex1 = trackTex(createCircleCanvas(type, 'primary'));
      const circleTex2 = trackTex(createCircleCanvas(type, 'secondary'));
      const pillarColors = getPillarColorsForType(type);
      const pillarTex = trackTex(createPillarCanvas(...pillarColors));
      const paletteHex = getPaletteForType(type);
      const primaryColor = new THREE.Color(paletteHex[2]);
      const secondaryColor = new THREE.Color(paletteHex[3]);
      const accentColor = new THREE.Color(paletteHex[4]);

      const worldGroup = new THREE.Group();
      scene.add(worldGroup);

      // ─── 1. CÍRCULOS MÁGICOS / RELOJES / MANDALAS 3D ───
      const circleGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
      const makeCircle = (tex) => {
        const mat = trackMat(
          new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        return new THREE.Mesh(circleGeo, mat);
      };

      const isGroundOrigin =
        type === 'enhance_armament' ||
        type === 'eugeo_release' ||
        type === 'dal_zadkiel' ||
        type === 'fate_excalibur';
      const groundY = isVertical ? -3.4 : -2.35;
      const skyY = isVertical ? 4.35 : 3.25;

      const floorCircle = makeCircle(circleTex1);
      floorCircle.position.set(0, isGroundOrigin ? groundY : -1.5, 0);
      floorCircle.rotation.x = -Math.PI * 0.37;
      worldGroup.add(floorCircle);

      const backHalo = makeCircle(circleTex2);
      backHalo.position.set(0, isGroundOrigin ? -0.4 : 0.15, -2.0);
      worldGroup.add(backHalo);

      const skyCircle = makeCircle(circleTex1);
      skyCircle.position.set(
        0,
        type === 'rimuru_megiddo' ||
          type === 'dal_metatron' ||
          type === 'kirito_release' ||
          type === 'overlord_fallen_down' ||
          type === 'aot_titan'
          ? skyY
          : 2.35,
        -0.4
      );
      skyCircle.rotation.x = Math.PI * 0.4;
      worldGroup.add(skyCircle);

      const frontRing = makeCircle(circleTex2);
      frontRing.position.set(0, 0.1, 0.8);
      worldGroup.add(frontRing);

      // ─── 2. PILAR DE ENERGÍA Y HAZ HORIZONTAL ───
      const pillarGeo = trackGeo(new THREE.PlaneGeometry(5.8, 16));
      const pillarMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: pillarTex,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      const energyPillar = new THREE.Mesh(pillarGeo, pillarMat);
      energyPillar.position.set(0, 0.2, -1.2);
      worldGroup.add(energyPillar);

      const beamGeo = trackGeo(new THREE.PlaneGeometry(24, 6.2));
      const beamMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: pillarTex,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      const horizontalBeam = new THREE.Mesh(beamGeo, beamMat);
      horizontalBeam.rotation.z = isVertical ? 0 : Math.PI / 2;
      horizontalBeam.position.set(0, 0, 0.3);
      worldGroup.add(horizontalBeam);

      // ─── 3. JAULA GEODÉSICA + ANILLOS ORBITALES 3D ───
      const cageGeo = trackGeo(new THREE.IcosahedronGeometry(2.65, 2));
      const cageMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: primaryColor,
          wireframe: true,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const containmentCage = new THREE.Mesh(cageGeo, cageMat);
      worldGroup.add(containmentCage);

      const orbitGeo = trackGeo(new THREE.TorusGeometry(2.8, 0.035, 16, 96));
      const orbitMat1 = trackMat(
        new THREE.MeshBasicMaterial({
          color: primaryColor,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const orbitMat2 = trackMat(
        new THREE.MeshBasicMaterial({
          color: accentColor,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const orbit1 = new THREE.Mesh(orbitGeo, orbitMat1);
      const orbit2 = new THREE.Mesh(orbitGeo, orbitMat2);
      orbit1.rotation.set(Math.PI * 0.32, 0.4, 0);
      orbit2.rotation.set(-Math.PI * 0.32, -0.4, 0);
      worldGroup.add(orbit1, orbit2);

      // ─── 4. ELEMENTOS 3D ESPECIALIZADOS CON ORIGEN CANÓNICO ───

      // 4A. Orbes Azul & Rojo (HOLLOW PURPLE)
      const orbGeo = trackGeo(new THREE.SphereGeometry(0.75, 28, 28));
      const blueOrbMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x3b82f6,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const redOrbMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const blueOrb = new THREE.Mesh(orbGeo, blueOrbMat);
      const redOrb = new THREE.Mesh(orbGeo, redOrbMat);
      worldGroup.add(blueOrb, redOrb);

      // 4B. Cristales de Hielo brotando desde el SUELO (Eugeo Enhance / Eugeo Release / Yoshino Zadkiel / Tohka Throne)
      const crystalGeo = trackGeo(new THREE.OctahedronGeometry(0.45, 0));
      const crystalMeshes = [];
      if (
        type === 'enhance_armament' ||
        type === 'eugeo_release' ||
        type === 'dal_zadkiel' ||
        type === 'dal_sandalphon'
      ) {
        const count = type === 'eugeo_release' ? 24 : 18;
        const isTohka = type === 'dal_sandalphon';
        for (let i = 0; i < count; i++) {
          // Fan upward from ground thrust point (-0.15π .. 1.15π)
          const fanAngle = (i / (count - 1)) * Math.PI * 1.1 - Math.PI * 0.05;
          const mat = trackMat(
            new THREE.MeshBasicMaterial({
              color: isTohka
                ? i % 2 === 0
                  ? 0xc084fc
                  : 0x38bdf8
                : i % 2 === 0
                ? 0x7dd3fc
                : 0xe0f2fe,
              wireframe: i % 5 === 0,
              transparent: true,
              opacity: 0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          const mesh = new THREE.Mesh(crystalGeo, mat);
          mesh.userData = {
            fanAngle,
            dist: 1.5 + (i % 4) * 1.15,
            delay: (i % 6) * 0.08,
            spreadX: ((i / (count - 1)) - 0.5) * (isVertical ? 6.8 : 11.5),
          };
          mesh.rotation.z = fanAngle - Math.PI / 2;
          worldGroup.add(mesh);
          crystalMeshes.push(mesh);
        }
      }

      // 4C. Lentes de Agua en lo ALTO DEL CIELO + Láseres Verticales hacia ABAJO (Rimuru Megiddo & Origami Metatron)
      const skyDroplets = [];
      const skyLasers = [];
      if (type === 'rimuru_megiddo' || type === 'dal_metatron') {
        const isMegiddo = type === 'rimuru_megiddo';
        const count = isMegiddo ? 22 : 12;
        const dropGeo = trackGeo(
          isMegiddo ? new THREE.SphereGeometry(0.18, 16, 16) : new THREE.OctahedronGeometry(0.26, 0)
        );
        const laserGeo = trackGeo(new THREE.PlaneGeometry(isMegiddo ? 0.34 : 0.72, 13.0));
        const laserTex = trackTex(
          createPillarCanvas(
            isMegiddo ? 'rgba(239,68,68,0.85)' : 'rgba(251,191,36,0.72)',
            'rgba(255,255,255,1)',
            isMegiddo ? 'rgba(251,146,60,0.85)' : 'rgba(253,224,71,0.72)'
          )
        );
        for (let i = 0; i < count; i++) {
          const frac = i / (count - 1) - 0.5;
          const xSpan = isVertical ? 6.4 : 11.6;
          const x = isMegiddo
            ? frac * xSpan + Math.sin(i * 4.3) * 0.35
            : Math.cos((i / count) * Math.PI) * (isVertical ? 3.2 : 5.4);
          const y = isMegiddo
            ? skyY + (i % 3) * 0.42 - 0.35
            : skyY - Math.sin((i / count) * Math.PI) * 0.65;
          const z = -0.6 - (i % 4) * 0.4;

          const dMat = trackMat(
            new THREE.MeshBasicMaterial({
              color: isMegiddo ? (i % 3 === 0 ? 0xfef08a : 0xbae6fd) : 0xfef08a,
              transparent: true,
              opacity: 0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          const droplet = new THREE.Mesh(dropGeo, dMat);
          droplet.position.set(x, y, z);
          droplet.userData = { baseY: y, appearAt: (i / count) * (boomT * 0.72) };
          worldGroup.add(droplet);
          skyDroplets.push(droplet);

          const lMat = trackMat(
            new THREE.MeshBasicMaterial({
              map: laserTex,
              transparent: true,
              opacity: 0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              side: THREE.DoubleSide,
            })
          );
          const laser = new THREE.Mesh(laserGeo, lMat);
          laser.position.set(x, y - 6.3, z + 0.1);
          // Ligera inclinación realista de los rayos solares
          laser.rotation.z = isMegiddo ? Math.sin(i * 2.1) * 0.11 : frac * -0.18;
          laser.userData = {
            fireOffset: isMegiddo ? (i % 7) * 0.18 : Math.abs(frac) * 0.35,
            period: isMegiddo ? 1.35 + (i % 4) * 0.25 : 2.6,
          };
          worldGroup.add(laser);
          skyLasers.push(laser);
        }
      }

      // 4D. Agujero Negro Abisal (Rimuru Beelzebuth — NormalBlending para núcleo NEGRO PURO!)
      let voidCore = null;
      let voidCoreMat = null;
      let voidRing = null;
      let voidRingMat = null;
      if (type === 'rimuru_beelzebuth') {
        const voidGeo = trackGeo(new THREE.SphereGeometry(1.5, 36, 36));
        voidCoreMat = trackMat(
          new THREE.MeshBasicMaterial({
            color: 0x05010a,
            transparent: true,
            opacity: 0,
            blending: THREE.NormalBlending,
            depthWrite: false,
          })
        );
        voidCore = new THREE.Mesh(voidGeo, voidCoreMat);
        voidCore.position.set(0, 0.1, -1.6);
        worldGroup.add(voidCore);

        const vrGeo = trackGeo(new THREE.TorusGeometry(2.15, 0.16, 20, 96));
        voidRingMat = trackMat(
          new THREE.MeshBasicMaterial({
            color: 0xa855f7,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        voidRing = new THREE.Mesh(vrGeo, voidRingMat);
        voidRing.position.set(0, 0.1, -1.55);
        worldGroup.add(voidRing);
      }

      // 4E. Cortes Luminosos 3D (Malevolent Shrine, Thunderclap, Kirito Enhance, Tohka Sandalphon)
      const slashMeshes = [];
      if (
        type === 'malevolent_shrine' ||
        type === 'thunderclap' ||
        type === 'kirito_enhance' ||
        type === 'dal_sandalphon'
      ) {
        const slashTex = trackTex(
          type === 'malevolent_shrine'
            ? createSlashTextureCanvas('#FFFFFF', '#EF4444')
            : type === 'kirito_enhance'
            ? createSlashTextureCanvas('#E0E7FF', '#6366F1')
            : type === 'dal_sandalphon'
            ? createSlashTextureCanvas('#FFFFFF', '#A855F7')
            : createSlashTextureCanvas('#FFFFFF', '#FACC15')
        );
        const slashGeo = trackGeo(
          new THREE.PlaneGeometry(type === 'dal_sandalphon' ? 18 : 14, type === 'dal_sandalphon' ? 1.25 : 0.56)
        );
        const count =
          type === 'malevolent_shrine'
            ? 18
            : type === 'kirito_enhance'
            ? 10
            : type === 'dal_sandalphon'
            ? 5
            : 6;
        for (let i = 0; i < count; i++) {
          const mat = trackMat(
            new THREE.MeshBasicMaterial({
              map: slashTex,
              transparent: true,
              opacity: 0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              side: THREE.DoubleSide,
            })
          );
          const mesh = new THREE.Mesh(slashGeo, mat);
          mesh.position.set(
            type === 'dal_sandalphon' ? 0 : Math.sin(i * 7.3) * 3.8,
            type === 'dal_sandalphon' ? (i - 2) * 0.45 : Math.cos(i * 4.7) * 2.8,
            0.9 + (i % 3) * 0.2
          );
          mesh.rotation.z =
            type === 'dal_sandalphon' ? -0.48 + (i % 2) * 0.95 : i * 0.62 - 0.9;
          mesh.userData = {
            triggerAt:
              type === 'malevolent_shrine'
                ? boomT - 0.35 + i * 0.11
                : type === 'dal_sandalphon'
                ? boomT + i * 0.65
                : type === 'kirito_enhance'
                ? boomT + i * 0.24
                : boomT + i * 0.22,
          };
          worldGroup.add(mesh);
          slashMeshes.push(mesh);
        }
      }

      // 4F. Pilares Ascendentes desde el Suelo (Arise, Kirito Enhance, Kurumi Zafkiel Shadow Mist)
      const shadowPillars = [];
      if (type === 'arise' || type === 'kirito_enhance' || type === 'dal_zafkiel') {
        const spGeo = trackGeo(new THREE.PlaneGeometry(1.9, 10));
        for (let i = 0; i < 6; i++) {
          const mat = trackMat(
            new THREE.MeshBasicMaterial({
              map: pillarTex,
              transparent: true,
              opacity: 0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              side: THREE.DoubleSide,
            })
          );
          const mesh = new THREE.Mesh(spGeo, mat);
          const xPos = (i - 2.5) * (isVertical ? 1.35 : 2.15);
          mesh.position.set(xPos, -1.6, -0.9 - Math.abs(i - 2.5) * 0.4);
          mesh.userData = { delay: Math.abs(i - 2.5) * 0.12 };
          worldGroup.add(mesh);
          shadowPillars.push(mesh);
        }
      }

      // ─── 5. NÚCLEO DE IMPACTO Y 3 ONDAS DE CHOQUE 3D ───
      const blastGeo = trackGeo(new THREE.SphereGeometry(1, 32, 32));
      const blastCoreMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const blastHaloMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: secondaryColor,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.BackSide,
        })
      );
      const blastCore = new THREE.Mesh(blastGeo, blastCoreMat);
      const blastHalo = new THREE.Mesh(blastGeo, blastHaloMat);
      worldGroup.add(blastCore, blastHalo);

      const shockGeo = trackGeo(new THREE.TorusGeometry(1, 0.085, 16, 96));
      const shockRings = [0, 1, 2].map((idx) => {
        const mat = trackMat(
          new THREE.MeshBasicMaterial({
            color: idx === 0 ? 0xffffff : idx === 1 ? primaryColor : accentColor,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        const mesh = new THREE.Mesh(shockGeo, mat);
        mesh.rotation.x = idx === 0 ? 0.15 : idx === 1 ? -Math.PI * 0.38 : Math.PI * 0.35;
        mesh.rotation.y = idx * 0.45;
        worldGroup.add(mesh);
        return mesh;
      });

      // ─── 6. SISTEMA DE PARTÍCULAS GPU (1,600 PARTÍCULAS 3D) ───
      const PARTICLE_COUNT = 1600;
      const positions = new Float32Array(PARTICLE_COUNT * 3);
      const colors = new Float32Array(PARTICLE_COUNT * 3);
      const seeds = new Float32Array(PARTICLE_COUNT * 4);
      const burstDirs = new Float32Array(PARTICLE_COUNT * 3);
      const threePalette = paletteHex.map((hex) => new THREE.Color(hex));

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 1.4 + Math.random() * 7.2;
        const yOff = (Math.random() - 0.5) * 8.2;
        const speed = 0.55 + Math.random() * 1.45;

        seeds[i * 4] = angle;
        seeds[i * 4 + 1] = radius;
        seeds[i * 4 + 2] = yOff;
        seeds[i * 4 + 3] = speed;

        const u = Math.random() * 2 - 1;
        const theta = Math.random() * Math.PI * 2;
        const sU = Math.sqrt(1 - u * u);
        const bSpd = 4.5 + Math.random() * 11.5;
        burstDirs[i * 3] = sU * Math.cos(theta) * bSpd;
        burstDirs[i * 3 + 1] = u * bSpd;
        burstDirs[i * 3 + 2] = sU * Math.sin(theta) * bSpd;

        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = yOff;
        positions[i * 3 + 2] = Math.sin(angle) * radius;

        const c = threePalette[i % threePalette.length];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      const particleGeo = trackGeo(new THREE.BufferGeometry());
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const isLargeSprite = type === 'bankai' || type === 'dal_camael' || type === 'dal_zafkiel';
      const particleMat = trackMat(
        new THREE.PointsMaterial({
          size: isLargeSprite ? (isVertical ? 0.52 : 0.44) : isVertical ? 0.34 : 0.28,
          map: particleSprite,
          vertexColors: true,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          sizeAttenuation: true,
        })
      );
      const particles = new THREE.Points(particleGeo, particleMat);
      worldGroup.add(particles);

      const resizeObserver = new ResizeObserver(() => {
        const s = getSize();
        camera.aspect = s.width / s.height;
        camera.updateProjectionMatrix();
        renderer.setSize(s.width, s.height);
      });
      resizeObserver.observe(container);

      // ─── BUCLE PRINCIPAL DE ANIMACIÓN 60 FPS POR PODER ───
      const animate = () => {
        rafId = requestAnimationFrame(animate);
        const t = elapsedRef?.current ?? 0;
        const posArr = particleGeo.attributes.position.array;
        const fadeOut = 1 - clamp01((t - (durationSec - 1.25)) / 1.25);

        blueOrbMat.opacity = 0;
        redOrbMat.opacity = 0;
        beamMat.opacity = 0;
        if (voidCoreMat) voidCoreMat.opacity = 0;
        if (voidRingMat) voidRingMat.opacity = 0;

        // ═════════════════════════════════════════════════════════════════════
        // MODO A: I AM ATOMIC
        // ═════════════════════════════════════════════════════════════════════
        if (type === 'atomic') {
          const silenceT = 5.8;
          const shingT = 6.7;
          if (t < boomT) {
            const build = clamp01(t / silenceT);
            const surge = clamp01((t - 3.65) / 1.6);
            const inSilence = t >= silenceT && t < shingT;
            const inImplosion = t >= shingT;
            const impP = inImplosion ? clamp01((t - shingT) / (boomT - shingT)) : 0;
            const col = inImplosion ? 1 - easeOutCubic(impP) * 0.94 : 1;

            floorCircle.scale.setScalar(easeOutCubic(t / 1.8) * (5.2 + surge * 2.2) * col);
            floorCircle.material.opacity = clamp01(t / 1.0) * (inSilence ? 0.55 : 0.85);
            floorCircle.rotation.z = inSilence ? floorCircle.rotation.z + 0.002 : t * (0.45 + surge * 1.4);

            backHalo.scale.setScalar(easeOutCubic((t - 1.4) / 1.8) * (6.4 + surge * 2.5) * col);
            backHalo.material.opacity = clamp01((t - 1.4) / 0.9) * (inSilence ? 0.45 : 0.8);
            backHalo.rotation.z = inSilence ? backHalo.rotation.z - 0.002 : -t * (0.35 + surge * 1.2);

            skyCircle.scale.setScalar(easeOutCubic((t - 2.2) / 1.6) * (4.4 + surge * 1.8) * col);
            skyCircle.material.opacity = clamp01((t - 2.2) / 0.9) * (inSilence ? 0.4 : 0.72);
            skyCircle.rotation.z = t * 0.7;

            frontRing.scale.setScalar(easeOutCubic((t - 3.6) / 1.2) * 4.5 * col);
            frontRing.material.opacity = clamp01((t - 3.6) / 0.6) * (inSilence ? 0.5 : 0.88);
            frontRing.rotation.z = -t * 1.8;

            const cageScale = Math.max(0.05, easeOutCubic((t - 1.5) / 2.2) * (1.2 + surge * 0.85) * col);
            containmentCage.scale.setScalar(cageScale);
            containmentCage.rotation.y = t * (inSilence ? 0.08 : 0.6 + surge * 0.9);
            containmentCage.rotation.x = t * (inSilence ? 0.04 : 0.35);
            cageMat.opacity = clamp01((t - 1.5) / 1.0) * (inSilence ? 0.28 : 0.42 + surge * 0.35);

            orbitMat1.opacity = clamp01((t - 1.6) / 1.1) * (inSilence ? 0.4 : 0.85);
            orbitMat2.opacity = clamp01((t - 2.0) / 1.1) * (inSilence ? 0.4 : 0.85);
            orbit1.scale.setScalar((1.05 + surge * 0.55) * col);
            orbit2.scale.setScalar((1.05 + surge * 0.55) * col);
            if (!inSilence) {
              orbit1.rotation.z = t * (1.2 + surge * 2.2);
              orbit2.rotation.z = -t * (1.5 + surge * 2.5);
            }

            pillarMat.opacity = inImplosion ? 0.85 * (1 - impP * 0.5) : surge * (inSilence ? 0.08 : 0.4);
            energyPillar.scale.set(inImplosion ? Math.max(0.15, 0.9 * (1 - impP)) : 0.75 + surge * 0.6, 1, 1);

            const sSize = inImplosion ? 0.25 + impP * 0.95 : surge * 0.45;
            blastCore.scale.setScalar(sSize);
            blastCoreMat.opacity = inImplosion ? 0.95 : surge * (inSilence ? 0.35 : 0.6);
            blastHalo.scale.setScalar(sSize * 2.2);
            blastHaloMat.opacity = inImplosion ? 0.75 : surge * 0.35;
            shockRings.forEach((sr) => {
              sr.material.opacity = 0;
            });

            particleMat.opacity = clamp01(t / 0.8) * (inSilence ? 0.65 : 0.95);
            for (let i = 0; i < PARTICLE_COUNT; i++) {
              const ba = seeds[i * 4];
              const br = seeds[i * 4 + 1];
              const by = seeds[i * 4 + 2];
              const spd = seeds[i * 4 + 3];
              if (inImplosion) {
                const pull = Math.pow(1 - impP, 2.2);
                const a = ba + t * spd * 3.8;
                posArr[i * 3] = Math.cos(a) * br * pull;
                posArr[i * 3 + 1] = by * pull;
                posArr[i * 3 + 2] = Math.sin(a) * br * pull;
              } else {
                const rotT = inSilence ? silenceT + (t - silenceT) * 0.08 : t;
                const a = ba + rotT * spd * (0.45 + build * 1.4);
                const r = br * (0.55 + Math.sin(rotT * 0.8 + i) * 0.15);
                posArr[i * 3] = Math.cos(a) * r;
                posArr[i * 3 + 1] = ((by + rotT * spd * 0.65 + 4.5) % 9.0) - 4.5;
                posArr[i * 3 + 2] = Math.sin(a) * r - 0.5;
              }
            }
          } else {
            const dt = t - boomT;
            const ex = easeOutExpo(dt / 1.55);
            blastCore.scale.setScalar(1.2 + ex * 16);
            blastCoreMat.opacity = Math.max(0, 1 - dt * 0.82);
            blastHalo.scale.setScalar(1.8 + ex * 20);
            blastHaloMat.opacity = Math.max(0, 0.92 - dt * 0.48);
            containmentCage.scale.setScalar(0.5 + ex * 9.5);
            containmentCage.rotation.y += 0.03;
            cageMat.opacity = Math.max(0, 0.85 - dt * 0.55);

            const rs = 4 + ex * 15;
            const ro = Math.max(0, 0.8 - dt * 1.1);
            [floorCircle, backHalo, skyCircle, frontRing].forEach((c) => {
              c.scale.setScalar(rs);
              c.material.opacity = ro;
            });
            pillarMat.opacity = Math.max(0, 0.85 - dt * 1.2);
            orbitMat1.opacity = Math.max(0, 0.7 - dt * 1.3);
            orbitMat2.opacity = Math.max(0, 0.7 - dt * 1.3);

            shockRings.forEach((sr, idx) => {
              const rdt = Math.max(0, dt - idx * 0.14);
              sr.scale.setScalar(0.5 + easeOutCubic(rdt / 1.7) * (14 + idx * 4.0));
              sr.material.opacity = Math.max(0, (1 - rdt / 1.65) * 0.98);
            });

            particleMat.opacity = fadeOut * 0.95;
            const drag = 1 - Math.exp(-dt * 1.5);
            const driftT = Math.max(0, dt - 1.0);
            for (let i = 0; i < PARTICLE_COUNT; i++) {
              posArr[i * 3] = burstDirs[i * 3] * drag + Math.sin(t * 1.2 + i) * driftT * 0.22;
              posArr[i * 3 + 1] = burstDirs[i * 3 + 1] * drag + driftT * 0.25;
              posArr[i * 3 + 2] = burstDirs[i * 3 + 2] * drag * 0.75;
            }
          }
        }

        // ═════════════════════════════════════════════════════════════════════
        // MODO B: RIMURU MEGIDDO & ORIGAMI METATRON (ORIGEN EN EL CIELO SUPERIOR -> RAYOS HACIA ABAJO)
        // ═════════════════════════════════════════════════════════════════════
        else if (type === 'rimuru_megiddo' || type === 'dal_metatron') {
          const isMegiddo = type === 'rimuru_megiddo';
          const p = clamp01(t / boomT);
          const fired = t >= boomT;
          const dt = Math.max(0, t - boomT);

          // Sello mágico flotando ALTO en el cielo
          skyCircle.scale.setScalar(easeOutCubic(t / 1.4) * (isVertical ? 5.2 : 6.8));
          skyCircle.material.opacity = clamp01(t / 0.6) * 0.88 * fadeOut;
          skyCircle.rotation.z = t * (fired ? 1.8 : 0.7);

          backHalo.scale.setScalar(easeOutCubic(t / 1.6) * (isMegiddo ? 4.8 : 6.6));
          backHalo.material.opacity = clamp01(t / 0.8) * (isMegiddo ? 0.55 : 0.88) * fadeOut;
          backHalo.rotation.z = -t * 0.65;

          // Gotas de agua / corona flotando en el cielo superior
          skyDroplets.forEach((dr, i) => {
            const appear = clamp01((t - dr.userData.appearAt) / 0.45);
            dr.material.opacity = appear * 0.96 * fadeOut;
            dr.position.y = dr.userData.baseY + Math.sin(t * 3.5 + i) * 0.1;
            const pulse = fired ? 1.25 + Math.sin(t * 18 + i) * 0.25 : 0.6 + appear * 0.55;
            dr.scale.setScalar(pulse);
          });

          // Rayos láser disparando RECTO HACIA ABAJO desde las gotas/corona
          skyLasers.forEach((ls, i) => {
            if (!fired) {
              ls.material.opacity = 0;
              return;
            }
            if (isMegiddo) {
              const ldt = dt - ls.userData.fireOffset;
              if (ldt < 0) {
                ls.material.opacity = 0;
                return;
              }
              const cycle = (ldt % ls.userData.period) / ls.userData.period;
              const pulse = cycle < 0.48 ? Math.sin((cycle / 0.48) * Math.PI) : 0;
              ls.material.opacity = pulse * 0.96 * fadeOut;
              ls.scale.set(0.7 + pulse * 0.75, 1, 1);
            } else {
              // Metatron: descarga masiva sincronizada de pilares dorados celestiales
              const ldt = Math.max(0, dt - ls.userData.fireOffset);
              const grow = easeOutExpo(ldt / 0.32);
              ls.material.opacity = clamp01(ldt / 0.15) * (0.95 - Math.sin(t * 24 + i) * 0.1) * fadeOut;
              ls.scale.set(0.75 + grow * 0.55, 0.2 + grow * 0.95, 1);
            }
          });

          if (fired) {
            shockRings.forEach((sr, idx) => {
              const rdt = Math.max(0, dt - idx * 0.15);
              sr.position.y = -2.2;
              sr.rotation.x = Math.PI * 0.42;
              sr.scale.setScalar(0.5 + easeOutCubic(rdt / 1.5) * (11 + idx * 3.5));
              sr.material.opacity = Math.max(0, (1 - rdt / 1.5) * 0.85);
            });
          } else {
            shockRings.forEach((sr) => {
              sr.material.opacity = 0;
            });
          }

          // Partículas: lluvia de chispas / gotas descendiendo desde lo alto del cielo + impactos en suelo
          particleMat.opacity = clamp01(t / 0.5) * 0.95 * fadeOut;
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            const ba = seeds[i * 4];
            const br = seeds[i * 4 + 1];
            const by = seeds[i * 4 + 2];
            const spd = seeds[i * 4 + 3];
            if (!fired) {
              // Partículas subiendo lentamente hacia el cielo para formar las gotas
              const y = ((by + t * spd * 1.4 + 4.5) % 9.0) - 4.5;
              posArr[i * 3] = Math.cos(ba + t * 0.4) * br * (0.4 + p * 0.5);
              posArr[i * 3 + 1] = y;
              posArr[i * 3 + 2] = Math.sin(ba + t * 0.4) * br * 0.4 - 0.5;
            } else {
              // Lluvia de rayos veloces cayendo DE ARRIBA HACIA ABAJO!
              const fall = ((4.6 - (by + 4.5 + dt * spd * 9.5) % 9.6));
              posArr[i * 3] = ((Math.cos(ba) * br * 1.15) % 6.8);
              posArr[i * 3 + 1] = fall;
              posArr[i * 3 + 2] = Math.sin(ba) * 2.2 - 0.4;
            }
          }
        }

        // ═════════════════════════════════════════════════════════════════════
        // MODO C: RIMURU BEELZEBUTH (AGUJERO NEGRO DEVORADOR — SUCCIÓN CONTINUA)
        // ═════════════════════════════════════════════════════════════════════
        else if (type === 'rimuru_beelzebuth') {
          const consuming = t >= boomT;
          const p = clamp01(t / boomT);
          const dt = Math.max(0, t - boomT);
          const grow = consuming ? 1.1 + easeOutExpo(dt / 1.4) * 1.35 : 0.25 + p * 0.85;

          if (voidCore && voidCoreMat) {
            voidCore.scale.setScalar(grow * (isVertical ? 1.15 : 1.35));
            voidCoreMat.opacity = clamp01(t / 0.8) * 0.94 * fadeOut;
          }
          if (voidRing && voidRingMat) {
            voidRing.scale.setScalar(grow * (1.05 + Math.sin(t * 14) * 0.05));
            voidRing.rotation.z = -t * (consuming ? 4.2 : 1.8);
            voidRing.rotation.x = Math.sin(t * 1.5) * 0.28;
            voidRingMat.opacity = clamp01(t / 0.6) * 0.92 * fadeOut;
          }

          backHalo.scale.setScalar(grow * 4.8);
          backHalo.material.opacity = clamp01(t / 0.7) * 0.92 * fadeOut;
          backHalo.rotation.z = -t * (consuming ? 2.6 : 1.0);

          floorCircle.scale.setScalar(grow * 4.0);
          floorCircle.material.opacity = clamp01(t / 0.8) * 0.65 * fadeOut;
          floorCircle.rotation.z = t * 1.6;

          orbitMat1.opacity = clamp01(t / 0.7) * 0.85 * fadeOut;
          orbitMat2.opacity = clamp01(t / 0.7) * 0.85 * fadeOut;
          orbit1.scale.setScalar(grow * 0.95);
          orbit2.scale.setScalar(grow * 1.12);
          orbit1.rotation.z = t * 3.8;
          orbit2.rotation.z = -t * 4.4;

          if (consuming) {
            // Ondas implosivas (encogen hacia adentro!)
            shockRings.forEach((sr, idx) => {
              const cycle = ((dt + idx * 0.45) % 1.4) / 1.4;
              sr.scale.setScalar(Math.max(0.2, (1 - easeOutCubic(cycle)) * 12));
              sr.material.opacity = Math.sin(cycle * Math.PI) * 0.85 * fadeOut;
            });
          } else {
            shockRings.forEach((sr) => {
              sr.material.opacity = 0;
            });
          }

          // TODAS las 1,600 partículas son SUCCIONADAS violentamente hacia el centro abisal!
          particleMat.opacity = clamp01(t / 0.4) * 0.98 * fadeOut;
          const pullRate = consuming ? 2.2 : 0.75;
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            const ba = seeds[i * 4];
            const br = seeds[i * 4 + 1];
            const by = seeds[i * 4 + 2];
            const spd = seeds[i * 4 + 3];
            const cycle = (t * spd * pullRate * 0.55 + i * 0.009) % 1;
            const inv = Math.pow(1 - cycle, 1.55);
            const a = ba + t * spd * (consuming ? 5.2 : 2.0) + cycle * 6.0;
            posArr[i * 3] = Math.cos(a) * (0.2 + br * inv * 1.25);
            posArr[i * 3 + 1] = by * inv * 1.1;
            posArr[i * 3 + 2] = Math.sin(a) * (0.2 + br * inv * 0.85) - 0.8;
          }
        }

        // ═════════════════════════════════════════════════════════════════════
        // MODO D: HOLLOW PURPLE (Orbe Azul + Orbe Rojo colisionan)
        // ═════════════════════════════════════════════════════════════════════
        else if (type === 'hollow_purple') {
          if (t < boomT) {
            const p = clamp01(t / boomT);
            const sep = (1 - easeOutCubic(p)) * 4.4;
            const orbA = p * Math.PI * 2.5;
            blueOrb.position.set(-Math.cos(orbA) * sep, Math.sin(orbA) * sep * 0.45, 0.6);
            redOrb.position.set(Math.cos(orbA) * sep, -Math.sin(orbA) * sep * 0.45, 0.6);
            blueOrb.scale.setScalar(0.75 + p * 0.65);
            redOrb.scale.setScalar(0.75 + p * 0.65);
            blueOrbMat.opacity = 0.95;
            redOrbMat.opacity = 0.95;

            backHalo.scale.setScalar(easeOutCubic(p) * 6.5);
            backHalo.material.opacity = p * 0.85;
            backHalo.rotation.z = t * 2.6;
            floorCircle.scale.setScalar(easeOutCubic(p) * 5.2);
            floorCircle.material.opacity = p * 0.65;
            floorCircle.rotation.z = -t * 2.0;

            orbitMat1.opacity = p * 0.85;
            orbitMat2.opacity = p * 0.85;
            orbit1.scale.setScalar(1.35 - p * 0.55);
            orbit2.scale.setScalar(1.35 - p * 0.55);
            orbit1.rotation.z = t * 4.2;
            orbit2.rotation.z = -t * 4.6;

            particleMat.opacity = 0.95;
            for (let i = 0; i < PARTICLE_COUNT; i++) {
              const ba = seeds[i * 4];
              const br = seeds[i * 4 + 1];
              const by = seeds[i * 4 + 2];
              const spd = seeds[i * 4 + 3];
              const inv = 1 - ((t * spd * 1.1 + i * 0.01) % 1);
              const targetX = i % 2 === 0 ? blueOrb.position.x : redOrb.position.x;
              const a = ba + t * spd * 3.5;
              posArr[i * 3] = targetX + Math.cos(a) * br * inv * 0.55;
              posArr[i * 3 + 1] = by * inv * 0.65;
              posArr[i * 3 + 2] = Math.sin(a) * br * inv * 0.55;
            }
          } else {
            const dt = t - boomT;
            const ex = easeOutExpo(dt / 1.5);
            blastCore.scale.setScalar(0.9 + ex * 6.5);
            blastCoreMat.color.setHex(0xe9d5ff);
            blastCoreMat.opacity = Math.max(0, 0.95 - dt * 0.22) * fadeOut;
            blastHalo.scale.setScalar(1.5 + ex * 11.5);
            blastHaloMat.color.setHex(0x9333ea);
            blastHaloMat.opacity = Math.max(0, 0.85 - dt * 0.16) * fadeOut;

            beamMat.opacity = Math.max(0, 0.95 - dt * 0.25) * fadeOut;
            horizontalBeam.scale.set(1 + ex * 0.8, 0.9 + ex * 1.1, 1);

            backHalo.scale.setScalar(6.5 + ex * 9);
            backHalo.material.opacity = Math.max(0, 0.75 - dt * 0.45);
            backHalo.rotation.z = t * 1.8;
            floorCircle.material.opacity = Math.max(0, 0.55 - dt * 0.4);
            orbitMat1.opacity = Math.max(0, 0.7 - dt * 0.5);
            orbitMat2.opacity = Math.max(0, 0.7 - dt * 0.5);
            orbit1.scale.setScalar(0.8 + ex * 3.2);
            orbit2.scale.setScalar(0.8 + ex * 3.2);

            shockRings.forEach((sr, idx) => {
              const rdt = Math.max(0, dt - idx * 0.16);
              sr.scale.setScalar(0.7 + easeOutCubic(rdt / 1.8) * (13 + idx * 4));
              sr.material.opacity = Math.max(0, (1 - rdt / 1.8) * 0.95);
            });

            particleMat.opacity = fadeOut * 0.95;
            const drag = 1 - Math.exp(-dt * 1.2);
            for (let i = 0; i < PARTICLE_COUNT; i++) {
              posArr[i * 3] = burstDirs[i * 3] * drag * 1.15;
              posArr[i * 3 + 1] = burstDirs[i * 3 + 1] * drag * 0.95;
              posArr[i * 3 + 2] = burstDirs[i * 3 + 2] * drag * 0.85;
            }
          }
        }

        // ═════════════════════════════════════════════════════════════════════
        // MODO E: ZA WARUDO & KURUMI ZAFKIEL (RELOJ GIGANTE DETRÁS DE RIMURU)
        // ═════════════════════════════════════════════════════════════════════
        else if (type === 'za_warudo' || type === 'dal_zafkiel') {
          const isZafkiel = type === 'dal_zafkiel';
          const frozen = t >= boomT;
          const timeClock = frozen && !isZafkiel ? boomT + (t - boomT) * 0.015 : t;

          backHalo.scale.setScalar(easeOutCubic(t / 1.2) * (isZafkiel ? 8.2 : 7.4));
          backHalo.material.opacity = clamp01(t / 0.5) * 0.95 * fadeOut;
          backHalo.rotation.z = isZafkiel ? -timeClock * 0.65 : timeClock * 1.65;

          floorCircle.scale.setScalar(easeOutCubic(t / 1.2) * 5.8);
          floorCircle.material.opacity = clamp01(t / 0.5) * 0.82 * fadeOut;
          floorCircle.rotation.z = -timeClock * 1.2;

          frontRing.scale.setScalar(easeOutCubic((t - 0.5) / 0.9) * 4.4);
          frontRing.material.opacity = clamp01((t - 0.5) / 0.5) * (isZafkiel ? 0.55 : 0.7) * fadeOut;
          frontRing.rotation.z = timeClock * 2.0;

          if (isZafkiel) {
            // Sombras carmesí surgiendo del suelo en Zafkiel
            shadowPillars.forEach((sp) => {
              const grow = easeOutExpo(clamp01((t - 0.4 - sp.userData.delay) / 1.5));
              sp.scale.set(0.8 + grow * 0.5, 0.25 + grow * 0.95, 1);
              sp.position.y = -3.8 + grow * 2.4;
              sp.material.opacity = grow * 0.55 * fadeOut;
            });
          }

          if (frozen) {
            const dt = t - boomT;
            const ex = easeOutExpo(dt / 1.2);
            shockRings.forEach((sr, idx) => {
              const rdt = Math.max(0, dt - idx * 0.11);
              sr.scale.setScalar(0.5 + easeOutCubic(rdt / 1.35) * (15 + idx * 4));
              sr.material.opacity = Math.max(0, (1 - rdt / 1.35) * 0.95);
            });
            blastHalo.scale.setScalar(1.2 + ex * 18);
            blastHaloMat.opacity = Math.max(0, 0.72 - dt * 0.68);
          }

          particleMat.opacity = clamp01(t / 0.4) * 0.92 * fadeOut;
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            const ba = seeds[i * 4];
            const br = seeds[i * 4 + 1];
            const by = seeds[i * 4 + 2];
            const spd = seeds[i * 4 + 3];
            if (isZafkiel) {
              // Plumas/brasas oscuras ascendiendo desde las sombras inferiores
              const y = ((by + t * spd * 1.9 + 4.5) % 9.0) - 4.5;
              posArr[i * 3] = Math.cos(ba + t * 0.8) * br * 0.8;
              posArr[i * 3 + 1] = y;
              posArr[i * 3 + 2] = Math.sin(ba + t * 0.8) * br * 0.6 - 0.6;
            } else {
              const a = ba + timeClock * spd * 1.5;
              posArr[i * 3] = Math.cos(a) * br * 0.75;
              posArr[i * 3 + 1] = by * 0.85;
              posArr[i * 3 + 2] = Math.sin(a) * br * 0.75 - 0.5;
            }
          }
        }

        // ═════════════════════════════════════════════════════════════════════
        // MODO F: EUGEO (ENHANCE & RELEASE) & YOSHINO (ZADKIEL)
        // ORIGEN CANÓNICO: ESTOCADA EN EL SUELO INFERIOR -> BROTA HACIA ARRIBA!
        // ═════════════════════════════════════════════════════════════════════
        else if (type === 'enhance_armament' || type === 'eugeo_release' || type === 'dal_zadkiel') {
          const isRelease = type === 'eugeo_release';
          const isYoshino = type === 'dal_zadkiel';
          const p = clamp01(t / boomT);
          const fired = t >= boomT;
          const dt = Math.max(0, t - boomT);
          const ex = easeOutExpo(dt / 1.5);

          // Rosa Azul / Sello helado anclado en el SUELO INFERIOR (groundY)
          floorCircle.position.set(0, groundY, 0);
          floorCircle.scale.setScalar(
            easeOutCubic(t / 1.2) * (fired ? (isRelease ? 10.5 : 8.5) + ex * 4.5 : 5.4 + p * 2.4)
          );
          floorCircle.material.opacity = clamp01(t / 0.5) * (fired ? 0.92 : 0.82) * fadeOut;
          floorCircle.rotation.z = t * (fired ? 1.8 : 0.8);

          // Rosa Azul floreciendo verticalmente desde la base hacia atrás de Rimuru
          backHalo.position.set(0, groundY + (fired ? 2.5 : 1.2 + p * 1.2), -1.8);
          backHalo.scale.setScalar(
            easeOutCubic(Math.max(0, t - 0.4) / 1.5) * (fired ? (isRelease ? 9.8 : 7.4) + ex * 3.0 : 4.2 + p * 2.2)
          );
          backHalo.material.opacity = clamp01((t - 0.4) / 0.7) * (fired ? 0.92 : 0.72) * fadeOut;
          backHalo.rotation.z = -t * (fired ? 1.1 : 0.45);

          // Cristales 3D brotando DESDE EL SUELO (groundY) hacia arriba y afuera en abanico!
          crystalMeshes.forEach((cm) => {
            const grow = fired
              ? 1 + ex * (isRelease ? 2.4 : 1.7)
              : easeOutCubic(Math.max(0, t - 0.7 - cm.userData.delay) / Math.max(0.8, boomT - 0.8));
            const r = cm.userData.dist * grow;
            const fa = cm.userData.fanAngle;
            cm.position.set(
              Math.cos(fa) * r * (isVertical ? 0.78 : 1.18),
              groundY + Math.sin(fa) * r * (isVertical ? 1.25 : 0.92),
              -0.4
            );
            cm.scale.set(0.45 + grow * 0.42, 0.95 + grow * (isRelease ? 2.6 : 1.9), 0.45 + grow * 0.42);
            cm.material.opacity = clamp01(grow * 1.15) * 0.92 * fadeOut;
          });

          if (fired) {
            shockRings.forEach((sr, idx) => {
              const rdt = Math.max(0, dt - idx * 0.14);
              sr.position.set(0, groundY + 0.5, 0);
              sr.rotation.x = -Math.PI * 0.38;
              sr.scale.setScalar(0.6 + easeOutCubic(rdt / 1.6) * (13 + idx * 4.2));
              sr.material.opacity = Math.max(0, (1 - rdt / 1.6) * 0.92);
            });
            blastCore.position.set(0, groundY + 0.6, 0);
            blastCore.scale.setScalar(0.8 + ex * 9.5);
            blastCoreMat.opacity = Math.max(0, 0.88 - dt * 0.72);
          } else {
            shockRings.forEach((sr) => {
              sr.material.opacity = 0;
            });
            blastCoreMat.opacity = 0;
          }

          // Partículas: fuente de cristales y nieve brotando DESDE EL PISO hacia el cielo
          particleMat.opacity = clamp01(t / 0.4) * 0.96 * fadeOut;
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            const ba = seeds[i * 4];
            const br = seeds[i * 4 + 1];
            const by = seeds[i * 4 + 2];
            const spd = seeds[i * 4 + 3];
            const riseSpd = fired ? (isYoshino ? 4.8 : 3.8) : 1.8;
            const progress = ((t * spd * riseSpd * 0.28 + (by + 4.5) / 9.0) % 1);
            const spread = (0.35 + progress * (fired ? 1.45 : 0.85)) * br * 0.72;
            const a = ba + t * spd * (fired ? 1.6 : 0.8);
            posArr[i * 3] = Math.cos(a) * spread;
            posArr[i * 3 + 1] = groundY + progress * (isVertical ? 10.5 : 8.2);
            posArr[i * 3 + 2] = Math.sin(a) * spread * 0.65 - 0.4;
          }
        }

        // ═════════════════════════════════════════════════════════════════════
        // MODO G: KIRITO RELEASE RECOLLECTION (ESTRELLAS CAEN DEL CIELO SUPERIOR -> COSMOS)
        // ═════════════════════════════════════════════════════════════════════
        else if (type === 'kirito_release') {
          const fired = t >= boomT;
          const p = clamp01(t / boomT);
          const dt = Math.max(0, t - boomT);
          const ex = easeOutExpo(dt / 1.5);

          // Sello solar-estelar alto en el cielo enviando luz hacia abajo
          skyCircle.scale.setScalar(easeOutCubic(t / 1.5) * (fired ? 9.5 + ex * 5 : 6.4));
          skyCircle.material.opacity = clamp01(t / 0.5) * (fired ? Math.max(0, 0.9 - dt * 0.3) : 0.9) * fadeOut;
          skyCircle.rotation.z = t * 1.1;

          backHalo.scale.setScalar(easeOutCubic(t / 1.6) * (fired ? 8.5 + ex * 7 : 5.4 + p * 2.2));
          backHalo.material.opacity = clamp01(t / 0.6) * 0.9 * fadeOut;
          backHalo.rotation.z = -t * (fired ? 1.8 : 0.9);

          pillarMat.opacity = clamp01(t / 0.8) * (fired ? Math.max(0, 0.95 - dt * 0.35) : 0.55 + p * 0.35) * fadeOut;
          energyPillar.scale.set(fired ? 1.8 + ex * 3.8 : 0.65 + p * 0.5, 1, 1);

          orbitMat1.opacity = clamp01(t / 0.7) * 0.85 * fadeOut;
          orbitMat2.opacity = clamp01(t / 0.7) * 0.85 * fadeOut;
          orbit1.scale.setScalar(fired ? 1.2 + ex * 3.0 : 1.4 - p * 0.5);
          orbit2.scale.setScalar(fired ? 1.2 + ex * 3.4 : 1.4 - p * 0.5);
          orbit1.rotation.z = t * 2.4;
          orbit2.rotation.z = -t * 2.8;

          if (fired) {
            blastCore.scale.setScalar(1.1 + ex * 13);
            blastCoreMat.opacity = Math.max(0, 0.96 - dt * 0.78);
            blastHalo.scale.setScalar(1.8 + ex * 17);
            blastHaloMat.opacity = Math.max(0, 0.86 - dt * 0.45);
            shockRings.forEach((sr, idx) => {
              const rdt = Math.max(0, dt - idx * 0.14);
              sr.scale.setScalar(0.6 + easeOutCubic(rdt / 1.6) * (14 + idx * 4.0));
              sr.material.opacity = Math.max(0, (1 - rdt / 1.6) * 0.96);
            });
          } else {
            blastCore.scale.setScalar(0.25 + p * 1.15);
            blastCoreMat.opacity = p * 0.88;
            shockRings.forEach((sr) => {
              sr.material.opacity = 0;
            });
          }

          particleMat.opacity = clamp01(t / 0.4) * 0.98 * fadeOut;
          const drag = 1 - Math.exp(-dt * 1.4);
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            const ba = seeds[i * 4];
            const br = seeds[i * 4 + 1];
            const by = seeds[i * 4 + 2];
            const spd = seeds[i * 4 + 3];
            if (!fired) {
              // Estrellas doradas descendiendo DESDE EL CIELO SUPERIOR hacia el centro!
              const prog = (t * spd * 0.48 + (by + 4.5) / 9.0) % 1;
              const inv = 1 - prog;
              const a = ba + t * spd * 1.8;
              posArr[i * 3] = Math.cos(a) * br * inv * 0.95;
              posArr[i * 3 + 1] = skyY * inv + 0.1 * prog;
              posArr[i * 3 + 2] = Math.sin(a) * br * inv * 0.7 - 0.5;
            } else {
              // Cielo nocturno estrellado explotando radialmente
              posArr[i * 3] = burstDirs[i * 3] * drag * 1.05;
              posArr[i * 3 + 1] = burstDirs[i * 3 + 1] * drag * 0.95;
              posArr[i * 3 + 2] = burstDirs[i * 3 + 2] * drag * 0.75;
            }
          }
        }

        // ═════════════════════════════════════════════════════════════════════
        // MODO H: YAMAI TWINS — RAPHAEL (HURACÁN GEMELO DESDE IZQUIERDA Y DERECHA)
        // ═════════════════════════════════════════════════════════════════════
        else if (type === 'dal_raphael') {
          const fired = t >= boomT;
          const p = clamp01(t / boomT);
          const dt = Math.max(0, t - boomT);
          const ex = easeOutExpo(dt / 1.4);

          backHalo.scale.setScalar(easeOutCubic(t / 1.2) * (fired ? 8.4 + ex * 4 : 6.2));
          backHalo.material.opacity = clamp01(t / 0.5) * 0.88 * fadeOut;
          backHalo.rotation.z = t * (fired ? 5.2 : 2.8);

          floorCircle.scale.setScalar(easeOutCubic(t / 1.2) * 5.8);
          floorCircle.material.opacity = clamp01(t / 0.5) * 0.72 * fadeOut;
          floorCircle.rotation.z = -t * 3.5;

          if (fired) {
            beamMat.opacity = Math.max(0, 0.92 - dt * 0.28) * fadeOut;
            horizontalBeam.scale.set(1.1 + ex * 0.6, 0.95 + Math.sin(t * 42) * 0.14, 1);
            shockRings.forEach((sr, idx) => {
              const rdt = Math.max(0, dt - idx * 0.13);
              sr.scale.setScalar(0.6 + easeOutCubic(rdt / 1.5) * (13 + idx * 3.8));
              sr.material.opacity = Math.max(0, (1 - rdt / 1.5) * 0.94);
            });
          } else {
            shockRings.forEach((sr) => {
              sr.material.opacity = 0;
            });
          }

          particleMat.opacity = clamp01(t / 0.35) * 0.96 * fadeOut;
          const vortexSep = fired ? Math.max(0, (1 - ex) * 2.5) : (1 - p * 0.55) * (isVertical ? 2.4 : 4.2);
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            const ba = seeds[i * 4];
            const br = seeds[i * 4 + 1];
            const by = seeds[i * 4 + 2];
            const spd = seeds[i * 4 + 3];
            const side = i % 2 === 0 ? -1 : 1;
            const a = ba + t * spd * (fired ? 6.4 : 4.2) * side;
            const r = (0.35 + (br / 8.5) * 2.2) * (fired ? 1.3 + ex * 1.4 : 1.0);
            posArr[i * 3] = side * vortexSep + Math.cos(a) * r;
            posArr[i * 3 + 1] = ((by + t * spd * 2.2 + 4.5) % 9.0) - 4.5;
            posArr[i * 3 + 2] = Math.sin(a) * r * 0.7 - 0.5;
          }
        }

        // ═════════════════════════════════════════════════════════════════════
        // MODO H2: OVERLORD FALLEN DOWN & AOT TITAN (ORIGEN EN EL CIELO SUPERIOR -> PILAR COLOSAL)
        // ═════════════════════════════════════════════════════════════════════
        else if (type === 'overlord_fallen_down' || type === 'aot_titan') {
          const isFallen = type === 'overlord_fallen_down';
          const fired = t >= boomT;
          const p = clamp01(t / boomT);
          const dt = Math.max(0, t - boomT);
          const ex = easeOutExpo(dt / 1.4);

          // Sello Super-Tier / Rayo formándose ALTO en el cielo
          skyCircle.scale.setScalar(
            easeOutCubic(t / 1.3) * (fired ? (isFallen ? 10.5 : 8.2) + ex * 4 : (isFallen ? 7.8 : 5.4))
          );
          skyCircle.material.opacity = clamp01(t / 0.45) * 0.95 * fadeOut;
          skyCircle.rotation.z = t * (fired ? 2.4 : 1.0);

          floorCircle.position.set(0, groundY, 0);
          floorCircle.scale.setScalar(
            easeOutCubic(t / 1.4) * (fired ? 9.2 + ex * 5 : 4.2 + p * 2.2)
          );
          floorCircle.material.opacity = clamp01(t / 0.6) * (fired ? 0.92 : 0.65) * fadeOut;
          floorCircle.rotation.z = -t * 1.4;

          if (fired) {
            // Pilar celestial / relámpago titán cayendo RECTO DEL CIELO AL SUELO!
            pillarMat.opacity = Math.max(0, 0.98 - dt * (isFallen ? 0.16 : 0.34)) * fadeOut;
            energyPillar.scale.set((isFallen ? 2.6 : 1.8) + ex * (isFallen ? 3.8 : 2.6), 1, 1);

            blastCore.scale.setScalar(1.2 + ex * 11.5);
            blastCoreMat.opacity = Math.max(0, 0.96 - dt * 0.65);
            blastHalo.scale.setScalar(1.8 + ex * 16);
            blastHaloMat.opacity = Math.max(0, 0.85 - dt * 0.4);

            shockRings.forEach((sr, idx) => {
              const rdt = Math.max(0, dt - idx * 0.15);
              sr.position.set(0, isFallen ? groundY + 0.5 : 0, 0);
              sr.rotation.x = isFallen ? -Math.PI * 0.42 : 0.15;
              sr.scale.setScalar(0.6 + easeOutCubic(rdt / 1.55) * (15 + idx * 4.5));
              sr.material.opacity = Math.max(0, (1 - rdt / 1.55) * 0.96);
            });
          } else {
            pillarMat.opacity = clamp01((t - 0.5) / 1.2) * (isFallen ? 0.42 : 0.25);
            energyPillar.scale.set(0.35 + p * 0.45, 1, 1);
            shockRings.forEach((sr) => {
              sr.material.opacity = 0;
            });
          }

          particleMat.opacity = clamp01(t / 0.4) * 0.96 * fadeOut;
          const drag = 1 - Math.exp(-dt * 1.35);
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            const ba = seeds[i * 4];
            const br = seeds[i * 4 + 1];
            const by = seeds[i * 4 + 2];
            const spd = seeds[i * 4 + 3];
            if (!fired) {
              // Descendiendo desde el sello celestial hacia el centro
              const fall = skyY - ((by + 4.5 + t * spd * 3.8) % 8.5);
              posArr[i * 3] = Math.cos(ba + t * 1.2) * br * 0.65;
              posArr[i * 3 + 1] = fall;
              posArr[i * 3 + 2] = Math.sin(ba + t * 1.2) * br * 0.45 - 0.5;
            } else {
              posArr[i * 3] = burstDirs[i * 3] * drag * 1.05;
              posArr[i * 3 + 1] = burstDirs[i * 3 + 1] * drag * 0.85 + dt * 0.55;
              posArr[i * 3 + 2] = burstDirs[i * 3 + 2] * drag * 0.7;
            }
          }
        }

        // ═════════════════════════════════════════════════════════════════════
        // MODO I: RESTO DE PODERES (Megumin, Kirito Enhance, Tohka, Kotori, Mukuro, Natsumi,
        // Mio, Saber Excalibur, Pain Shinra Tensei, Luffy Gear 5, Shrine, Bankai, Thunderclap, Arise, Kame)
        // ═════════════════════════════════════════════════════════════════════
        else {
          const isKiritoEnhance = type === 'kirito_enhance';
          const isCamael = type === 'dal_camael';
          const isMio = type === 'dal_ain_soph_aur';
          const isTohka = type === 'dal_sandalphon';
          const isMegumin = type === 'explosion' || type === 'megumin_full';
          const isExcalibur = type === 'fate_excalibur';
          const isShinra = type === 'naruto_shinra_tensei';
          const isGear5 = type === 'onepiece_gear5';

          if (t < boomT) {
            const p = clamp01(t / boomT);
            const climax = clamp01((t - boomT * 0.55) / (boomT * 0.45));

            floorCircle.scale.setScalar(
              easeOutCubic(t / Math.min(2.4, boomT * 0.55)) * (5.2 + climax * 2.0)
            );
            floorCircle.material.opacity = clamp01(t / 0.6) * (0.76 + climax * 0.24);
            floorCircle.rotation.z = t * (0.65 + climax * 2.1);

            backHalo.scale.setScalar(
              easeOutCubic((t - 0.35) / Math.min(2.6, boomT * 0.6)) *
                ((isMio ? 7.4 : 5.8) + climax * 2.4)
            );
            backHalo.material.opacity = clamp01((t - 0.35) / 0.7) * (0.72 + climax * 0.28);
            backHalo.rotation.z = -t * (isMio ? 0.32 : 0.5 + climax * 1.8);

            if (isMegumin || type === 'bankai' || isMio || type === 'dal_michael') {
              skyCircle.scale.setScalar(easeOutCubic((t - 0.8) / 1.8) * (4.8 + climax * 1.9));
              skyCircle.material.opacity = clamp01((t - 0.8) / 0.7) * 0.8;
              skyCircle.rotation.z = t * (0.9 + climax * 2.2);
            }
            if (isMegumin || type === 'kamehameha' || type === 'thunderclap' || type === 'dal_haniel' || type === 'dal_michael') {
              frontRing.scale.setScalar(easeOutExpo((t - boomT * 0.4) / 1.0) * 4.1);
              frontRing.material.opacity = clamp01((t - boomT * 0.4) / 0.45) * 0.84;
              frontRing.rotation.z = -t * 2.6;
            }

            pillarMat.opacity = clamp01((t - 0.5) / 1.2) * (0.28 + climax * 0.52);
            energyPillar.scale.set(0.7 + climax * 0.9 + Math.sin(t * 22) * 0.05, 1, 1);

            orbitMat1.opacity = clamp01((t - 0.6) / 0.9) * 0.78;
            orbitMat2.opacity = clamp01((t - 0.9) / 0.9) * 0.78;
            orbit1.rotation.z = t * (1.8 + climax * 3.2);
            orbit2.rotation.z = -t * (2.1 + climax * 3.4);
            orbit1.scale.setScalar(1.18 - climax * 0.42);
            orbit2.scale.setScalar(1.18 - climax * 0.42);

            const orbBuild = type === 'kamehameha' || isCamael ? p : climax;
            blastCore.scale.setScalar(
              0.18 + orbBuild * (type === 'kamehameha' || isCamael ? 1.8 : 1.35) + Math.sin(t * 36) * 0.08 * orbBuild
            );
            blastCoreMat.opacity = orbBuild * 0.88;
            blastHalo.scale.setScalar(0.35 + orbBuild * 2.5);
            blastHaloMat.opacity = orbBuild * 0.5;

            // Trono cristalino de Tohka creciendo detrás
            if (isTohka) {
              crystalMeshes.forEach((cm) => {
                const grow = easeOutCubic(p);
                cm.position.set(cm.userData.spreadX * 0.42, -2.5 + grow * 3.2, -1.6);
                cm.scale.set(0.45, 1.4 + grow * 2.4, 0.45);
                cm.material.opacity = grow * 0.82;
              });
            }

            particleMat.opacity = clamp01(t / 0.5) * 0.95;
            for (let i = 0; i < PARTICLE_COUNT; i++) {
              const ba = seeds[i * 4];
              const br = seeds[i * 4 + 1];
              const by = seeds[i * 4 + 2];
              const spd = seeds[i * 4 + 3];

              if (type === 'arise' || isCamael || isExcalibur) {
                // Arise/Camael/Excalibur: partículas ascendiendo con fuerza desde el suelo hacia el cielo!
                const a = ba + t * spd * (isCamael || isExcalibur ? 1.6 : 0.8);
                const y = ((by + t * spd * (isExcalibur ? 3.8 : 2.6) + 4.5) % 9.0) - 4.5;
                posArr[i * 3] = Math.cos(a) * br * (isExcalibur ? 0.65 : 0.85);
                posArr[i * 3 + 1] = y;
                posArr[i * 3 + 2] = Math.sin(a) * br * 0.7 - 0.5;
              } else if (isGear5) {
                // Gear 5: nubes blancas rebotando al ritmo de los Tambores de la Liberación!
                const drumPulse = 1 + Math.sin(t * 9.5) * 0.14;
                const a = ba + t * spd * 1.4;
                const r = (1.6 + br * 0.75) * drumPulse;
                posArr[i * 3] = Math.cos(a) * r;
                posArr[i * 3 + 1] = by * 0.8 + Math.abs(Math.sin(t * 4.8 + i)) * 0.65;
                posArr[i * 3 + 2] = Math.sin(a) * r * 0.65 - 0.5;
              } else if (isKiritoEnhance || isShinra) {
                // Kirito / Pain Shinra Tensei: compresión gravitacional hacia el centro antes del estallido!
                const cycle = (t * spd * 0.85 + i * 0.011) % 1;
                const inv = Math.pow(1 - cycle, 1.6);
                const a = ba + t * spd * 2.2;
                posArr[i * 3] = Math.cos(a) * br * inv;
                posArr[i * 3 + 1] = (by * inv) - (isKiritoEnhance ? 0.4 * (1 - inv) : 0);
                posArr[i * 3 + 2] = Math.sin(a) * br * inv - 0.4;
              } else if (isMio) {
                // Mio Ain Soph Aur: pétalos de luz divina expandiéndose serenamente
                const a = ba + t * spd * 0.55;
                const r = 1.2 + br * (0.45 + p * 0.55);
                posArr[i * 3] = Math.cos(a) * r;
                posArr[i * 3 + 1] = by * 0.85 + Math.sin(t * 1.4 + i) * 0.35;
                posArr[i * 3 + 2] = Math.sin(a) * r * 0.65 - 0.6;
              } else {
                const cycle = (t * spd * (0.5 + p * 1.15) + i * 0.013) % 1;
                const inv = 1 - cycle;
                const r = br * (0.18 + inv * 0.95) * (1 - climax * 0.52);
                const a = ba + t * spd * (1.2 + climax * 3.2) + cycle * 4.2;
                posArr[i * 3] = Math.cos(a) * r;
                posArr[i * 3 + 1] = by * inv * (1 - climax * 0.48) + Math.sin(t * 3 + i) * 0.14;
                posArr[i * 3 + 2] = Math.sin(a) * r - 0.5;
              }
            }

            shockRings.forEach((sr) => {
              sr.material.opacity = 0;
            });
          } else {
            // ¡DETONACIÓN / LIBERACIÓN DEL PODER! (t >= boomT)
            const dt = t - boomT;
            const ex = easeOutExpo(dt / 1.45);

            const sScale = (isMio ? 9.2 : 7.2) + ex * 11;
            const sOp = Math.max(0, 0.88 - dt * (type === 'bankai' || isMio ? 0.28 : 0.92)) * fadeOut;
            [floorCircle, backHalo, skyCircle, frontRing].forEach((c, idx) => {
              c.scale.setScalar(sScale);
              c.material.opacity = sOp;
              c.rotation.z += (idx % 2 === 0 ? 1 : -1) * (isMio ? 0.015 : 0.05);
            });

            pillarMat.opacity = Math.max(0, (isExcalibur ? 0.98 : 0.88) - dt * (isExcalibur ? 0.18 : 0.65)) * fadeOut;
            energyPillar.scale.set((isExcalibur ? 2.6 : 2.0) + ex * (isExcalibur ? 5.2 : 4.4), 1, 1);
            orbitMat1.opacity = Math.max(0, 0.65 - dt * 1.2);
            orbitMat2.opacity = Math.max(0, 0.65 - dt * 1.2);

            if (type === 'kamehameha' || isCamael) {
              beamMat.opacity = Math.max(0, 0.98 - dt * 0.24) * fadeOut;
              horizontalBeam.scale.set(1.2 + ex * 0.5, 1.3 + Math.sin(t * 45) * 0.15, 1);
            }

            if (isTohka) {
              crystalMeshes.forEach((cm) => {
                cm.position.set(cm.userData.spreadX * (0.48 + ex * 0.35), -1.4 + ex * 2.6, -1.3);
                cm.scale.set(0.65 + ex * 0.4, 3.2 + ex * 2.5, 0.65 + ex * 0.4);
                cm.material.opacity = Math.max(0, 0.92 - dt * 0.25) * fadeOut;
              });
            }

            // Pilares de sombra erupcionan desde abajo en ARISE y KIRITO ENHANCE!
            shadowPillars.forEach((sp) => {
              const sdt = Math.max(0, dt - sp.userData.delay);
              const grow = easeOutExpo(sdt / 0.85);
              sp.scale.set(1 + grow * 0.65, 0.2 + grow * 1.5, 1);
              sp.position.y = -3.5 + grow * 4.2;
              sp.material.opacity = Math.max(0, 0.92 - sdt * 0.26) * fadeOut;
            });

            blastCore.scale.setScalar(1.4 + ex * 13.5);
            blastCoreMat.opacity = Math.max(0, 0.96 - dt * 0.85);
            blastHalo.scale.setScalar(2.0 + ex * 17.5);
            blastHaloMat.opacity = Math.max(0, 0.82 - dt * 0.5);

            shockRings.forEach((sr, idx) => {
              const rdt = Math.max(0, dt - idx * 0.13);
              sr.scale.setScalar(0.6 + easeOutCubic(rdt / 1.55) * (13 + idx * 3.6));
              sr.material.opacity = Math.max(0, (1 - rdt / 1.55) * 0.95);
            });

            particleMat.opacity = fadeOut * 0.95;
            const drag = 1 - Math.exp(-dt * 1.55);
            const driftT = Math.max(0, dt - 0.9);
            for (let i = 0; i < PARTICLE_COUNT; i++) {
              if (type === 'bankai') {
                const ba = seeds[i * 4];
                const br = seeds[i * 4 + 1];
                const by = seeds[i * 4 + 2];
                const spd = seeds[i * 4 + 3];
                const a = ba + t * spd * 2.2;
                const r = 1.6 + br * 0.82;
                posArr[i * 3] = Math.cos(a) * r;
                posArr[i * 3 + 1] = by * 0.95 + Math.sin(t * 2.4 + i) * 0.45;
                posArr[i * 3 + 2] = Math.sin(a) * r * 0.7;
              } else if (type === 'arise' || isKiritoEnhance) {
                const ba = seeds[i * 4];
                const br = seeds[i * 4 + 1];
                const by = seeds[i * 4 + 2];
                const spd = seeds[i * 4 + 3];
                const a = ba + t * spd * 0.8;
                const y = ((by + dt * spd * 5.2 + 5) % 10) - 5;
                posArr[i * 3] = Math.cos(a) * br * 0.95;
                posArr[i * 3 + 1] = y;
                posArr[i * 3 + 2] = Math.sin(a) * br * 0.6;
              } else {
                posArr[i * 3] = burstDirs[i * 3] * drag * 0.95 + Math.sin(t * 1.5 + i) * driftT * 0.25;
                posArr[i * 3 + 1] = burstDirs[i * 3 + 1] * drag * 0.95 - driftT * 0.35;
                posArr[i * 3 + 2] = burstDirs[i * 3 + 2] * drag * 0.7;
              }
            }
          }
        }

        // Cortes luminosos sincronizados
        slashMeshes.forEach((sm) => {
          const sdt = t - sm.userData.triggerAt;
          if (sdt >= 0 && sdt < 0.5) {
            const p = sdt / 0.5;
            sm.material.opacity = Math.sin(p * Math.PI) * 0.98;
            sm.scale.set(0.3 + easeOutExpo(p) * 1.35, 1.4 - p * 0.85, 1);
          } else {
            sm.material.opacity = 0;
          }
        });

        particleGeo.attributes.position.needsUpdate = true;
        renderer.render(scene, camera);
      };

      animate();

      cleanupFn = () => {
        if (rafId) cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        disposables.forEach((d) => {
          if (d && typeof d.dispose === 'function') d.dispose();
        });
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } else {
      // Fallback Canvas 2D limpio si WebGL no estuviera disponible
      const canvas = document.createElement('canvas');
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      container.innerHTML = '';
      container.appendChild(canvas);

      const ctx = canvas.getContext('2d');
      const circleImg = createCircleCanvas(type, 'primary');
      const paletteHex = getPaletteForType(type);

      const syncCanvasSize = () => {
        const s = getSize();
        canvas.width = s.width;
        canvas.height = s.height;
      };
      syncCanvasSize();
      const resizeObserver = new ResizeObserver(syncCanvasSize);
      resizeObserver.observe(container);

      const animate2D = () => {
        rafId = requestAnimationFrame(animate2D);
        const t = elapsedRef?.current ?? 0;
        const w = canvas.width;
        const h = canvas.height;
        const minDim = Math.min(w, h);
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (t < boomT) {
          const p = clamp01(t / boomT);
          const sz = minDim * (0.45 + easeOutCubic(p) * 0.42);
          ctx.translate(w / 2, h / 2);
          ctx.rotate(t * 1.4);
          ctx.globalAlpha = clamp01(t / 0.6) * 0.9;
          ctx.drawImage(circleImg, -sz / 2, -sz / 2, sz, sz);
        } else {
          const dt = t - boomT;
          const fade = Math.max(0, 1 - dt / 2.5);
          ctx.strokeStyle = paletteHex[2];
          ctx.lineWidth = 16 * fade;
          ctx.globalAlpha = fade;
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, easeOutExpo(dt / 1.3) * Math.max(w, h) * 0.85, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      };
      animate2D();
      cleanupFn = () => {
        if (rafId) cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        if (canvas.parentNode === container) container.removeChild(canvas);
      };
    }

    return () => {
      if (cleanupFn) cleanupFn();
    };
  }, [type, elapsedRef, isVertical, boomT, durationSec]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ background: 'transparent' }}
    />
  );
};
