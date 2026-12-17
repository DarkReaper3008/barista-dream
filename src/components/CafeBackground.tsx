/** Hand-drawn SVG café room (walls, windows, shelves, floor, counter).
 *  Extracted equipment PNGs are layered on the counter by CafeScene. */
export default function CafeBackground() {
  return (
    <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" className="cafe-bg-svg" aria-hidden="true">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8eed4" />
          <stop offset="100%" stopColor="#eedcb6" />
        </linearGradient>
        <linearGradient id="win" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff6d8" />
          <stop offset="100%" stopColor="#d9edf7" />
        </linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d3a465" />
          <stop offset="100%" stopColor="#b57f45" />
        </linearGradient>
        <linearGradient id="counter" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a6703a" />
          <stop offset="100%" stopColor="#7d4f24" />
        </linearGradient>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffdf8a" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffdf8a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="1280" height="720" fill="url(#wall)" />

      {/* windows */}
      {[128, 368].map((x) => (
        <g key={x}>
          <rect x={x} y="60" width="212" height="258" rx="20" fill="#8a5a33" />
          <rect x={x + 10} y="70" width="192" height="238" rx="14" fill="url(#win)" />
          <circle cx={x + 52} cy="112" r="22" fill="#ffffff" opacity="0.75" />
          <circle cx={x + 76} cy="104" r="16" fill="#ffffff" opacity="0.75" />
          <rect x={x + 118} y="170" width="62" height="138" rx="6" fill="#d9b48a" opacity="0.55" />
          <rect x={x + 134} y="150" width="30" height="158" rx="6" fill="#c9a06d" opacity="0.5" />
          <circle cx={x + 176} cy="286" r="20" fill="#9dc08b" opacity="0.8" />
          <line x1={x + 106} y1="70" x2={x + 106} y2="308" stroke="#8a5a33" strokeWidth="9" />
          <line x1={x + 10} y1="189" x2={x + 202} y2="189" stroke="#8a5a33" strokeWidth="9" />
          <rect x={x + 4} y="312" width="204" height="14" rx="6" fill="#a6703a" />
        </g>
      ))}

      {/* door (left) */}
      <g>
        <path d="M22 430 L22 196 Q22 150 68 150 Q114 150 114 196 L114 430 Z" fill="#8a5a33" />
        <path d="M32 420 L32 200 Q32 162 68 162 Q104 162 104 200 L104 420 Z" fill="#f3dfae" />
        <circle cx="68" cy="138" r="26" fill="#fff3cf" stroke="#8a5a33" strokeWidth="6" />
        <circle cx="96" cy="310" r="6" fill="#5d3a1e" />
        <rect x="44" y="352" width="48" height="52" rx="8" fill="#a6703a" stroke="#7d4f24" strokeWidth="4" />
      </g>

      {/* shelves with cups & jars (centre back) */}
      <g>
        <rect x="616" y="104" width="262" height="12" rx="5" fill="#9a6836" />
        <rect x="616" y="172" width="262" height="12" rx="5" fill="#9a6836" />
        {[636, 672, 708, 744, 792, 828].map((x, i) => (
          <g key={x}>
            <rect x={x} y="76" width="26" height="24" rx="5" fill={i % 2 ? '#fff6e6' : '#d9b48a'} stroke="#8a5a33" strokeWidth="3" />
            <path d={`M${x + 26} 82 q14 4 0 12`} fill="none" stroke="#8a5a33" strokeWidth="3" />
          </g>
        ))}
        <rect x="636" y="140" width="20" height="28" rx="4" fill="#a8542f" />
        <rect x="664" y="144" width="18" height="24" rx="4" fill="#7fae5a" />
        <rect x="690" y="140" width="20" height="28" rx="4" fill="#d9a441" />
        <g>
          <path d="M742 168 L750 138 L776 138 L784 168 Z" fill="#b45f3d" stroke="#8a5a33" strokeWidth="3" />
          <ellipse cx="752" cy="132" rx="10" ry="16" fill="#7fae5a" transform="rotate(-24 752 132)" />
          <ellipse cx="766" cy="126" rx="9" ry="18" fill="#9dc08b" transform="rotate(10 766 126)" />
          <ellipse cx="778" cy="134" rx="8" ry="14" fill="#6f9e57" transform="rotate(30 778 134)" />
        </g>
        {[812, 838].map((x) => (
          <g key={x}>
            <rect x={x} y="142" width="24" height="26" rx="6" fill="#fff6e6" stroke="#8a5a33" strokeWidth="3" />
            <ellipse cx={x + 12} cy="144" rx="10" ry="3.5" fill="#6b4423" />
          </g>
        ))}
      </g>

      {/* chalkboard menu */}
      <g>
        <rect x="908" y="66" width="158" height="116" rx="8" fill="#8a5a33" />
        <rect x="918" y="76" width="138" height="96" rx="5" fill="#3d4a43" />
        <text x="987" y="102" textAnchor="middle" fontSize="21" fontFamily="Georgia, serif" fill="#f3e5c3" fontStyle="italic">Menu</text>
        {[122, 140, 158].map((y, i) => (
          <line key={y} x1="936" y1={y} x2={936 + 96 - i * 18} y2={y} stroke="#f3e5c3" strokeWidth="3.4" strokeLinecap="round" opacity="0.85" />
        ))}
      </g>

      {/* counter shelf (right wall) */}
      <g>
        <rect x="1002" y="222" width="246" height="11" rx="5" fill="#9a6836" />
        {[1020, 1058, 1096, 1134, 1172].map((x, i) => (
          <g key={x}>
            <rect x={x} y="196" width="24" height={i % 2 ? 22 : 26} rx="5" fill={i % 3 ? '#fff6e6' : '#d9b48a'} stroke="#8a5a33" strokeWidth="3" />
          </g>
        ))}
        <g>
          <path d="M1210 222 L1216 198 L1238 198 L1244 222 Z" fill="#b45f3d" stroke="#8a5a33" strokeWidth="3" />
          <ellipse cx="1222" cy="192" rx="8" ry="13" fill="#7fae5a" transform="rotate(-20 1222 192)" />
          <ellipse cx="1236" cy="190" rx="7" ry="12" fill="#9dc08b" transform="rotate(18 1236 190)" />
        </g>
      </g>

      {/* pendant lamps */}
      {[250, 660, 1050].map((x) => (
        <g key={x}>
          <circle cx={x} cy="72" r="54" fill="url(#lampGlow)" />
          <line x1={x} y1="0" x2={x} y2="52" stroke="#5d3a1e" strokeWidth="3.4" />
          <path d={`M${x - 30} 78 L${x - 12} 48 L${x + 12} 48 L${x + 30} 78 Z`} fill="#b06a35" stroke="#7d4f24" strokeWidth="3" strokeLinejoin="round" />
          <circle cx={x} cy="82" r="8" fill="#ffe9a8" stroke="#d9a441" strokeWidth="2.4" />
        </g>
      ))}

      {/* string lights */}
      <g>
        <path d="M0 26 Q320 74 640 30 Q960 72 1280 24" fill="none" stroke="#8a5a33" strokeWidth="2.4" opacity="0.7" />
        {[90, 210, 340, 470, 600, 730, 860, 990, 1120, 1220].map((x, i) => (
          <circle key={x} cx={x} cy={34 + ((i * 37) % 26)} r="6" fill={i % 2 ? '#ffd98a' : '#ffb37a'} stroke="#d98a3d" strokeWidth="1.6" />
        ))}
      </g>

      {/* wainscot */}
      <rect x="0" y="330" width="1280" height="104" fill="#b57e46" />
      <rect x="0" y="324" width="1280" height="11" fill="#8a5a33" />
      {Array.from({ length: 27 }, (_, i) => (
        <line key={i} x1={i * 48 + 18} y1="340" x2={i * 48 + 18} y2="430" stroke="#9a6836" strokeWidth="2.6" opacity="0.8" />
      ))}

      {/* floor */}
      <rect x="0" y="430" width="1280" height="290" fill="url(#floor)" />
      {[472, 522, 582, 652].map((y) => (
        <line key={y} x1="0" y1={y} x2="1280" y2={y} stroke="#9a6836" strokeWidth="3" opacity="0.65" />
      ))}
      {[-80, 140, 360, 580, 800, 1020, 1240].map((x) => (
        <line key={x} x1={x} y1="430" x2={x - 90} y2="720" stroke="#9a6836" strokeWidth="2.6" opacity="0.55" />
      ))}
      <ellipse cx="408" cy="604" rx="318" ry="70" fill="#dcbc8a" />
      <ellipse cx="408" cy="604" rx="292" ry="60" fill="none" stroke="#b07a45" strokeWidth="4" />
      <ellipse cx="408" cy="604" rx="238" ry="46" fill="none" stroke="#c9a06d" strokeWidth="3" strokeDasharray="10 8" />

      {/* floor plant by counter */}
      <g>
        <path d="M948 618 L960 566 L992 566 L1004 618 Z" fill="#b45f3d" stroke="#7d4f24" strokeWidth="3.4" strokeLinejoin="round" />
        <ellipse cx="962" cy="552" rx="13" ry="26" fill="#7fae5a" transform="rotate(-26 962 552)" />
        <ellipse cx="982" cy="542" rx="12" ry="28" fill="#9dc08b" transform="rotate(6 982 542)" />
        <ellipse cx="1000" cy="554" rx="11" ry="22" fill="#6f9e57" transform="rotate(28 1000 554)" />
      </g>

      {/* counter (right) */}
      <g>
        <polygon points="985,392 1280,350 1280,414 985,458" fill="#dcae72" stroke="#8a5a33" strokeWidth="3.4" strokeLinejoin="round" />
        <polygon points="985,458 1280,414 1280,664 985,704" fill="url(#counter)" stroke="#7d4f24" strokeWidth="3.4" strokeLinejoin="round" />
        <polygon points="1018,492 1082,483 1082,618 1018,630" fill="none" stroke="#7d4f24" strokeWidth="4" />
        <polygon points="1112,478 1176,469 1176,604 1112,616" fill="none" stroke="#7d4f24" strokeWidth="4" />
        <polygon points="1206,463 1258,456 1258,588 1206,596" fill="none" stroke="#7d4f24" strokeWidth="4" />
        <line x1="985" y1="678" x2="1280" y2="638" stroke="#d9a441" strokeWidth="7" strokeLinecap="round" />
      </g>

      {/* steam wisps over counter */}
      <g stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.55">
        <path d="M1096 330 q10 -24 -2 -42 q-10 -16 0 -34" />
        <path d="M1132 322 q10 -22 -2 -40 q-10 -15 0 -30" />
      </g>
    </svg>
  );
}
