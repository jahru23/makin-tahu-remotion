import React from "react";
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
  FarmerActor,
  FarmerExpression,
  FarmerPose,
} from "../components/FarmerActor";

const { fontFamily: jakartaFont } = loadJakarta("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin"],
});

const WORLD_W = 3800;
const WORLD_H = 3600;

// Bold Calon-Sarjana style camera journey across 3 connected stations + shock return
const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  // Station 1: Wide sawah -> aggressive punch-in onto farmer hoeing
  { frame: 0, x: 660, y: 1050, zoom: 1.02, rotate: -2.0 },
  {
    frame: 36,
    x: 750,
    y: 920,
    zoom: 1.62,
    rotate: 1.2,
    easing: Easing.out(Easing.cubic),
  },
  {
    frame: 74,
    x: 765,
    y: 885,
    zoom: 1.72,
    rotate: 0.4,
    easing: Easing.inOut(Easing.sin),
  },

  // Whip-Pan 1 -> 2 (zoom-out arc across dark grid & dashed trail)
  {
    frame: 84,
    x: 1620,
    y: 740,
    zoom: 0.78,
    rotate: -4.5,
    easing: Easing.in(Easing.quad),
  },
  {
    frame: 95,
    x: 2480,
    y: 980,
    zoom: 1.08,
    rotate: 1.5,
    easing: Easing.out(Easing.cubic),
  },
  {
    frame: 114,
    x: 2480,
    y: 980,
    zoom: 1.11,
    rotate: 1.2,
    easing: Easing.linear,
  },

  // Station 2: Macro punch-in onto Kompas headline (keeps full key phrase + 26 Persen circle framed cleanly)
  {
    frame: 134,
    x: 2450,
    y: 895,
    zoom: 1.38,
    rotate: -1.4,
    easing: Easing.out(Easing.cubic),
  },
  {
    frame: 150,
    x: 2385,
    y: 912,
    zoom: 1.56,
    rotate: -1.2,
    easing: Easing.inOut(Easing.cubic),
  },
  {
    frame: 168,
    x: 2385,
    y: 915,
    zoom: 1.6,
    rotate: -1.0,
    easing: Easing.linear,
  },

  // Whip-Pan 2 -> 3 (zoom-out glide down-left along dashed line)
  {
    frame: 177,
    x: 2240,
    y: 1740,
    zoom: 0.8,
    rotate: 4.0,
    easing: Easing.in(Easing.quad),
  },
  {
    frame: 187,
    x: 1920,
    y: 2480,
    zoom: 1.08,
    rotate: 0,
    easing: Easing.out(Easing.cubic),
  },
  {
    frame: 220,
    x: 1920,
    y: 2495,
    zoom: 1.22,
    rotate: 1.2,
    easing: Easing.inOut(Easing.sin),
  },

  // Whip-Pan 3 -> 1 Finale (explosive diagonal zoom-out -> slam tight on shocked face)
  {
    frame: 230,
    x: 1320,
    y: 1720,
    zoom: 0.72,
    rotate: -5.5,
    easing: Easing.in(Easing.quad),
  },
  {
    frame: 240,
    x: 825,
    y: 710,
    zoom: 1.88,
    rotate: -2.4,
    easing: Easing.out(Easing.cubic),
  },
  {
    frame: 256,
    x: 825,
    y: 710,
    zoom: 1.92,
    rotate: -2.0,
    easing: Easing.linear,
  },

  // Bold Cinematic Zoom-Out Reveal at Finale
  {
    frame: 294,
    x: 660,
    y: 1050,
    zoom: 1.0,
    rotate: 0,
    easing: Easing.out(Easing.cubic),
  },
  {
    frame: 299,
    x: 660,
    y: 1050,
    zoom: 1.0,
    rotate: 0,
    easing: Easing.linear,
  },
];

const CAMERA_SHAKES: readonly CameraShake[] = [
  { frame: 22, duration: 9, intensity: 14 }, // Hoe slam 1
  { frame: 55, duration: 9, intensity: 16 }, // Hoe slam 2
  { frame: 134, duration: 7, intensity: 8 }, // Macro headline punch
  { frame: 240, duration: 12, intensity: 18 }, // Shocked face slam
];

