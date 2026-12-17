import type { ReactNode } from 'react';
import { asset } from '../game/data';

export function WoodButton({
  children,
  onClick,
  variant = 'wood',
  disabled,
  className = '',
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'wood' | 'green' | 'red' | 'cream';
  disabled?: boolean;
  className?: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`wood-btn wood-btn--${variant} ${className}`}
    >
      {children}
    </button>
  );
}

export function PanelShell({
  title,
  onClose,
  children,
  wide,
}: {
  title: string;
  onClose?: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="panel-overlay">
      <div className={`panel-frame${wide ? ' panel-frame--wide' : ''}`}>
        <div className="panel-header">
          <span className="panel-header-title">{title}</span>
        </div>
        {onClose && (
          <button type="button" className="panel-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        )}
        <div className="panel-body">{children}</div>
      </div>
    </div>
  );
}

export function Pill({
  icon,
  children,
  className = '',
}: {
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`hud-pill ${className}`}>
      {icon}
      <span>{children}</span>
    </div>
  );
}

export function StarRating({ value, size = 34 }: { value: number; size?: number }) {
  return (
    <div className="star-rating" role="img" aria-label={`${value} stars`}>
      {[0, 1, 2].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" style={{ opacity: i < value ? 1 : 0.45 }}>
          <polygon
            points="12,2 14.9,8.6 22,9.3 16.6,13.8 18.2,21 12,17.2 5.8,21 7.4,13.8 2,9.3 9.1,8.6"
            fill={i < value ? '#f2c14e' : '#cfc0a0'}
            stroke={i < value ? '#b5761a' : '#a08b64'}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" className={`toggle${on ? ' toggle--on' : ''}`} onClick={() => onChange(!on)} aria-pressed={on}>
      <span className="toggle-knob" />
      <span className="toggle-label">{label}</span>
      <span className="toggle-state">{on ? 'ON' : 'OFF'}</span>
    </button>
  );
}

const S = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  viewBox: '0 0 24 24',
};

export const CartIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <path d="M2.5 3.5h2.2l2.4 12.2a1.6 1.6 0 0 0 1.6 1.3h8.9a1.6 1.6 0 0 0 1.6-1.3L20.8 7H6" />
    <circle cx="9.5" cy="20.6" r="1.5" />
    <circle cx="17" cy="20.6" r="1.5" />
  </svg>
);
export const BookIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <path d="M5 3.5h13.5v17H5z" />
    <path d="M8.5 7.5h7M8.5 11h7" />
  </svg>
);
export const GearIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4M5.2 5.2l2.4 2.4M16.4 16.4l2.4 2.4M18.8 5.2l-2.4 2.4M7.6 16.4l-2.4 2.4" />
  </svg>
);
export const GiftIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <rect x="3.5" y="9.5" width="17" height="4" rx="1" />
    <path d="M5.5 13.5h13V21h-13zM12 9.5V21" />
    <path d="M12 9.5c-4 0-5.5-1.6-5.5-3.2C6.5 4.7 8 4 9.3 4.6 11 5.4 12 9.5 12 9.5zm0 0c4 0 5.5-1.6 5.5-3.2 0-1.6-1.5-2.3-2.8-1.7C13 5.4 12 9.5 12 9.5z" />
  </svg>
);
export const TrophyIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <path d="M7 3.5h10v5.2a5 5 0 0 1-10 0z" />
    <path d="M7 5H4.2c0 3 1.5 4.6 3.4 4.8M17 5h2.8c0 3-1.5 4.6-3.4 4.8M12 13.7v3.3M8.5 20.5h7M12 17l1.8 3.5H10.2z" />
  </svg>
);
export const PauseIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <rect x="6" y="4.5" width="4" height="15" rx="1.2" />
    <rect x="14" y="4.5" width="4" height="15" rx="1.2" />
  </svg>
);
export const PlayIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <path d="M7 4.5 L19 12 L7 19.5 Z" />
  </svg>
);
export const HomeIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <path d="M3.5 11 L12 3.5 L20.5 11" />
    <path d="M5.5 9.5V20h4.8v-5.2h3.4V20h4.8V9.5" />
  </svg>
);
export const UsersIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3.5 19.5c.8-3 2.9-4.4 5.5-4.4s4.7 1.4 5.5 4.4" />
    <circle cx="17" cy="9.5" r="2.6" />
    <path d="M16.5 15.2c2 .2 3.4 1.4 4 4" />
  </svg>
);
export const ClockIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3.2 2" />
  </svg>
);
export const CheckIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <path d="M4 12.5 L9.5 18 L20 6.5" />
  </svg>
);
export const LockIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
    <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" />
    <circle cx="12" cy="15.2" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);
export const HeartIcon = ({ size = 20, filled = true }: { size?: number; filled?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      d="M12 20.5 C6 16 3 12.6 3 9.2 C3 6.4 5.1 4.5 7.7 4.5 C9.4 4.5 11.1 5.4 12 7 C12.9 5.4 14.6 4.5 16.3 4.5 C18.9 4.5 21 6.4 21 9.2 C21 12.6 18 16 12 20.5 Z"
      fill={filled ? '#e14b4b' : 'rgba(120,90,60,0.35)'}
      stroke="#8a2f2f"
      strokeWidth="1.6"
    />
  </svg>
);
export const BeanIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <ellipse cx="12" cy="12" rx="8" ry="10" fill="#6b4423" stroke="#4a2c14" strokeWidth="1.6" transform="rotate(18 12 12)" />
    <path d="M10 3.5 Q14.5 11 10.5 20.5" fill="none" stroke="#f3e5c3" strokeWidth="2" strokeLinecap="round" transform="rotate(18 12 12)" />
  </svg>
);
export const HammerIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} {...S}>
    <path d="M13.5 3.8 L20 10.3 M11 4.5 L19.5 13" />
    <path d="M10 6 L17.5 13.5 L14.5 16.5 L7 9 Z" fill="currentColor" stroke="none" opacity="0.9" />
    <path d="M8.5 11.5 L3 20.5" />
  </svg>
);
