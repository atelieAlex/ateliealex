import {useState} from 'react';
import {Palette} from 'lucide-react';
import type {EffectiveProductStatus, Product} from '../data/products';

interface ArtworkFrameProps {
  product: Product;
  effectiveStatus: EffectiveProductStatus;
  imageSrcOverride?: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
}

function BespokeSvgArtwork({variant}: {variant: NonNullable<Product['svgArtworkId']>}) {
  if (variant === 'gold-ochre-study') {
    return (
      <svg
        viewBox="0 0 800 600"
        className="h-full w-full object-cover"
        role="img"
        aria-label="Pintura abstrata a óleo em tons de mogno, terra sombra e folha de ouro"
      >
        <defs>
          <linearGradient id="bgUmber" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e110a" />
            <stop offset="45%" stopColor="#3c2212" />
            <stop offset="100%" stopColor="#26150b" />
          </linearGradient>
          <linearGradient id="goldLeafBand" x1="0%" y1="0%" x2="100%" y2="12%">
            <stop offset="0%" stopColor="#7a5b18" />
            <stop offset="30%" stopColor="#d4af37" />
            <stop offset="55%" stopColor="#f5e6a8" />
            <stop offset="80%" stopColor="#b88b26" />
            <stop offset="100%" stopColor="#694c12" />
          </linearGradient>
          <radialGradient id="amberGlow" cx="52%" cy="46%" r="48%">
            <stop offset="0%" stopColor="#d4af37" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#7d4a22" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1e110a" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="800" height="600" fill="url(#bgUmber)" />
        <rect width="800" height="600" fill="url(#amberGlow)" />

        {/* Painterly impasto ridges */}
        <path
          d="M0 175 Q 210 140, 410 182 T 800 162 L 800 285 Q 580 310, 360 272 T 0 296 Z"
          fill="#4f2f1a"
          opacity="0.82"
        />
        <path
          d="M0 325 Q 240 295, 480 335 T 800 315 L 800 450 Q 540 475, 290 435 T 0 462 Z"
          fill="#2d190e"
          opacity="0.92"
        />
        {/* Gilded 24k leaf horizon band */}
        <path
          d="M40 272 Q 220 256, 420 274 T 760 264 L 748 318 Q 520 332, 340 312 T 56 324 Z"
          fill="url(#goldLeafBand)"
          opacity="0.94"
        />
        {/* Fine palette knife accents */}
        <path
          d="M120 288 C 240 278, 360 296, 510 284 C 600 277, 665 289, 710 283"
          stroke="#fff3c4"
          strokeWidth="3"
          fill="none"
          opacity="0.65"
        />
        <path
          d="M90 215 C 210 198, 330 222, 460 205"
          stroke="#9e7429"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
        />
        <path
          d="M320 385 C 450 370, 580 395, 700 378"
          stroke="#8a5a2b"
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
          opacity="0.45"
        />
      </svg>
    );
  }

  // Florentine inlay decoupage box showcase
  return (
    <svg
      viewBox="0 0 800 600"
      className="h-full w-full object-cover"
      role="img"
      aria-label="Caixa artesanal florentina em madeira escura com marchetaria geométrica e filetes dourados"
    >
      <defs>
        <linearGradient id="tableWood" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#321e12" />
          <stop offset="100%" stopColor="#1b0f08" />
        </linearGradient>
        <linearGradient id="boxTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#633f24" />
          <stop offset="50%" stopColor="#4c2f1a" />
          <stop offset="100%" stopColor="#351f10" />
        </linearGradient>
        <linearGradient id="goldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8a6a1f" />
          <stop offset="50%" stopColor="#f5e6a8" />
          <stop offset="100%" stopColor="#9e7a24" />
        </linearGradient>
      </defs>

      <rect width="800" height="600" fill="url(#tableWood)" />
      <ellipse cx="400" cy="468" rx="255" ry="44" fill="#0d0603" opacity="0.65" />

      {/* Box body */}
      <polygon points="175,305 400,385 625,305 625,430 400,505 175,430" fill="#3a2213" stroke="#8a6a1f" strokeWidth="2" />
      <polygon points="400,385 625,305 625,430 400,505" fill="#2c190d" />

      {/* Box lid */}
      <polygon points="165,280 400,192 635,280 400,368" fill="url(#boxTop)" stroke="url(#goldTrim)" strokeWidth="4" />
      <polygon points="165,280 400,368 400,390 165,302" fill="#4f301a" stroke="#b38c2d" strokeWidth="1.5" />
      <polygon points="400,368 635,280 635,302 400,390" fill="#382111" stroke="#8a6a1f" strokeWidth="1.5" />

      {/* Florentine geometric inlay medallion on lid */}
      <polygon points="240,280 400,220 560,280 400,340" fill="none" stroke="url(#goldTrim)" strokeWidth="2.5" />
      <polygon points="295,280 400,240 505,280 400,320" fill="#2a170c" stroke="#d4af37" strokeWidth="2" />
      <polygon points="348,280 400,258 452,280 400,302" fill="#d4af37" opacity="0.88" />
      <circle cx="400" cy="280" r="9" fill="#2b1a10" stroke="#f5e6a8" strokeWidth="2" />

      {/* Brass front clasp */}
      <rect x="382" y="370" width="36" height="44" rx="4" fill="url(#goldTrim)" stroke="#2b1a10" strokeWidth="1.5" />
      <circle cx="400" cy="395" r="5" fill="#2b1a10" />
    </svg>
  );
}

export function ArtworkFrame({
  product,
  effectiveStatus,
  imageSrcOverride,
  className = '',
  imageClassName = '',
  priority = false,
}: ArtworkFrameProps) {
  const [imgError, setImgError] = useState(false);
  const isSold = effectiveStatus === 'vendido';
  const activeSrc = imageSrcOverride || product.imagem;

  return (
    <div className={`gilded-frame ${className}`}>
      <div className="gilded-frame-inner h-full w-full">
        {activeSrc && !imgError ? (
          <img
            src={activeSrc}
            alt={product.alt}
            referrerPolicy="no-referrer"
            loading={priority ? 'eager' : 'lazy'}
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover transition-all duration-300 ease-out ${
              isSold ? 'brightness-65 contrast-95 grayscale-[18%]' : ''
            } ${imageClassName}`}
          />
        ) : product.svgArtworkId && !imgError ? (
          <div
            className={`h-full w-full transition-all duration-300 ease-out ${
              isSold ? 'brightness-65 contrast-95 grayscale-[18%]' : ''
            } ${imageClassName}`}
          >
            <BespokeSvgArtwork variant={product.svgArtworkId} />
          </div>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#3e2615] to-[#23140b] p-6 text-center">
            <Palette className="h-8 w-8 text-[#d4af37]/70" aria-hidden="true" />
            <p className="font-serif-display text-lg text-[#f3e9d2]">{product.nome}</p>
          </div>
        )}

        {isSold && (
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a0e08]/65 via-transparent to-[#1a0e08]/25"
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}
