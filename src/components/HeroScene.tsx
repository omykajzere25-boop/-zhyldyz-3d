import { useEffect, useState } from 'react';

/**
 * Spatial glass hero centerpiece rendered cleanly with CSS gradients,
 * SVG geodesic curves, and three gently floating geometric satellites.
 * Respects prefers-reduced-motion and keeps animations GPU-composited.
 */
export function HeroScene() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 18;
      const y = (e.clientY / window.innerHeight - 0.5) * 14;
      setTilt({ x, y });
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <div
      className="relative mx-auto flex h-[320px] w-full max-w-[460px] items-center justify-center sm:h-[380px] sm:max-w-[540px] lg:h-[420px] select-none"
      aria-hidden="true"
    >
      {/* Ambient soft aura behind the glass planet */}
      <div
        className="pointer-events-none absolute h-[300px] w-[300px] rounded-full sm:h-[360px] sm:w-[360px]"
        style={{
          background:
            'radial-gradient(circle, rgba(56, 189, 248, 0.28) 0%, rgba(45, 212, 191, 0.14) 38%, rgba(167, 139, 250, 0.08) 62%, rgba(255, 255, 255, 0) 76%)',
          filter: 'blur(26px)',
        }}
      />

      {/* Tilted outer orbital ring */}
      <div
        className="pointer-events-none absolute h-[280px] w-[280px] sm:h-[350px] sm:w-[350px] lg:h-[390px] lg:w-[390px] transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${tilt.x * -0.45}px, ${tilt.y * -0.35}px, 0)`,
        }}
      >
        <svg viewBox="0 0 400 400" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id="orbitGradA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#14b8a6" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.32" />
            </linearGradient>
            <linearGradient id="orbitGradB" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0.14" />
            </linearGradient>
          </defs>
          <ellipse
            cx="200"
            cy="200"
            rx="184"
            ry="68"
            transform="rotate(-22 200 200)"
            fill="none"
            stroke="url(#orbitGradA)"
            strokeWidth="1.4"
          />
          <ellipse
            cx="200"
            cy="200"
            rx="168"
            ry="54"
            transform="rotate(28 200 200)"
            fill="none"
            stroke="url(#orbitGradB)"
            strokeWidth="1"
            strokeDasharray="6 6"
          />
        </svg>
      </div>

      {/* Central luminous translucent 3D sphere */}
      <div
        className="animate-float-slow relative z-10 flex items-center justify-center transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${tilt.x * 0.6}px, ${tilt.y * 0.6}px, 0)`,
        }}
      >
        <div
          className="relative h-[200px] w-[200px] rounded-full sm:h-[248px] sm:w-[248px] lg:h-[272px] lg:w-[272px]"
          style={{
            background:
              'radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.96) 0%, rgba(224, 242, 254, 0.86) 24%, rgba(125, 211, 252, 0.56) 52%, rgba(45, 212, 191, 0.36) 76%, rgba(139, 92, 246, 0.34) 100%)',
            boxShadow:
              '0 36px 72px -24px rgba(2, 132, 199, 0.42), 0 12px 30px -10px rgba(20, 184, 166, 0.25), inset -18px -26px 46px rgba(124, 58, 237, 0.16), inset 14px 18px 34px rgba(255, 255, 255, 0.88)',
            border: '1px solid rgba(255, 255, 255, 0.88)',
            backdropFilter: 'blur(12px)',
          }}
        >
          {/* Geodesic SVG latitude/longitude wireframe inside the glass sphere */}
          <svg
            viewBox="0 0 260 260"
            className="animate-spin-slow absolute inset-0 h-full w-full opacity-65"
            style={{ animationDuration: '60s' }}
          >
            <defs>
              <linearGradient id="wireGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                <stop offset="55%" stopColor="#0ea5e9" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.35" />
              </linearGradient>
            </defs>
            {/* Outer subtle circle */}
            <circle cx="130" cy="130" r="118" fill="none" stroke="url(#wireGrad)" strokeWidth="0.9" />
            {/* Meridians */}
            <ellipse cx="130" cy="130" rx="46" ry="118" fill="none" stroke="url(#wireGrad)" strokeWidth="1" />
            <ellipse cx="130" cy="130" rx="88" ry="118" fill="none" stroke="url(#wireGrad)" strokeWidth="0.9" />
            {/* Parallels */}
            <ellipse cx="130" cy="130" rx="118" ry="38" fill="none" stroke="url(#wireGrad)" strokeWidth="1" />
            <ellipse cx="130" cy="130" rx="118" ry="82" fill="none" stroke="url(#wireGrad)" strokeWidth="0.85" />
            {/* Diagonal structural plane */}
            <ellipse
              cx="130"
              cy="130"
              rx="106"
              ry="32"
              transform="rotate(-32 130 130)"
              fill="none"
              stroke="rgba(255,255,255,0.72)"
              strokeWidth="1.2"
            />
          </svg>

          {/* Inner faceted geometric core */}
          <svg
            viewBox="0 0 200 200"
            className="animate-spin-reverse-slow absolute inset-[16%] h-[68%] w-[68%] opacity-80"
          >
            <polygon
              points="100,24 166,62 166,138 100,176 34,138 34,62"
              fill="rgba(255, 255, 255, 0.22)"
              stroke="rgba(255, 255, 255, 0.85)"
              strokeWidth="1.4"
            />
            <polygon
              points="100,24 166,62 100,100 34,62"
              fill="rgba(186, 230, 253, 0.34)"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="1"
            />
            <polygon
              points="100,100 166,62 166,138 100,176"
              fill="rgba(14, 165, 233, 0.16)"
              stroke="rgba(255, 255, 255, 0.65)"
              strokeWidth="1"
            />
            <line x1="100" y1="100" x2="100" y2="176" stroke="rgba(255,255,255,0.8)" strokeWidth="1" />
            <line x1="100" y1="100" x2="34" y2="138" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
            <line x1="100" y1="100" x2="166" y2="138" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
          </svg>

          {/* Glossy Apple-inspired top-left specular highlight */}
          <div
            className="pointer-events-none absolute top-[12%] left-[16%] h-[28%] w-[42%] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.22) 55%, rgba(255,255,255,0) 78%)',
              transform: 'rotate(-28deg)',
            }}
          />
        </div>

        {/* Soft floating ground shadow beneath the planet */}
        <div
          className="pointer-events-none absolute -bottom-10 h-6 w-[66%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(14, 116, 174, 0.22) 0%, rgba(14, 116, 174, 0) 72%)',
            filter: 'blur(6px)',
          }}
        />
      </div>

      {/* Floating geometric object 1: Translucent Cyan Cube (top-left) */}
      <div
        className="animate-orbit-a absolute top-[10%] left-[8%] z-20 sm:top-[12%] sm:left-[10%] transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${tilt.x * 1.15}px, ${tilt.y * 0.9}px, 0)`,
        }}
      >
        <div className="relative flex h-14 w-14 items-center justify-center sm:h-16 sm:w-16">
          <svg viewBox="0 0 80 80" className="h-full w-full drop-shadow-[0_14px_20px_rgba(6,182,212,0.28)]">
            <defs>
              <linearGradient id="cubeTop" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.72" />
              </linearGradient>
              <linearGradient id="cubeLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0.45" />
              </linearGradient>
              <linearGradient id="cubeRight" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.58" />
                <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.4" />
              </linearGradient>
            </defs>
            <polygon points="40,10 66,24 40,38 14,24" fill="url(#cubeTop)" stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" />
            <polygon points="14,24 40,38 40,68 14,54" fill="url(#cubeLeft)" stroke="rgba(255,255,255,0.75)" strokeWidth="1.1" />
            <polygon points="40,38 66,24 66,54 40,68" fill="url(#cubeRight)" stroke="rgba(255,255,255,0.75)" strokeWidth="1.1" />
          </svg>
        </div>
      </div>

      {/* Floating geometric object 2: Subtle Violet Octahedron / Crystal (top-right) */}
      <div
        className="animate-orbit-b absolute top-[18%] right-[6%] z-20 sm:top-[20%] sm:right-[9%] transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${tilt.x * -0.95}px, ${tilt.y * 1.1}px, 0)`,
        }}
      >
        <div className="relative h-14 w-14 sm:h-16 sm:w-16">
          <svg viewBox="0 0 80 80" className="h-full w-full drop-shadow-[0_14px_20px_rgba(124,58,237,0.24)]">
            <defs>
              <linearGradient id="octaLight" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f5f3ff" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.65" />
              </linearGradient>
              <linearGradient id="octaDark" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.38" />
              </linearGradient>
            </defs>
            <polygon points="40,8 66,40 40,44" fill="url(#octaLight)" stroke="rgba(255,255,255,0.9)" strokeWidth="1.1" />
            <polygon points="40,8 14,40 40,44" fill="rgba(221,214,254,0.82)" stroke="rgba(255,255,255,0.85)" strokeWidth="1.1" />
            <polygon points="14,40 40,44 40,72" fill="url(#octaDark)" stroke="rgba(255,255,255,0.72)" strokeWidth="1" />
            <polygon points="66,40 40,44 40,72" fill="rgba(103,232,249,0.44)" stroke="rgba(255,255,255,0.78)" strokeWidth="1" />
          </svg>
        </div>
      </div>

      {/* Floating geometric object 3: Turquoise Glass Torus Ring (bottom-left/right offset) */}
      <div
        className="animate-orbit-c absolute right-[14%] bottom-[8%] z-20 sm:right-[16%] sm:bottom-[10%] transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${tilt.x * 0.85}px, ${tilt.y * -1.05}px, 0)`,
        }}
      >
        <div
          className="relative h-12 w-12 rounded-full sm:h-14 sm:w-14"
          style={{
            background:
              'conic-gradient(from 135deg, rgba(255,255,255,0.95), rgba(45,212,191,0.72), rgba(14,165,233,0.68), rgba(167,139,250,0.52), rgba(255,255,255,0.95))',
            padding: '10px',
            boxShadow:
              '0 14px 24px -8px rgba(20, 184, 166, 0.34), inset 0 2px 4px rgba(255, 255, 255, 0.9)',
            transform: 'rotateX(28deg) rotateY(-18deg)',
          }}
        >
          <div
            className="h-full w-full rounded-full"
            style={{
              background: 'rgba(244, 250, 255, 0.88)',
              boxShadow: 'inset 0 2px 8px rgba(14, 116, 174, 0.18)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
