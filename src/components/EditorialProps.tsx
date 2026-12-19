import React from "react";
import { Easing, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const DiamondPrismSVG: React.FC<{
  readonly size?: number;
  readonly variant?: "ice" | "gold" | "emerald";
  readonly shimmerPhase?: number;
  readonly style?: React.CSSProperties;
}> = ({ size = 240, variant = "ice", shimmerPhase = 0, style }) => {
  const palettes = {
    ice: {
      top: "#E0F2FE",
      left: "#7DD3FC",
      mid: "#BAE6FD",
      right: "#38BDF8",
      deep: "#0284C7",
      dark: "#0369A1",
      rim: "#FFFFFF",
      glow: "rgba(56,189,248,0.55)",
    },
    gold: {
      top: "#FEF9C3",
      left: "#FDE047",
      mid: "#FEF08A",
      right: "#F59E0B",
      deep: "#D97706",
      dark: "#B45309",
      rim: "#FFFBEB",
      glow: "rgba(245,158,11,0.55)",
    },
    emerald: {
      top: "#D1FAE5",
      left: "#6EE7B7",
      mid: "#A7F3D0",
      right: "#10B981",
      deep: "#059669",
      dark: "#047857",
      rim: "#ECFDF5",
      glow: "rgba(16,185,129,0.55)",
    },
  }[variant];

  const sweepX = ((shimmerPhase % 1) * 260) - 60;
  const flareScale = 0.78 + 0.25 * Math.sin(shimmerPhase * Math.PI * 4);

  return (
    <svg
      width={size}
      height={size * 0.88}
      viewBox="0 0 220 194"
      style={{
        overflow: "visible",
        filter: `drop-shadow(0 18px 34px ${palettes.glow})`,
        ...style,
      }}
    >
      <defs>
        <clipPath id={`diamondClip-${variant}`}>
          <polygon points="48,26 172,26 206,74 110,180 14,74" />
        </clipPath>
      </defs>

      {/* Crown Facets */}
      <polygon points="48,26 172,26 150,74 70,74" fill={palettes.top} />
      <polygon points="48,26 70,74 14,74" fill={palettes.left} />
      <polygon points="172,26 206,74 150,74" fill={palettes.right} />
      <polygon points="48,26 110,26 70,74" fill={palettes.mid} opacity={0.85} />
      <polygon points="110,26 172,26 150,74" fill={palettes.left} opacity={0.65} />

      {/* Pavilion Facets */}
      <polygon points="14,74 70,74 110,180" fill={palettes.right} />
      <polygon points="70,74 150,74 110,180" fill={palettes.deep} />
      <polygon points="150,74 206,74 110,180" fill={palettes.dark} />
      <polygon points="70,74 110,74 110,180" fill={palettes.left} opacity={0.42} />

      {/* Specular Highlight Sweep */}
      <g clipPath={`url(#diamondClip-${variant})`}>
        <polygon
          points={`${sweepX},0 ${sweepX + 38},0 ${sweepX - 24},194 ${sweepX - 62},194`}
          fill="#FFFFFF"
          opacity={0.36}
        />
      </g>

      {/* Crisp Edge Cut Lines */}
      <polygon
        points="48,26 172,26 206,74 110,180 14,74"
        fill="none"
        stroke={palettes.rim}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <line x1="14" y1="74" x2="206" y2="74" stroke={palettes.rim} strokeWidth={2} opacity={0.85} />
      <polyline
        points="48,26 70,74 110,180 150,74 172,26"
        fill="none"
        stroke={palettes.rim}
        strokeWidth={1.8}
        opacity={0.75}
      />

      {/* Star Sparkle */}
      <g transform={`translate(178, 30) scale(${flareScale})`}>
        <path
          d="M 0 -16 Q 2 -2 16 0 Q 2 2 0 16 Q -2 2 -16 0 Q -2 -2 0 -16 Z"
          fill="#FFFFFF"
        />
      </g>
    </svg>
  );
};

export const RedPushPin: React.FC<{
  readonly left?: number | string;
  readonly top?: number | string;
}> = ({ left = "50%", top = -14 }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      transform: "translateX(-50%)",
      width: 28,
      height: 28,
      borderRadius: "50%",
      background: "radial-gradient(circle at 32% 28%, #FCA5A5 0%, #DC2626 52%, #7F1D1D 100%)",
      boxShadow: "0 8px 12px rgba(0,0,0,0.55), inset 0 2px 3px rgba(255,255,255,0.45)",
      border: "2px solid rgba(255,255,255,0.22)",
      zIndex: 20,
      pointerEvents: "none",
    }}
  />
);

