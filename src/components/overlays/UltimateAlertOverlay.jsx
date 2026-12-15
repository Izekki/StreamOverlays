import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RimuruMascot } from '../base/RimuruMascot';
import { AnimeUltimateVfx } from './AnimeUltimateVfx';
import { ANIME_POWER_MAP } from '../../config/animePowers';

function playFallbackUltimateSynth(boomT = 3.0, volume = 0.85) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(Math.max(0.05, volume * 0.4), now);
    master.connect(ctx.destination);

    const boomAt = now + Math.max(0.4, boomT);
    const sub = ctx.createOscillator();
    const gain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(120, boomAt);
    sub.frequency.exponentialRampToValueAtTime(26, boomAt + 2.0);
    gain.gain.setValueAtTime(0.9, boomAt);
    gain.gain.exponentialRampToValueAtTime(0.001, boomAt + 2.4);
    sub.connect(gain);
    gain.connect(master);
    sub.start(boomAt);
    sub.stop(boomAt + 2.5);
  } catch {
    // Silencioso si el navegador bloquea audio
  }
}

function getSavedRimuruPalette() {
  try {
    return localStorage.getItem('rolero_rimuru_palette') || 'branding';
  } catch {
    return 'branding';
  }
}

// Temas visuales (viñeta, glow de Rimuru, tipografía, tarjeta de evento y destello) por poder
const BASE_EXPLOSION_THEME = {
  vignette: 'radial-gradient(circle at 50% 50%, rgba(251,146,60,0.08) 0%, rgba(153,27,27,0.34) 55%, rgba(24,8,20,0.72) 100%)',
  speedLines: 'repeating-conic-gradient(from 0deg, rgba(253,224,71,0.22) 0deg 2deg, transparent 2deg 11deg)',
  haloBg: 'radial-gradient(circle, rgba(254,240,138,0.85) 0%, rgba(249,115,22,0.55) 45%, transparent 75%)',
  rimuruGlow: 'drop-shadow(0 0 28px rgba(254,240,138,0.95)) drop-shadow(0 0 55px rgba(239,68,68,0.85))',
  titleGrad: 'linear-gradient(180deg, #FFFBEB 0%, #FDE047 38%, #FB923C 72%, #DC2626 100%)',
  titleFilter: 'drop-shadow(0 0 24px rgba(251,146,60,1)) drop-shadow(0 6px 0px rgba(124,45,18,0.95)) drop-shadow(0 14px 36px rgba(0,0,0,0.85))',
  flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FEF08A 26%, #FB923C 58%, #DC2626 100%)',
  cardBg: 'linear-gradient(135deg, rgba(45,10,18,0.90) 0%, rgba(124,45,18,0.86) 55%, rgba(69,10,10,0.92) 100%)',
  cardBorder: 'rgba(253,224,71,0.85)',
  cardShadow: '0 0 40px rgba(249,115,22,0.65), inset 0 0 25px rgba(253,224,71,0.2)',
  badgeText: 'text-amber-300',
  subText: 'text-amber-100/95',
};

const BASE_ICE_THEME = {
  vignette: 'radial-gradient(circle at 50% 50%, rgba(125,211,252,0.10) 0%, rgba(12,74,110,0.44) 58%, rgba(8,28,54,0.82) 100%)',
  speedLines: 'repeating-conic-gradient(from 0deg, rgba(186,230,253,0.22) 0deg 2deg, transparent 2deg 12deg)',
  haloBg: 'radial-gradient(circle, rgba(240,249,255,0.88) 0%, rgba(56,189,248,0.58) 45%, transparent 78%)',
  rimuruGlow: 'drop-shadow(0 0 28px rgba(224,242,254,0.95)) drop-shadow(0 0 54px rgba(14,165,233,0.9))',
  titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 40%, #38BDF8 78%, #0284C7 100%)',
  titleFilter: 'drop-shadow(0 0 26px rgba(56,189,248,1)) drop-shadow(0 5px 0px rgba(7,89,133,0.95))',
  flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #E0F2FE 30%, #38BDF8 68%, #0369A1 100%)',
  cardBg: 'linear-gradient(135deg, rgba(8,28,54,0.90) 0%, rgba(12,74,110,0.86) 55%, rgba(7,52,85,0.92) 100%)',
  cardBorder: 'rgba(125,211,252,0.92)',
  cardShadow: '0 0 42px rgba(56,189,248,0.7), inset 0 0 24px rgba(224,242,254,0.22)',
  badgeText: 'text-sky-200',
  subText: 'text-sky-100/95',
};

const BASE_DIVINE_GOLD_THEME = {
  vignette: 'radial-gradient(circle at 50% 50%, rgba(254,240,138,0.16) 0%, rgba(146,64,14,0.36) 56%, rgba(24,16,6,0.72) 100%)',
  speedLines: 'repeating-conic-gradient(from 0deg, rgba(254,249,195,0.28) 0deg 2deg, transparent 2deg 11deg)',
  haloBg: 'radial-gradient(circle, rgba(255,255,255,0.94) 0%, rgba(253,224,71,0.72) 45%, transparent 78%)',
  rimuruGlow: 'drop-shadow(0 0 32px rgba(255,255,255,1)) drop-shadow(0 0 60px rgba(251,191,36,0.95))',
  titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #FEFCE8 42%, #FDE047 76%, #D97706 100%)',
  titleFilter: 'drop-shadow(0 0 28px rgba(253,224,71,1)) drop-shadow(0 5px 0px rgba(120,53,15,0.95))',
  flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FEF9C3 42%, #FBBF24 78%, #B45309 100%)',
  cardBg: 'linear-gradient(135deg, rgba(40,26,8,0.90) 0%, rgba(120,53,15,0.86) 55%, rgba(56,36,10,0.92) 100%)',
  cardBorder: 'rgba(254,240,138,0.96)',
  cardShadow: '0 0 48px rgba(251,191,36,0.8), inset 0 0 28px rgba(255,255,255,0.28)',
  badgeText: 'text-amber-200',
  subText: 'text-amber-50/95',
};

