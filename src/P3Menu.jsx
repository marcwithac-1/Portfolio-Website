import { useState, useEffect, useRef } from "react";

const ITEMS = [
  {
    id: "about",
    label: "ABOUT ME",
    page: "about",
    fontSize: 62,
    offsetX: -70,
    y: -185,
    skew: 0,
    skewY: -14,
    highlightX: 0,
    highlightY: 0,
    shadowX: 0,
    shadowY: 0,
  },
  {
    id: "resume",
    label: "RESUME",
    page: "resume",
    fontSize: 60,
    offsetX: 33,
    y: -90,
    rotation: 15,
    skew: 0,
    skewY: -7,
    highlightX: 0,
    highlightY: 0,
    shadowX: 0,
    shadowY: 0,
  },
  {
    id: "projects",
    label: "PROJECTS",
    page: "projects",
    fontSize: 62,
    offsetX: -55,
    y: -8,
    skew: 0,
    skewY: 0,
    highlightX: 0,
    highlightY: 0,
    shadowX: 0,
    shadowY: 0,
  },
  {
    id: "graphic-design",
    label: "DESIGNS",
    page: "graphic-design",
    fontSize: 65,
    offsetX: -8,
    y: 88,
    skew: 0,
    skewY: 11,
    highlightX: 0,
    highlightY: 0,
    shadowX: 0,
    shadowY: 0,
  },
  {
    id: "contacts",
    label: "CONTACTS",
    page: "contacts",
    fontSize: 52,
    offsetX: 10,
    y: 185,
    skew: 0,
    skewY: 19,
    highlightX: 0,
    highlightY: 0,
    shadowX: 0,
    shadowY: 0,
  },
];

const CLIP_SHAPES = [
  () => `polygon(0% 0%, 100% 0%, 95% 25%, 100% 50%, 94% 75%, 100% 100%, 0% 100%)`,
  () => `polygon(0% 0%, 100% 0%, 96% 30%, 100% 55%, 95% 80%, 100% 100%, 0% 100%)`,
  () => `polygon(0% 0%, 100% 0%, 95% 20%, 100% 45%, 96% 70%, 100% 100%, 0% 100%)`,
  () => `polygon(0% 0%, 100% 0%, 94% 35%, 100% 60%, 95% 85%, 100% 100%, 0% 100%)`,
  () => `polygon(0% 0%, 100% 0%, 96% 25%, 100% 50%, 94% 75%, 100% 100%, 0% 100%)`,
];

function getHighlightMetrics(item, lines, scale) {
  if (!item.lines) {
    const fs = item.fontSize * scale;
    const estW = item.label.length * fs * 0.6 + 80 * scale;
    const estH = fs * 0.94;
    return {
      left: 0,
      top: "50%",
      width: estW,
      height: estH,
      baseTransformY: "-50%",
      shadowOffsetX: -12 * scale,
      shadowOffsetY: "-40%",
    };
  }

  const metrics = lines.map((line, idx) => {
    const fs = (line.fontSize ?? item.fontSize) * scale;
    const w = line.text.length * fs * 0.62 + 36 * scale;
    const h = fs * 0.92;
    const lx = (line.x ?? 0) * scale;
    const ly = ((line.y ?? 0) + idx * (line.fontSize ?? item.fontSize) * 0.85) * scale;
    return {
      left: lx - w,
      right: lx,
      top: ly,
      bottom: ly + h,
      h,
    };
  });

  const minLeft = Math.min(...metrics.map((m) => m.left));
  const maxRight = Math.max(...metrics.map((m) => m.right));
  const minTop = Math.min(...metrics.map((m) => m.top));
  const maxBottom = Math.max(...metrics.map((m) => m.bottom));

  const padX = 28 * scale;
  const padY = 10 * scale;
  const width = Math.max(60, maxRight - minLeft + padX * 2);
  const height = Math.max(32, maxBottom - minTop + padY * 2);
  const centerY = (minTop + maxBottom) / 2;

  return {
    left: minLeft - padX,
    top: `calc(50% + ${centerY}px)`,
    width,
    height,
    baseTransformY: "-50%",
    shadowOffsetX: -12 * scale,
    shadowOffsetY: "-50%",
  };
}

function useResponsiveScale() {
  const [layout, setLayout] = useState({ scale: 1, isMobile: false });

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      const isMobile = w <= 768;
      // Smoothly scale down below 1440px while keeping a readable floor on phones
      const scale = Math.max(0.46, Math.min(1, w / 1440));
      setLayout({ scale, isMobile });
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return layout;
}

