import React from "react";
import { loadFont as loadCourier } from "@remotion/google-fonts/CourierPrime";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CameraKeyframe,
  CameraRig,
  CameraShake,
  evaluateCameraAt,
} from "../components/CameraRig";
import {
  DiamondPrismSVG,
  JapanMapSVG,
  RedPushPin,
  ScarcityCurveSVG,
  ShatterMonolithSVG,
  SteelVaultDoors,
  TornPaperClipping,
} from "../components/EditorialProps";

const { fontFamily: jakartaFont } = loadJakarta("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin"],
});

const { fontFamily: playfairFont } = loadPlayfair("normal", {
  weights: ["700", "900"],
  subsets: ["latin"],
});

const { fontFamily: courierFont } = loadCourier("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

const WORLD_W = 4600;
const WORLD_H = 4200;

const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  // Station 1: Hook (Diamond + Rp 50 JT -> snap to Rp 25 JT -50%)
  { frame: 0, x: 800, y: 1020, zoom: 1.0, rotate: -1.8 },
  {
    frame: 36,
    x: 800,
    y: 1040,
    zoom: 1.12,
    rotate: 0.4,
    easing: Easing.inOut(Easing.sin),
  },
  {
    frame: 48,
    x: 800,
    y: 1055,
    zoom: 1.24,
    rotate: -0.6,
    easing: Easing.out(Easing.cubic),
  },
  {
    frame: 80,
    x: 800,
    y: 1055,
    zoom: 1.26,
    rotate: -0.4,
    easing: Easing.linear,
  },

  // Whip-Pan 1 -> 2
  {
    frame: 88,
    x: 1580,
    y: 780,
    zoom: 0.72,
    rotate: -4.2,
    easing: Easing.in(Easing.quad),
  },
  {
    frame: 96,
    x: 2350,
    y: 860,
    zoom: 1.08,
    rotate: 1.0,
    easing: Easing.out(Easing.cubic),
  },
  // Glide down across vault slam & scarcity curve
  {
    frame: 124,
    x: 2350,
    y: 1020,
    zoom: 1.12,
    rotate: 0.2,
    easing: Easing.inOut(Easing.cubic),
  },
  {
    frame: 146,
    x: 2350,
    y: 1120,
    zoom: 1.08,
    rotate: -0.5,
    easing: Easing.out(Easing.cubic),
  },
  {
    frame: 182,
    x: 2350,
    y: 1190,
    zoom: 1.04,
    rotate: 0,
    easing: Easing.inOut(Easing.sin),
  },

  // Whip-Pan 2 -> 3 (1947 Typewriter + Hollywood + Resale Slash)
  {
    frame: 190,
    x: 3080,
    y: 880,
    zoom: 0.72,
    rotate: 4.5,
    easing: Easing.in(Easing.quad),
  },
  {
    frame: 198,
    x: 3800,
    y: 980,
    zoom: 1.12,
    rotate: -1.0,
    easing: Easing.out(Easing.cubic),
  },
  {
    frame: 238,
    x: 3800,
    y: 1090,
    zoom: 1.08,
    rotate: 0.6,
    easing: Easing.inOut(Easing.sin),
  },
  {
    frame: 284,
    x: 3800,
    y: 1210,
    zoom: 1.05,
    rotate: -0.4,
    easing: Easing.inOut(Easing.sin),
  },

  // Whip-Pan 3 -> 4 (Japan 5% -> Majority Explosion)
  {
    frame: 292,
    x: 3620,
    y: 2020,
    zoom: 0.74,
    rotate: -4.5,
    easing: Easing.in(Easing.quad),
  },
  {
    frame: 300,
    x: 3200,
    y: 2740,
    zoom: 1.12,
    rotate: 0.6,
    easing: Easing.out(Easing.cubic),
  },
  {
    frame: 366,
    x: 3200,
    y: 2760,
    zoom: 1.16,
    rotate: -0.3,
    easing: Easing.inOut(Easing.sin),
  },

  // Whip-Pan 4 -> 5 (Monopoly Glass Shatter -> Lab-Grown Reveal)
  {
    frame: 374,
    x: 2320,
    y: 2940,
    zoom: 0.74,
    rotate: 4.0,
    easing: Easing.in(Easing.quad),
  },
  {
    frame: 381,
    x: 1450,
    y: 2840,
    zoom: 1.08,
    rotate: -0.6,
    easing: Easing.out(Easing.cubic),
  },
  {
    frame: 416,
    x: 1450,
    y: 2840,
    zoom: 1.12,
    rotate: 0,
    easing: Easing.inOut(Easing.sin),
  },

  // Grand Detective-Board Finale Zoom-Out showing all 5 connected stations
  {
    frame: 438,
    x: 2300,
    y: 1860,
    zoom: 0.275,
    rotate: 0,
    easing: Easing.inOut(Easing.cubic),
  },
  {
    frame: 449,
    x: 2300,
    y: 1860,
    zoom: 0.275,
    rotate: 0,
    easing: Easing.linear,
  },
];

