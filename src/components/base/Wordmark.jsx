import React from 'react';

/**
 * Componente Wordmark "ROLERO"
 * Soporta varias modalidades basadas en el manual de marca:
 * - primary: Versión horizontal con caracteres en japonés "ロレロ"
 * - compact: Tamaño reducido sin subtexto
 * - japanese: Prioriza el texto japonés
 * - decorative: Con fuentes serif JP para acentos elegantes
 */
export const Wordmark = ({ variant = 'primary', className = '', size = 'md' }) => {
  const sizeClasses = {
    sm: 'text-2xl',
    md: 'text-4xl md:text-5xl',
    lg: 'text-6xl md:text-7xl',
    xl: 'text-8xl md:text-9xl',
  };

  if (variant === 'japanese') {
    return (
      <div className={`flex flex-col items-center select-none ${className}`}>
        <span className="font-kosugi text-rolero-purple tracking-widest text-3xl font-bold">
          ロレロ
        </span>
      </div>
    );
  }

  if (variant === 'decorative') {
    return (
      <div className={`flex flex-col items-center select-none ${className}`}>
        <span className="font-serifJp text-rolero-deep tracking-wider text-2xl font-medium flex items-center gap-2">
          <span className="text-rolero-pink text-xs">✦</span>
          ロレロ
          <span className="text-rolero-pink text-xs">✦</span>
        </span>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`font-kosugi font-black tracking-tight text-rolero-purple select-none ${sizeClasses[size]} ${className}`}>
        ROLERO
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      {/* Principal Wordmark */}
      <h1 className={`font-kosugi font-extrabold tracking-tight text-rolero-purple ${sizeClasses[size]} drop-shadow-[0_4px_12px_rgba(167,139,250,0.25)] flex items-center justify-center gap-3 leading-none`}>
        ROLERO
      </h1>
      
      {/* Subtexto Japonés con Destellos */}
      <div className="flex items-center gap-3 mt-2 text-rolero-pink font-serifJp text-base md:text-lg">
        <span className="text-xs opacity-80 animate-sparkle">✦</span>
        <span className="text-xs opacity-80">✦</span>
        <span className="font-bold tracking-widest text-rolero-pink/90 px-1">ロレロ</span>
        <span className="text-xs opacity-80">✦</span>
        <span className="text-xs opacity-80 animate-sparkle">✦</span>
      </div>
    </div>
  );
};