export const TornPaperClipping: React.FC<{
  readonly width: number;
  readonly height?: number;
  readonly rotate?: number;
  readonly paperColor?: string;
  readonly tapeLeft?: boolean;
  readonly tapeRight?: boolean;
  readonly pushPin?: boolean;
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
}> = ({
  width,
  height,
  rotate = 0,
  paperColor = "#F4ECD8",
  tapeLeft = true,
  tapeRight = true,
  pushPin = false,
  children,
  style,
}) => {
  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        transform: `rotate(${rotate}deg)`,
        filter: "drop-shadow(0 26px 46px rgba(0,0,0,0.68))",
        ...style,
      }}
    >
      {/* Masking tape corners */}
      {tapeLeft && (
        <div
          style={{
            position: "absolute",
            left: 24,
            top: -18,
            width: 118,
            height: 36,
            backgroundColor: "rgba(236, 204, 134, 0.78)",
            transform: "rotate(-16deg)",
            boxShadow: "0 3px 8px rgba(0,0,0,0.25)",
            borderLeft: "2px dashed rgba(120,85,30,0.25)",
            borderRight: "2px dashed rgba(120,85,30,0.25)",
            zIndex: 15,
          }}
        />
      )}
      {tapeRight && (
        <div
          style={{
            position: "absolute",
            right: 22,
            top: -16,
            width: 112,
            height: 34,
            backgroundColor: "rgba(236, 204, 134, 0.78)",
            transform: "rotate(14deg)",
            boxShadow: "0 3px 8px rgba(0,0,0,0.25)",
            borderLeft: "2px dashed rgba(120,85,30,0.25)",
            borderRight: "2px dashed rgba(120,85,30,0.25)",
            zIndex: 15,
          }}
        />
      )}
      {pushPin && <RedPushPin left="50%" top={-14} />}

      {/* Torn-edge vintage paper polygon */}
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: paperColor,
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(120,90,45,0.03) 0px, rgba(120,90,45,0.03) 2px, transparent 2px, transparent 6px)",
          clipPath:
            "polygon(0% 1.2%, 4% 0%, 9% 1.5%, 16% 0.2%, 23% 1.4%, 31% 0%, 40% 1.3%, 48% 0.1%, 57% 1.5%, 66% 0%, 75% 1.2%, 84% 0.1%, 93% 1.4%, 100% 0.2%, 99.2% 14%, 100% 29%, 99% 46%, 100% 63%, 99.2% 81%, 100% 98.8%, 94% 100%, 87% 98.4%, 79% 100%, 71% 98.6%, 62% 100%, 53% 98.5%, 44% 100%, 35% 98.4%, 25% 100%, 16% 98.6%, 8% 100%, 0.4% 98.7%, 1% 83%, 0% 66%, 1.1% 48%, 0% 31%, 0.9% 15%)",
          padding: "32px 34px",
          boxSizing: "border-box",
          color: "#1C1917",
          position: "relative",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const SteelVaultDoors: React.FC<{
  readonly closeStart: number;
  readonly closeEnd: number;
  readonly stampFrame: number;
  readonly fontFamily: string;
}> = ({ closeStart, closeEnd, stampFrame, fontFamily }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const closeProgress = interpolate(frame, [closeStart, closeEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // Slight rebound vibration right when doors slam shut
  const slamDt = frame - closeEnd;
  const slamBounce =
    slamDt >= 0 && slamDt < 14
      ? Math.sin(slamDt * 1.4) * Math.exp(-slamDt * 0.28) * 10
      : 0;

  const leftSlide = interpolate(closeProgress, [0, 1], [-265, 0]) - slamBounce;
  const rightSlide = interpolate(closeProgress, [0, 1], [265, 0]) + slamBounce;

  const wheelSpin = interpolate(frame, [closeEnd, closeEnd + 22], [0, 540], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const stampPop =
    frame >= stampFrame
      ? spring({
          frame: frame - stampFrame,
          fps,
          config: { damping: 9, stiffness: 260, mass: 0.7 },
        })
      : 0;

  return (
    <div
      style={{
        position: "relative",
        width: 560,
        height: 410,
        borderRadius: 22,
        backgroundColor: "#090D16",
        border: "8px solid #334155",
        boxShadow: "0 28px 65px rgba(0,0,0,0.85), inset 0 0 50px rgba(0,0,0,0.9)",
        overflow: "hidden",
      }}
    >
      {/* Interior pile of gleaming diamonds visible before doors shut */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 62%, rgba(56,189,248,0.28) 0%, rgba(15,23,42,0.95) 75%)",
        }}
      >
        <div style={{ position: "absolute", left: 56, top: 140 }}>
          <DiamondPrismSVG size={150} variant="ice" shimmerPhase={frame * 0.03} />
        </div>
        <div style={{ position: "absolute", left: 205, top: 96 }}>
          <DiamondPrismSVG size={175} variant="ice" shimmerPhase={frame * 0.03 + 0.35} />
        </div>
        <div style={{ position: "absolute", left: 345, top: 148 }}>
          <DiamondPrismSVG size={145} variant="ice" shimmerPhase={frame * 0.03 + 0.7} />
        </div>
      </div>

      {/* Left Brushed Steel Door */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "50.5%",
          height: "100%",
          transform: `translateX(${leftSlide}px)`,
          background:
            "linear-gradient(135deg, #475569 0%, #334155 48%, #1E293B 100%)",
          borderRight: "5px solid #0F172A",
          boxSizing: "border-box",
          boxShadow: "inset -10px 0 22px rgba(0,0,0,0.5)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 18,
            border: "3px dashed rgba(148,163,184,0.35)",
            borderRadius: 10,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 10,
            top: 90,
            width: 34,
            height: 44,
            backgroundColor: "#64748B",
            borderRadius: 4,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 10,
            bottom: 90,
            width: 34,
            height: 44,
            backgroundColor: "#64748B",
            borderRadius: 4,
          }}
        />
      </div>

      {/* Right Brushed Steel Door + Combination Wheel */}
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          width: "50.5%",
          height: "100%",
          transform: `translateX(${rightSlide}px)`,
          background:
            "linear-gradient(225deg, #475569 0%, #334155 48%, #1E293B 100%)",
          borderLeft: "5px solid #0F172A",
          boxSizing: "border-box",
          boxShadow: "inset 10px 0 22px rgba(0,0,0,0.5)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 18,
            border: "3px dashed rgba(148,163,184,0.35)",
            borderRadius: 10,
          }}
        />
        {/* Combination Lock Wheel */}
        <svg
          width={144}
          height={144}
          viewBox="-72 -72 144 144"
          style={{
            position: "absolute",
            left: -72,
            top: 133,
            transform: `rotate(${wheelSpin}deg)`,
            filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.75))",
          }}
        >
          <circle r={62} fill="#1E293B" stroke="#94A3B8" strokeWidth={8} />
          <circle r={44} fill="#334155" stroke="#CBD5E1" strokeWidth={3} />
          <line x1="-54" y1="0" x2="54" y2="0" stroke="#CBD5E1" strokeWidth={9} strokeLinecap="round" />
          <line x1="0" y1="-54" x2="0" y2="54" stroke="#CBD5E1" strokeWidth={9} strokeLinecap="round" />
          <circle r={18} fill="#F59E0B" stroke="#FEF3C7" strokeWidth={3} />
        </svg>
      </div>

      {/* Heavy Red Stencil Stamp: 90% DIKUNCI */}
      {frame >= stampFrame && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(-50%, -50%) rotate(-11deg) scale(${interpolate(stampPop, [0, 1], [1.9, 1])})`,
            opacity: interpolate(stampPop, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
            border: "7px solid #EF4444",
            backgroundColor: "rgba(15, 23, 42, 0.88)",
            padding: "12px 28px",
            borderRadius: 10,
            fontFamily,
            fontSize: 44,
            fontWeight: 800,
            color: "#FCA5A5",
            letterSpacing: 3,
            whiteSpace: "nowrap",
            boxShadow: "0 14px 30px rgba(0,0,0,0.7)",
            zIndex: 10,
          }}
        >
          90% DIKUNCI
        </div>
      )}
    </div>
  );
};

export const ScarcityCurveSVG: React.FC<{
  readonly drawStart: number;
  readonly drawEnd: number;
  readonly fontFamily: string;
}> = ({ drawStart, drawEnd, fontFamily }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [drawStart, drawEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const supplyLen = 360;
  const priceLen = 380;

  return (
    <div
      style={{
        position: "relative",
        width: 470,
        height: 310,
        backgroundColor: "#0F172A",
        borderRadius: 6,
        border: "3px solid #475569",
        boxShadow: "0 22px 44px rgba(0,0,0,0.7)",
        padding: "20px 24px",
        boxSizing: "border-box",
        transform: "rotate(2.2deg)",
      }}
    >
      <RedPushPin left={34} top={-12} />
      <RedPushPin left={436} top={-12} />
      <div
        style={{
          fontFamily,
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: 2,
          color: "#FDE047",
          marginBottom: 8,
        }}
      >
        KELANGKAAN BUATAN
      </div>
      <svg width={420} height={225} viewBox="0 0 420 225">
        {/* Blueprint grid */}
        {[45, 90, 135, 180].map((y) => (
          <line
            key={y}
            x1="34"
            y1={y}
            x2="405"
            y2={y}
            stroke="rgba(148,163,184,0.16)"
            strokeWidth={1.5}
          />
        ))}
        <polyline
          points="34,18 34,195 405,195"
          fill="none"
          stroke="#94A3B8"
          strokeWidth={3}
        />

        {/* Red Supply Curve dropping down */}
        <path
          d="M 48 46 Q 190 70 382 174"
          fill="none"
          stroke="#EF4444"
          strokeWidth={6}
          strokeDasharray={supplyLen}
          strokeDashoffset={supplyLen * (1 - progress)}
          strokeLinecap="round"
        />

        {/* Golden Price Curve skyrocketing up */}
        <path
          d="M 48 172 Q 195 148 382 32"
          fill="none"
          stroke="#FACC15"
          strokeWidth={7}
          strokeDasharray={priceLen}
          strokeDashoffset={priceLen * (1 - progress)}
          strokeLinecap="round"
        />

        {progress > 0.72 && (
          <>
            <text
              x="265"
              y="162"
              fill="#FCA5A5"
              fontSize="20"
              fontWeight="800"
              fontFamily={fontFamily}
            >
              SUPLAI ↓
            </text>
            <text
              x="255"
              y="40"
              fill="#FDE047"
              fontSize="22"
              fontWeight="800"
              fontFamily={fontFamily}
            >
              HARGA ↑↑
            </text>
          </>
        )}
      </svg>
    </div>
  );
};

// 26 curated diamond pins positioned cleanly inside Japan's main islands
const JAPAN_DIAMOND_PINS: readonly { x: number; y: number }[] = [
  { x: 432, y: 74 },
  { x: 465, y: 92 },
  { x: 418, y: 108 },
  { x: 378, y: 162 },
  { x: 368, y: 196 },
  { x: 382, y: 226 },
  { x: 356, y: 248 },
  { x: 342, y: 280 },
  { x: 362, y: 294 },
  { x: 332, y: 318 },
  { x: 356, y: 326 },
  { x: 340, y: 348 },
  { x: 304, y: 336 },
  { x: 274, y: 354 },
  { x: 248, y: 368 },
  { x: 222, y: 376 },
  { x: 192, y: 384 },
  { x: 166, y: 394 },
  { x: 238, y: 412 },
  { x: 212, y: 416 },
  { x: 146, y: 422 },
  { x: 132, y: 446 },
  { x: 152, y: 452 },
  { x: 144, y: 478 },
  { x: 296, y: 366 },
  { x: 326, y: 368 },
];

export const JapanMapSVG: React.FC<{
  readonly explosionStart: number;
  readonly fontFamily: string;
}> = ({ explosionStart, fontFamily }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const arcProgress = interpolate(frame, [explosionStart - 22, explosionStart], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", width: 580, height: 540 }}>
      <svg width={580} height={540} viewBox="0 0 580 540" style={{ overflow: "visible" }}>
        {/* Blueprint Ocean Backdrop */}
        <rect
          x="10"
          y="10"
          width="560"
          height="520"
          rx="18"
          fill="#0B1324"
          stroke="rgba(56,189,248,0.4)"
          strokeWidth={3}
        />
        {[110, 210, 310, 410].map((y) => (
          <line
            key={`h-${y}`}
            x1="12"
            y1={y}
            x2="568"
            y2={y}
            stroke="rgba(56,189,248,0.12)"
            strokeWidth={1.5}
          />
        ))}
        {[120, 230, 340, 450].map((x) => (
          <line
            key={`v-${x}`}
            x1={x}
            y1="12"
            x2={x}
            y2="528"
            stroke="rgba(56,189,248,0.12)"
            strokeWidth={1.5}
          />
        ))}

        {/* Hokkaido */}
        <path
          d="M 412 52 L 456 44 L 496 76 L 512 104 L 468 122 L 434 114 L 408 134 L 392 120 L 400 84 Z"
          fill="#1E3A5F"
          stroke="#7DD3FC"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {/* Honshu */}
        <path
          d="M 382 146 L 404 160 L 400 226 L 378 308 L 368 352 L 328 380 L 298 362 L 266 382 L 210 398 L 156 408 L 146 392 L 194 368 L 252 344 L 298 312 L 318 286 L 340 242 L 352 178 Z"
          fill="#1E3A5F"
          stroke="#7DD3FC"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {/* Shikoku */}
        <path
          d="M 192 414 L 250 400 L 260 424 L 222 440 L 188 430 Z"
          fill="#1E3A5F"
          stroke="#7DD3FC"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {/* Kyushu */}
        <path
          d="M 118 422 L 160 418 L 166 462 L 144 500 L 114 484 L 110 448 Z"
          fill="#1E3A5F"
          stroke="#7DD3FC"
          strokeWidth={3}
          strokeLinejoin="round"
        />

        {/* Flight Arc: US Ad Campaign -> Japan */}
        <path
          d="M 48 168 Q 195 72 348 294"
          fill="none"
          stroke="#FACC15"
          strokeWidth={5}
          strokeDasharray="12 10"
          pathLength={100}
          strokeDashoffset={100 * (1 - arcProgress)}
        />
        <g transform="translate(48, 168)">
          <rect x="-18" y="-22" width="140" height="36" rx="8" fill="#DC2626" />
          <text
            x="52"
            y="2"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="17"
            fontWeight="800"
            fontFamily={fontFamily}
          >
            IKLAN AS ➔
          </text>
        </g>

        {/* Initial single pin in Tokyo (1960s 5%) */}
        <g transform="translate(342, 318)">
          <circle r={12} fill="#EF4444" stroke="#FFFFFF" strokeWidth={3} />
        </g>

        {/* Explosive 1980s Diamond Pins popping across Japan */}
        {JAPAN_DIAMOND_PINS.map((pin, idx) => {
          const pinFrame = explosionStart + idx * 1.15;
          if (frame < pinFrame) {
            return null;
          }
          const pop = spring({
            frame: frame - pinFrame,
            fps,
            config: { damping: 9, stiffness: 260, mass: 0.6 },
          });
          const s = interpolate(pop, [0, 1], [0.1, 1]);
          return (
            <g
              key={idx}
              transform={`translate(${pin.x}, ${pin.y}) scale(${s})`}
            >
              <polygon
                points="-9,-4 9,-4 14,3 0,14 -14,3"
                fill="#38BDF8"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

type ShardDef = {
  readonly pts: string;
  readonly dx: number;
  readonly dy: number;
  readonly rot: number;
};

const SHARDS: readonly ShardDef[] = [
  { pts: "0,0 180,0 130,95 0,70", dx: -260, dy: -210, rot: -42 },
  { pts: "180,0 360,0 280,105 130,95", dx: 40, dy: -260, rot: 28 },
  { pts: "360,0 540,0 540,90 280,105", dx: 290, dy: -195, rot: 54 },
  { pts: "0,70 130,95 95,210 0,190", dx: -320, dy: -45, rot: -65 },
  { pts: "130,95 280,105 260,215 95,210", dx: -40, dy: -70, rot: 18 },
  { pts: "280,105 540,90 540,210 260,215", dx: 310, dy: -20, rot: 44 },
  { pts: "0,190 95,210 155,320 0,340", dx: -280, dy: 140, rot: -38 },
  { pts: "95,210 260,215 295,330 155,320", dx: 20, dy: 190, rot: -24 },
  { pts: "260,215 540,210 540,340 295,330", dx: 285, dy: 155, rot: 62 },
  { pts: "0,340 155,320 295,330 240,420 0,420", dx: -165, dy: 280, rot: -52 },
  { pts: "295,330 540,340 540,420 240,420", dx: 220, dy: 290, rot: 48 },
];

export const ShatterMonolithSVG: React.FC<{
  readonly shatterFrame: number;
  readonly fontFamily: string;
}> = ({ shatterFrame, fontFamily }) => {
  const frame = useCurrentFrame();
  const dt = Math.max(0, frame - shatterFrame);
  const fly = interpolate(dt, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const fade = interpolate(dt, [8, 21], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (dt >= 22) {
    return null;
  }

  return (
    <svg
      width={540}
      height={420}
      viewBox="0 0 540 420"
      style={{
        overflow: "visible",
        opacity: fade,
        pointerEvents: "none",
      }}
    >
      {dt === 0 ? (
        <g>
          <rect
            x="0"
            y="0"
            width="540"
            height="420"
            rx="16"
            fill="#111827"
            stroke="#EF4444"
            strokeWidth="5"
          />
          <text
            x="270"
            y="186"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="44"
            fontWeight="800"
            fontFamily={fontFamily}
            letterSpacing="3"
          >
            MONOPOLI
          </text>
          <text
            x="270"
            y="246"
            textAnchor="middle"
            fill="#F87171"
            fontSize="46"
            fontWeight="800"
            fontFamily={fontFamily}
            letterSpacing="4"
          >
            DE BEERS
          </text>
        </g>
      ) : (
        SHARDS.map((s, i) => (
          <g
            key={i}
            transform={`translate(${s.dx * fly}, ${s.dy * fly + fly * fly * 120}) rotate(${s.rot * fly}, 270, 210)`}
          >
            <polygon
              points={s.pts}
              fill="#1E293B"
              stroke="#FCA5A5"
              strokeWidth={3}
            />
          </g>
        ))
      )}
    </svg>
  );
};

/* ========================================================================= */
/* TACTILE EDITORIAL PAPER-COLLAGE COMPONENTS (GAMBAR-3 AESTHETIC)           */
/* ========================================================================= */

export const TapeLabel: React.FC<{
  readonly text: string;
  readonly rotate?: number;
  readonly fontFamily: string;
  readonly style?: React.CSSProperties;
}> = ({ text, rotate = 0, fontFamily, style }) => (
  <div
    style={{
      display: "inline-block",
      backgroundColor: "rgba(242, 226, 185, 0.92)",
      backgroundImage:
        "repeating-linear-gradient(90deg, rgba(120,85,30,0.04) 0px, rgba(120,85,30,0.04) 2px, transparent 2px, transparent 7px)",
      borderLeft: "2px dashed rgba(120, 85, 30, 0.32)",
      borderRight: "2px dashed rgba(120, 85, 30, 0.32)",
      padding: "7px 20px",
      fontFamily,
      fontSize: 22,
      fontWeight: 700,
      color: "#1C1917",
      letterSpacing: 2,
      whiteSpace: "nowrap",
      boxShadow: "0 8px 18px rgba(0, 0, 0, 0.45)",
      transform: `rotate(${rotate}deg)`,
      ...style,
    }}
  >
    {text}
  </div>
);

export const PriceTagPaper: React.FC<{
  readonly dropFrame: number;
  readonly serifFont: string;
  readonly monoFont: string;
}> = ({ dropFrame, serifFont, monoFont }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dropped = frame >= dropFrame;
  const strikeProgress = interpolate(frame, [dropFrame, dropFrame + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const newPricePop = dropped
    ? spring({
        frame: frame - dropFrame,
        fps,
        config: { damping: 11, stiffness: 230, mass: 0.7 },
      })
    : 0;

  return (
    <TornPaperClipping
      width={650}
      rotate={dropped ? -2.2 : -1.0}
      paperColor="#F6EFE0"
      pushPin
    >
      <div
        style={{
          fontFamily: monoFont,
          fontSize: 19,
          fontWeight: 700,
          letterSpacing: 3,
          color: dropped ? "#991B1B" : "#78716C",
          borderBottom: "1.5px solid #C6BCA8",
          paddingBottom: 8,
          marginBottom: 14,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span>{dropped ? "DIJUAL LAGI BESOK" : "HARGA TOKO PERHIASAN"}</span>
        <span>{dropped ? "RESALE" : "TAG #01"}</span>
      </div>

      {/* Original Rp 50.000.000 price with animated crimson marker strikethrough */}
      <div
        style={{
          position: "relative",
          display: "inline-block",
          fontFamily: serifFont,
          fontSize: dropped ? 44 : 58,
          fontWeight: 900,
          lineHeight: 1.05,
          color: dropped ? "#78716C" : "#1C1917",
          whiteSpace: "nowrap",
        }}
      >
        Rp 50.000.000
        {dropped && (
          <svg
            width={430}
            height={56}
            viewBox="0 0 430 56"
            style={{
              position: "absolute",
              left: -10,
              top: 0,
              width: "105%",
              height: "100%",
              overflow: "visible",
              pointerEvents: "none",
            }}
          >
            <path
              d="M 4 34 Q 200 18 424 26"
              fill="none"
              stroke="#DC2626"
              strokeWidth={9}
              strokeLinecap="round"
              strokeDasharray={460}
              strokeDashoffset={460 * (1 - strikeProgress)}
            />
          </svg>
        )}
      </div>

      {/* Dropped Rp 25.000.000 reveal right beneath */}
      {dropped && (
        <div
          style={{
            marginTop: 10,
            display: "flex",
            alignItems: "baseline",
            gap: 16,
            transform: `scale(${interpolate(newPricePop, [0, 1], [1.22, 1])})`,
            transformOrigin: "left center",
            opacity: interpolate(newPricePop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          <span
            style={{
              fontFamily: serifFont,
              fontSize: 62,
              fontWeight: 900,
              lineHeight: 1.02,
              color: "#B91C1C",
              whiteSpace: "nowrap",
            }}
          >
            Rp 25.000.000
          </span>
          <span
            style={{
              fontFamily: monoFont,
              fontSize: 24,
              fontWeight: 700,
              color: "#991B1B",
            }}
          >
            (-50%)
          </span>
        </div>
      )}
    </TornPaperClipping>
  );
};

export const ScarcityPaperSketch: React.FC<{
  readonly drawStart: number;
  readonly drawEnd: number;
  readonly circleFrame?: number;
  readonly serifFont: string;
  readonly monoFont: string;
}> = ({ drawStart, drawEnd, circleFrame = 968, serifFont, monoFont }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [drawStart, drawEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const circleProg = interpolate(frame, [circleFrame, circleFrame + 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const supplyLen = 500;
  const priceLen = 510;

  return (
    <TornPaperClipping width={640} rotate={-1.4} paperColor="#F4ECD8" pushPin>
      <div
        style={{
          fontFamily: monoFont,
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: 2.5,
          color: "#78716C",
          borderBottom: "1.5px solid #C6BCA8",
          paddingBottom: 6,
          marginBottom: 8,
        }}
      >
        EKONOMI MONOPOLI • DE BEERS
      </div>
      <div
        style={{
          fontFamily: serifFont,
          fontSize: 34,
          fontWeight: 900,
          color: "#1C1917",
          lineHeight: 1.08,
          marginBottom: 8,
        }}
      >
        KELANGKAAN BUATAN
      </div>
      <svg width={560} height={185} viewBox="0 0 560 185" style={{ display: "block" }}>
        {[38, 76, 114, 152].map((y) => (
          <line
            key={y}
            x1="28"
            y1={y}
            x2="530"
            y2={y}
            stroke="rgba(28, 25, 23, 0.10)"
            strokeWidth={1.5}
          />
        ))}
        <polyline
          points="28,16 28,166 530,166"
          fill="none"
          stroke="#292524"
          strokeWidth={2.5}
        />

        {/* Crimson Supply Curve dropping down */}
        <path
          d="M 42 36 Q 230 50 498 148"
          fill="none"
          stroke="#DC2626"
          strokeWidth={6}
          strokeDasharray={supplyLen}
          strokeDashoffset={supplyLen * (1 - progress)}
          strokeLinecap="round"
        />

        {/* Yellow highlighter under-stroke + Dark Ink Price Curve rising */}
        <path
          d="M 42 146 Q 230 132 498 28"
          fill="none"
          stroke="rgba(250, 204, 21, 0.65)"
          strokeWidth={16}
          strokeDasharray={priceLen}
          strokeDashoffset={priceLen * (1 - progress)}
          strokeLinecap="round"
        />
        <path
          d="M 42 146 Q 230 132 498 28"
          fill="none"
          stroke="#1C1917"
          strokeWidth={5}
          strokeDasharray={priceLen}
          strokeDashoffset={priceLen * (1 - progress)}
          strokeLinecap="round"
        />

        {progress > 0.68 && (
          <>
            <text
              x="362"
              y="150"
              fill="#B91C1C"
              fontSize="20"
              fontWeight="700"
              fontFamily={monoFont}
            >
              SUPLAI ↓
            </text>
            <text
              x="362"
              y="32"
              fill="#1C1917"
              fontSize="21"
              fontWeight="700"
              fontFamily={monoFont}
            >
              HARGA ↑
            </text>
            {circleProg > 0 && (
              <ellipse
                cx="412"
                cy="25"
                rx="64"
                ry="19"
                fill="none"
                stroke="#DC2626"
                strokeWidth={4}
                strokeLinecap="round"
                strokeDasharray={300}
                strokeDashoffset={300 * (1 - circleProg)}
              />
            )}
          </>
        )}
      </svg>
    </TornPaperClipping>
  );
};

export const VintageJapanMapClipping: React.FC<{
  readonly explosionStart: number;
  readonly serifFont: string;
  readonly monoFont: string;
  readonly headerText?: string;
  readonly arcLabel?: string;
  readonly beforeTag?: string;
  readonly beforeValue?: string;
  readonly afterTag?: string;
  readonly afterValue?: string;
  readonly afterSubtitle?: string;
}> = ({
  explosionStart,
  serifFont,
  monoFont,
  headerText = "ARSIP EKSPANSI • JEPANG 1960–1980",
  arcLabel = "IKLAN AS",
  beforeTag = "1960-AN",
  beforeValue = "~5%",
  afterTag = "1980-AN",
  afterValue = "MAYORITAS",
  afterSubtitle = "Cincin berlian dianggap wajib",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const arcProgress = interpolate(frame, [explosionStart - 24, explosionStart], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const highlightMayoritas = interpolate(frame, [explosionStart + 18, explosionStart + 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <TornPaperClipping width={820} rotate={-1.2} paperColor="#F3EAD5" pushPin>
      <div
        style={{
          fontFamily: monoFont,
          fontSize: 19,
          fontWeight: 700,
          letterSpacing: 3,
          color: "#78716C",
          borderBottom: "1.5px solid #B5AA96",
          paddingBottom: 8,
          marginBottom: 14,
        }}
      >
        {headerText}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        {/* Left: Archival Sepia Ink Map of Japan (no dark-navy box, no cyan grid) */}
        <svg
          width={340}
          height={310}
          viewBox="60 30 470 485"
          style={{ flexShrink: 0, overflow: "visible" }}
        >
          {/* Hokkaido */}
          <path
            d="M 412 52 L 456 44 L 496 76 L 512 104 L 468 122 L 434 114 L 408 134 L 392 120 L 400 84 Z"
            fill="#DDD0B3"
            stroke="#44403C"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          {/* Honshu */}
          <path
            d="M 382 146 L 404 160 L 400 226 L 378 308 L 368 352 L 328 380 L 298 362 L 266 382 L 210 398 L 156 408 L 146 392 L 194 368 L 252 344 L 298 312 L 318 286 L 340 242 L 352 178 Z"
            fill="#DDD0B3"
            stroke="#44403C"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          {/* Shikoku */}
          <path
            d="M 192 414 L 250 400 L 260 424 L 222 440 L 188 430 Z"
            fill="#DDD0B3"
            stroke="#44403C"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          {/* Kyushu */}
          <path
            d="M 118 422 L 160 418 L 166 462 L 144 500 L 114 484 L 110 448 Z"
            fill="#DDD0B3"
            stroke="#44403C"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />

          {/* Crimson ink dashed flight arc from US ad campaign */}
          <path
            d="M 88 174 Q 210 86 346 294"
            fill="none"
            stroke="#DC2626"
            strokeWidth={5}
            strokeDasharray="12 10"
            pathLength={100}
            strokeDashoffset={100 * (1 - arcProgress)}
          />
          <text
            x="76"
            y="156"
            fill="#991B1B"
            fontSize="24"
            fontWeight="700"
            fontFamily={monoFont}
          >
            {arcLabel}
          </text>

          {/* Initial 1960s single crimson pin in Tokyo */}
          <circle cx={342} cy={318} r={11} fill="#DC2626" stroke="#F3EAD5" strokeWidth={3} />

          {/* Explosive 1980s crimson ink marks popping across Japan */}
          {JAPAN_DIAMOND_PINS.map((pin, idx) => {
            const pinFrame = explosionStart + idx * 1.15;
            if (frame < pinFrame) {
              return null;
            }
            const pop = spring({
              frame: frame - pinFrame,
              fps,
              config: { damping: 9, stiffness: 260, mass: 0.6 },
            });
            const s = interpolate(pop, [0, 1], [0.1, 1]);
            return (
              <g key={idx} transform={`translate(${pin.x}, ${pin.y}) scale(${s})`}>
                <polygon
                  points="-9,-4 9,-4 13,3 0,13 -13,3"
                  fill="#DC2626"
                  stroke="#F3EAD5"
                  strokeWidth={2.2}
                />
              </g>
            );
          })}
        </svg>

        {/* Right: Editorial progression directly on paper */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
          <div>
            <div
              style={{
                fontFamily: monoFont,
                fontSize: 20,
                fontWeight: 700,
                color: "#78716C",
                letterSpacing: 2,
              }}
            >
              {beforeTag}
            </div>
            <div
              style={{
                fontFamily: serifFont,
                fontSize: beforeValue.length > 4 ? 50 : 66,
                fontWeight: 900,
                color: "#1C1917",
                lineHeight: 1.0,
              }}
            >
              {beforeValue}
            </div>
          </div>

          <svg width={34} height={36} viewBox="0 0 34 36" style={{ marginLeft: 18 }}>
            <path
              d="M 17 2 L 17 30 M 7 20 L 17 31 L 27 20"
              fill="none"
              stroke="#DC2626"
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div>
            <div
              style={{
                fontFamily: monoFont,
                fontSize: 20,
                fontWeight: 700,
                color: "#B91C1C",
                letterSpacing: 2,
              }}
            >
              {afterTag}
            </div>
            <div
              style={{
                position: "relative",
                display: "inline-block",
                fontFamily: serifFont,
                fontSize: 48,
                fontWeight: 900,
                color: "#1C1917",
                lineHeight: 1.08,
                padding: "0 6px",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  top: 6,
                  height: "84%",
                  width: `${highlightMayoritas * 100}%`,
                  backgroundColor: "#FACC15",
                  mixBlendMode: "multiply",
                }}
              />
              <span style={{ position: "relative" }}>{afterValue}</span>
            </div>
            <div
              style={{
                fontFamily: monoFont,
                fontSize: 18,
                fontWeight: 700,
                color: "#57534E",
                marginTop: 6,
              }}
            >
              {afterSubtitle}
            </div>
          </div>
        </div>
      </div>
    </TornPaperClipping>
  );
};

export const TornMonopolySplit: React.FC<{
  readonly shatterFrame: number;
  readonly serifFont: string;
  readonly monoFont: string;
  readonly kicker?: string;
  readonly title?: string;
}> = ({
  shatterFrame,
  serifFont,
  monoFont,
  kicker = "1888 – ABAD KE-20",
  title = "MONOPOLI DE BEERS",
}) => {
  const frame = useCurrentFrame();
  const dt = Math.max(0, frame - shatterFrame);

  if (dt >= 26) {
    return null;
  }

  const fly = interpolate(dt, [0, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const fade = interpolate(dt, [10, 25], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const headlineBody = (
    <div
      style={{
        width: 680,
        height: 220,
        backgroundColor: "#F4ECD8",
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(120,90,45,0.03) 0px, rgba(120,90,45,0.03) 2px, transparent 2px, transparent 6px)",
        padding: "28px 34px",
        boxSizing: "border-box",
        color: "#1C1917",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: monoFont,
          fontSize: 19,
          fontWeight: 700,
          letterSpacing: 3,
          color: "#991B1B",
          borderBottom: "1.5px solid #B5AA96",
          paddingBottom: 8,
          marginBottom: 14,
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          fontFamily: serifFont,
          fontSize: 52,
          fontWeight: 900,
          color: "#1C1917",
          letterSpacing: 1,
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </div>
    </div>
  );

  if (dt === 0) {
    return (
      <div
        style={{
          position: "relative",
          width: 680,
          height: 220,
          filter: "drop-shadow(0 26px 46px rgba(0,0,0,0.72))",
        }}
      >
        <RedPushPin left="50%" top={-14} />
        <div
          style={{
            clipPath:
              "polygon(0% 2%, 8% 0%, 19% 2%, 34% 0%, 51% 2%, 68% 0%, 85% 2%, 100% 0%, 99% 28%, 100% 62%, 99% 98%, 82% 100%, 60% 98%, 38% 100%, 16% 98%, 0% 100%, 1% 58%)",
          }}
        >
          {headlineBody}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "relative",
        width: 680,
        height: 220,
        opacity: fade,
        pointerEvents: "none",
      }}
    >
      {/* Left ripped half */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${-240 * fly}px, ${75 * fly}px) rotate(${-16 * fly}deg)`,
          filter: "drop-shadow(0 22px 34px rgba(0,0,0,0.65))",
          clipPath: "polygon(0% 0%, 52% 0%, 46% 22%, 54% 44%, 47% 68%, 53% 100%, 0% 100%)",
        }}
      >
        {headlineBody}
      </div>
      {/* Right ripped half */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${240 * fly}px, ${75 * fly}px) rotate(${16 * fly}deg)`,
          filter: "drop-shadow(0 22px 34px rgba(0,0,0,0.65))",
          clipPath: "polygon(52% 0%, 100% 0%, 100% 100%, 53% 100%, 47% 68%, 54% 44%, 46% 22%)",
        }}
      >
        {headlineBody}
      </div>
    </div>
  );
};

export type NewsHighlightBox = {
  readonly left: string;
  readonly top: string;
  readonly width: string;
  readonly height: string;
  readonly startFrame: number;
  readonly endFrame: number;
};

export const NewsClippingCard: React.FC<{
  readonly src: string;
  readonly width: number;
  readonly rotate?: number;
  readonly popFrame: number;
  readonly highlights?: readonly NewsHighlightBox[];
  readonly sourceCaption?: string;
  readonly monoFont?: string;
}> = ({
  src,
  width,
  rotate = -1.2,
  popFrame,
  highlights = [],
  sourceCaption,
  monoFont,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: Math.max(0, frame - popFrame),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.75 },
  });
  const scale = interpolate(pop, [0, 1], [0.86, 1]);
  const slideY = interpolate(pop, [0, 1], [24, 0]);
  const opacity = interpolate(pop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "relative",
        width,
        transform: `translateY(${slideY}px) scale(${scale}) rotate(${rotate}deg)`,
        opacity,
        filter: "drop-shadow(0 28px 52px rgba(0, 0, 0, 0.78))",
      }}
    >
      {/* Masking tape corners matching Gambar 3 aesthetic */}
      <div
        style={{
          position: "absolute",
          left: 26,
          top: -16,
          width: 112,
          height: 32,
          backgroundColor: "rgba(236, 204, 134, 0.80)",
          transform: "rotate(-14deg)",
          boxShadow: "0 3px 8px rgba(0,0,0,0.28)",
          borderLeft: "2px dashed rgba(120,85,30,0.25)",
          borderRight: "2px dashed rgba(120,85,30,0.25)",
          zIndex: 15,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 26,
          top: -15,
          width: 108,
          height: 30,
          backgroundColor: "rgba(236, 204, 134, 0.80)",
          transform: "rotate(12deg)",
          boxShadow: "0 3px 8px rgba(0,0,0,0.28)",
          borderLeft: "2px dashed rgba(120,85,30,0.25)",
          borderRight: "2px dashed rgba(120,85,30,0.25)",
          zIndex: 15,
        }}
      />
      <RedPushPin left="50%" top={-14} />

      {/* Warm newsprint paper mat (zero dark-navy neon boxes) */}
      <div
        style={{
          backgroundColor: "#FAF6EC",
          border: "1.5px solid rgba(28, 25, 23, 0.22)",
          padding: 14,
          boxSizing: "border-box",
          position: "relative",
        }}
      >
        <div style={{ position: "relative", width: "100%", overflow: "hidden" }}>
          <Img
            src={src}
            style={{
              display: "block",
              width: "100%",
              height: "auto",
            }}
          />
          {/* Animated yellow highlighter strips in exact percentage coordinates */}
          {highlights.map((hl, idx) => {
            const p = interpolate(frame, [hl.startFrame, hl.endFrame], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            });
            if (p <= 0) {
              return null;
            }
            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: hl.left,
                  top: hl.top,
                  width: hl.width,
                  height: hl.height,
                  transformOrigin: "left center",
                  transform: `scaleX(${p})`,
                  backgroundColor: "rgba(250, 204, 21, 0.78)",
                  mixBlendMode: "multiply",
                  borderRadius: 3,
                  pointerEvents: "none",
                }}
              />
            );
          })}
        </div>
        {sourceCaption && (
          <div
            style={{
              marginTop: 8,
              fontFamily: monoFont,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: 1.5,
              color: "#57534E",
              textAlign: "right",
            }}
          >
            {sourceCaption}
          </div>
        )}
      </div>
    </div>
  );
};
