// Illustrated 90 px headers (kiln, schedule, energy) with textured ground bars and zoom button.

export const PT_ICONS = {
  kiln: "M12,2A7,7 0 0,1 19,9C19,11.38 17.81,13.47 16,14.74V17A1,1 0 0,1 15,18H9A1,1 0 0,1 8,17V14.74C6.19,13.47 5,11.38 5,9A7,7 0 0,1 12,2M9,21V20H15V21A1,1 0 0,1 14,22H10A1,1 0 0,1 9,21Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse: "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
};

export const svgPath = (d, cls = "icon") =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function zoomButton(open, t) {
  const label = t(open ? "zoom_out" : "zoom_in");
  return `<button class="zoom" type="button" title="${label}" aria-label="${label}" aria-expanded="${open}">${svgPath(open ? PT_ICONS.collapse : PT_ICONS.expand)}</button>`;
}

export function potteryScene({ layout, night, tone, animate, uid }) {
  const id = (n) => `${uid}${n}`;
  const hot = tone === "firing";
  const glow = hot ? "#fb923c" : tone === "cooling" ? "#38bdf8" : "#64748b";
  const pulse = animate && hot ? `<animate attributeName="opacity" values="1;0.45;1" dur="1.5s" repeatCount="indefinite"/>` : "";

  if (layout === "schedule") {
    return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <rect width="520" height="82" fill="${night ? "#1d1b1a" : "#f5efe9"}"/>
      <g transform="translate(335,18)">
        <rect width="140" height="54" rx="4" fill="${night ? "#262321" : "#ffffff"}" stroke="#a8a29e" stroke-width="1"/>
        <polyline points="10,44 45,28 85,12 105,12 132,42" fill="none" stroke="#ea580c" stroke-width="2.5" stroke-linecap="round"/>
      </g>
      <rect y="82" width="520" height="8" fill="${night ? "#3d332d" : "#b89c86"}"/>
      <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.18)"/>
    </svg>`;
  }

  if (layout === "energy") {
    return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <rect width="520" height="82" fill="${night ? "#1b2024" : "#eef2f5"}"/>
      <g transform="translate(358,18)">
        <rect x="0" y="14" width="44" height="46" rx="4" fill="#475569"/>
        <rect x="8" y="22" width="28" height="14" rx="2" fill="#0f172a"/>
        <rect x="12" y="27" width="16" height="4" fill="${glow}"/>
        <path d="M72 22 L84 22 L78 44 L94 44 L70 60 L76 42 L62 42 Z" fill="#f59e0b"/>
      </g>
      <rect y="82" width="520" height="8" fill="${night ? "#2c353d" : "#94a3b8"}"/>
      <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.18)"/>
    </svg>`;
  }

  return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <pattern id="${id("bk")}" width="24" height="8" patternUnits="userSpaceOnUse">
        <rect width="24" height="8" fill="${night ? "#3b2c25" : "#a87e62"}"/>
        <rect width="23" height="7" fill="${night ? "#4a382f" : "#bd9274"}"/>
      </pattern>
    </defs>
    <rect width="520" height="82" fill="${night ? "#1e1b19" : "#f4ede6"}"/>
    <!-- Ceramic vase on shelf -->
    <g transform="translate(342,36)">
      <path d="M12 4 L22 4 L20 12 C26 18 28 30 24 40 L10 40 C6 30 8 18 14 12 Z" fill="#0d9488"/>
      <rect x="0" y="40" width="40" height="4" fill="#7c5432"/>
    </g>
    <!-- Electric pottery kiln -->
    <g transform="translate(410,12)">
      <ellipse cx="32" cy="70" rx="28" ry="2.5" fill="rgba(0,0,0,0.24)"/>
      <rect x="10" y="58" width="5" height="12" fill="#475569"/>
      <rect x="49" y="58" width="5" height="12" fill="#475569"/>
      <rect x="8" y="14" width="48" height="46" rx="4" fill="#94a3b8" stroke="#64748b" stroke-width="1"/>
      <rect x="8" y="28" width="48" height="3" fill="#475569"/>
      <rect x="8" y="44" width="48" height="3" fill="#475569"/>
      <path d="M8 14 Q32 4 56 14 Z" fill="#64748b"/>
      <circle cx="32" cy="36" r="4" fill="#1e293b"/>
      <circle cx="32" cy="36" r="2.5" fill="${glow}">${pulse}</circle>
      <rect x="54" y="24" width="12" height="24" rx="2" fill="#334155"/>
      <rect x="57" y="28" width="6" height="4" fill="${glow}"/>
    </g>
    <rect y="82" width="520" height="8" fill="url(#${id("bk")})"/>
    <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.18)"/>
  </svg>`;
}