const POWER_THEMES = {
  explosion: BASE_EXPLOSION_THEME,
  megumin_full: BASE_EXPLOSION_THEME,
  dal_camael: {
    ...BASE_EXPLOSION_THEME,
    vignette: 'radial-gradient(circle at 50% 50%, rgba(239,68,68,0.14) 0%, rgba(127,29,29,0.5) 54%, rgba(22,4,8,0.82) 100%)',
    badgeText: 'text-red-200',
  },
  atomic: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(124,58,237,0.16) 0%, rgba(46,16,101,0.58) 54%, rgba(9,4,24,0.88) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(168,85,247,0.24) 0deg 1.5deg, transparent 1.5deg 12deg)',
    haloBg: 'radial-gradient(circle, rgba(255,255,255,0.78) 0%, rgba(168,85,247,0.68) 42%, rgba(56,189,248,0.28) 70%, transparent 80%)',
    rimuruGlow: 'drop-shadow(0 0 26px rgba(255,255,255,0.95)) drop-shadow(0 0 56px rgba(168,85,247,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #F3E8FF 52%, #C084FC 100%)',
    titleFilter: 'drop-shadow(0 0 28px rgba(168,85,247,1)) drop-shadow(0 0 60px rgba(56,189,248,0.9))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #E9D5FF 24%, #A855F7 56%, #581C87 92%, #1E0B4B 100%)',
    cardBg: 'linear-gradient(135deg, rgba(15,6,36,0.90) 0%, rgba(59,7,100,0.86) 55%, rgba(17,24,60,0.90) 100%)',
    cardBorder: 'rgba(216,180,254,0.9)',
    cardShadow: '0 0 45px rgba(168,85,247,0.75), inset 0 0 26px rgba(56,189,248,0.2)',
    badgeText: 'text-purple-200',
    subText: 'text-purple-100/95',
  },
  enhance_armament: BASE_ICE_THEME,
  eugeo_release: BASE_ICE_THEME,
  dal_zadkiel: BASE_ICE_THEME,
  kirito_enhance: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(79,70,229,0.16) 0%, rgba(17,24,39,0.72) 52%, rgba(3,4,12,0.94) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(129,140,248,0.24) 0deg 1.5deg, transparent 1.5deg 11deg)',
    haloBg: 'radial-gradient(circle, rgba(224,231,255,0.72) 0%, rgba(79,70,229,0.65) 44%, transparent 78%)',
    rimuruGlow: 'drop-shadow(0 0 26px rgba(199,210,254,0.95)) drop-shadow(0 0 56px rgba(79,70,229,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #C7D2FE 44%, #818CF8 74%, #312E81 100%)',
    titleFilter: 'drop-shadow(0 0 28px rgba(99,102,241,1)) drop-shadow(0 6px 0px rgba(15,23,42,0.98))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #C7D2FE 26%, #4F46E5 62%, #09090B 100%)',
    cardBg: 'linear-gradient(135deg, rgba(9,9,18,0.94) 0%, rgba(30,27,75,0.90) 55%, rgba(17,12,42,0.94) 100%)',
    cardBorder: 'rgba(165,180,252,0.92)',
    cardShadow: '0 0 46px rgba(99,102,241,0.75), inset 0 0 24px rgba(124,58,237,0.26)',
    badgeText: 'text-indigo-200',
    subText: 'text-indigo-100/95',
  },
  kirito_release: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(251,191,36,0.12) 0%, rgba(30,27,75,0.62) 52%, rgba(4,6,22,0.92) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(253,224,71,0.24) 0deg 1.5deg, transparent 1.5deg 11deg)',
    haloBg: 'radial-gradient(circle, rgba(254,249,195,0.88) 0%, rgba(99,102,241,0.65) 45%, transparent 78%)',
    rimuruGlow: 'drop-shadow(0 0 28px rgba(254,240,138,0.98)) drop-shadow(0 0 58px rgba(99,102,241,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #FEF08A 42%, #818CF8 76%, #312E81 100%)',
    titleFilter: 'drop-shadow(0 0 28px rgba(251,191,36,1)) drop-shadow(0 6px 0px rgba(15,23,42,0.96))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FEF08A 28%, #6366F1 64%, #09091A 100%)',
    cardBg: 'linear-gradient(135deg, rgba(10,12,34,0.94) 0%, rgba(49,46,129,0.90) 55%, rgba(30,20,64,0.94) 100%)',
    cardBorder: 'rgba(253,224,71,0.94)',
    cardShadow: '0 0 48px rgba(251,191,36,0.72), inset 0 0 24px rgba(99,102,241,0.28)',
    badgeText: 'text-amber-200',
    subText: 'text-indigo-100/95',
  },
  rimuru_megiddo: {
    vignette: 'radial-gradient(circle at 50% 20%, rgba(56,189,248,0.16) 0%, rgba(124,45,18,0.44) 55%, rgba(12,18,34,0.86) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(251,146,60,0.26) 0deg 1.5deg, transparent 1.5deg 11deg)',
    haloBg: 'radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(251,146,60,0.68) 44%, rgba(56,189,248,0.34) 72%, transparent 82%)',
    rimuruGlow: 'drop-shadow(0 0 28px rgba(254,240,138,1)) drop-shadow(0 0 58px rgba(234,88,12,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #FEF08A 38%, #FB923C 72%, #0284C7 100%)',
    titleFilter: 'drop-shadow(0 0 28px rgba(251,146,60,1)) drop-shadow(0 6px 0px rgba(124,45,18,0.98))',
    flashBg: 'radial-gradient(circle at 50% 25%, #FFFFFF 0%, #FEF08A 30%, #FB923C 64%, #0369A1 100%)',
    cardBg: 'linear-gradient(135deg, rgba(12,24,48,0.92) 0%, rgba(124,45,18,0.88) 55%, rgba(15,34,62,0.92) 100%)',
    cardBorder: 'rgba(253,186,116,0.94)',
    cardShadow: '0 0 46px rgba(234,88,12,0.78), inset 0 0 26px rgba(56,189,248,0.24)',
    badgeText: 'text-amber-200',
    subText: 'text-sky-100/95',
  },
  rimuru_beelzebuth: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(5,1,12,0.65) 0%, rgba(76,29,149,0.58) 45%, rgba(10,2,18,0.95) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(192,132,252,0.26) 0deg 1.5deg, transparent 1.5deg 10deg)',
    haloBg: 'radial-gradient(circle, rgba(10,2,18,0.95) 0%, rgba(147,51,234,0.72) 48%, rgba(190,18,60,0.4) 72%, transparent 82%)',
    rimuruGlow: 'drop-shadow(0 0 28px rgba(240,171,252,1)) drop-shadow(0 0 60px rgba(147,51,234,0.98))',
    titleGrad: 'linear-gradient(180deg, #FDF4FF 0%, #E879F9 40%, #9333EA 74%, #BE123C 100%)',
    titleFilter: 'drop-shadow(0 0 30px rgba(168,85,247,1)) drop-shadow(0 6px 0px rgba(30,5,54,0.98))',
    flashBg: 'radial-gradient(circle at 50% 50%, #F5D0FE 0%, #7E22CE 38%, #4C0519 72%, #05010A 100%)',
    cardBg: 'linear-gradient(135deg, rgba(10,3,20,0.95) 0%, rgba(88,28,135,0.90) 55%, rgba(76,5,25,0.94) 100%)',
    cardBorder: 'rgba(232,121,249,0.92)',
    cardShadow: '0 0 48px rgba(147,51,234,0.85), inset 0 0 28px rgba(190,18,60,0.32)',
    badgeText: 'text-fuchsia-200',
    subText: 'text-purple-100/95',
  },
  dal_zafkiel: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(185,28,28,0.16) 0%, rgba(69,10,10,0.62) 52%, rgba(10,2,6,0.92) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(245,158,11,0.26) 0deg 1.5deg, transparent 1.5deg 11deg)',
    haloBg: 'radial-gradient(circle, rgba(254,243,199,0.8) 0%, rgba(185,28,28,0.68) 46%, transparent 78%)',
    rimuruGlow: 'drop-shadow(0 0 26px rgba(254,240,138,0.95)) drop-shadow(0 0 56px rgba(185,28,28,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFBEB 0%, #FBBF24 42%, #DC2626 78%, #7F1D1D 100%)',
    titleFilter: 'drop-shadow(0 0 26px rgba(220,38,38,1)) drop-shadow(0 6px 0px rgba(69,10,10,0.98))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FEF08A 26%, #DC2626 62%, #450A0A 100%)',
    cardBg: 'linear-gradient(135deg, rgba(28,4,8,0.94) 0%, rgba(127,29,29,0.90) 55%, rgba(66,32,6,0.92) 100%)',
    cardBorder: 'rgba(251,191,36,0.94)',
    cardShadow: '0 0 46px rgba(220,38,38,0.8), inset 0 0 24px rgba(245,158,11,0.28)',
    badgeText: 'text-amber-300',
    subText: 'text-rose-100/95',
  },
  dal_sandalphon: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(147,51,234,0.16) 0%, rgba(76,29,149,0.52) 55%, rgba(10,8,32,0.88) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(192,132,252,0.26) 0deg 2deg, transparent 2deg 11deg)',
    haloBg: 'radial-gradient(circle, rgba(255,255,255,0.88) 0%, rgba(147,51,234,0.68) 45%, rgba(56,189,248,0.34) 72%, transparent 82%)',
    rimuruGlow: 'drop-shadow(0 0 28px rgba(233,213,255,1)) drop-shadow(0 0 58px rgba(147,51,234,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #E9D5FF 40%, #C084FC 72%, #38BDF8 100%)',
    titleFilter: 'drop-shadow(0 0 28px rgba(168,85,247,1)) drop-shadow(0 6px 0px rgba(59,7,100,0.95))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #E9D5FF 28%, #9333EA 62%, #0284C7 100%)',
    cardBg: 'linear-gradient(135deg, rgba(24,8,54,0.92) 0%, rgba(88,28,135,0.88) 55%, rgba(14,48,88,0.92) 100%)',
    cardBorder: 'rgba(192,132,252,0.94)',
    cardShadow: '0 0 46px rgba(147,51,234,0.78), inset 0 0 24px rgba(56,189,248,0.24)',
    badgeText: 'text-purple-200',
    subText: 'text-sky-100/95',
  },
  dal_metatron: BASE_DIVINE_GOLD_THEME,
  dal_ain_soph_aur: BASE_DIVINE_GOLD_THEME,
  dal_raphael: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(52,211,153,0.14) 0%, rgba(6,78,59,0.52) 55%, rgba(4,24,18,0.86) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(110,231,183,0.26) 0deg 2deg, transparent 2deg 10deg)',
    haloBg: 'radial-gradient(circle, rgba(236,253,245,0.88) 0%, rgba(16,185,129,0.62) 45%, transparent 78%)',
    rimuruGlow: 'drop-shadow(0 0 28px rgba(209,250,229,1)) drop-shadow(0 0 56px rgba(16,185,129,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #D1FAE5 40%, #34D399 74%, #059669 100%)',
    titleFilter: 'drop-shadow(0 0 26px rgba(16,185,129,1)) drop-shadow(0 5px 0px rgba(6,78,59,0.96))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #D1FAE5 32%, #10B981 68%, #064E3B 100%)',
    cardBg: 'linear-gradient(135deg, rgba(6,36,28,0.92) 0%, rgba(6,95,70,0.88) 55%, rgba(4,47,46,0.92) 100%)',
    cardBorder: 'rgba(110,231,183,0.94)',
    cardShadow: '0 0 44px rgba(16,185,129,0.75), inset 0 0 24px rgba(209,250,229,0.22)',
    badgeText: 'text-emerald-200',
    subText: 'text-emerald-100/95',
  },
  dal_michael: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(245,158,11,0.12) 0%, rgba(49,46,129,0.58) 54%, rgba(10,6,28,0.90) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(251,191,36,0.24) 0deg 2deg, transparent 2deg 11deg)',
    haloBg: 'radial-gradient(circle, rgba(254,249,195,0.88) 0%, rgba(124,58,237,0.65) 45%, transparent 78%)',
    rimuruGlow: 'drop-shadow(0 0 28px rgba(254,240,138,0.98)) drop-shadow(0 0 56px rgba(124,58,237,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #FEF08A 42%, #F59E0B 72%, #7C3AED 100%)',
    titleFilter: 'drop-shadow(0 0 26px rgba(245,158,11,1)) drop-shadow(0 5px 0px rgba(49,46,129,0.96))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FEF08A 30%, #7C3AED 68%, #1E1B4B 100%)',
    cardBg: 'linear-gradient(135deg, rgba(18,14,48,0.92) 0%, rgba(76,29,149,0.88) 55%, rgba(78,42,10,0.92) 100%)',
    cardBorder: 'rgba(251,191,36,0.94)',
    cardShadow: '0 0 46px rgba(124,58,237,0.78), inset 0 0 24px rgba(251,191,36,0.26)',
    badgeText: 'text-amber-200',
    subText: 'text-purple-100/95',
  },
  dal_haniel: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(74,222,128,0.14) 0%, rgba(20,83,45,0.52) 55%, rgba(6,24,14,0.86) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(163,230,53,0.26) 0deg 2deg, transparent 2deg 11deg)',
    haloBg: 'radial-gradient(circle, rgba(236,252,203,0.9) 0%, rgba(34,197,94,0.62) 45%, transparent 78%)',
    rimuruGlow: 'drop-shadow(0 0 28px rgba(217,249,157,1)) drop-shadow(0 0 56px rgba(34,197,94,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #D9F99D 40%, #4ADE80 74%, #15803D 100%)',
    titleFilter: 'drop-shadow(0 0 26px rgba(74,222,128,1)) drop-shadow(0 5px 0px rgba(20,83,45,0.96))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #D9F99D 34%, #22C55E 68%, #14532D 100%)',
    cardBg: 'linear-gradient(135deg, rgba(8,36,18,0.92) 0%, rgba(22,101,52,0.88) 55%, rgba(16,54,28,0.92) 100%)',
    cardBorder: 'rgba(163,230,53,0.94)',
    cardShadow: '0 0 44px rgba(34,197,94,0.75), inset 0 0 24px rgba(217,249,157,0.24)',
    badgeText: 'text-lime-200',
    subText: 'text-emerald-100/95',
  },
  hollow_purple: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(147,51,234,0.14) 0%, rgba(59,7,100,0.52) 56%, rgba(10,5,25,0.86) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(192,132,252,0.24) 0deg 2deg, transparent 2deg 11deg)',
    haloBg: 'radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(168,85,247,0.72) 45%, rgba(239,68,68,0.22) 72%, transparent 82%)',
    rimuruGlow: 'drop-shadow(0 0 28px rgba(233,213,255,1)) drop-shadow(0 0 58px rgba(147,51,234,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #E9D5FF 42%, #C084FC 74%, #7E22CE 100%)',
    titleFilter: 'drop-shadow(0 0 28px rgba(192,132,252,1)) drop-shadow(0 5px 0px rgba(59,7,100,0.95))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #F3E8FF 26%, #9333EA 62%, #3B0764 100%)',
    cardBg: 'linear-gradient(135deg, rgba(19,7,46,0.92) 0%, rgba(88,28,135,0.88) 55%, rgba(30,27,75,0.92) 100%)',
    cardBorder: 'rgba(216,180,254,0.9)',
    cardShadow: '0 0 46px rgba(168,85,247,0.8), inset 0 0 24px rgba(59,130,246,0.25)',
    badgeText: 'text-fuchsia-200',
    subText: 'text-purple-100/95',
  },
  malevolent_shrine: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(220,38,38,0.14) 0%, rgba(69,10,10,0.62) 52%, rgba(10,2,4,0.90) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(239,68,68,0.26) 0deg 1.5deg, transparent 1.5deg 10deg)',
    haloBg: 'radial-gradient(circle, rgba(254,202,202,0.72) 0%, rgba(220,38,38,0.65) 45%, transparent 78%)',
    rimuruGlow: 'drop-shadow(0 0 24px rgba(254,202,202,0.95)) drop-shadow(0 0 52px rgba(220,38,38,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFF1F2 0%, #FCA5A5 40%, #EF4444 72%, #991B1B 100%)',
    titleFilter: 'drop-shadow(0 0 26px rgba(239,68,68,1)) drop-shadow(0 6px 0px rgba(69,10,10,0.98))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FCA5A5 26%, #DC2626 60%, #450A0A 100%)',
    cardBg: 'linear-gradient(135deg, rgba(24,4,8,0.94) 0%, rgba(127,29,29,0.88) 55%, rgba(45,6,10,0.94) 100%)',
    cardBorder: 'rgba(248,113,113,0.9)',
    cardShadow: '0 0 44px rgba(220,38,38,0.75), inset 0 0 24px rgba(239,68,68,0.24)',
    badgeText: 'text-red-300',
    subText: 'text-rose-100/95',
  },
  za_warudo: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(250,204,21,0.12) 0%, rgba(113,63,18,0.48) 56%, rgba(20,14,4,0.82) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(253,224,71,0.24) 0deg 2deg, transparent 2deg 12deg)',
    haloBg: 'radial-gradient(circle, rgba(254,249,195,0.85) 0%, rgba(234,179,8,0.58) 45%, transparent 78%)',
    rimuruGlow: 'drop-shadow(0 0 26px rgba(254,240,138,0.95)) drop-shadow(0 0 54px rgba(202,138,4,0.95))',
    titleGrad: 'linear-gradient(180deg, #FEFCE8 0%, #FDE047 42%, #EAB308 78%, #A16207 100%)',
    titleFilter: 'drop-shadow(0 0 24px rgba(250,204,21,1)) drop-shadow(0 6px 0px rgba(66,32,6,0.98))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FEF08A 35%, #CA8A04 75%, #422006 100%)',
    cardBg: 'linear-gradient(135deg, rgba(32,22,4,0.92) 0%, rgba(113,63,18,0.88) 55%, rgba(45,28,6,0.92) 100%)',
    cardBorder: 'rgba(253,224,71,0.92)',
    cardShadow: '0 0 42px rgba(234,179,8,0.72), inset 0 0 22px rgba(254,240,138,0.22)',
    badgeText: 'text-yellow-300',
    subText: 'text-yellow-100/95',
  },
  bankai: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(244,114,182,0.12) 0%, rgba(131,24,67,0.44) 56%, rgba(26,6,20,0.80) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(251,207,232,0.22) 0deg 2deg, transparent 2deg 12deg)',
    haloBg: 'radial-gradient(circle, rgba(253,242,248,0.88) 0%, rgba(244,114,182,0.58) 45%, transparent 78%)',
    rimuruGlow: 'drop-shadow(0 0 26px rgba(253,242,248,0.95)) drop-shadow(0 0 54px rgba(236,72,153,0.9))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #FCE7F3 40%, #F472B6 76%, #BE185D 100%)',
    titleFilter: 'drop-shadow(0 0 24px rgba(244,114,182,1)) drop-shadow(0 5px 0px rgba(131,24,67,0.95))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FCE7F3 34%, #F472B6 70%, #831843 100%)',
    cardBg: 'linear-gradient(135deg, rgba(44,10,32,0.90) 0%, rgba(131,24,67,0.86) 55%, rgba(60,12,42,0.92) 100%)',
    cardBorder: 'rgba(249,168,212,0.92)',
    cardShadow: '0 0 42px rgba(236,72,153,0.7), inset 0 0 24px rgba(251,207,232,0.22)',
    badgeText: 'text-pink-200',
    subText: 'text-pink-100/95',
  },
  thunderclap: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(250,204,21,0.12) 0%, rgba(120,53,15,0.46) 56%, rgba(14,10,24,0.84) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(254,240,138,0.26) 0deg 1.5deg, transparent 1.5deg 10deg)',
    haloBg: 'radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(250,204,21,0.65) 45%, rgba(56,189,248,0.25) 72%, transparent 82%)',
    rimuruGlow: 'drop-shadow(0 0 28px rgba(254,240,138,1)) drop-shadow(0 0 56px rgba(245,158,11,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #FEF08A 38%, #FACC15 72%, #EA580C 100%)',
    titleFilter: 'drop-shadow(0 0 26px rgba(250,204,21,1)) drop-shadow(0 5px 0px rgba(120,53,15,0.95))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FEF08A 35%, #F59E0B 72%, #0284C7 100%)',
    cardBg: 'linear-gradient(135deg, rgba(32,18,6,0.92) 0%, rgba(120,53,15,0.88) 55%, rgba(20,24,48,0.92) 100%)',
    cardBorder: 'rgba(253,224,71,0.95)',
    cardShadow: '0 0 44px rgba(250,204,21,0.75), inset 0 0 24px rgba(254,240,138,0.25)',
    badgeText: 'text-amber-300',
    subText: 'text-amber-100/95',
  },
  arise: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(56,189,248,0.12) 0%, rgba(15,23,66,0.64) 52%, rgba(2,6,23,0.92) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(56,189,248,0.22) 0deg 1.5deg, transparent 1.5deg 12deg)',
    haloBg: 'radial-gradient(circle, rgba(224,242,254,0.82) 0%, rgba(56,189,248,0.62) 42%, rgba(99,102,241,0.35) 72%, transparent 82%)',
    rimuruGlow: 'drop-shadow(0 0 28px rgba(186,230,253,1)) drop-shadow(0 0 58px rgba(56,189,248,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #BAE6FD 42%, #38BDF8 74%, #4F46E5 100%)',
    titleFilter: 'drop-shadow(0 0 30px rgba(56,189,248,1)) drop-shadow(0 0 60px rgba(99,102,241,0.95))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #BAE6FD 28%, #2563EB 65%, #0F172A 100%)',
    cardBg: 'linear-gradient(135deg, rgba(4,10,28,0.94) 0%, rgba(23,37,84,0.90) 55%, rgba(30,27,75,0.94) 100%)',
    cardBorder: 'rgba(125,211,252,0.92)',
    cardShadow: '0 0 48px rgba(56,189,248,0.75), inset 0 0 26px rgba(99,102,241,0.28)',
    badgeText: 'text-cyan-300',
    subText: 'text-sky-100/95',
  },
  kamehameha: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(56,189,248,0.14) 0%, rgba(30,58,138,0.48) 56%, rgba(8,16,42,0.84) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(125,211,252,0.26) 0deg 2deg, transparent 2deg 11deg)',
    haloBg: 'radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(56,189,248,0.72) 45%, rgba(37,99,235,0.35) 75%, transparent 85%)',
    rimuruGlow: 'drop-shadow(0 0 30px rgba(255,255,255,1)) drop-shadow(0 0 58px rgba(56,189,248,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 38%, #38BDF8 72%, #1D4ED8 100%)',
    titleFilter: 'drop-shadow(0 0 26px rgba(56,189,248,1)) drop-shadow(0 6px 0px rgba(30,58,138,0.96))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #E0F2FE 34%, #38BDF8 68%, #1D4ED8 100%)',
    cardBg: 'linear-gradient(135deg, rgba(8,20,54,0.92) 0%, rgba(30,58,138,0.88) 55%, rgba(12,74,110,0.92) 100%)',
    cardBorder: 'rgba(125,211,252,0.95)',
    cardShadow: '0 0 46px rgba(56,189,248,0.8), inset 0 0 24px rgba(255,255,255,0.24)',
    badgeText: 'text-sky-200',
    subText: 'text-sky-100/95',
  },
  naruto_shinra_tensei: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(168,85,247,0.14) 0%, rgba(49,16,84,0.62) 52%, rgba(10,6,18,0.92) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(192,132,252,0.28) 0deg 1.5deg, transparent 1.5deg 10deg)',
    haloBg: 'radial-gradient(circle, rgba(245,243,255,0.82) 0%, rgba(139,92,246,0.68) 46%, rgba(249,115,22,0.28) 72%, transparent 82%)',
    rimuruGlow: 'drop-shadow(0 0 28px rgba(245,243,255,0.98)) drop-shadow(0 0 58px rgba(139,92,246,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #E9D5FF 42%, #C084FC 72%, #F97316 100%)',
    titleFilter: 'drop-shadow(0 0 28px rgba(139,92,246,1)) drop-shadow(0 6px 0px rgba(30,10,56,0.98))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #DDD6FE 30%, #7C3AED 64%, #1F2937 100%)',
    cardBg: 'linear-gradient(135deg, rgba(18,12,32,0.94) 0%, rgba(76,29,149,0.88) 55%, rgba(67,20,7,0.92) 100%)',
    cardBorder: 'rgba(216,180,254,0.94)',
    cardShadow: '0 0 46px rgba(139,92,246,0.8), inset 0 0 24px rgba(249,115,22,0.24)',
    badgeText: 'text-purple-200',
    subText: 'text-amber-100/95',
  },
  aot_titan: {
    vignette: 'radial-gradient(circle at 50% 25%, rgba(250,204,21,0.16) 0%, rgba(20,83,45,0.52) 55%, rgba(8,18,12,0.88) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(253,224,71,0.28) 0deg 1.5deg, transparent 1.5deg 10deg)',
    haloBg: 'radial-gradient(circle, rgba(255,255,255,0.94) 0%, rgba(250,204,21,0.72) 44%, rgba(16,185,129,0.36) 72%, transparent 82%)',
    rimuruGlow: 'drop-shadow(0 0 30px rgba(254,240,138,1)) drop-shadow(0 0 60px rgba(202,138,4,0.95))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #FEF08A 40%, #FACC15 72%, #10B981 100%)',
    titleFilter: 'drop-shadow(0 0 28px rgba(250,204,21,1)) drop-shadow(0 6px 0px rgba(6,78,59,0.98))',
    flashBg: 'radial-gradient(circle at 50% 35%, #FFFFFF 0%, #FEF08A 32%, #F59E0B 66%, #064E3B 100%)',
    cardBg: 'linear-gradient(135deg, rgba(6,36,24,0.94) 0%, rgba(113,63,18,0.88) 55%, rgba(16,42,28,0.94) 100%)',
    cardBorder: 'rgba(253,224,71,0.95)',
    cardShadow: '0 0 48px rgba(250,204,21,0.82), inset 0 0 24px rgba(52,211,153,0.26)',
    badgeText: 'text-amber-200',
    subText: 'text-emerald-100/95',
  },
  fate_excalibur: {
    ...BASE_DIVINE_GOLD_THEME,
    vignette: 'radial-gradient(circle at 50% 75%, rgba(253,224,71,0.20) 0%, rgba(30,58,138,0.52) 55%, rgba(8,14,38,0.88) 100%)',
    cardBg: 'linear-gradient(135deg, rgba(12,24,64,0.94) 0%, rgba(146,64,14,0.88) 55%, rgba(20,34,76,0.94) 100%)',
    badgeText: 'text-yellow-200',
  },
  onepiece_gear5: {
    vignette: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.18) 0%, rgba(71,85,105,0.44) 55%, rgba(15,23,42,0.82) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.32) 0deg 2deg, transparent 2deg 11deg)',
    haloBg: 'radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(226,232,240,0.72) 46%, rgba(239,68,68,0.25) 72%, transparent 82%)',
    rimuruGlow: 'drop-shadow(0 0 32px rgba(255,255,255,1)) drop-shadow(0 0 58px rgba(248,113,113,0.85))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 48%, #E2E8F0 76%, #EF4444 100%)',
    titleFilter: 'drop-shadow(0 0 28px rgba(255,255,255,1)) drop-shadow(0 6px 0px rgba(30,41,59,0.96))',
    flashBg: 'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #F8FAFC 40%, #CBD5E1 74%, #EF4444 100%)',
    cardBg: 'linear-gradient(135deg, rgba(15,23,42,0.92) 0%, rgba(51,65,85,0.88) 55%, rgba(127,29,29,0.88) 100%)',
    cardBorder: 'rgba(255,255,255,0.96)',
    cardShadow: '0 0 48px rgba(255,255,255,0.75), inset 0 0 26px rgba(239,68,68,0.24)',
    badgeText: 'text-white',
    subText: 'text-slate-100/95',
  },
  overlord_fallen_down: {
    vignette: 'radial-gradient(circle at 50% 20%, rgba(34,211,238,0.20) 0%, rgba(8,51,68,0.62) 52%, rgba(2,12,24,0.94) 100%)',
    speedLines: 'repeating-conic-gradient(from 0deg, rgba(103,232,249,0.28) 0deg 1.5deg, transparent 1.5deg 10deg)',
    haloBg: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(34,211,238,0.74) 45%, rgba(2,132,199,0.38) 74%, transparent 84%)',
    rimuruGlow: 'drop-shadow(0 0 32px rgba(236,254,255,1)) drop-shadow(0 0 64px rgba(6,182,212,0.98))',
    titleGrad: 'linear-gradient(180deg, #FFFFFF 0%, #CFFAFE 40%, #22D3EE 74%, #0284C7 100%)',
    titleFilter: 'drop-shadow(0 0 30px rgba(34,211,238,1)) drop-shadow(0 6px 0px rgba(8,51,68,0.98))',
    flashBg: 'radial-gradient(circle at 50% 30%, #FFFFFF 0%, #CFFAFE 36%, #06B6D4 72%, #083344 100%)',
    cardBg: 'linear-gradient(135deg, rgba(4,20,34,0.95) 0%, rgba(14,72,94,0.90) 55%, rgba(8,47,73,0.94) 100%)',
    cardBorder: 'rgba(103,232,249,0.96)',
    cardShadow: '0 0 50px rgba(6,182,212,0.85), inset 0 0 28px rgba(236,254,255,0.28)',
    badgeText: 'text-cyan-200',
    subText: 'text-cyan-50/95',
  },
};

