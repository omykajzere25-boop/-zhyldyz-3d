import type { SectionId } from '../types/lesson';

interface ModuleVisualProps {
  sectionId: SectionId;
}

/**
 * Distinct minimal spatial SVG visual motifs for each primary 3D section.
 * These are editorial visual identifiers — not fake interactive 3D viewers.
 */
export function ModuleVisual({ sectionId }: ModuleVisualProps) {
  if (sectionId === 'modeling') {
    return (
      <div className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-[20px] bg-gradient-to-br from-cyan-50/90 via-sky-50/70 to-white border border-cyan-100/80">
        <div
          className="pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full opacity-55"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.28) 0%, transparent 72%)' }}
        />
        <svg
          viewBox="0 0 180 120"
          className="h-28 w-44 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-0.5"
          fill="none"
          aria-hidden="true"
        >
          {/* Coordinate axes */}
          <line x1="90" y1="64" x2="146" y2="90" stroke="#06b6d4" strokeOpacity="0.32" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="90" y1="64" x2="34" y2="90" stroke="#0ea5e9" strokeOpacity="0.32" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="90" y1="64" x2="90" y2="12" stroke="#0284c7" strokeOpacity="0.32" strokeWidth="1" strokeDasharray="3 3" />
          {/* Isometric glass cube wireframe */}
          <polygon points="90,22 128,42 90,62 52,42" fill="rgba(255,255,255,0.78)" stroke="#0891b2" strokeOpacity="0.55" strokeWidth="1.4" />
          <polygon points="52,42 90,62 90,100 52,80" fill="rgba(56,189,248,0.2)" stroke="#0284c7" strokeOpacity="0.5" strokeWidth="1.3" />
          <polygon points="90,62 128,42 128,80 90,100" fill="rgba(20,184,166,0.18)" stroke="#0d9488" strokeOpacity="0.5" strokeWidth="1.3" />
          {/* Internal mesh lines */}
          <line x1="71" y1="32" x2="109" y2="52" stroke="#06b6d4" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="109" y1="32" x2="71" y2="52" stroke="#06b6d4" strokeOpacity="0.35" strokeWidth="1" />
          {/* Vertex nodes */}
          <circle cx="90" cy="22" r="2.8" fill="#06b6d4" />
          <circle cx="128" cy="42" r="2.5" fill="#0ea5e9" />
          <circle cx="52" cy="42" r="2.5" fill="#0ea5e9" />
          <circle cx="90" cy="62" r="3" fill="#0284c7" />
        </svg>
      </div>
    );
  }

  if (sectionId === 'panorama') {
    return (
      <div className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-[20px] bg-gradient-to-br from-sky-50/90 via-indigo-50/45 to-white border border-sky-100/80">
        <div
          className="pointer-events-none absolute -bottom-8 -left-6 h-28 w-28 rounded-full opacity-50"
          style={{ background: 'radial-gradient(circle, rgba(14,165,233,0.26) 0%, transparent 72%)' }}
        />
        <svg
          viewBox="0 0 180 120"
          className="h-28 w-44 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-0.5"
          fill="none"
          aria-hidden="true"
        >
          {/* Outer spherical latitude ring */}
          <ellipse cx="90" cy="60" rx="68" ry="22" fill="rgba(224,242,254,0.34)" stroke="#0ea5e9" strokeOpacity="0.55" strokeWidth="1.4" />
          {/* Curved horizon arc */}
          <circle cx="90" cy="60" r="44" fill="rgba(255,255,255,0.45)" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1.2" />
          <ellipse cx="90" cy="60" rx="22" ry="44" stroke="#0284c7" strokeOpacity="0.42" strokeWidth="1.2" />
          <ellipse cx="90" cy="60" rx="44" ry="14" stroke="#7c3aed" strokeOpacity="0.28" strokeWidth="1.1" strokeDasharray="4 4" />
          {/* Focal camera point */}
          <circle cx="90" cy="60" r="5" fill="rgba(14,165,233,0.2)" stroke="#0284c7" strokeWidth="1.3" />
          <circle cx="90" cy="60" r="2" fill="#0284c7" />
          {/* View angle marker */}
          <text x="130" y="31" fill="#0369a1" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
            360°
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-[20px] bg-gradient-to-br from-teal-50/90 via-cyan-50/60 to-white border border-teal-100/80">
      <div
        className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 h-28 w-40 rounded-full opacity-45"
        style={{ background: 'radial-gradient(circle, rgba(20,184,166,0.24) 0%, transparent 72%)' }}
      />
      <svg
        viewBox="0 0 180 120"
        className="h-28 w-44 transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-0.5"
        fill="none"
        aria-hidden="true"
      >
        {/* Spatial path curves linking tour waypoints */}
        <path
          d="M36 78 C64 78, 66 36, 94 36 C122 36, 122 72, 148 64"
          stroke="#14b8a6"
          strokeOpacity="0.65"
          strokeWidth="1.8"
          strokeDasharray="4 4"
        />
        {/* Waypoint planes */}
        <ellipse cx="36" cy="78" rx="16" ry="7" fill="rgba(20,184,166,0.16)" stroke="#0d9488" strokeOpacity="0.55" strokeWidth="1.2" />
        <ellipse cx="94" cy="36" rx="18" ry="8" fill="rgba(14,165,233,0.18)" stroke="#0284c7" strokeOpacity="0.55" strokeWidth="1.2" />
        <ellipse cx="148" cy="64" rx="16" ry="7" fill="rgba(124,58,237,0.14)" stroke="#7c3aed" strokeOpacity="0.48" strokeWidth="1.2" />
        {/* Hotspot beacon cores */}
        <circle cx="36" cy="78" r="3.5" fill="#0d9488" />
        <circle cx="94" cy="36" r="4" fill="#0284c7" />
        <circle cx="148" cy="64" r="3.5" fill="#7c3aed" />
        {/* Label numbers */}
        <text x="32" y="99" fill="#0f766e" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">01</text>
        <text x="90" y="21" fill="#0369a1" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">02</text>
        <text x="144" y="85" fill="#6d28d9" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">03</text>
      </svg>
    </div>
  );
}