const getFarmerPose = (frame: number): FarmerPose => {
  if (frame < 10) return "up";
  if (frame < 22) return "mid";
  if (frame < 34) return "down";
  if (frame < 46) return "up";
  if (frame < 55) return "mid";
  if (frame < 76) return "down";
  return "mid";
};

const getFarmerExpression = (frame: number): FarmerExpression => {
  if (frame >= 232) return "shocked";
  if (frame >= 224) return "surprised";
  return "tired";
};

export const MakinTahuDemoV3: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#111215",
        fontFamily: jakartaFont,
      }}
    >
      {/* AUDIO LAYER: Frame-accurate Modern Foley & Cinematic SFX (NO Subtitles) */}
      <Sequence from={22} durationInFrames={35}>
        <Audio src={staticFile("demo-v3/sfx/hoe_ground.mp3")} volume={0.85} />
      </Sequence>
      <Sequence from={55} durationInFrames={35}>
        <Audio src={staticFile("demo-v3/sfx/hoe_ground.mp3")} volume={0.9} />
      </Sequence>
      <Sequence from={75} durationInFrames={40}>
        <Audio src={staticFile("demo-v3/sfx/whoosh_fast.mp3")} volume={0.78} />
      </Sequence>
      <Sequence from={96} durationInFrames={30}>
        <Audio src={staticFile("demo-v3/sfx/pop_alert.mp3")} volume={0.82} />
      </Sequence>
      <Sequence from={116} durationInFrames={35}>
        <Audio src={staticFile("demo-v3/sfx/zoom_impact.mp3")} volume={0.78} />
      </Sequence>
      <Sequence from={127} durationInFrames={45}>
        <Audio src={staticFile("demo-v3/sfx/scribble.mp3")} volume={0.82} />
      </Sequence>
      <Sequence from={169} durationInFrames={40}>
        <Audio src={staticFile("demo-v3/sfx/swoosh_fly.mp3")} volume={0.78} />
      </Sequence>
      <Sequence from={198} durationInFrames={35}>
        <Audio src={staticFile("demo-v3/sfx/confirm_ding.mp3")} volume={0.72} />
      </Sequence>
      <Sequence from={221} durationInFrames={55}>
        <Audio
          src={staticFile("demo-v3/sfx/whoosh_deep_impact.mp3")}
          volume={0.9}
        />
      </Sequence>
      <Sequence from={268} durationInFrames={32}>
        <Audio src={staticFile("demo-v3/sfx/pop_alert.mp3")} volume={0.88} />
      </Sequence>

      {/* UNIFIED INFINITE-CANVAS WORLD CAMERA RIG WITH NATIVE MOTION BLUR */}
      <CameraRig
        keyframes={CAMERA_KEYFRAMES}
        shakes={CAMERA_SHAKES}
        worldWidth={WORLD_W}
        worldHeight={WORLD_H}
        enableMotionBlur
      >
        <WorldScene />
      </CameraRig>
    </AbsoluteFill>
  );
};

const WorldScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cam = evaluateCameraAt(frame, CAMERA_KEYFRAMES, CAMERA_SHAKES);
  const farmerPose = getFarmerPose(frame);
  const farmerExpr = getFarmerExpression(frame);

  // Subtle depth parallax on sawah background relative to foreground actor
  const sawahParallaxX = (cam.x - 660) * 0.08;
  const sawahParallaxY = (cam.y - 1050) * 0.08;

  // Station 2 Animations (Kompas Screenshot + Highlights)
  const faktaPop =
    frame >= 96
      ? spring({
          frame: frame - 96,
          fps,
          config: { damping: 10, stiffness: 240, mass: 0.7 },
        })
      : 0;

  const hl1Width = interpolate(frame, [126, 139], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hl2Width = interpolate(frame, [139, 154], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const circleDraw = interpolate(frame, [149, 165], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Station 3 Animations (74% vs 26% Data Board)
  const barProgress = interpolate(frame, [186, 208], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const seniorPct = Math.round(74 * barProgress);
  const milenialPct = Math.round(26 * barProgress);
  const arrowPop =
    frame >= 202
      ? spring({
          frame: frame - 202,
          fps,
          config: { damping: 11, stiffness: 220, mass: 0.75 },
        })
      : 0;

  // Station 4 Finale Badge
  const kokBisaPop =
    frame >= 268
      ? spring({
          frame: frame - 268,
          fps,
          config: { damping: 10, stiffness: 230, mass: 0.75 },
        })
      : 0;

  // Animated dash offset for red trail connector lines
  const dashOffset = -(frame * 3.5);

  return (
          <div
            style={{
              position: "relative",
              width: WORLD_W,
              height: WORLD_H,
              backgroundColor: "#111215",
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.05) 2px, transparent 2px), linear-gradient(to bottom, rgba(255,255,255,0.05) 2px, transparent 2px)",
              backgroundSize: "90px 90px",
            }}
          >
            {/* Ambient Spotlight Glows behind each station */}
            <div
              style={{
                position: "absolute",
                left: 1760,
                top: 420,
                width: 1450,
                height: 1150,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(239,68,68,0.18) 0%, rgba(17,18,21,0) 70%)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 1180,
                top: 1850,
                width: 1480,
                height: 1300,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(245,158,11,0.16) 0%, rgba(17,18,21,0) 70%)",
              }}
            />

            {/* Connecting Dashed Red Mind-Map Paths */}
            <svg
              width={WORLD_W}
              height={WORLD_H}
              style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
            >
              {/* Glow layer */}
              <g
                fill="none"
                stroke="rgba(239,68,68,0.28)"
                strokeWidth={22}
                strokeLinecap="round"
              >
                <path d="M 1180 880 Q 1680 420 2120 900" />
                <path d="M 2520 1320 Q 2620 1980 2180 2420" />
                <path d="M 1480 2420 Q 1020 2020 820 1120" />
              </g>
              {/* Crisp animated dashed trail */}
              <g
                fill="none"
                stroke="#EF4444"
                strokeWidth={8}
                strokeDasharray="26 18"
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              >
                <path d="M 1180 880 Q 1680 420 2120 900" />
                <path d="M 2520 1320 Q 2620 1980 2180 2420" />
                <path d="M 1480 2420 Q 1020 2020 820 1120" />
              </g>
            </svg>

            {/* ================= STATION 1: SAWAH & PETANI CUTOUT ================= */}
            <div
              style={{
                position: "absolute",
                left: 40,
                top: 60,
                width: 1240,
                height: 2020,
                borderRadius: 28,
                overflow: "hidden",
                border: "4px solid rgba(255,255,255,0.14)",
                boxShadow: "0 30px 90px rgba(0,0,0,0.65)",
                backgroundColor: "#1B2418",
              }}
            >
              {/* Rice paddy background with depth parallax */}
              <Img
                src={staticFile("demo-v3/images/bg_sawah.png")}
                style={{
                  position: "absolute",
                  left: -56 - sawahParallaxX,
                  top: -40 - sawahParallaxY,
                  width: 1352,
                  height: 2140,
                  objectFit: "cover",
                }}
              />

              {/* Subtle moody contrast vignette */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(180deg, rgba(10,14,10,0.18) 0%, rgba(10,14,10,0) 35%, rgba(10,14,10,0.42) 100%)",
                }}
              />

              {/* Ground contact shadow under farmer boots */}
              <div
                style={{
                  position: "absolute",
                  left: 330,
                  top: 1875,
                  width: 460,
                  height: 68,
                  borderRadius: "50%",
                  background: "rgba(12, 10, 6, 0.55)",
                  filter: "blur(14px)",
                }}
              />

              {/* Rigged AI Farmer + Doodle Head + Layered Straw Hat */}
              <FarmerActor
                pose={farmerPose}
                expression={farmerExpr}
                scale={0.875}
                left={0}
                top={-70}
                impactFrames={[22, 55]}
                shockStartFrame={237}
                showSweat={frame < 76}
              />

              {/* Finale "KOK BISA?" Badge */}
              {frame >= 268 && (
                <Img
                  src={staticFile("demo-v3/ui/badge_kok_bisa.png")}
                  style={{
                    position: "absolute",
                    left: 320,
                    top: 1525,
                    width: 600,
                    height: 225,
                    transform: `scale(${interpolate(kokBisaPop, [0, 1], [0.25, 1])}) rotate(${interpolate(kokBisaPop, [0, 1], [-8, -2])}deg)`,
                    filter: "drop-shadow(0 16px 28px rgba(0,0,0,0.6))",
                  }}
                />
              )}
            </div>

            {/* ================= STATION 2: REAL KOMPAS.COM NEWS CARD ================= */}
            <div
              style={{
                position: "absolute",
                left: 2020,
                top: 585,
                width: 920,
                height: 790,
                borderRadius: 24,
                backgroundColor: "#FFFFFF",
                border: "5px solid #1E293B",
                boxShadow: "0 36px 90px rgba(0,0,0,0.72)",
                overflow: "visible",
              }}
            >
              {/* Source header strip */}
              <div
                style={{
                  position: "absolute",
                  left: 20,
                  top: 14,
                  right: 20,
                  height: 36,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0 12px",
                  borderBottom: "2px solid #E2E8F0",
                  color: "#475569",
                  fontSize: 17,
                  fontWeight: 700,
                  letterSpacing: 0.6,
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: "50%",
                      backgroundColor: "#EF4444",
                      display: "inline-block",
                    }}
                  />
                  SUMBER BERITA ASLI · MONEY.KOMPAS.COM
                </span>
                <span>30 APRIL 2025</span>
              </div>

              {/* Clean real Kompas screenshot with headline highlight + circle */}
              <div
                style={{
                  position: "absolute",
                  left: 20,
                  top: 62,
                  width: 880,
                  height: 706,
                  borderRadius: 12,
                  overflow: "hidden",
                  border: "2px solid #E2E8F0",
                }}
              >
                <Img
                  src={staticFile("demo-v3/images/news_kompas_petani.png")}
                  style={{
                    width: 880,
                    height: 706,
                    display: "block",
                  }}
                />

                {/* Animated Yellow Highlighter Line 1: "Sudah Berusia" */}
                <div
                  style={{
                    position: "absolute",
                    left: "58.8%",
                    top: "28.4%",
                    width: "31.5%",
                    height: "6.8%",
                    overflow: "hidden",
                    mixBlendMode: "multiply",
                  }}
                >
                  <div
                    style={{
                      width: `${hl1Width}%`,
                      height: "100%",
                      backgroundColor: "#FACC15",
                      borderRadius: 6,
                      opacity: 0.85,
                    }}
                  />
                </div>

                {/* Animated Yellow Highlighter Line 2: "Tua, Milenial Hanya 26 Persen" */}
                <div
                  style={{
                    position: "absolute",
                    left: "1.2%",
                    top: "35.4%",
                    width: "67.2%",
                    height: "6.8%",
                    overflow: "hidden",
                    mixBlendMode: "multiply",
                  }}
                >
                  <div
                    style={{
                      width: `${hl2Width}%`,
                      height: "100%",
                      backgroundColor: "#FACC15",
                      borderRadius: 6,
                      opacity: 0.85,
                    }}
                  />
                </div>

                {/* Hand-drawn Red Marker Oval around "26 Persen" */}
                {frame >= 149 && (
                  <svg
                    viewBox="0 0 240 88"
                    style={{
                      position: "absolute",
                      left: "44.0%",
                      top: "33.3%",
                      width: "26.5%",
                      height: "11.2%",
                      overflow: "visible",
                    }}
                  >
                    <path
                      d="M 22 44 C 22 14, 215 10, 222 42 C 228 74, 26 78, 16 46 C 10 24, 155 12, 206 26"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth={7}
                      strokeLinecap="round"
                      strokeDasharray={640}
                      strokeDashoffset={640 * (1 - circleDraw)}
                    />
                  </svg>
                )}
              </div>

              {/* Pop-in "FAKTA" Badge */}
              {frame >= 96 && (
                <Img
                  src={staticFile("demo-v3/ui/badge_fakta.png")}
                  style={{
                    position: "absolute",
                    left: -45,
                    top: -48,
                    width: 310,
                    height: 116,
                    transform: `scale(${interpolate(faktaPop, [0, 1], [0.2, 1])}) rotate(-8deg)`,
                    filter: "drop-shadow(0 12px 22px rgba(0,0,0,0.45))",
                  }}
                />
              )}
            </div>

            {/* ================= STATION 3: DATA BOARD BPS 74% VS 26% ================= */}
            <div
              style={{
                position: "absolute",
                left: 1470,
                top: 1930,
                width: 900,
                height: 1100,
                borderRadius: 30,
                backgroundColor: "#16181F",
                border: "4px solid rgba(255,255,255,0.16)",
                boxShadow: "0 36px 100px rgba(0,0,0,0.75)",
                padding: "46px 48px",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                color: "#F8FAFC",
              }}
            >
              <div>
                <div
                  style={{
                    display: "inline-block",
                    backgroundColor: "#DC2626",
                    color: "#FFFFFF",
                    fontSize: 22,
                    fontWeight: 800,
                    padding: "8px 20px",
                    borderRadius: 10,
                    letterSpacing: 1.2,
                  }}
                >
                  SENSUS PERTANIAN · DATA USIA
                </div>
                <div
                  style={{
                    marginTop: 18,
                    fontSize: 48,
                    fontWeight: 800,
                    lineHeight: 1.15,
                    color: "#FFFFFF",
                  }}
                >
                  KRISIS REGENERASI PETANI
                </div>
              </div>

              {/* Row 1: 74% Senior */}
              <div
                style={{
                  backgroundColor: "rgba(255,255,255,0.04)",
                  borderRadius: 22,
                  padding: "24px 28px",
                  border: "2px solid rgba(245,158,11,0.35)",
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                }}
              >
                <Img
                  src={staticFile("demo-v3/doodle/kakek_front_tired.png")}
                  style={{
                    width: 175,
                    height: 175,
                    flexShrink: 0,
                    transform: `translateY(${Math.sin(frame * 0.25) * 4}px)`,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                    }}
                  >
                    <span
                      style={{ fontSize: 28, fontWeight: 700, color: "#FDE68A" }}
                    >
                      PETANI USIA TUA
                    </span>
                    <span
                      style={{ fontSize: 64, fontWeight: 800, color: "#F59E0B" }}
                    >
                      {seniorPct}%
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: 12,
                      width: "100%",
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: "rgba(255,255,255,0.08)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${74 * barProgress}%`,
                        height: "100%",
                        borderRadius: 18,
                        background: "linear-gradient(90deg, #D97706, #FBBF24)",
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Row 2: 26% Milenial */}
              <div
                style={{
                  position: "relative",
                  backgroundColor: "rgba(239,68,68,0.08)",
                  borderRadius: 22,
                  padding: "24px 28px",
                  border: "2px solid rgba(239,68,68,0.5)",
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                }}
              >
                <Img
                  src={staticFile("demo-v3/doodle/milenial_front_confused.png")}
                  style={{
                    width: 175,
                    height: 175,
                    flexShrink: 0,
                    transform: `translateY(${Math.cos(frame * 0.25) * 4}px)`,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                    }}
                  >
                    <span
                      style={{ fontSize: 28, fontWeight: 700, color: "#FECACA" }}
                    >
                      PETANI MILENIAL
                    </span>
                    <span
                      style={{ fontSize: 64, fontWeight: 800, color: "#EF4444" }}
                    >
                      {milenialPct}%
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: 12,
                      width: "100%",
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: "rgba(255,255,255,0.08)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${26 * barProgress}%`,
                        height: "100%",
                        borderRadius: 18,
                        background: "linear-gradient(90deg, #B91C1C, #EF4444)",
                      }}
                    />
                  </div>
                </div>

                {/* Pointing red arrow highlight onto 26% */}
                {frame >= 202 && (
                  <Img
                    src={staticFile("demo-v3/ui/arrow_curved_red.png")}
                    style={{
                      position: "absolute",
                      right: 52,
                      top: -108,
                      width: 170,
                      height: 170,
                      transform: `scale(${interpolate(arrowPop, [0, 1], [0.2, 1])}) rotate(140deg)`,
                      filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.5))",
                    }}
                  />
                )}
              </div>

              <div
                style={{
                  fontSize: 21,
                  fontWeight: 600,
                  color: "#94A3B8",
                  borderTop: "2px solid rgba(255,255,255,0.1)",
                  paddingTop: 18,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>Sumber: Bapanas / BPS · Kompas.com</span>
                <span>30 Apr 2025</span>
              </div>
            </div>
          </div>
  );
};
