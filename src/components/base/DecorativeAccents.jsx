import React from 'react';

// Botones de control estilo ventana de SO / Indie Game JP (- ▢ ×)
export const WindowControls = ({ title = "", className = "" }) => {
  return (
    <div className={`flex items-center justify-between px-3 py-1.5 bg-rolero-secondary/20 rounded-t-xl border-b border-rolero-secondary/30 select-none ${className}`}>
      <span className="font-kosugi text-xs text-rolero-deep/70 tracking-wide font-medium flex items-center gap-1.5">
        <span className="text-rolero-pink text-xs">✦</span>
        {title}
      </span>
      <div className="flex items-center gap-1.5 text-rolero-deep/60 text-xs font-mono font-bold">
        <span className="w-3.5 h-3.5 rounded-full hover:bg-rolero-purple/20 flex items-center justify-center cursor-pointer transition-colors">─</span>
        <span className="w-3.5 h-3.5 rounded-full hover:bg-rolero-purple/20 flex items-center justify-center cursor-pointer transition-colors">▢</span>
        <span className="w-3.5 h-3.5 rounded-full hover:bg-rolero-pink/30 flex items-center justify-center cursor-pointer text-rolero-pink transition-colors">✕</span>
      </div>
    </div>
  );
};

// Accesorios de Destello y Estrellas en Pixel-art / Vector
export const SparkleIcon = ({ className = "text-rolero-pink", size = "md" }) => {
  const sizes = { sm: "w-3 h-3", md: "w-4 h-4", lg: "w-6 h-6" };
  return (
    <svg className={`${sizes[size]} ${className} animate-sparkle`} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
    </svg>
  );
};

// Corazón suave pastel
export const SoftHeartIcon = ({ className = "text-rolero-pink" }) => (
  <span className={`inline-block animate-pulse-slow ${className}`}>
    ♡
  </span>
);

// Ilustración de Nubes Pastel estilo Juego Indie en SVG
export const PastelCloudsIllustration = ({ className = "" }) => {
  return (
    <div className={`relative w-full h-24 overflow-hidden pointer-events-none select-none ${className}`}>
      <svg className="absolute bottom-0 w-full h-full text-rolero-secondary/30 fill-current" viewBox="0 0 1200 120" preserveAspectRatio="none">
        <path d="M0,0 C150,90 350,-40 500,40 C650,110 900,10 1200,60 L1200,120 L0,120 Z"></path>
      </svg>
      <svg className="absolute bottom-0 w-full h-3/4 text-rolero-purple/20 fill-current" viewBox="0 0 1200 120" preserveAspectRatio="none">
        <path d="M0,40 C200,10 400,80 700,20 C950,-20 1100,50 1200,30 L1200,120 L0,120 Z"></path>
      </svg>
      {/* Pequeños detalles de estrellas flotando sobre nubes */}
      <div className="absolute bottom-6 left-1/4 text-rolero-pink/60 text-xs animate-float">✦</div>
      <div className="absolute bottom-10 right-1/3 text-rolero-cyan/70 text-sm animate-float-slow">✧</div>
      <div className="absolute bottom-4 right-1/4 text-rolero-cream text-xs animate-sparkle">✦</div>
    </div>
  );
};
