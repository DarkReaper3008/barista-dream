import type { Customize } from '../game/types';
import { APRONS } from '../game/data';

export type BaristaPose = 'stand' | 'walk' | 'brew' | 'wipe' | 'tray';

interface Props {
  customize: Customize;
  pose?: BaristaPose;
  /** full asset path of drink icon to carry on tray, or null */
  carrying?: string | null;
  className?: string;
  style?: React.CSSProperties;
}

const SKIN = '#ffd9ae';
const SKIN_D = '#eec39a';
const OUTLINE = '#5d3a1e';
const SW = 3.2;

function Hair({ style, color }: { style: Customize['hairStyle']; color: string }) {
  const common = { fill: color, stroke: OUTLINE, strokeWidth: SW, strokeLinejoin: 'round' as const };
  switch (style) {
    case 'bun':
      return (
        <g>
          <circle cx="100" cy="8" r="13" {...common} />
          <path d="M63 56 Q64 16 100 14 Q136 16 137 56 Q118 32 100 32 Q82 32 63 56 Z" {...common} />
        </g>
      );
    case 'curly':
      return (
        <g {...common}>
          <circle cx="68" cy="42" r="12" />
          <circle cx="82" cy="24" r="14" />
          <circle cx="100" cy="16" r="14" />
          <circle cx="118" cy="22" r="13" />
          <circle cx="132" cy="40" r="11" />
          <circle cx="62" cy="58" r="9" />
          <circle cx="138" cy="58" r="9" />
        </g>
      );
    case 'braids':
      return (
        <g>
          <rect x="50" y="52" width="17" height="92" rx="8" {...common} />
          <rect x="133" y="52" width="17" height="92" rx="8" {...common} />
          <path d="M63 56 Q64 16 100 14 Q136 16 137 56 Q118 32 100 32 Q82 32 63 56 Z" {...common} />
          <line x1="100" y1="16" x2="100" y2="30" stroke={OUTLINE} strokeWidth="2.4" />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <path d="M61 54 Q62 10 100 8 Q138 10 139 54 Z" {...common} />
          <rect x="58" y="46" width="84" height="13" rx="6" fill={color} stroke={OUTLINE} strokeWidth={SW} />
        </g>
      );
    case 'crop':
      return <path d="M63 48 Q68 14 100 12 Q132 14 137 48 Q118 26 100 26 Q82 26 63 48 Z" {...common} />;
    case 'messy':
    default:
      return (
        <g>
          <path d="M62 58 Q58 12 92 10 Q102 2 110 10 Q136 10 138 54 Q126 30 114 44 Q106 24 94 42 Q78 28 62 58 Z" {...common} />
        </g>
      );
  }
}

function Face({ face }: { face: Customize['face'] }) {
  const ink = '#4a2c14';
  return (
    <g>
      <ellipse cx="75" cy="77" rx="7.5" ry="4.5" fill="#f2a0a0" opacity="0.55" />
      <ellipse cx="125" cy="77" rx="7.5" ry="4.5" fill="#f2a0a0" opacity="0.55" />
      {face === 'happy' ? (
        <g stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M79 65 Q86 54 93 65" />
          <path d="M107 65 Q114 54 121 65" />
        </g>
      ) : face === 'wink' ? (
        <g stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M79 62 L93 62" />
          <path d="M107 64 Q114 56 121 64" />
        </g>
      ) : (
        <g stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M79 64 Q86 57 93 64" />
          <path d="M107 64 Q114 57 121 64" />
        </g>
      )}
      <path d="M100 66 Q104 73 98 76" stroke="#d99a63" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {face === 'happy' ? (
        <g>
          <path d="M87 79 Q100 97 113 79 Q100 85 87 79 Z" fill="#8a4b3a" stroke={ink} strokeWidth="2" />
          <ellipse cx="100" cy="88" rx="6" ry="3.4" fill="#e77f7f" />
        </g>
      ) : (
        <path d="M88 80 Q100 90 112 80" stroke={ink} strokeWidth="2.8" fill="none" strokeLinecap="round" />
      )}
    </g>
  );
}