const CAMERA_SHAKES: readonly CameraShake[] = [
  { frame: 40, duration: 14, intensity: 28 },
  { frame: 144, duration: 16, intensity: 30 },
  { frame: 238, duration: 8, intensity: 16 },
  { frame: 248, duration: 8, intensity: 16 },
  { frame: 264, duration: 12, intensity: 22 },
  { frame: 360, duration: 14, intensity: 24 },
  { frame: 382, duration: 18, intensity: 32 },
];

const TYPEWRITER_FULL = '"A DIAMOND IS FOREVER."';

export const MakinTahuDemoV4DeBeers: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Double Hollywood paparazzi camera flash at f=238 and f=248
  const flash1 =
    frame >= 238 && frame <= 245
      ? interpolate(frame, [238, 245], [0.76, 0], { extrapolateRight: "clamp" })
      : 0;
  const flash2 =
    frame >= 248 && frame <= 255
      ? interpolate(frame, [248, 255], [0.78, 0], { extrapolateRight: "clamp" })
      : 0;
  const flashOpacity = Math.max(flash1, flash2);

  // Subtle MAKIN TAHU watermark badge stamp during finale zoom-out
  const brandPop =
    frame >= 426
      ? spring({
          frame: frame - 426,
          fps,
          config: { damping: 11, stiffness: 220, mass: 0.7 },
        })
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0C10", fontFamily: jakartaFont }}>
      {/* ================= 3-LAYER AUDIO ARCHITECTURE ================= */}
      {/* LAYER 1: Ambient Rhythm Beds (Local SFX Warehouse) */}
      <Sequence from={0} durationInFrames={295}>
        <Audio
          src={staticFile("demo-v4/sfx/1047-percussion-tick-tock-timer.mp3")}
          volume={0.14}
        />
      </Sequence>
      <Sequence from={295} durationInFrames={155}>
        <Audio
          src={staticFile("demo-v4/sfx/559-horror-deep-drum-heartbeat.mp3")}
          volume={0.22}
          loop
        />
      </Sequence>

      {/* LAYER 2: Synchronized Micro-Foley */}
      <Sequence from={12} durationInFrames={42}>
        <Audio
          src={staticFile("demo-v4/sfx/myinstants_cha_ching.mp3")}
          volume={0.48}
        />
      </Sequence>
      <Sequence from={92} durationInFrames={45}>
        <Audio
          src={staticFile("demo-v4/sfx/1097-turning-the-newspaper-big-page.mp3")}
          volume={0.55}
        />
      </Sequence>
      <Sequence from={108} durationInFrames={36}>
        <Audio
          src={staticFile("demo-v4/sfx/2368-signing-on-a-paper.mp3")}
          volume={0.46}
        />
      </Sequence>
      <Sequence from={124} durationInFrames={45}>
        <Audio
          src={staticFile("demo-v4/sfx/1523-heavy-sliding-door.mp3")}
          volume={0.56}
        />
      </Sequence>
      <Sequence from={198} durationInFrames={38}>
        <Audio
          src={staticFile("demo-v4/sfx/1372-old-typewriter-typing.mp3")}
          volume={0.5}
        />
      </Sequence>
      <Sequence from={238} durationInFrames={16}>
        <Audio
          src={staticFile("demo-v4/sfx/1430-camera-shutter-hard-click.mp3")}
          volume={0.58}
        />
      </Sequence>
      <Sequence from={248} durationInFrames={18}>
        <Audio
          src={staticFile("demo-v4/sfx/1430-camera-shutter-hard-click.mp3")}
          volume={0.58}
        />
      </Sequence>
      <Sequence from={258} durationInFrames={35}>
        <Audio
          src={staticFile("demo-v4/sfx/2368-signing-on-a-paper.mp3")}
          volume={0.5}
        />
      </Sequence>
      {[326, 333, 340, 348, 355].map((f, idx) => (
        <Sequence key={idx} from={f} durationInFrames={16}>
          <Audio
            src={staticFile(
              "demo-v4/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3",
            )}
            volume={0.34}
          />
        </Sequence>
      ))}

      {/* LAYER 3: Viral & Cinematic Impacts (MyInstants + Warehouse) */}
      <Sequence from={36} durationInFrames={22}>
        <Audio
          src={staticFile("demo-v4/sfx/myinstants_record_scratch.mp3")}
          volume={0.48}
        />
      </Sequence>
      <Sequence from={40} durationInFrames={38}>
        <Audio
          src={staticFile("demo-v4/sfx/myinstants_vine_boom.mp3")}
          volume={0.48}
        />
      </Sequence>
      <Sequence from={45} durationInFrames={22}>
        <Audio
          src={staticFile("demo-v4/sfx/1110-click-error.mp3")}
          volume={0.44}
        />
      </Sequence>
      <Sequence from={82} durationInFrames={36}>
        <Audio
          src={staticFile(
            "demo-v4/sfx/1144-short-space-stutter-intro-riser.mp3",
          )}
          volume={0.48}
        />
      </Sequence>
      <Sequence from={143} durationInFrames={38}>
        <Audio
          src={staticFile("demo-v4/sfx/1520-metallic-impact-with-whip.mp3")}
          volume={0.48}
        />
      </Sequence>
      <Sequence from={184} durationInFrames={34}>
        <Audio
          src={staticFile(
            "demo-v4/sfx/1088-tape-rewind-cinematic-transition.mp3",
          )}
          volume={0.4}
        />
      </Sequence>
      <Sequence from={264} durationInFrames={42}>
        <Audio
          src={staticFile("demo-v4/sfx/2908-movie-trailer-epic-impact.mp3")}
          volume={0.48}
        />
      </Sequence>
      <Sequence from={288} durationInFrames={38}>
        <Audio
          src={staticFile("demo-v4/sfx/2295-pulsating-bass-transition.mp3")}
          volume={0.46}
        />
      </Sequence>
      <Sequence from={360} durationInFrames={38}>
        <Audio
          src={staticFile("demo-v4/sfx/myinstants_vine_boom.mp3")}
          volume={0.48}
        />
      </Sequence>
      <Sequence from={381} durationInFrames={40}>
        <Audio
          src={staticFile("demo-v4/sfx/759-glass-break-with-hammer-thud.mp3")}
          volume={0.44}
        />
      </Sequence>
      <Sequence from={385} durationInFrames={45}>
        <Audio
          src={staticFile("demo-v4/sfx/2942-system-break.mp3")}
          volume={0.42}
        />
      </Sequence>

      {/* ================= WORLD CAMERA RIG (6x BLUR ON WHIP-PANS) ================= */}
      <CameraRig
        keyframes={CAMERA_KEYFRAMES}
        shakes={CAMERA_SHAKES}
        worldWidth={WORLD_W}
        worldHeight={WORLD_H}
        enableMotionBlur
        samples={6}
      >
        <WorldScene />
      </CameraRig>

      {/* Screen-space Paparazzi Camera Flash */}
      {flashOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFFFFF",
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Screen-space Tactile Film Grain + Soft Vignette */}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("demo-v4/bg/film_grain_tile.png")})`,
          backgroundRepeat: "repeat",
          opacity: 0.28,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.56) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Grand Finale Editorial Channel Stamp (Not a Subtitle) */}
      {frame >= 426 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 135,
            transform: `translateX(-50%) scale(${interpolate(brandPop, [0, 1], [0.5, 1])}) rotate(-2deg)`,
            backgroundColor: "#DC2626",
            border: "4px solid #FEF08A",
            padding: "16px 40px",
            borderRadius: 12,
            boxShadow: "0 20px 50px rgba(0,0,0,0.75)",
            fontFamily: jakartaFont,
            fontSize: 44,
            fontWeight: 800,
            color: "#FFFFFF",
            letterSpacing: 3,
          }}
        >
          MAKIN TAHU
        </div>
      )}
    </AbsoluteFill>
  );
};

const WorldScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = evaluateCameraAt(frame, CAMERA_KEYFRAMES, CAMERA_SHAKES);

  // 2.5D Multi-plane depth offsets
  const bgParallaxX = (cam.x - 2300) * 0.14;
  const bgParallaxY = (cam.y - 1920) * 0.14;
  const fgParallaxX = -(cam.x - 2300) * 0.2;
  const fgParallaxY = -(cam.y - 1920) * 0.2;

  const dashOffset = -(frame * 3.8);

  // Station 1 animations
  const dropSnap =
    frame >= 40
      ? spring({
          frame: frame - 40,
          fps,
          config: { damping: 9, stiffness: 250, mass: 0.7 },
        })
      : 0;
  const tagSplitSlide = interpolate(frame, [40, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const s1DoodleSrc =
    frame >= 40
      ? "demo-v4/doodle/cowok_shocked_panic.png"
      : "demo-v4/doodle/cowok_surprised.png";

  // Station 2 animations (Gazette clipping highlight + circle)
  const gazHl = interpolate(frame, [104, 122], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const gazCircle = interpolate(frame, [114, 130], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Station 3 animations (Typewriter, Polaroid slam, Resale slash)
  const charCount = Math.floor(
    interpolate(frame, [198, 236], [0, TYPEWRITER_FULL.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const underlineWidth = interpolate(frame, [236, 250], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const polaroidPop =
    frame >= 248
      ? spring({
          frame: frame - 248,
          fps,
          config: { damping: 10, stiffness: 240, mass: 0.75 },
        })
      : 0;
  const slash1 = interpolate(frame, [258, 270], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const slash2 = interpolate(frame, [268, 280], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Station 4 animations (Year flip 1960-an -> 1980-an + stamp)
  const isEighties = frame >= 324;
  const stamp80Pop =
    frame >= 358
      ? spring({
          frame: frame - 358,
          fps,
          config: { damping: 9, stiffness: 250, mass: 0.7 },
        })
      : 0;

  // Station 5 animations (Reveal behind shattered monolith)
  const labPop =
    frame >= 384
      ? spring({
          frame: frame - 384,
          fps,
          config: { damping: 10, stiffness: 230, mass: 0.75 },
        })
      : 0;

  return (
    <div
      style={{
        position: "relative",
        width: WORLD_W,
        height: WORLD_H,
        backgroundColor: "#0D0E13",
        overflow: "hidden",
      }}
    >
      {/* LAYER 0 (0.86x Background Grid Plane + Warm Desk-Lamp Spotlight Pools) */}
      <div
        style={{
          position: "absolute",
          inset: -2400,
          transform: `translate(${bgParallaxX}px, ${bgParallaxY}px)`,
          backgroundImage: `url(${staticFile("demo-v4/bg/dark_grid_black.png")})`,
          backgroundSize: "1080px 1920px",
          backgroundRepeat: "repeat",
          opacity: 0.86,
        }}
      />

      {/* Localized warm amber/crimson desk-lamp pools anchored behind each station */}
      {[
        { x: 800, y: 1050, color: "rgba(56, 189, 248, 0.14)", r: 780 },
        { x: 2350, y: 1020, color: "rgba(245, 158, 11, 0.16)", r: 850 },
        { x: 3800, y: 1120, color: "rgba(239, 68, 68, 0.14)", r: 840 },
        { x: 3200, y: 2740, color: "rgba(59, 130, 246, 0.16)", r: 820 },
        { x: 1450, y: 2840, color: "rgba(16, 185, 129, 0.16)", r: 840 },
      ].map((pool, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: pool.x - pool.r,
            top: pool.y - pool.r,
            width: pool.r * 2,
            height: pool.r * 2,
            background: `radial-gradient(circle, ${pool.color} 0%, rgba(0,0,0,0) 70%)`,
            pointerEvents: "none",
          }}
        />
      ))}

      {/* DETECTIVE BOARD RED-YARN BEZIER TRAILS CONNECTING ALL 5 STATIONS */}
      <svg
        width={WORLD_W}
        height={WORLD_H}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          pointerEvents: "none",
        }}
      >
        <defs>
          <filter id="yarnGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#EF4444" floodOpacity="0.65" />
          </filter>
        </defs>
        <path
          d="M 1180 980 C 1520 720, 1820 740, 2040 860"
          fill="none"
          stroke="#EF4444"
          strokeWidth={8}
          strokeDasharray="24 18"
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          filter="url(#yarnGlow)"
        />
        <path
          d="M 2720 1020 C 3060 800, 3360 820, 3520 960"
          fill="none"
          stroke="#EF4444"
          strokeWidth={8}
          strokeDasharray="24 18"
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          filter="url(#yarnGlow)"
        />
        <path
          d="M 3800 1560 C 3920 2020, 3680 2320, 3380 2500"
          fill="none"
          stroke="#EF4444"
          strokeWidth={8}
          strokeDasharray="24 18"
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          filter="url(#yarnGlow)"
        />
        <path
          d="M 2840 2820 C 2420 3060, 2050 3040, 1760 2890"
          fill="none"
          stroke="#EF4444"
          strokeWidth={8}
          strokeDasharray="24 18"
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          filter="url(#yarnGlow)"
        />
      </svg>

      {/* ================= STATION 1: HOOK (Rp 50 JT -> Rp 25 JT -50%) ================= */}
      <div style={{ position: "absolute", left: 320, top: 440, width: 960, height: 1220 }}>
        {/* Giant Luxury Diamond Prism floating top-left */}
        <div
          style={{
            position: "absolute",
            left: 190,
            top: 40,
            transform: `translateY(${Math.sin(frame * 0.1) * 10}px) rotate(${Math.sin(frame * 0.06) * 2.5}deg)`,
          }}
        >
          <DiamondPrismSVG size={360} variant="ice" shimmerPhase={frame * 0.024} />
        </div>

        {/* Shock Rays + Exclamation FX right on snap f=40 */}
        {frame >= 40 && (
          <>
            <Img
              src={staticFile("demo-v4/fx/fx_shock_rays.png")}
              style={{
                position: "absolute",
                left: 525,
                top: 90,
                width: 300,
                height: 300,
                transform: `scale(${interpolate(dropSnap, [0, 1], [0.4, 1.05])}) rotate(${Math.sin(frame * 0.6) * 5}deg)`,
              }}
            />
            <Img
              src={staticFile("demo-v4/fx/fx_exclamation_mark.png")}
              style={{
                position: "absolute",
                left: 748,
                top: 66,
                width: 118,
                height: 118,
                transform: `scale(${interpolate(dropSnap, [0, 1], [0.2, 1])})`,
              }}
            />
          </>
        )}

        {/* Doodle Character reacting right next to diamond */}
        <Img
          src={staticFile(s1DoodleSrc)}
          style={{
            position: "absolute",
            left: 545,
            top: 165,
            width: 300,
            height: 300,
            transform: `rotate(${frame >= 40 ? Math.sin(frame * 1.1) * 4 : -4}deg) scale(${frame >= 40 ? 1.08 : 1})`,
            filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.6))",
          }}
        />

        {/* Physical Torn Price Tag: BELI Rp 50 JT -> Splits apart at f=40 revealing JUAL Rp 25 JT */}
        <div style={{ position: "absolute", left: 115, top: 530, width: 730, height: 470 }}>
          {/* Torn Right Half dropping/sliding away */}
          <div
            style={{
              position: "relative",
              transform: `translate(${tagSplitSlide * 36}px, ${tagSplitSlide * 34}px) rotate(${tagSplitSlide * 7 - 2}deg)`,
              opacity: frame >= 40 ? 0.45 : 1,
            }}
          >
            <TornPaperClipping width={700} paperColor="#FEF3C7" rotate={0} pushPin>
              <div
                style={{
                  fontFamily: courierFont,
                  fontSize: 26,
                  fontWeight: 700,
                  color: "#78350F",
                  letterSpacing: 2.5,
                }}
              >
                NOTA TOKO PERHIASAN · HARI INI
              </div>
              <div
                style={{
                  marginTop: 14,
                  fontSize: 66,
                  fontWeight: 800,
                  color: "#1C1917",
                  whiteSpace: "nowrap",
                  textDecoration: frame >= 40 ? "line-through" : "none",
                  textDecorationColor: "#DC2626",
                  textDecorationThickness: "9px",
                }}
              >
                Rp 50.000.000
              </div>
            </TornPaperClipping>
          </div>

          {/* Slammed Drop Card + Skewed "-50% JATUH!" Stamp */}
          {frame >= 40 && (
            <div
              style={{
                position: "absolute",
                left: 24,
                top: 180,
                transform: `scale(${interpolate(dropSnap, [0, 1], [1.45, 1])}) rotate(-3.2deg)`,
              }}
            >
              <TornPaperClipping width={670} paperColor="#FEE2E2" tapeLeft tapeRight={false}>
                <div
                  style={{
                    fontFamily: courierFont,
                    fontSize: 24,
                    fontWeight: 700,
                    color: "#991B1B",
                    letterSpacing: 2,
                  }}
                >
                  DIJUAL LAGI BESOK KE TOKO SAMA:
                </div>
                <div
                  style={{
                    marginTop: 12,
                    fontSize: 68,
                    fontWeight: 800,
                    color: "#DC2626",
                    whiteSpace: "nowrap",
                  }}
                >
                  Rp 25.000.000
                </div>
              </TornPaperClipping>

              {/* Heavy Rubber Stamp */}
              <div
                style={{
                  position: "absolute",
                  right: -12,
                  top: -34,
                  transform: "rotate(10deg)",
                  backgroundColor: "#DC2626",
                  color: "#FEF08A",
                  border: "5px solid #FEF08A",
                  padding: "10px 24px",
                  borderRadius: 10,
                  fontSize: 36,
                  fontWeight: 800,
                  letterSpacing: 2,
                  boxShadow: "0 16px 32px rgba(0,0,0,0.65)",
                }}
              >
                -50% JATUH!
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= STATION 2: 1888 GAZETTE + STEEL VAULT + CURVE ================= */}
      <div style={{ position: "absolute", left: 1860, top: 430, width: 980, height: 1320 }}>
        {/* Torn Vintage Newspaper Clipping */}
        <div style={{ position: "absolute", left: 70, top: 20 }}>
          <TornPaperClipping width={830} rotate={-1.8} paperColor="#EFE4CA" pushPin>
            <div
              style={{
                borderBottom: "3px solid #292524",
                paddingBottom: 10,
                display: "flex",
                justifyContent: "space-between",
                fontFamily: courierFont,
                fontSize: 22,
                color: "#44403C",
              }}
            >
              <span>THE KIMBERLEY GAZETTE</span>
              <span>AFRIKA SELATAN · 1888</span>
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily: playfairFont,
                fontSize: 52,
                fontWeight: 900,
                lineHeight: 1.15,
                color: "#1C1917",
                position: "relative",
              }}
            >
              De Beers Kuasai{" "}
              <span style={{ position: "relative", display: "inline-block" }}>
                <span
                  style={{
                    position: "absolute",
                    left: -6,
                    right: -6,
                    top: 8,
                    bottom: 4,
                    width: `${gazHl}%`,
                    backgroundColor: "#FACC15",
                    mixBlendMode: "multiply",
                    borderRadius: 4,
                    zIndex: 0,
                  }}
                />
                <span style={{ position: "relative", zIndex: 1 }}>
                  90% Suplai Dunia
                </span>
                {/* Hand-drawn SVG red circle */}
                {frame >= 114 && (
                  <svg
                    viewBox="0 0 280 80"
                    style={{
                      position: "absolute",
                      left: -18,
                      top: -10,
                      width: "110%",
                      height: "130%",
                      overflow: "visible",
                      zIndex: 2,
                    }}
                  >
                    <path
                      d="M 16 40 C 18 8, 260 6, 268 38 C 274 70, 20 74, 12 42"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeDasharray={660}
                      strokeDashoffset={660 * (1 - gazCircle)}
                    />
                  </svg>
                )}
              </span>
            </div>
          </TornPaperClipping>
        </div>

        {/* Twin Steel Vault Doors slamming over diamonds */}
        <div style={{ position: "absolute", left: 100, top: 430 }}>
          <SteelVaultDoors
            closeStart={126}
            closeEnd={144}
            stampFrame={146}
            fontFamily={jakartaFont}
          />
        </div>

        {/* Doodle Smug Executive peeking beside the vault */}
        <Img
          src={staticFile("demo-v4/doodle/pintar_smug_grin.png")}
          style={{
            position: "absolute",
            left: 690,
            top: 470,
            width: 265,
            height: 265,
            transform: `rotate(${Math.sin(frame * 0.14) * 3}deg)`,
            filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.65))",
          }}
        />

        {/* Pinned Hand-Drawn Scarcity Blueprint Curve (NOT a CSS Progress Bar) */}
        <div style={{ position: "absolute", left: 260, top: 880 }}>
          <ScarcityCurveSVG
            drawStart={152}
            drawEnd={180}
            fontFamily={jakartaFont}
          />
        </div>
      </div>

      {/* ================= STATION 3: 1947 TYPEWRITER + FLASH + SLASHED RESALE ================= */}
      <div style={{ position: "absolute", left: 3320, top: 530, width: 960, height: 1240 }}>
        {/* Vintage 1947 Typewriter Paper */}
        <div style={{ position: "absolute", left: 75, top: 40 }}>
          <TornPaperClipping width={800} rotate={-2.4} paperColor="#F7F1E3" pushPin>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 18,
              }}
            >
              <span
                style={{
                  fontFamily: courierFont,
                  fontSize: 24,
                  fontWeight: 700,
                  color: "#57534E",
                }}
              >
                N.W. AYER AGENCY · NEW YORK 1947
              </span>
              <span
                style={{
                  backgroundColor: "#991B1B",
                  color: "#FEF2F2",
                  padding: "6px 14px",
                  borderRadius: 6,
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                SLOGAN SEJARAH
              </span>
            </div>

            <div
              style={{
                fontFamily: courierFont,
                fontSize: 54,
                fontWeight: 700,
                color: "#111827",
                minHeight: 132,
                lineHeight: 1.25,
                position: "relative",
              }}
            >
              {TYPEWRITER_FULL.slice(0, charCount)}
              {frame >= 198 && frame < 238 && (
                <span
                  style={{
                    display: "inline-block",
                    width: 6,
                    height: 50,
                    backgroundColor: "#DC2626",
                    marginLeft: 4,
                    verticalAlign: "middle",
                  }}
                />
              )}
              <div
                style={{
                  marginTop: 8,
                  width: `${underlineWidth}%`,
                  height: 7,
                  backgroundColor: "#DC2626",
                  borderRadius: 4,
                }}
              />
            </div>
          </TornPaperClipping>
        </div>

        {/* Polaroid Hollywood Card: 1-2 BULAN GAJI */}
        {frame >= 248 && (
          <div
            style={{
              position: "absolute",
              left: 42,
              top: 470,
              width: 360,
              backgroundColor: "#FAF8F5",
              padding: "20px 20px 34px 20px",
              boxShadow: "0 24px 50px rgba(0,0,0,0.75)",
              transform: `rotate(3.5deg) scale(${interpolate(polaroidPop, [0, 1], [1.5, 1])})`,
              borderRadius: 4,
            }}
          >
            <RedPushPin left="50%" top={-12} />
            <div
              style={{
                backgroundColor: "#111827",
                padding: "26px 18px",
                textAlign: "center",
                borderRadius: 4,
              }}
            >
              <div style={{ margin: "0 auto" }}>
                <DiamondPrismSVG size={125} variant="gold" shimmerPhase={frame * 0.03} />
              </div>
              <div
                style={{
                  marginTop: 12,
                  fontSize: 34,
                  fontWeight: 800,
                  color: "#FDE047",
                  lineHeight: 1.15,
                }}
              >
                1–2 BULAN GAJI
              </div>
            </div>
            <div
              style={{
                marginTop: 16,
                textAlign: "center",
                fontFamily: playfairFont,
                fontSize: 24,
                fontWeight: 900,
                color: "#1C1917",
              }}
            >
              Standar Baru Hollywood
            </div>
          </div>
        )}

        {/* Torn Green Ticket: PASAR JUAL BEKAS slashed violently by 2 Red Marker Strokes */}
        <div style={{ position: "absolute", left: 475, top: 530 }}>
          <TornPaperClipping width={405} rotate={-3.0} paperColor="#DCFCE7" tapeLeft>
            <div
              style={{
                fontFamily: courierFont,
                fontSize: 21,
                fontWeight: 700,
                color: "#166534",
              }}
            >
              EKOSISTEM LAMA:
            </div>
            <div
              style={{
                marginTop: 10,
                fontSize: 44,
                fontWeight: 800,
                color: "#14532D",
                lineHeight: 1.1,
              }}
            >
              PASAR JUAL BEKAS
            </div>
            <div
              style={{
                marginTop: 12,
                fontSize: 22,
                fontWeight: 700,
                color: "#15803D",
              }}
            >
              DIHANCURKAN SLOGAN
            </div>
          </TornPaperClipping>

          {/* Animated double red slash X */}
          <svg
            width={405}
            height={250}
            viewBox="0 0 405 250"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              overflow: "visible",
              pointerEvents: "none",
            }}
          >
            <line
              x1="28"
              y1="26"
              x2="377"
              y2="222"
              stroke="#DC2626"
              strokeWidth={18}
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100 * (1 - slash1)}
            />
            <line
              x1="377"
              y1="26"
              x2="28"
              y2="222"
              stroke="#DC2626"
              strokeWidth={18}
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100 * (1 - slash2)}
            />
          </svg>

          {frame >= 268 && (
            <Img
              src={staticFile("demo-v4/fx/fx_red_cross_x.png")}
              style={{
                position: "absolute",
                right: -18,
                top: -36,
                width: 112,
                height: 112,
                filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.45))",
              }}
            />
          )}
        </div>
      </div>

      {/* ================= STATION 4: JAPAN EXPANSION (5% -> MAYORITAS!) ================= */}
      <div style={{ position: "absolute", left: 2710, top: 2150, width: 980, height: 1180 }}>
        {/* Vintage Split-Flap Era Plaque */}
        <div
          style={{
            position: "absolute",
            left: 110,
            top: 30,
            display: "flex",
            alignItems: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              backgroundColor: isEighties ? "#DC2626" : "#1E293B",
              border: "4px solid #FDE047",
              borderRadius: 14,
              padding: "16px 32px",
              boxShadow: "0 18px 36px rgba(0,0,0,0.7)",
            }}
          >
            <div
              style={{
                fontFamily: courierFont,
                fontSize: 22,
                color: "#FEF9C3",
                letterSpacing: 2,
              }}
            >
              PASAR JEPANG
            </div>
            <div style={{ fontSize: 66, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.05 }}>
              {isEighties ? "1980-an" : "1960-an"}
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#0F172A",
              border: `3px solid ${isEighties ? "#38BDF8" : "#64748B"}`,
              borderRadius: 14,
              padding: "16px 28px",
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 700, color: "#94A3B8" }}>
              CINCIN BERLIAN
            </div>
            <div
              style={{
                fontSize: 54,
                fontWeight: 800,
                color: isEighties ? "#38BDF8" : "#F87171",
              }}
            >
              {isEighties ? "MAYORITAS!" : "CUMA 5%"}
            </div>
          </div>
        </div>

        {/* Japan Blueprint Map + Explosive Diamond Pins */}
        <div style={{ position: "absolute", left: 100, top: 225 }}>
          <JapanMapSVG explosionStart={326} fontFamily={jakartaFont} />
        </div>

        {/* Doodle Pop + FX Pop Burst */}
        <Img
          src={staticFile("demo-v4/doodle/cewek_surprised.png")}
          style={{
            position: "absolute",
            left: 690,
            top: 290,
            width: 255,
            height: 255,
            transform: `rotate(${isEighties ? 6 : -4}deg) scale(${isEighties ? 1.08 : 1})`,
            filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.65))",
          }}
        />
        {frame >= 358 && (
          <>
            <Img
              src={staticFile("demo-v4/fx/fx_pop_burst.png")}
              style={{
                position: "absolute",
                left: 650,
                top: 190,
                width: 220,
                height: 220,
                transform: `scale(${interpolate(stamp80Pop, [0, 1], [0.2, 1])})`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 250,
                top: 660,
                transform: `rotate(-8deg) scale(${interpolate(stamp80Pop, [0, 1], [1.7, 1])})`,
                backgroundColor: "#FACC15",
                color: "#111827",
                border: "5px solid #111827",
                padding: "12px 30px",
                borderRadius: 12,
                fontSize: 40,
                fontWeight: 800,
                boxShadow: "0 20px 40px rgba(0,0,0,0.7)",
              }}
            >
              DIANGGAP WAJIB!
            </div>
          </>
        )}
      </div>

      {/* ================= STATION 5: MONOPOLY SHATTER -> LAB-GROWN DISRUPTION ================= */}
      <div style={{ position: "absolute", left: 960, top: 2280, width: 980, height: 1120 }}>
        {/* Underlying Lab-Grown vs Mined Card revealed when Monolith shatters at f=382 */}
        <div
          style={{
            position: "absolute",
            left: 110,
            top: 170,
            width: 760,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "stretch",
            gap: 28,
            transform: `scale(${interpolate(labPop, [0, 1], [0.85, 1])})`,
          }}
        >
          <TornPaperClipping width={355} rotate={-2.5} paperColor="#E2E8F0" pushPin>
            <div style={{ textAlign: "center" }}>
              <DiamondPrismSVG size={155} variant="ice" shimmerPhase={frame * 0.03} />
              <div
                style={{
                  marginTop: 14,
                  fontSize: 34,
                  fontWeight: 800,
                  color: "#0F172A",
                }}
              >
                TAMBANG
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#475569",
                }}
              >
                Rusia & Kanada
              </div>
            </div>
          </TornPaperClipping>

          <TornPaperClipping width={355} rotate={2.5} paperColor="#ECFDF5" pushPin>
            <div style={{ textAlign: "center", position: "relative" }}>
              <DiamondPrismSVG size={155} variant="emerald" shimmerPhase={frame * 0.03 + 0.5} />
              <div
                style={{
                  marginTop: 14,
                  fontSize: 34,
                  fontWeight: 800,
                  color: "#065F46",
                }}
              >
                LAB-GROWN
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#047857",
                }}
              >
                Harga Masuk Akal
              </div>
              <Img
                src={staticFile("demo-v4/fx/fx_green_check.png")}
                style={{
                  position: "absolute",
                  right: -28,
                  top: -28,
                  width: 96,
                  height: 96,
                }}
              />
            </div>
          </TornPaperClipping>
        </div>

        {/* Golden "KIMIA 100% IDENTIK" Badge */}
        {frame >= 388 && (
          <div
            style={{
              position: "absolute",
              left: 220,
              top: 560,
              backgroundColor: "#0F172A",
              border: "4px solid #FACC15",
              borderRadius: 14,
              padding: "16px 34px",
              fontSize: 36,
              fontWeight: 800,
              color: "#FDE047",
              boxShadow: "0 20px 44px rgba(0,0,0,0.75)",
              transform: `scale(${interpolate(labPop, [0, 1], [0.4, 1])})`,
            }}
          >
            STRUKTUR KIMIA 100% IDENTIK
          </div>
        )}

        {/* Doodle smiling host closing */}
        <Img
          src={staticFile("demo-v4/doodle/pintar_happy_smile.png")}
          style={{
            position: "absolute",
            left: 365,
            top: 685,
            width: 250,
            height: 250,
            transform: `translateY(${Math.sin(frame * 0.18) * 6}px)`,
            filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.65))",
          }}
        />

        {/* Shattering Monopoly Monolith layered right on top until shatterFrame=382 */}
        <div style={{ position: "absolute", left: 220, top: 190, zIndex: 25 }}>
          <ShatterMonolithSVG shatterFrame={382} fontFamily={jakartaFont} />
        </div>
      </div>

      {/* ================= LAYER 2.5D FOREGROUND DEPTH BOKEH GLINTS (1.2x) ================= */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${fgParallaxX}px, ${fgParallaxY}px)`,
          pointerEvents: "none",
        }}
      >
        {[
          { x: 1320, y: 640, size: 120, op: 0.16 },
          { x: 2980, y: 1580, size: 150, op: 0.15 },
          { x: 2150, y: 2450, size: 135, op: 0.16 },
          { x: 740, y: 2100, size: 145, op: 0.14 },
        ].map((g, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: g.x,
              top: g.y,
              opacity: g.op,
              filter: "blur(5px)",
            }}
          >
            <DiamondPrismSVG size={g.size} variant="ice" shimmerPhase={frame * 0.02 + i * 0.25} />
          </div>
        ))}
      </div>
    </div>
  );
};