const LIGHTNING_BOLTS = [
  'M 0,180 L 280,260 L 210,360 L 640,480 L 580,580 L 1180,740 L 1920,960',
  'M 1920,140 L 1460,290 L 1540,380 L 980,530 L 1060,640 L 420,820 L 0,980',
  'M 340,0 L 460,240 L 380,310 L 820,540 L 720,620 L 1280,880 L 1560,1080',
  'M 1580,0 L 1380,260 L 1470,340 L 960,540 L 1050,620 L 540,860 L 280,1080',
  'M 0,680 L 440,560 L 390,480 L 960,420 L 910,340 L 1480,260 L 1920,160',
  'M 960,0 L 880,240 L 1040,380 L 900,560 L 1060,720 L 920,920 L 960,1080',
];

const SHRINE_SLASHES = [
  { x1: 80, y1: 120, x2: 1840, y2: 460, delay: 0.0 },
  { x1: 1860, y1: 180, x2: 120, y2: 720, delay: 0.14 },
  { x1: 220, y1: 960, x2: 1740, y2: 140, delay: 0.28 },
  { x1: 1780, y1: 920, x2: 160, y2: 260, delay: 0.42 },
  { x1: 60, y1: 540, x2: 1880, y2: 520, delay: 0.56 },
  { x1: 680, y1: 20, x2: 1240, y2: 1060, delay: 0.7 },
  { x1: 1320, y1: 20, x2: 580, y2: 1060, delay: 0.84 },
];

