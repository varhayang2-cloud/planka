export const CHEMIN_AFRIQUE =
  'M31 14C38 9 50 8 57 14C63 19 62 25 65 27C70 24 76 28 74 33C73 37 68 36 66 40C64 45 70 47 76 45C82 43 88 47 86 53C84 59 76 60 74 66C72 72 68 76 64 82C60 88 56 95 49 97C43 98 40 92 38 86C36 79 33 74 28 70C23 66 17 62 15 56C13 50 9 46 10 40C11 34 16 32 15 26C14 20 24 17 31 14Z';

export function Afrique({ className = '', opacite = 1 }) {
  return (
    <svg viewBox="0 0 100 108" className={className} aria-hidden="true" opacity={opacite}>
      <path d={CHEMIN_AFRIQUE} fill="currentColor" />
    </svg>
  );
}

export function LogoMboa({ taille = 44, compact = false }) {
  return (
    <span className={`logo ${compact ? 'logo-compact' : ''}`}>
      <svg
        className="logo-marque"
        width={taille}
        height={taille}
        viewBox="0 0 64 64"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="degrade-logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F4DE8F" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#A9861F" />
          </linearGradient>
        </defs>
        <path
          d="M32 6c14.4 0 26 10.6 26 23.7 0 13.2-11.6 23.8-26 23.8-2.6 0-5.1-.3-7.4-.9L12 58l4.6-10.3C11.5 43.4 6 37.2 6 29.7 6 16.6 17.6 6 32 6Z"
          fill="none"
          stroke="url(#degrade-logo)"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <g transform="translate(21.5 15.5) scale(0.235)">
          <path d={CHEMIN_AFRIQUE} fill="url(#degrade-logo)" />
        </g>
      </svg>
      <span className="logo-texte">
        <span className="logo-mboa">Mboa</span>
        <span className="logo-chat">Chat</span>
      </span>
    </span>
  );
}

export function GlobeDore() {
  return (
    <div className="globe">
      <div className="globe-halo" aria-hidden="true" />
      <svg viewBox="0 0 240 240" className="globe-svg" aria-hidden="true">
        <defs>
          <linearGradient id="degrade-globe" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F6E3A1" />
            <stop offset="45%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#9C7C1C" />
          </linearGradient>
          <radialGradient id="sphere-globe" cx="35%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.22" />
            <stop offset="60%" stopColor="#D4AF37" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="120" cy="120" r="104" fill="url(#sphere-globe)" />
        <circle cx="120" cy="120" r="104" fill="none" stroke="url(#degrade-globe)" strokeWidth="1.8" opacity="0.85" />
        <circle cx="120" cy="120" r="88" fill="none" stroke="url(#degrade-globe)" strokeWidth="1" opacity="0.28" />

        <g stroke="url(#degrade-globe)" fill="none" strokeWidth="1" opacity="0.4">
          <ellipse cx="120" cy="120" rx="36" ry="104" />
          <ellipse cx="120" cy="120" rx="68" ry="104" />
          <ellipse cx="120" cy="120" rx="96" ry="104" />
          <line x1="16" y1="120" x2="224" y2="120" />
          <ellipse cx="120" cy="120" rx="104" ry="34" />
          <ellipse cx="120" cy="120" rx="104" ry="68" />
        </g>

        <g transform="translate(74 44) scale(1.02)">
          <path d={CHEMIN_AFRIQUE} fill="url(#degrade-globe)" opacity="0.95" />
        </g>
        <circle cx="120" cy="120" r="104" fill="none" stroke="#0A0A0A" strokeWidth="0" />
      </svg>
    </div>
  );
}

export function DrapeauCameroun({ taille = 22 }) {
  return (
    <svg
      width={taille}
      height={taille * 0.68}
      viewBox="0 0 30 20"
      className="drapeau"
      aria-hidden="true"
    >
      <rect width="30" height="20" rx="2" fill="#007A5E" />
      <rect x="10" width="10" height="20" fill="#CE1126" />
      <rect x="20" width="10" height="20" fill="#FCD116" />
      <path
        d="m15 6.4 1.05 2.9 3.05.1-2.42 1.86.85 2.94L15 12.42l-2.53 1.78.85-2.94-2.42-1.86 3.05-.1L15 6.4Z"
        fill="#FCD116"
      />
    </svg>
  );
}