export default function P3Menu({ onNavigate }) {
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const { scale, isMobile } = useResponsiveScale();
  const menuRef = useRef(null);

  const activate = (idx) => {
    setActive(idx);
    setAnimKey((k) => k + 1);
  };

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((prev) => {
          const next = Math.max(0, prev - 1);
          setAnimKey((k) => k + 1);
          return next;
        });
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((prev) => {
          const next = Math.min(ITEMS.length - 1, prev + 1);
          setAnimKey((k) => k + 1);
          return next;
        });
      }
      if (e.key === "Enter") {
        onNavigate?.(ITEMS[active].page);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, onNavigate]);

  // On mobile, reduce extreme negative offsetX so wide items stay inside the viewport
  const offsetFactor = isMobile ? scale * 0.35 : scale;
  const verticalFactor = isMobile ? scale * 0.72 : scale;

  return (
    <>
      <style>{`
        .p3-overlay {
          position: fixed;
          inset: 0;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          pointer-events: none;
          overflow: hidden;
          padding: env(safe-area-inset-top, 12px) env(safe-area-inset-right, 12px) env(safe-area-inset-bottom, 12px) env(safe-area-inset-left, 12px);
        }

        @font-face {
          font-family: 'p5hatty';
          src: url('./assets/p5hatty/p5hatty-1.ttf') format('truetype');
          font-weight: normal;
          font-style: normal;
        }

        .p3-menu {
          position: relative;
          margin-right: clamp(8px, 4vw, 64px);
          transform: rotate(-3deg);
          transform-origin: right center;
          z-index: 20;
          padding: 16px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          pointer-events: auto;
          max-width: 100%;
          touch-action: manipulation;
        }

        .p3-row {
          position: relative;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          min-height: 44px;
          line-height: 1;
          text-decoration: none;
          opacity: 0;
          transition: opacity 0.35s ease, transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
          -webkit-tap-highlight-color: transparent;
        }

        .p3-row.mounted {
          opacity: 1;
        }

        .p3-glow {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 120%;
          height: 200%;
          background: radial-gradient(ellipse at center, rgba(255, 100, 180, 0.35) 0%, transparent 70%);
          filter: blur(18px);
          z-index: 0;
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .p3-row.active .p3-glow {
          opacity: 1;
        }

        .p3-skew-wrap {
          position: relative;
          display: flex;
          align-items: center;
          isolation: isolate;
        }

        @keyframes p3-shadow-pop {
          0% {
            transform: translateY(var(--shadow-y, -40%)) translateX(var(--shadow-x, -12px)) scaleX(0) scaleY(1);
          }
          55% {
            transform: translateY(calc(var(--shadow-y, -40%) - 6%)) translateX(calc(var(--shadow-x, -12px) - 3px)) scaleX(1.22) scaleY(1.18);
          }
          75% {
            transform: translateY(var(--shadow-y, -40%)) translateX(calc(var(--shadow-x, -12px) + 1px)) scaleX(0.96) scaleY(0.97);
          }
          100% {
            transform: translateY(var(--shadow-y, -40%)) translateX(var(--shadow-x, -12px)) scaleX(1.19) scaleY(1);
          }
        }

        .p3-shadow-tri {
          position: absolute;
          transform-origin: left center;
          background: rgba(235, 80, 120, 0.85);
          z-index: 1;
          pointer-events: none;
          transform: translateY(var(--shadow-y, -40%)) translateX(var(--shadow-x, -12px)) scaleX(0);
          transition: transform 0.18s ease;
        }

        .p3-shadow-tri.pop {
          animation: p3-shadow-pop 0.28s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        .p3-highlight {
          position: absolute;
          transform-origin: left center;
          background: #ffffff;
          z-index: 2;
          transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }

        .p3-label-wrap {
          position: relative;
          z-index: 3;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        .p3-line-item {
          position: relative;
          display: block;
        }

        .p3-label-base {
          font-family: 'rag', 'Anton', sans-serif;
          font-style: italic;
          letter-spacing: 2px;
          line-height: 0.85;
          display: block;
          white-space: nowrap;
          user-select: none;
          paint-order: stroke fill;
        }

        .p3-label-dark {
          color: #ffffff;
          transition: color 0.12s ease;
        }

        .p3-row.active .p3-label-dark {
          color: #ff2a2a;
        }

        @media (hover: hover) {
          .p3-row:hover:not(.active) .p3-label-dark {
            color: #00d9ff;
          }
        }

        .p3-label-bright {
          color: #ff2a2a;
          position: absolute;
          inset: 0;
          z-index: 1;
          opacity: 0;
          transition: opacity 0.12s ease;
        }

        .p3-row.active .p3-label-bright {
          opacity: 1;
        }
      `}</style>

      <div className="p3-overlay">
        <nav className="p3-menu" ref={menuRef} aria-label="Main navigation">
          {ITEMS.map((item, i) => {
            const isActive = active === i;
            const dist = Math.abs(i - active);
            const opacity = isActive ? 1 : Math.max(0.95, 1 - dist * 0.2);

            const lines = item.lines ?? [
              { text: item.label, x: 0, y: 0, fontSize: item.fontSize, rotate: 0 },
            ];
            const box = getHighlightMetrics(item, lines, scale);
            const clipFn = CLIP_SHAPES[i] ?? CLIP_SHAPES[0];

            const hlW = (item.highlightWidth ?? box.width / scale) * scale;
            const hlH = (item.highlightHeight ?? box.height / scale) * scale;
            const shW = (item.shadowWidth ?? box.width / scale) * scale;
            const shH = (item.shadowHeight ?? box.height / scale) * scale;

            const hlX = (item.highlightX ?? 0) * scale;
            const hlY = (item.highlightY ?? 0) * scale;
            const shX = (item.shadowX ?? 0) * scale;
            const shY = (item.shadowY ?? 0) * scale;

            const strokeWidth = Math.max(10, Math.round(24 * scale));
            const scaledOffsetX = (item.offsetX ?? 0) * offsetFactor;
            const scaledY = (item.y ?? 0) * verticalFactor;

            return (
              <a
                key={item.id}
                href={`#${item.page}`}
                className={`p3-row ${isActive ? "active" : ""} ${mounted ? "mounted" : ""}`}
                style={{
                  marginRight: `${scaledOffsetX}px`,
                  transform: `translateY(${scaledY}px)`,
                  transitionDelay: mounted ? `${i * 70}ms` : "0ms",
                }}
                onClick={(e) => {
                  e.preventDefault();
                  activate(i);
                  onNavigate?.(item.page);
                }}
                onMouseEnter={() => activate(i)}
                onFocus={() => activate(i)}
                aria-current={isActive ? "page" : undefined}
              >
                <div className="p3-glow" />
                <div
                  className="p3-skew-wrap"
                  style={{
                    transform: `skewX(${item.skew}deg) skewY(${item.skewY * (isMobile ? 0.75 : 1)}deg)`,
                  }}
                >
                  <div
                    key={isActive ? `pop-${i}-${animKey}` : `idle-${i}`}
                    className={`p3-shadow-tri${isActive ? " pop" : ""}`}
                    style={{
                      left: box.left + shX,
                      top: `calc(${box.top} + ${shY}px)`,
                      width: shW,
                      height: shH,
                      "--shadow-x": `${box.shadowOffsetX}px`,
                      "--shadow-y": box.shadowOffsetY,
                      clipPath: clipFn(shW, shH),
                    }}
                  />
                  <div
                    className="p3-highlight"
                    style={{
                      left: box.left + hlX,
                      top: `calc(${box.top} + ${hlY}px)`,
                      width: hlW,
                      height: hlH,
                      clipPath: clipFn(hlW, hlH),
                      transform: `translateY(${box.baseTransformY}) scaleX(${isActive ? 1 : 0})`,
                    }}
                  />
                  <div className="p3-label-wrap" style={{ opacity }}>
                    {lines.map((line, lineIdx) => {
                      const lineFontSize = (line.fontSize ?? item.fontSize) * scale;
                      return (
                        <div
                          key={lineIdx}
                          className="p3-line-item"
                          style={{
                            transform: `translate(${(line.x ?? 0) * scale}px, ${(line.y ?? 0) * scale}px) rotate(${line.rotate ?? 0}deg)`,
                          }}
                        >
                          <span
                            className="p3-label-base p3-label-dark"
                            style={{
                              fontSize: `${lineFontSize}px`,
                              WebkitTextStroke: `${strokeWidth}px #000000`,
                            }}
                          >
                            {line.text}
                          </span>
                          <span
                            className="p3-label-base p3-label-bright"
                            style={{
                              fontSize: `${lineFontSize}px`,
                              WebkitTextStroke: `${strokeWidth}px #000000`,
                              clipPath: clipFn(hlW, hlH),
                            }}
                          >
                            {line.text}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </a>
            );
          })}
        </nav>
      </div>
    </>
  );
}