function Accessory({ kind, hairColor }: { kind: Customize['accessory']; hairColor: string }) {
  switch (kind) {
    case 'glasses':
      return (
        <g stroke="#4a2f18" strokeWidth="3" fill="rgba(255,255,255,0.15)">
          <circle cx="86" cy="63" r="13" />
          <circle cx="114" cy="63" r="13" />
          <line x1="99" y1="63" x2="101" y2="63" strokeWidth="4" />
          <line x1="73" y1="60" x2="64" y2="56" />
          <line x1="127" y1="60" x2="136" y2="56" />
        </g>
      );
    case 'cap':
      return (
        <g>
          <path d="M60 46 Q66 4 102 4 Q136 6 140 44 Q100 28 60 46 Z" fill="#6b4a2f" stroke={OUTLINE} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M138 42 Q162 40 166 50 Q150 56 136 50 Z" fill="#54391f" stroke={OUTLINE} strokeWidth={SW} strokeLinejoin="round" />
        </g>
      );
    case 'headband':
      return (
        <g>
          <path d="M62 42 Q100 20 138 42" stroke="#c46a3a" strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M134 28 L152 18 L148 34 Z" fill="#c46a3a" stroke={OUTLINE} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M136 32 L154 36 L140 44 Z" fill="#c46a3a" stroke={OUTLINE} strokeWidth="2.4" strokeLinejoin="round" />
        </g>
      );
    case 'pin':
      return (
        <g>
          <circle cx="120" cy="152" r="10" fill="#f2c14e" stroke={OUTLINE} strokeWidth="2.6" />
          <ellipse cx="120" cy="152" rx="4" ry="6" fill="#6b4423" transform="rotate(20 120 152)" />
          <path d="M117 147 Q121 152 118 157" stroke="#f3e5c3" strokeWidth="1.8" fill="none" />
        </g>
      );
    case 'watch':
      return (
        <g>
          <rect x="40" y="176" width="20" height="13" rx="5" fill="#333340" stroke={OUTLINE} strokeWidth="2.2" />
          <rect x="45" y="179" width="10" height="7" rx="2" fill="#7dd3fc" />
        </g>
      );
    case 'mustache':
      return <path d="M82 80 Q100 70 118 80 Q104 86 100 82 Q96 86 82 80 Z" fill={hairColor} stroke={OUTLINE} strokeWidth="2.2" strokeLinejoin="round" />;
    default:
      return null;
  }
}

