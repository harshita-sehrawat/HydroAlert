import React from 'react';

interface HydroAlertLogoProps {
  className?: string;
  size?: number;
  animated?: boolean;
}

export const HydroAlertLogo: React.FC<HydroAlertLogoProps> = ({
  className = '',
  size = 36,
  animated = false
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="HydroAlert Logo"
    >
      <defs>
        <linearGradient id="hydroShieldGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id="hydroDropGrad" x1="32" y1="18" x2="32" y2="47" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
      </defs>

      {/* Outer Shield Base */}
      <path
        d="M32 5L10 13.5V30.5C10 44.2 19.4 55.9 32 59.5C44.6 55.9 54 44.2 54 30.5V13.5L32 5Z"
        fill="url(#hydroShieldGrad)"
        stroke="#38BDF8"
        strokeWidth="2"
      />

      {/* Inner Radar Rings (Ultrasonic Wave Motif) */}
      <path
        d="M20 26C23.5 21.5 27.5 19.5 32 19.5C36.5 19.5 40.5 21.5 44 26"
        stroke="#E0F2FE"
        strokeWidth="2"
        strokeLinecap="round"
        opacity={animated ? '0.9' : '0.65'}
      />

      {/* Central Water Droplet */}
      <path
        d="M32 21C32 21 22.5 31.8 22.5 38.2C22.5 43.4 26.8 47.5 32 47.5C37.2 47.5 41.5 43.4 41.5 38.2C41.5 31.8 32 21 32 21Z"
        fill="url(#hydroDropGrad)"
      />

      {/* Alert Exclamation / Ripple Cutout inside Drop */}
      <rect x="30.6" y="30.5" width="2.8" height="8" rx="1.4" fill="#0284C7" />
      <circle cx="32" cy="42" r="1.6" fill="#0284C7" />
    </svg>
  );
};