// Rayos láser solares cayendo desde las lentes de agua en lo alto del cielo (Rimuru Megiddo)
const MEGIDDO_RAYS = [
  { x: 160, dx: 25, delay: 0.0, period: 1.25 },
  { x: 340, dx: -18, delay: 0.22, period: 1.4 },
  { x: 520, dx: 30, delay: 0.1, period: 1.15 },
  { x: 710, dx: -20, delay: 0.36, period: 1.32 },
  { x: 960, dx: 12, delay: 0.05, period: 1.1 },
  { x: 1190, dx: -26, delay: 0.28, period: 1.38 },
  { x: 1380, dx: 22, delay: 0.16, period: 1.22 },
  { x: 1580, dx: -16, delay: 0.4, period: 1.45 },
  { x: 1760, dx: 18, delay: 0.08, period: 1.3 },
];

/**
 * Escena Cinematográfica Universal para los 25 Poderes Anime con Rimuru + Three.js
 * Soporta 16:9 (1920x1080) y 9:16 móvil / TikTok (1080x1920).
 */
export const UltimateAlertOverlay = ({
  alert,
  isVertical = false,
  volume = 0.85,
  debugTime = null,
  onComplete,
}) => {
  const powerId = alert?.ultimateType && ANIME_POWER_MAP[alert.ultimateType] ? alert.ultimateType : 'explosion';
  const power = ANIME_POWER_MAP[powerId];
  const theme = POWER_THEMES[powerId] || POWER_THEMES.explosion;

  const boomT = power.boomT;
  const climaxT = power.climaxT;
  const totalDurationSec = power.durationMs / 1000;

  const elapsedRef = useRef(debugTime !== null ? Number(debugTime) : 0);
  const audioRef = useRef(null);
  const completedRef = useRef(false);
  const rimuruPalette = getSavedRimuruPalette();

  const isDebugFrozen = debugTime !== null && !Number.isNaN(Number(debugTime));
  const [liveTime, setLiveTime] = useState(0);

  useEffect(() => {
    completedRef.current = false;

    if (isDebugFrozen) {
      elapsedRef.current = Number(debugTime);
      return undefined;
    }

    const audio = new Audio(power.sfxUrl);
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.preload = 'auto';
    audioRef.current = audio;

    let usingAudioClock = false;
    let fallbackStarted = false;
    const startWallMs = performance.now();

    audio
      .play()
      .then(() => {
        usingAudioClock = true;
      })
      .catch(() => {
        if (!fallbackStarted) {
          fallbackStarted = true;
          playFallbackUltimateSynth(boomT, volume);
        }
      });

    let rafId = null;
    let lastStateUpdate = 0;

    const tick = (nowMs) => {
      let currentT = (nowMs - startWallMs) / 1000;
      if (usingAudioClock && audio && !audio.paused && audio.currentTime > 0) {
        currentT = audio.currentTime;
      }
      elapsedRef.current = currentT;

      if (nowMs - lastStateUpdate > 36) {
        lastStateUpdate = nowMs;
        setLiveTime(currentT);
      }

      if (currentT >= totalDurationSec) {
        if (!completedRef.current) {
          completedRef.current = true;
          if (onComplete) onComplete();
        }
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (audioRef.current) {
        try {
          audioRef.current.pause();
          audioRef.current.src = '';
        } catch {
          // Ignorar
        }
        audioRef.current = null;
      }
    };
  }, [power.sfxUrl, boomT, volume, totalDurationSec, debugTime, isDebugFrozen, onComplete]);

  const t = isDebugFrozen ? Number(debugTime) : liveTime;
  const dt = t - boomT;
  const hasDetonated = dt >= 0;
  const inClimax = t >= climaxT && t < boomT;
  const overallFadeOut = t > totalDurationSec - 1.1 ? Math.max(0, (totalDurationSec - t) / 1.1) : 1;

  // Flags de identidad de poder
  const isAtomic = powerId === 'atomic';
  const isExplosion = powerId === 'explosion' || powerId === 'megumin_full';
  const isMeguminFull = powerId === 'megumin_full';
  const isZaWarudo = powerId === 'za_warudo';
  const isFrostBorder =
    powerId === 'enhance_armament' || powerId === 'eugeo_release' || powerId === 'dal_zadkiel';
  const isEugeoRelease = powerId === 'eugeo_release';
  const isShrine = powerId === 'malevolent_shrine';
  const isThunder = powerId === 'thunderclap';
  const isKame = powerId === 'kamehameha';
  const isArise = powerId === 'arise';
  const isMegiddo = powerId === 'rimuru_megiddo';
  const isBeelzebuth = powerId === 'rimuru_beelzebuth';
  const isSandalphon = powerId === 'dal_sandalphon';
  const isMetatron = powerId === 'dal_metatron';
  const isZafkiel = powerId === 'dal_zafkiel';
  const isAinSoph = powerId === 'dal_ain_soph_aur';
  const isShinra = powerId === 'naruto_shinra_tensei';
  const isTitan = powerId === 'aot_titan';
  const isExcalibur = powerId === 'fate_excalibur';
  const isGear5 = powerId === 'onepiece_gear5';
  const isFallenDown = powerId === 'overlord_fallen_down';

  const rimuruMelted = isExplosion && t >= boomT + 1.0;

  // Secuencia especial "I AM ATOMIC" (SHING + BLANCO -> MORADO -> BLANCO)
  const atomShingDt = t - 6.7;
  const atomShingIntensity =
    isAtomic && atomShingDt >= 0 && atomShingDt < 0.55
      ? Math.sin((atomShingDt / 0.55) * Math.PI)
      : 0;
  const atomImploding = isAtomic && t >= 6.8 && t < boomT;

  let atomWhite1 = 0;
  let atomPurpleSurge = 0;
  let atomWhite2 = 0;
  if (isAtomic && hasDetonated) {
    if (dt < 0.32) atomWhite1 = dt < 0.14 ? 1 : Math.max(0, 1 - (dt - 0.14) / 0.18);
    if (dt >= 0.12 && dt < 1.85) {
      atomPurpleSurge = dt < 0.35 ? (dt - 0.12) / 0.23 : Math.max(0, 1 - (dt - 0.35) / 1.5);
    }
    if (dt >= 0.45 && dt < 1.15) {
      atomWhite2 = dt < 0.58 ? (dt - 0.45) / 0.13 : Math.max(0, 1 - (dt - 0.58) / 0.57);
    }
  }

  // Destello de impacto para el resto de los poderes (Mio Ain Soph Aur más prolongado y radiante)
  const flashDur = isAinSoph ? 1.85 : isBeelzebuth ? 0.65 : 0.48;
  const genericWhiteFlash =
    !isAtomic && hasDetonated && dt < flashDur
      ? Math.max(0, 1 - dt / flashDur) * (isZaWarudo ? 0.65 : isBeelzebuth ? 0.45 : 0.95)
      : 0;
  const genericColorFlash =
    !isAtomic && hasDetonated && dt >= 0.04 && dt < (isAinSoph ? 2.6 : 1.35)
      ? Math.max(0, 1 - (dt - 0.04) / (isAinSoph ? 2.56 : 1.31)) * (isZaWarudo ? 0.55 : 0.85)
      : 0;

  // Inversión negativa del tiempo para ZA WARUDO (JoJo)
  const zaWarudoInvertRadius = isZaWarudo && hasDetonated ? Math.min(160, (dt / 0.65) * 160) : 0;
  const zaWarudoInvertActive = isZaWarudo && hasDetonated && dt < 1.55;

  // Escarcha congelante en bordes (Eugeo Enhance / Eugeo Release / Yoshino Zadkiel)
  const frostEdgeOpacity = isFrostBorder && hasDetonated ? Math.min(0.95, dt / 0.45) * overallFadeOut : 0;

  // Sacudida de cámara
  const shakePower =
    hasDetonated && dt < 1.35
      ? (1 - dt / 1.35) * (isZaWarudo || isAinSoph ? 11 : 18)
      : inClimax || atomImploding
      ? 5.5
      : 0;
  const shakeX = shakePower > 0.2 ? Math.sin(t * 95) * shakePower : 0;
  const shakeY = shakePower > 0.2 ? Math.cos(t * 112) * shakePower : 0;

  // Subtítulos / Conjuros progresivos sincronizados al audio real
  const getChantLines = () => {
    if (isMeguminFull) {
      if (t < 3.2) return { jp: '我が名はめぐみん！', es: '¡MI NOMBRE ES MEGUMIN!' };
      if (t < 8.4)
        return {
          jp: '紅魔族随一の魔法の使い手にして…',
          es: 'ARCHIMAGA SUPREMA DEL CLAN DEMONÍACO CARMESÍ...',
        };
      if (t < 13.0)
        return { jp: '爆裂魔法を操る者！', es: '¡MAESTRA ABSOLUTA DE LA MAGIA DE EXPLOSIÓN!' };
      if (t < 17.4)
        return {
          jp: '黒より黒く、闇より暗き漆黒に…',
          es: 'MÁS OSCURO QUE EL NEGRO, MÁS PROFUNDO QUE LA SOMBRA...',
        };
      return { jp: '永劫の鉄槌は、我が許に下れ…', es: '¡QUE EL MARTILLO ETERNO DESCIENDA AHORA!' };
    }
    if (isAtomic) {
      if (t < 1.55) return { jp: 'I...', es: 'アイ…' };
      if (t < 3.65) return { jp: 'I\u00A0\u00A0AM...', es: 'アイ・アム…' };
      return { jp: 'I\u00A0\u00A0AM\u00A0\u00A0ATOMIC.', es: 'アイ・アム・アトミック' };
    }
    if (isKame) {
      if (t < 0.7) return { jp: 'KA...', es: 'か…' };
      if (t < 1.4) return { jp: 'KA\u00A0\u00A0ME...', es: 'か・め…' };
      if (t < 2.1) return { jp: 'KA\u00A0\u00A0ME\u00A0\u00A0HA...', es: 'か・め・は…' };
      return { jp: 'KA\u00A0\u00A0ME\u00A0\u00A0HA\u00A0\u00A0ME...', es: 'か・め・は・め…' };
    }
    if (isAinSoph) {
      if (t < 4.5) return { jp: 'アイン・ソフ・オウル…', es: 'AIN SOPH AUR • PRIMER ESPÍRITU' };
      return { jp: '万象聖堂… 咲き誇れ！', es: '¡FLORECE EN TODA LA REALIDAD!' };
    }
    if (isShinra) {
      if (t < 2.6) return { jp: 'ここより…', es: 'DESDE AQUÍ...' };
      if (t < 6.8) return { jp: '世界に痛みを…', es: 'QUE EL MUNDO CONOZCA EL DOLOR...' };
      return { jp: '神羅天征！！', es: '¡SHINRA TENSEI!!' };
    }
    if (isExcalibur) {
      if (t < 2.3) return { jp: '約束された勝利の剣…', es: 'ESPADA DE LA VICTORIA PROMETIDA...' };
      if (t < 4.2) return { jp: 'エクス…', es: 'EX...' };
      return { jp: 'カリバー！！', es: '¡CALIBUR!!' };
    }
    if (isGear5) {
      if (t < 6.3) return { jp: 'ドンドットッタ…！', es: '¡SUENAN LOS TAMBORES DE LA LIBERACIÓN!' };
      return { jp: 'ギア… フィフス！！', es: '¡GEAR FIFTH!!' };
    }
    if (isFallenDown) {
      if (t < 3.0) return { jp: 'さて、行くか…', es: 'BIEN, COMENCEMOS...' };
      if (t < 5.6) return { jp: '超位魔法…', es: 'MAGIA DE SÚPER NIVEL...' };
      return { jp: 'フォールン・ダウン！！', es: '¡FALLEN DOWN!!' };
    }
    return { jp: power.chantJp, es: power.chantEs };
  };

  const chant = getChantLines();

  const showBigImpactTitle = isAtomic
    ? hasDetonated && t < totalDurationSec - 0.5
    : isExplosion
    ? t >= climaxT && t < totalDurationSec - 0.8
    : hasDetonated || (inClimax && !isKame && !isAinSoph);

  const showChantHeader =
    !showBigImpactTitle &&
    (isAtomic ? t >= 0.1 && t < 5.85 : t >= 0.15 && t < boomT);

  const displayTitle = isMeguminFull
    ? 'EXPLOSION!!'
    : power.name.replace(/\s*\([^)]*\)\s*/g, '').trim();

  return (
    <div
      className="absolute inset-0 z-40 w-full h-full overflow-hidden pointer-events-none select-none"
      style={{
        opacity: overallFadeOut,
        transition: 'opacity 0.2s linear',
      }}
    >
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          transform: shakePower > 0.2 ? `translate3d(${shakeX}px, ${shakeY}px, 0)` : undefined,
        }}
      >
        {/* CAPA 1: VIÑETA ATMOSFÉRICA TRANSLÚCIDA */}
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            opacity: t < boomT ? Math.min(0.88, t / 1.2) : Math.max(0.28, 0.8 - dt * 0.16),
            background: theme.vignette,
          }}
        />

        {/* Líneas de velocidad anime durante el clímax */}
        {(inClimax || (isAtomic && t >= 3.65 && t < 5.8)) && (
          <div
            className="absolute inset-0 pointer-events-none mix-blend-screen"
            style={{
              opacity: 0.36,
              background: theme.speedLines,
              maskImage: 'radial-gradient(circle, transparent 34%, black 86%)',
              WebkitMaskImage: 'radial-gradient(circle, transparent 34%, black 86%)',
            }}
          />
        )}

        {/* CAPA 2: MOTOR 3D THREE.JS CON ORÍGENES CANÓNICOS */}
        <AnimeUltimateVfx
          type={powerId}
          elapsedRef={elapsedRef}
          isVertical={isVertical}
          boomT={boomT}
          durationSec={totalDurationSec}
        />

        {/* CAPA 2.5A: ESCARCHA Y ENREDADERAS HELADAS EN BORDES (Eugeo / Yoshino) */}
        {frostEdgeOpacity > 0.01 && (
          <div
            className="absolute inset-0 z-10 pointer-events-none"
            style={{
              opacity: frostEdgeOpacity,
              boxShadow: isEugeoRelease
                ? 'inset 0 0 160px rgba(186,230,253,0.95), inset 0 0 320px rgba(2,132,199,0.78)'
                : 'inset 0 0 120px rgba(186,230,253,0.92), inset 0 0 240px rgba(14,165,233,0.72)',
              border: isEugeoRelease
                ? '12px solid rgba(224,242,254,0.92)'
                : '8px solid rgba(224,242,254,0.85)',
            }}
          />
        )}

        {/* CAPA 2.5B: LÁSERES SOLARES VERTICALES DESDE EL CIELO (Rimuru Megiddo & Origami Metatron) */}
        {(isMegiddo || isMetatron) && hasDetonated && (
          <svg
            viewBox={isVertical ? '0 0 1080 1920' : '0 0 1920 1080'}
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          >
            {MEGIDDO_RAYS.map((ray, idx) => {
              const rdt = dt - ray.delay;
              if (rdt < 0) return null;
              const op = isMegiddo
                ? (() => {
                    const cyc = (rdt % ray.period) / ray.period;
                    return cyc < 0.44 ? Math.sin((cyc / 0.44) * Math.PI) : 0;
                  })()
                : Math.max(0, 0.95 - rdt * 0.25);
              if (op <= 0.02) return null;
              const outerColor = isMegiddo ? '#F97316' : '#FBBF24';
              const midColor = isMegiddo ? '#EF4444' : '#FEF08A';
              const rx = isVertical ? (ray.x / 1920) * 1080 : ray.x;
              const rdx = isVertical ? (ray.dx / 1920) * 1080 : ray.dx;
              const topY = isVertical ? 88 : 52;
              const botY = isVertical ? 1920 : 1080;
              return (
                <g key={idx} opacity={op * overallFadeOut}>
                  {/* Gota / núcleo brillante en la parte SUPERIOR del cielo */}
                  <circle
                    cx={rx}
                    cy={topY}
                    r={isMegiddo ? 18 : 24}
                    fill="#FFFFFF"
                    style={{ filter: `drop-shadow(0 0 22px ${outerColor})` }}
                  />
                  {/* Rayo láser perforando recto hacia ABAJO */}
                  <line
                    x1={rx}
                    y1={topY}
                    x2={rx + rdx}
                    y2={botY}
                    stroke={outerColor}
                    strokeWidth={isMegiddo ? 20 : 28}
                    strokeLinecap="round"
                    style={{ filter: 'blur(9px)' }}
                  />
                  <line
                    x1={rx}
                    y1={topY}
                    x2={rx + rdx}
                    y2={botY}
                    stroke={midColor}
                    strokeWidth={isMegiddo ? 9 : 14}
                  />
                  <line
                    x1={rx}
                    y1={topY}
                    x2={rx + rdx}
                    y2={botY}
                    stroke="#FFFFFF"
                    strokeWidth={isMegiddo ? 4 : 6}
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* CAPA 2.5C: TAJO GIGANTE DIAGONAL DE ESPADA (Tohka Sandalphon) */}
        {isSandalphon && hasDetonated && dt < 2.2 && (
          <svg
            viewBox="0 0 1920 1080"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          >
            <g opacity={Math.sin(Math.min(1, dt / 1.4) * Math.PI)}>
              <path
                d="M -60,920 Q 960,420 1980,140"
                fill="none"
                stroke="#9333EA"
                strokeWidth="72"
                strokeLinecap="round"
                style={{ filter: 'blur(18px)' }}
              />
              <path
                d="M -60,920 Q 960,420 1980,140"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="26"
                strokeLinecap="round"
                style={{ filter: 'blur(4px)' }}
              />
              <path
                d="M -60,920 Q 960,420 1980,140"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="10"
                strokeLinecap="round"
              />
            </g>
          </svg>
        )}

        {/* CAPA 2.5C2: RELÁMPAGO COLOSAL DESDE EL CIELO (Attack on Titan — Transformación Titán) */}
        {isTitan && hasDetonated && dt < 2.4 && (
          <svg
            viewBox={isVertical ? '0 0 1080 1920' : '0 0 1920 1080'}
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          >
            <g opacity={Math.max(0, 1 - dt / 2.4) * overallFadeOut}>
              <path
                d={
                  isVertical
                    ? 'M 540,0 L 495,320 L 585,540 L 505,860 L 560,1040 L 520,1480 L 540,1920'
                    : 'M 960,0 L 905,210 L 1015,380 L 920,560 L 995,740 L 940,940 L 960,1080'
                }
                fill="none"
                stroke="#10B981"
                strokeWidth="92"
                strokeLinejoin="round"
                style={{ filter: 'blur(26px)' }}
              />
              <path
                d={
                  isVertical
                    ? 'M 540,0 L 495,320 L 585,540 L 505,860 L 560,1040 L 520,1480 L 540,1920'
                    : 'M 960,0 L 905,210 L 1015,380 L 920,560 L 995,740 L 940,940 L 960,1080'
                }
                fill="none"
                stroke="#FACC15"
                strokeWidth="44"
                strokeLinejoin="round"
                style={{ filter: 'blur(8px)' }}
              />
              <path
                d={
                  isVertical
                    ? 'M 540,0 L 495,320 L 585,540 L 505,860 L 560,1040 L 520,1480 L 540,1920'
                    : 'M 960,0 L 905,210 L 1015,380 L 920,560 L 995,740 L 940,940 L 960,1080'
                }
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="16"
                strokeLinejoin="round"
              />
            </g>
          </svg>
        )}

        {/* CAPA 2.5C3: RELÁMPAGOS DE HAKI DEL CONQUISTADOR (One Piece — Gear 5) */}
        {isGear5 && hasDetonated && dt < 2.2 && (
          <svg
            viewBox="0 0 1920 1080"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          >
            {LIGHTNING_BOLTS.slice(0, 4).map((d, idx) => {
              const ldt = dt - idx * 0.14;
              if (ldt < 0 || ldt > 0.65) return null;
              const op = Math.sin((ldt / 0.65) * Math.PI);
              return (
                <g key={idx} opacity={op}>
                  <path
                    d={d}
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth="26"
                    strokeLinejoin="round"
                    style={{ filter: 'blur(9px)' }}
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="9"
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* CAPA 2.5D: CORTES CARMESÍ CLEAVE & DISMANTLE (Malevolent Shrine - Sukuna) */}
        {isShrine && hasDetonated && (
          <svg
            viewBox="0 0 1920 1080"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          >
            {SHRINE_SLASHES.map((sl, idx) => {
              const sdt = dt - sl.delay;
              if (sdt < 0 || sdt > 0.65) return null;
              const op = Math.sin((sdt / 0.65) * Math.PI);
              return (
                <g key={idx} opacity={op}>
                  <line
                    x1={sl.x1}
                    y1={sl.y1}
                    x2={sl.x2}
                    y2={sl.y2}
                    stroke="#DC2626"
                    strokeWidth="22"
                    strokeLinecap="round"
                    style={{ filter: 'blur(6px)' }}
                  />
                  <line
                    x1={sl.x1}
                    y1={sl.y1}
                    x2={sl.x2}
                    y2={sl.y2}
                    stroke="#FFFFFF"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* CAPA 2.5E: 6 RELÁMPAGOS ZIG-ZAG ROKUREN (Thunderclap & Flash - Zenitsu) */}
        {isThunder && hasDetonated && (
          <svg
            viewBox="0 0 1920 1080"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full z-20 pointer-events-none"
          >
            {LIGHTNING_BOLTS.map((d, idx) => {
              const ldt = dt - idx * 0.22;
              if (ldt < 0 || ldt > 0.42) return null;
              const op = Math.sin((ldt / 0.42) * Math.PI);
              return (
                <g key={idx} opacity={op}>
                  <path
                    d={d}
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth="28"
                    strokeLinejoin="round"
                    style={{ filter: 'blur(10px)' }}
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="12"
                    strokeLinejoin="round"
                    style={{ filter: 'blur(3px)' }}
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="5"
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* CAPA 2.5F: OJOS BRILLANTES DE SOMBRA EN EL FONDO (ARISE) */}
        {isArise && hasDetonated && (
          <div className="absolute inset-x-0 bottom-[26%] z-10 flex items-center justify-around px-16 opacity-75 pointer-events-none">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="flex items-center gap-3 animate-pulse">
                <div
                  className="w-5 h-2 rounded-full bg-cyan-200"
                  style={{ boxShadow: '0 0 18px #38BDF8, 0 0 36px #6366F1' }}
                />
                <div
                  className="w-5 h-2 rounded-full bg-cyan-200"
                  style={{ boxShadow: '0 0 18px #38BDF8, 0 0 36px #6366F1' }}
                />
              </div>
            ))}
          </div>
        )}

        {/* CAPA 2.5G: DESTELLO DE DISPARO DE MOSQUETE (Kurumi Zafkiel) */}
        {isZafkiel && hasDetonated && dt < 0.55 && (
          <div
            className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center"
            style={{ opacity: Math.sin((dt / 0.55) * Math.PI) }}
          >
            <div
              className="absolute w-full"
              style={{
                height: '18px',
                background:
                  'linear-gradient(90deg, transparent 0%, #EF4444 20%, #FFFFFF 50%, #F59E0B 80%, transparent 100%)',
                boxShadow: '0 0 42px #EF4444',
              }}
            />
          </div>
        )}

        {/* CAPA 3: RIMURU + CONJUROS + TÍTULO ANIME + TARJETA DE EVENTO */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
          {/* A. Texto Superior de Conjuro / Encantamiento Progresivo */}
          <div
            className="absolute left-0 right-0 flex flex-col items-center text-center px-6 z-20"
            style={{ top: isVertical ? '11%' : '9%' }}
          >
            {showChantHeader && (
              <motion.div
                key={chant.jp}
                initial={{ opacity: 0, y: 12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="flex flex-col items-center gap-1.5"
              >
                <span
                  className={`${
                    isAtomic || isKame
                      ? `font-cinzel font-black text-white ${
                          isVertical ? 'text-6xl' : 'text-5xl sm:text-6xl'
                        }`
                      : `font-serifJp font-black tracking-[0.18em] text-white ${
                          isVertical ? 'text-3xl' : 'text-2xl sm:text-3xl'
                        }`
                  }`}
                  style={{
                    wordSpacing: isAtomic || isKame ? '0.45em' : undefined,
                    textShadow: `0 0 28px ${power.accentHex}, 0 3px 12px rgba(0,0,0,0.92)`,
                  }}
                >
                  {chant.jp}
                </span>
                <span
                  className={`font-cinzel font-bold tracking-[0.28em] text-white/90 uppercase ${
                    isVertical ? 'text-lg' : 'text-xs sm:text-sm'
                  }`}
                  style={{ textShadow: '0 2px 10px rgba(0,0,0,0.95)' }}
                >
                  ✦ {chant.es} ✦
                </span>
              </motion.div>
            )}
          </div>

          {/* B. Mascota Rimuru Animada en el Centro del Poder */}
          <motion.div
            initial={{ opacity: 0, scale: 0.25, y: 80 }}
            animate={{
              opacity: hasDetonated && dt < 0.65 && (isAtomic || isExplosion) ? 0.2 : 1,
              scale: rimuruMelted
                ? isVertical
                  ? 1.18
                  : 1.05
                : inClimax
                ? [1.08, 1.18, 1.1]
                : atomImploding
                ? 0.65
                : 1.05,
              y: rimuruMelted
                ? isVertical
                  ? 95
                  : 70
                : hasDetonated && isZaWarudo
                ? -14
                : [-8, -24, -8],
            }}
            transition={{
              opacity: { duration: 0.25 },
              scale: inClimax
                ? { duration: 0.25, repeat: Infinity }
                : { type: 'spring', stiffness: 260, damping: 18 },
              y:
                rimuruMelted || (hasDetonated && isZaWarudo)
                  ? { type: 'spring', stiffness: 220, damping: 18 }
                  : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="relative z-20 flex flex-col items-center justify-center"
          >
            <div
              className="absolute rounded-full blur-3xl pointer-events-none"
              style={{
                width: isVertical ? '420px' : '340px',
                height: isVertical ? '420px' : '340px',
                background: rimuruMelted
                  ? 'radial-gradient(circle, rgba(251,146,60,0.22) 0%, transparent 70%)'
                  : theme.haloBg,
                transform: inClimax || atomImploding ? 'scale(1.35)' : 'scale(1)',
                transition: 'transform 0.3s ease',
              }}
            />

            <RimuruMascot
              variant={rimuruPalette}
              isMeltedFlat={rimuruMelted}
              glow={false}
              className={`${isVertical ? 'w-72' : 'w-60'} h-auto relative z-10`}
              style={{
                filter: rimuruMelted
                  ? 'drop-shadow(0 12px 24px rgba(249,115,22,0.45))'
                  : theme.rimuruGlow,
              }}
            />

            {rimuruMelted && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 px-4 py-1 rounded-full bg-black/65 border border-orange-300/60 text-amber-100 text-xs sm:text-sm font-kosugi tracking-wider shadow-lg"
              >
                💨 マナ切れ… (¡0% Maná — 100/100 Explosión!)
              </motion.div>
            )}
          </motion.div>

          {/* C. Título Gigante de Impacto Anime */}
          {showBigImpactTitle && (
            <motion.div
              key={`${powerId}-title`}
              initial={{ scale: 2.1, opacity: 0 }}
              animate={{ scale: hasDetonated ? [1.14, 1.0] : 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="absolute z-30 flex flex-col items-center text-center pointer-events-none px-4"
              style={{ top: isVertical ? '21%' : '12%' }}
            >
              <h1
                className="font-cinzel font-black leading-none tracking-[0.07em] uppercase"
                style={{
                  fontSize: isVertical
                    ? displayTitle.length > 18
                      ? 'clamp(42px, 6.4vw, 72px)'
                      : displayTitle.length > 13
                      ? 'clamp(48px, 7.6vw, 84px)'
                      : 'clamp(64px, 10vw, 114px)'
                    : displayTitle.length > 18
                    ? 'clamp(46px, 5.2vw, 94px)'
                    : displayTitle.length > 13
                    ? 'clamp(56px, 6.2vw, 110px)'
                    : 'clamp(74px, 8.2vw, 142px)',
                  background: theme.titleGrad,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: theme.titleFilter,
                }}
              >
                {displayTitle}
              </h1>
              <span
                className={`font-serifJp font-black tracking-[0.22em] text-white mt-1.5 ${
                  isVertical ? 'text-2xl' : 'text-xl sm:text-2xl'
                }`}
                style={{
                  textShadow: `0 0 22px ${power.accentHex}, 0 4px 12px rgba(0,0,0,0.95)`,
                }}
              >
                {power.jpName}
              </span>
            </motion.div>
          )}

          {/* D. Tarjeta de Evento (Usuario + Cantidad + Plataforma) */}
          <motion.div
            initial={{ opacity: 0, y: 45, scale: 0.86 }}
            animate={{
              opacity: t >= 0.35 ? 1 : 0,
              y: 0,
              scale: hasDetonated ? 1.04 : 0.96,
            }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className={`absolute z-30 w-full px-6 flex justify-center ${
              isVertical ? 'bottom-[12%]' : 'bottom-[7%]'
            }`}
          >
            <div
              className={`relative w-full rounded-3xl px-7 py-5 backdrop-blur-xl border-2 text-center shadow-2xl ${
                isVertical ? 'max-w-[880px]' : 'max-w-[680px]'
              }`}
              style={{
                background: theme.cardBg,
                borderColor: theme.cardBorder,
                boxShadow: theme.cardShadow,
              }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full mb-2 bg-black/45 border border-white/25">
                <span className="text-base">{alert?.icon || power.icon}</span>
                <span
                  className={`font-kosugi font-extrabold tracking-[0.16em] uppercase ${
                    isVertical ? 'text-base' : 'text-xs sm:text-sm'
                  } ${theme.badgeText}`}
                >
                  {alert?.badge || power.name}
                </span>
                {alert?.platform && (
                  <span className="text-[11px] font-mono text-white/65">({alert.platform})</span>
                )}
              </div>

              <h2
                className={`font-kosugi font-black text-white truncate leading-tight ${
                  isVertical ? 'text-5xl' : 'text-3xl sm:text-4xl'
                }`}
                style={{ textShadow: `0 0 20px ${power.accentHex}` }}
              >
                {alert?.name || 'Héroe del Stream'}
              </h2>

              {alert?.subtitle && (
                <p
                  className={`mt-1.5 font-kosugi font-medium truncate ${
                    isVertical ? 'text-2xl' : 'text-sm sm:text-base'
                  } ${theme.subText}`}
                >
                  {alert.subtitle}
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          CAPA 4: DESTELLOS A PANTALLA COMPLETA (EDGE-TO-EDGE SIN BORDES)
      ═══════════════════════════════════════════════════════════════════════ */}

      {/* ZA WARUDO: Domo de Inversión Negativa del Tiempo */}
      {zaWarudoInvertActive && (
        <div
          className="absolute inset-0 z-40 pointer-events-none"
          style={{
            backdropFilter: 'invert(1) hue-rotate(180deg) contrast(1.25)',
            WebkitBackdropFilter: 'invert(1) hue-rotate(180deg) contrast(1.25)',
            clipPath: `circle(${zaWarudoInvertRadius}% at 50% 50%)`,
            opacity: dt < 1.1 ? 0.92 : Math.max(0, 1 - (dt - 1.1) / 0.45),
          }}
        />
      )}

      {/* I AM ATOMIC: Corte "SHING!" en cruz (t = 6.70s) */}
      {atomShingIntensity > 0.01 && (
        <div
          className="absolute inset-0 z-40 pointer-events-none flex items-center justify-center"
          style={{ opacity: atomShingIntensity }}
        >
          <div
            className="absolute w-full"
            style={{
              height: `${Math.max(4, atomShingIntensity * 26)}px`,
              background:
                'linear-gradient(90deg, transparent 0%, #38BDF8 14%, #FFFFFF 50%, #C084FC 86%, transparent 100%)',
              boxShadow: '0 0 42px #FFFFFF, 0 0 90px #A855F7',
            }}
          />
          <div
            className="absolute h-full"
            style={{
              width: `${Math.max(3, atomShingIntensity * 14)}px`,
              background:
                'linear-gradient(180deg, transparent 0%, #C084FC 18%, #FFFFFF 50%, #38BDF8 82%, transparent 100%)',
              boxShadow: '0 0 42px #FFFFFF',
            }}
          />
        </div>
      )}

      {/* I AM ATOMIC: Destello BLANCO -> MORADO -> BLANCO */}
      {atomWhite1 > 0.01 && (
        <div className="absolute inset-0 z-50 pointer-events-none bg-white" style={{ opacity: atomWhite1 }} />
      )}
      {atomPurpleSurge > 0.01 && (
        <div
          className="absolute inset-0 z-50 pointer-events-none"
          style={{ opacity: atomPurpleSurge * 0.96, background: theme.flashBg }}
        />
      )}
      {atomWhite2 > 0.01 && (
        <div
          className="absolute inset-0 z-50 pointer-events-none"
          style={{
            opacity: atomWhite2 * 0.92,
            background:
              'radial-gradient(circle at 50% 50%, #FFFFFF 0%, #F5F3FF 48%, rgba(192,132,252,0.5) 100%)',
          }}
        />
      )}

      {/* DESTELLO GENÉRICO OPTIMIZADO PARA LOS DEMÁS PODERES */}
      {genericWhiteFlash > 0.01 && (
        <div
          className="absolute inset-0 z-50 pointer-events-none bg-white"
          style={{ opacity: genericWhiteFlash }}
        />
      )}
      {genericColorFlash > 0.01 && (
        <div
          className="absolute inset-0 z-50 pointer-events-none"
          style={{ opacity: genericColorFlash, background: theme.flashBg }}
        />
      )}
    </div>
  );
};