export default function BaristaFigure({ customize, pose = 'stand', carrying = null, className, style }: Props) {
  const apron = APRONS.find((a) => a.id === customize.apron) ?? APRONS[0];
  const pants = customize.base === 'mia' ? '#46617f' : '#55483a';
  const walking = pose === 'walk';
  const showTray = pose === 'tray' || (pose === 'stand' && !!carrying);
  const showCupHand = pose === 'walk' && !!carrying;

  const leftArm =
    pose === 'brew' ? 'M68 124 L46 168 L62 206' : 'M68 124 L50 166 L48 206';
  const rightArm =
    pose === 'wipe'
      ? 'M132 124 L158 164 L168 206'
      : pose === 'brew'
        ? 'M132 124 L154 168 L138 206'
        : showTray
          ? 'M132 124 L158 146 L162 174'
          : showCupHand
            ? 'M132 124 L154 162 L140 190'
            : 'M132 124 L150 166 L152 206';

  return (
    <svg
      viewBox="0 0 200 330"
      className={`barista-fig${walking ? ' walking' : ''} ${className ?? ''}`}
      style={style}
      role="img"
      aria-label={customize.name}
    >
      <ellipse cx="100" cy="314" rx="54" ry="10" fill="#000" opacity="0.18" />
      {/* legs */}
      <g className="legL">
        <rect x="76" y="216" width="19" height="80" rx="8" fill={pants} stroke={OUTLINE} strokeWidth={SW} />
        <ellipse cx="84" cy="301" rx="15" ry="8" fill="#6b4423" stroke={OUTLINE} strokeWidth="2.6" />
      </g>
      <g className="legR">
        <rect x="105" y="216" width="19" height="80" rx="8" fill={pants} stroke={OUTLINE} strokeWidth={SW} />
        <ellipse cx="114" cy="301" rx="15" ry="8" fill="#6b4423" stroke={OUTLINE} strokeWidth="2.6" />
      </g>
      {/* left arm (behind apron edge) */}
      <path d={leftArm} fill="none" stroke={customize.shirt} strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" />
      <path d={leftArm} fill="none" stroke={SKIN} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0 26 40" strokeDashoffset="-24" />
      {/* torso shirt */}
      <path d="M62 108 Q100 96 138 108 L136 224 Q100 236 64 224 Z" fill={customize.shirt} stroke={OUTLINE} strokeWidth={SW} strokeLinejoin="round" />
      {/* apron */}
      <path d="M74 116 L126 116 L134 234 Q100 246 66 234 Z" fill={apron.hex} stroke={OUTLINE} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M78 118 L70 98 M122 118 L130 98" stroke={apron.dark} strokeWidth="7" strokeLinecap="round" />
      <rect x="84" y="190" width="32" height="24" rx="4" fill="none" stroke={apron.dark} strokeWidth="3" />
      <path d="M66 234 Q100 246 134 234" fill="none" stroke={apron.dark} strokeWidth="3" />
      {/* right arm */}
      <path d={rightArm} fill="none" stroke={customize.shirt} strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" />
      <path d={rightArm} fill="none" stroke={SKIN} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0 26 42" strokeDashoffset="-24" />
      {/* hands */}
      <circle cx={pose === 'brew' ? 62 : 48} cy={pose === 'brew' ? 208 : 208} r="9" fill={SKIN} stroke={OUTLINE} strokeWidth="2.6" />
      {!showTray && !showCupHand && pose !== 'wipe' && (
        <circle cx={pose === 'brew' ? 138 : 152} cy="208" r="9" fill={SKIN} stroke={OUTLINE} strokeWidth="2.6" />
      )}
      {pose === 'wipe' && (
        <g transform="rotate(24 168 210)">
          <rect x="152" y="198" width="34" height="20" rx="8" fill="#f2c14e" stroke={OUTLINE} strokeWidth="2.6" />
          <circle cx="160" cy="205" r="2.4" fill="#d9a62e" />
          <circle cx="170" cy="210" r="2.4" fill="#d9a62e" />
          <circle cx="178" cy="204" r="2.4" fill="#d9a62e" />
        </g>
      )}
      {/* tray + drink */}
      {showTray && (
        <g>
          <ellipse cx="163" cy="178" rx="36" ry="8" fill="#8a5a33" stroke={OUTLINE} strokeWidth="2.6" />
          <ellipse cx="163" cy="175" rx="30" ry="5.5" fill="#c99a5f" />
          {carrying ? (
            <image href={carrying} x="143" y="132" width="42" height="42" preserveAspectRatio="xMidYMid meet" />
          ) : (
            <g>
              <rect x="152" y="154" width="20" height="18" rx="4" fill="#fff6e6" stroke={OUTLINE} strokeWidth="2.4" />
              <path d="M172 160 q12 3 0 9" fill="none" stroke={OUTLINE} strokeWidth="2.4" />
              <ellipse cx="162" cy="155" rx="9" ry="3" fill="#6b4423" />
            </g>
          )}
        </g>
      )}
      {showCupHand && carrying && (
        <image href={carrying} x="118" y="150" width="46" height="46" preserveAspectRatio="xMidYMid meet" />
      )}
      {/* neck + head */}
      <rect x="91" y="84" width="18" height="26" rx="7" fill={SKIN_D} stroke={OUTLINE} strokeWidth="2.6" />
      <circle cx="65" cy="63" r="7" fill={SKIN} stroke={OUTLINE} strokeWidth="2.6" />
      <circle cx="135" cy="63" r="7" fill={SKIN} stroke={OUTLINE} strokeWidth="2.6" />
      <ellipse cx="100" cy="59" rx="35" ry="39" fill={SKIN} stroke={OUTLINE} strokeWidth={SW} />
      <Hair style={customize.hairStyle} color={customize.hairColor} />
      <Face face={customize.face} />
      <Accessory kind={customize.accessory} hairColor={customize.hairColor} />
    </svg>
  );
}
