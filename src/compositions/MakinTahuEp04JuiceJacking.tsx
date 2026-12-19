import React from "react";
import { loadFont as loadCourier } from "@remotion/google-fonts/CourierPrime";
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
  CameraRigEp04,
  CameraShake,
} from "../components/CameraRigEp04";
import { NewsClippingCard, TapeLabel } from "../components/EditorialProps";
import { RiggedActorEp04 } from "../components/RiggedActorEp04";
import { EP04_ANCHORS } from "../data/ep04Anchors";

const { fontFamily: courierFont } = loadCourier("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

const WORLD_W = 5400;
const WORLD_H = 6300;

// 7 Photoreal World Stations arranged cleanly across 3 rows (zero overlap).
// Rows follow the VO snake: 1->2->3 (row 1), whip down to 4->5->6 (row 2), whip down to 7 (row 3).
const STATIONS = {
  s1: { cx: 900, cy: 1100 }, // Airport lounge hook + FBI warning (f=0..440)
  s2: { cx: 2700, cy: 1100 }, // Dark workbench: daya vs data (f=441..601)
  s3: { cx: 4450, cy: 1100 }, // USB panel cavity: celah dicuri data (f=602..769)
  s4: { cx: 4450, cy: 3200 }, // University lab: TU Graz twist (f=770..968)
  s5: { cx: 2700, cy: 3200 }, // Dark macro: keyboard spoof + 130ms click (f=974..1292)
  s6: { cx: 900, cy: 3200 }, // Cafe table: 3 solusi praktis (f=1297..1701)
  s7: { cx: 900, cy: 5250 }, // Airport bookend: CTA 3 pilihan (f=1702..1904)
} as const;

const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  // --- BEAT 1: HOOK + FBI (Station 1, f=0..440) ---
  { frame: 0, x: 900, y: 1100, zoom: 1.0, rotate: -0.8 },
  { frame: 60, x: 898, y: 1088, zoom: 1.06, rotate: 0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: 126, x: 905, y: 1082, zoom: 1.08, rotate: 0.4, easing: Easing.inOut(Easing.cubic) },
  { frame: 231, x: 900, y: 1092, zoom: 1.04, rotate: -0.3, easing: Easing.inOut(Easing.cubic) },
  // "Eh," freeze punch (f=237)
  { frame: 237, x: 900, y: 1090, zoom: 1.12, rotate: -1.2, easing: Easing.out(Easing.cubic) },
  { frame: 281, x: 910, y: 1100, zoom: 1.02, rotate: -0.4, easing: Easing.inOut(Easing.cubic) },
  { frame: 360, x: 900, y: 1095, zoom: 1.03, rotate: 0.2, easing: Easing.inOut(Easing.cubic) },
  { frame: 435, x: 900, y: 1092, zoom: 1.04, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // --- WHIP-PAN 1 -> 2 (Daya vs Data) ---
  { frame: 441, x: 1780, y: 1100, zoom: 0.76, rotate: 3.8, easing: Easing.in(Easing.quad) },
  { frame: 452, x: 2690, y: 1092, zoom: 1.03, rotate: -0.4, easing: Easing.out(Easing.cubic) },
  { frame: 530, x: 2710, y: 1098, zoom: 1.05, rotate: 0.3, easing: Easing.inOut(Easing.sin) },
  // Push-in on cable cutaway ("transfer data", f=535)
  { frame: 535, x: 2700, y: 1110, zoom: 1.12, rotate: 0.6, easing: Easing.inOut(Easing.cubic) },
  { frame: 596, x: 2705, y: 1100, zoom: 1.05, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // --- WHIP-PAN 2 -> 3 (Panel cavity) ---
  { frame: 602, x: 3580, y: 1100, zoom: 0.78, rotate: -3.8, easing: Easing.in(Easing.quad) },
  { frame: 613, x: 4440, y: 1095, zoom: 1.02, rotate: 0.4, easing: Easing.out(Easing.cubic) },
  // Macro push into cavity ("mencuri data", f=618..702)
  { frame: 618, x: 4460, y: 1080, zoom: 1.1, rotate: -0.5, easing: Easing.inOut(Easing.cubic) },
  { frame: 702, x: 4470, y: 1072, zoom: 1.28, rotate: -0.8, easing: Easing.inOut(Easing.sin) },
  // Pull-back on "malware" (f=707)
  { frame: 707, x: 4462, y: 1085, zoom: 1.18, rotate: -0.4, easing: Easing.inOut(Easing.cubic) },
  { frame: 764, x: 4450, y: 1095, zoom: 1.05, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // --- WHIP-PAN 3 -> 4 (Lab twist) ---
  { frame: 770, x: 4450, y: 2150, zoom: 0.74, rotate: 4.2, easing: Easing.in(Easing.quad) },
  { frame: 781, x: 4442, y: 3192, zoom: 1.02, rotate: -0.4, easing: Easing.out(Easing.cubic) },
  // TU Graz news proof (f=849..968) — zoom stays <=1.06 for the tall card
  { frame: 849, x: 4455, y: 3185, zoom: 1.04, rotate: 0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: 920, x: 4450, y: 3195, zoom: 1.05, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  { frame: 968, x: 4450, y: 3200, zoom: 1.03, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // --- WHIP-PAN 4 -> 5 (Keyboard spoof macro) ---
  { frame: 974, x: 3560, y: 3200, zoom: 0.76, rotate: -3.8, easing: Easing.in(Easing.quad) },
  { frame: 985, x: 2705, y: 3195, zoom: 1.02, rotate: 0.4, easing: Easing.out(Easing.cubic) },
  { frame: 1010, x: 2700, y: 3205, zoom: 1.06, rotate: 0.2, easing: Easing.inOut(Easing.sin) },
  // Hero macro push onto popup "Izinkan" (f=1090..1105)
  { frame: 1090, x: 2720, y: 3180, zoom: 1.22, rotate: -0.6, easing: Easing.inOut(Easing.cubic) },
  { frame: 1105, x: 2730, y: 3172, zoom: 1.38, rotate: -0.8, easing: Easing.inOut(Easing.sin) },
  // Pull-back on ~130ms reveal (f=1120)
  { frame: 1120, x: 2710, y: 3200, zoom: 1.05, rotate: 0.3, easing: Easing.out(Easing.cubic) },
  { frame: 1150, x: 2700, y: 3210, zoom: 1.04, rotate: 0.0, easing: Easing.inOut(Easing.cubic) },
  { frame: 1195, x: 2705, y: 3220, zoom: 1.06, rotate: 0.4, easing: Easing.inOut(Easing.cubic) },
  { frame: 1292, x: 2700, y: 3205, zoom: 1.04, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // --- WHIP-PAN 5 -> 6 (3 solusi) ---
  { frame: 1297, x: 1800, y: 3200, zoom: 0.78, rotate: 4.0, easing: Easing.in(Easing.quad) },
  { frame: 1308, x: 905, y: 3195, zoom: 1.02, rotate: -0.4, easing: Easing.out(Easing.cubic) },
  { frame: 1346, x: 900, y: 3205, zoom: 1.05, rotate: 0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: 1438, x: 905, y: 3210, zoom: 1.06, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // Push onto data blocker ("USB data blocker", ~f=1497)
  { frame: 1497, x: 898, y: 3198, zoom: 1.1, rotate: -0.5, easing: Easing.inOut(Easing.cubic) },
  { frame: 1564, x: 902, y: 3208, zoom: 1.04, rotate: 0.2, easing: Easing.inOut(Easing.cubic) },
  { frame: 1701, x: 900, y: 3200, zoom: 1.03, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // --- WHIP-PAN 6 -> 7 (Bookend CTA) ---
  { frame: 1706, x: 900, y: 4230, zoom: 0.76, rotate: 3.5, easing: Easing.in(Easing.quad) },
  { frame: 1717, x: 902, y: 5242, zoom: 1.02, rotate: -0.3, easing: Easing.out(Easing.cubic) },
  { frame: 1772, x: 900, y: 5255, zoom: 1.05, rotate: 0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: 1816, x: 905, y: 5250, zoom: 1.06, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  { frame: 1847, x: 900, y: 5245, zoom: 1.08, rotate: 0.4, easing: Easing.inOut(Easing.cubic) },
  { frame: 1903, x: 900, y: 5250, zoom: 1.05, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
];

const CAMERA_SHAKES: readonly CameraShake[] = [
  { frame: 237, duration: 8, intensity: 14 },
  { frame: 618, duration: 8, intensity: 12 },
  { frame: 1105, duration: 10, intensity: 20 },
  { frame: 1120, duration: 12, intensity: 24 },
];

const StationBackdropEp04: React.FC<{
  readonly cx: number;
  readonly cy: number;
  readonly bgFile: string;
  readonly prefix: string;
  readonly activeStart: number;
  readonly activeEnd: number;
  readonly tint?: string;
  readonly children: React.ReactNode;
}> = ({ cx, cy, bgFile, prefix, activeStart, activeEnd, tint = "rgba(9,11,16,0.34)", children }) => {
  const frame = useCurrentFrame();
  const bgScale = interpolate(frame, [activeStart, activeEnd], [1.0, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bgShiftY = interpolate(frame, [activeStart, activeEnd], [0, -16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: cx - 540,
        top: cy - 960,
        width: 1080,
        height: 1920,
        overflow: "hidden",
        borderRadius: 18,
        border: "6px solid rgba(255,255,255,0.14)",
        boxShadow: "0 40px 95px rgba(0,0,0,0.85)",
        backgroundColor: "#0B0D12",
      }}
    >
      <Img
        src={staticFile(`${prefix}/bg/${bgFile}`)}
        style={{
          position: "absolute",
          inset: 0,
          width: 1080,
          height: 1920,
          objectFit: "cover",
          transform: `scale(${bgScale}) translateY(${bgShiftY}px)`,
          transformOrigin: "50% 45%",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, ${tint} 0%, rgba(0,0,0,0.14) 45%, rgba(0,0,0,0.52) 100%)`,
        }}
      />
      {children}
    </div>
  );
};

const DeskMask: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      WebkitMaskImage: "linear-gradient(to bottom, black 82%, transparent 93%)",
      maskImage: "linear-gradient(to bottom, black 82%, transparent 93%)",
    }}
  >
    {children}
  </div>
);

const PopImg: React.FC<{
  readonly src: string;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly popFrame: number;
  readonly rotate?: number;
  readonly bobPhase?: number;
  readonly zIndex?: number;
  readonly shadow?: string;
}> = ({ src, left, top, width, popFrame, rotate = 0, bobPhase = 0, zIndex = 14, shadow }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - popFrame),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.75 },
  });
  const scale = interpolate(pop, [0, 1], [0.86, 1]);
  const opacity = interpolate(pop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" });
  return (
    <Img
      src={src}
      style={{
        position: "absolute",
        left,
        top: top + Math.sin(frame * 0.14 + bobPhase) * 8,
        width,
        transform: `scale(${scale}) rotate(${rotate}deg)`,
        opacity,
        filter: shadow ?? "drop-shadow(0 28px 40px rgba(0,0,0,0.72))",
        zIndex,
      }}
    />
  );
};

const PopLabel: React.FC<{
  readonly text: string;
  readonly left: number;
  readonly top: number;
  readonly popFrame: number;
  readonly rotate?: number;
  readonly zIndex?: number;
}> = ({ text, left, top, popFrame, rotate = -2, zIndex = 26 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - popFrame),
    fps,
    config: { damping: 12, stiffness: 215, mass: 0.7 },
  });
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: top + Math.sin(frame * 0.14) * 8,
        transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
        opacity: interpolate(pop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
        zIndex,
      }}
    >
      <TapeLabel text={text} rotate={rotate} fontFamily={courierFont} />
    </div>
  );
};

const pulseAt = (frame: number, start: number): number =>
  frame >= start && frame < start + 39 ? 1 + 0.12 * Math.sin(((frame - start) / 39) * Math.PI) : 1;

export const MakinTahuEp04JuiceJacking: React.FC<{ readonly assetScale?: number }> = ({
  assetScale = 0.5,
}) => {
  const frame = useCurrentFrame();

  const prefix = assetScale >= 1 ? "ep04" : "ep04prev";
  const samples = assetScale >= 1 ? 7 : 4;

  const actorProps = {
    anchors: EP04_ANCHORS,
    assetPrefix: prefix,
  } as const;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0C10" }}>
      {/* ================= LAYER 0: HERO CLEANED VO (48kHz WAV, -15 LUFS) ================= */}
      <Sequence from={0}>
        <Audio src={staticFile("ep04/vo/ep04_vo_clean.wav")} volume={1.0} />
      </Sequence>

      {/* ================= LAYER 1: DUCKED AMBIENT RHYTHM BEDS ================= */}
      <Sequence from={0} durationInFrames={768}>
        <Audio src={staticFile("ep04/sfx/1047-percussion-tick-tock-timer.mp3")} volume={0.055} loop />
      </Sequence>
      <Sequence from={770} durationInFrames={522}>
        <Audio src={staticFile("ep04/sfx/559-horror-deep-drum-heartbeat.mp3")} volume={0.065} loop />
      </Sequence>
      <Sequence from={1297} durationInFrames={404}>
        <Audio src={staticFile("ep04/sfx/1047-percussion-tick-tock-timer.mp3")} volume={0.05} loop />
      </Sequence>
      <Sequence from={1702} durationInFrames={202}>
        <Audio src={staticFile("ep04/sfx/1047-percussion-tick-tock-timer.mp3")} volume={0.045} loop />
      </Sequence>

      {/* ================= LAYER 2 & 3: VO-SYNCED FOLEY & ACCENTS ================= */}
      <Sequence from={88} durationInFrames={20}>
        <Audio src={staticFile("ep04/sfx/1116-single-classic-click.mp3")} volume={0.2} />
      </Sequence>
      <Sequence from={131} durationInFrames={24}>
        <Audio src={staticFile("ep04/sfx/989-alarm-digital-clock-beep.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={176} durationInFrames={28}>
        <Audio src={staticFile("ep04/sfx/1097-turning-the-newspaper-big-page.mp3")} volume={0.2} />
      </Sequence>
      <Sequence from={237} durationInFrames={20}>
        <Audio src={staticFile("ep04/sfx/myinstants_record_scratch.mp3")} volume={0.22} />
      </Sequence>
      <Sequence from={281} durationInFrames={28}>
        <Audio src={staticFile("ep04/sfx/1097-turning-the-newspaper-big-page.mp3")} volume={0.2} />
      </Sequence>
      <Sequence from={441} durationInFrames={32}>
        <Audio src={staticFile("ep04/sfx/1144-short-space-stutter-intro-riser.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={535} durationInFrames={24}>
        <Audio src={staticFile("ep04/sfx/2365-electric-pop.mp3")} volume={0.2} />
      </Sequence>
      <Sequence from={618} durationInFrames={30}>
        <Audio src={staticFile("ep04/sfx/1520-metallic-impact-with-whip.mp3")} volume={0.2} />
      </Sequence>
      <Sequence from={707} durationInFrames={30}>
        <Audio src={staticFile("ep04/sfx/2942-system-break.mp3")} volume={0.2} />
      </Sequence>
      <Sequence from={770} durationInFrames={32}>
        <Audio src={staticFile("ep04/sfx/1144-short-space-stutter-intro-riser.mp3")} volume={0.2} />
      </Sequence>
      <Sequence from={849} durationInFrames={28}>
        <Audio src={staticFile("ep04/sfx/1097-turning-the-newspaper-big-page.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={1060} durationInFrames={45}>
        <Audio src={staticFile("ep04/sfx/1387-fast-keyboard-typing.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={1105} durationInFrames={14}>
        <Audio src={staticFile("ep04/sfx/1113-mouse-click-close.mp3")} volume={0.24} />
      </Sequence>
      <Sequence from={1120} durationInFrames={36}>
        <Audio src={staticFile("ep04/sfx/myinstants_vine_boom.mp3")} volume={0.24} />
      </Sequence>
      <Sequence from={1195} durationInFrames={20}>
        <Audio src={staticFile("ep04/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={1297} durationInFrames={30}>
        <Audio src={staticFile("ep04/sfx/2295-pulsating-bass-transition.mp3")} volume={0.2} />
      </Sequence>
      <Sequence from={1346} durationInFrames={22}>
        <Audio src={staticFile("ep04/sfx/221-positive-interface-beep.mp3")} volume={0.2} />
      </Sequence>
      <Sequence from={1438} durationInFrames={16}>
        <Audio src={staticFile("ep04/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={1497} durationInFrames={18}>
        <Audio src={staticFile("ep04/sfx/1116-single-classic-click.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={1647} durationInFrames={18}>
        <Audio src={staticFile("ep04/sfx/1110-click-error.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={1706} durationInFrames={30}>
        <Audio src={staticFile("ep04/sfx/1144-short-space-stutter-intro-riser.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={1772} durationInFrames={16}>
        <Audio src={staticFile("ep04/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={1816} durationInFrames={16}>
        <Audio src={staticFile("ep04/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={1847} durationInFrames={16}>
        <Audio src={staticFile("ep04/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={1882} durationInFrames={20}>
        <Audio src={staticFile("ep04/sfx/221-positive-interface-beep.mp3")} volume={0.15} />
      </Sequence>

      {/* ================= INFINITE EDITORIAL WORLD + CAMERA RIG ================= */}
      <CameraRigEp04
        keyframes={CAMERA_KEYFRAMES}
        shakes={CAMERA_SHAKES}
        worldWidth={WORLD_W}
        worldHeight={WORLD_H}
        samples={samples}
      >
        <div
          style={{
            position: "absolute",
            inset: -2400,
            backgroundImage: `url(${staticFile("ep04/bg/dark_grid_black.png")})`,
            backgroundSize: "540px 960px",
            backgroundRepeat: "repeat",
            opacity: 0.96,
          }}
        />

        <svg
          width={WORLD_W}
          height={WORLD_H}
          viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
          style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
        >
          <path
            d={`M ${STATIONS.s1.cx} ${STATIONS.s1.cy}
                C 1800 720, 1800 1420, ${STATIONS.s2.cx} ${STATIONS.s2.cy}
                C 3560 760, 3580 1420, ${STATIONS.s3.cx} ${STATIONS.s3.cy}
                C 4920 2120, 4920 2280, ${STATIONS.s4.cx} ${STATIONS.s4.cy}
                C 3560 3560, 3560 2840, ${STATIONS.s5.cx} ${STATIONS.s5.cy}
                C 1800 3560, 1800 2840, ${STATIONS.s6.cx} ${STATIONS.s6.cy}
                C ${STATIONS.s6.cx} 4200, ${STATIONS.s7.cx} 4500, ${STATIONS.s7.cx} ${STATIONS.s7.cy}`}
            fill="none"
            stroke="#EF4444"
            strokeWidth={14}
            strokeDasharray="28 22"
            strokeLinecap="round"
            opacity={0.78}
            style={{ filter: "drop-shadow(0 0 18px rgba(239,68,68,0.8))" }}
          />
        </svg>

        {/* ========== STATION 1: AIRPORT HOOK + FBI (f=0..440) ========== */}
        <StationBackdropEp04 cx={STATIONS.s1.cx} cy={STATIONS.s1.cy} bgFile="bg_01_airport_lounge_gate.jpg" prefix={prefix} activeStart={0} activeEnd={440}>
          <RiggedActorEp04
            {...actorProps}
            id="act_traveler_01_panicked_lowbatt"
            x={290}
            y={1890}
            scale={0.98}
            popFrame={4}
            frontFx={frame >= 237 && frame < 281 ? "fx_question_mark" : undefined}
            fxOffsetX={-170}
          />
          {frame >= 88 && frame < 281 && (
            <PopImg
              key="s1-phone01"
              src={staticFile("ep04/ui/phone_01_lowbatt_3pct.png")}
              left={620}
              top={430}
              width={300}
              rotate={6}
              popFrame={88}
              zIndex={22}
            />
          )}
          {frame >= 131 && frame < 237 && (
            <PopImg
              key="s1-plate"
              src={staticFile(`${prefix}/props/prop_02_public_usb_port_plate.png`)}
              left={640}
              top={1240}
              width={280}
              rotate={-4}
              bobPhase={2}
              popFrame={131}
              zIndex={12}
            />
          )}
          <RiggedActorEp04
            {...actorProps}
            id="host_07_stop_warning"
            x={815}
            y={1920}
            scale={1.02}
            popFrame={237}
            frontFx="fx_exclamation_mark"
            fxOffsetX={55}
            fxOffsetY={-180}
          />
          {frame >= 281 && (
            <div key="s1-news01" style={{ position: "absolute", left: 130, top: 80, zIndex: 28 }}>
              <NewsClippingCard
                src={staticFile("ep04/news/news_01_cnbc_fbi.png")}
                width={810}
                rotate={-1.5}
                popFrame={281}
                monoFont={courierFont}
                sourceCaption="SUMBER: CNBC INDONESIA • 15 NOVEMBER 2024"
                highlights={[
                  { left: "4.5%", top: "10.5%", width: "82%", height: "8.5%", startFrame: 310, endFrame: 340 },
                  { left: "4.5%", top: "70%", width: "73%", height: "5.2%", startFrame: 345, endFrame: 372 },
                  { left: "4.5%", top: "83.2%", width: "34.5%", height: "5.2%", startFrame: 375, endFrame: 402 },
                ]}
              />
            </div>
          )}
        </StationBackdropEp04>

        {/* ========== STATION 2: DAYA vs DATA (f=441..601) ========== */}
        <StationBackdropEp04 cx={STATIONS.s2.cx} cy={STATIONS.s2.cy} bgFile="bg_03_dark_cyber_workbench.jpg" prefix={prefix} activeStart={441} activeEnd={601} tint="rgba(6,8,14,0.42)">
          <DeskMask>
            <RiggedActorEp04 {...actorProps} id="act_hacker_02_smug_remote" x={845} y={1920} scale={1.0} popFrame={441} />
            <RiggedActorEp04 {...actorProps} id="act_hacker_01_sneaky_planting" x={235} y={1920} scale={1.0} popFrame={535} />
          </DeskMask>
          <PopImg
            key="s2-diag"
            src={staticFile("ep04/ui/diag_usb_4pin_xray.png")}
            left={110}
            top={150}
            width={860}
            popFrame={441}
            zIndex={24}
          />
          <PopImg
            key="s2-cable"
            src={staticFile(`${prefix}/props/prop_03_usb_cable_cutaway.png`)}
            left={130}
            top={760}
            width={820}
            popFrame={535}
            zIndex={20}
          />
          <PopLabel text="JALUR DAYA" left={150} top={1000} popFrame={535} rotate={-2} />
          <PopLabel text="JALUR DATA" left={700} top={1000} popFrame={555} rotate={2} />
        </StationBackdropEp04>

        {/* ========== STATION 3: PANEL CAVITY — CELAH (f=602..769) ========== */}
        <StationBackdropEp04 cx={STATIONS.s3.cx} cy={STATIONS.s3.cy} bgFile="bg_02_mall_charging_kiosk_wall.jpg" prefix={prefix} activeStart={602} activeEnd={769} tint="rgba(10,10,12,0.16)">
          <RiggedActorEp04 {...actorProps} id="act_hacker_01_sneaky_planting" x={870} y={1920} scale={0.95} popFrame={618} />
          <PopImg
            key="s3-plate"
            src={staticFile(`${prefix}/props/prop_02_public_usb_port_plate.png`)}
            left={350}
            top={470}
            width={380}
            popFrame={602}
            zIndex={16}
          />
          <PopImg
            key="s3-files"
            src={staticFile(`${prefix}/props/prop_11_stolen_files_cluster.png`)}
            left={470}
            top={1060}
            width={290}
            rotate={-6}
            bobPhase={1.5}
            popFrame={618}
            zIndex={18}
          />
          <PopImg
            key="s3-phone04"
            src={staticFile("ep04/ui/phone_04_data_breach_transfer.png")}
            left={230}
            top={990}
            width={240}
            rotate={-5}
            bobPhase={3}
            popFrame={707}
            zIndex={22}
          />
        </StationBackdropEp04>

        {/* ========== STATION 4: TU GRAZ TWIST (f=770..968) ========== */}
        <StationBackdropEp04 cx={STATIONS.s4.cx} cy={STATIONS.s4.cy} bgFile="bg_04_university_security_lab.jpg" prefix={prefix} activeStart={770} activeEnd={968} tint="rgba(9,11,16,0.22)">
          <RiggedActorEp04 {...actorProps} id="act_researcher_01_presenting" x={320} y={1890} scale={1.0} popFrame={770} />
          {frame < 849 && (
            <RiggedActorEp04
              key="s4-user01"
              {...actorProps}
              id="act_user_01_confident_dismiss"
              x={800}
              y={1890}
              scale={0.97}
              popFrame={794}
            />
          )}
          {frame >= 849 && (
            <RiggedActorEp04
              key="s4-researcher02"
              {...actorProps}
              id="act_researcher_02_warning_finger"
              x={800}
              y={1890}
              scale={0.97}
              popFrame={849}
            />
          )}
          {frame >= 849 && (
            <div key="s4-news03" style={{ position: "absolute", left: 150, top: 70, zIndex: 28 }}>
              <NewsClippingCard
                src={staticFile("ep04/news/news_03_tugraz_choicejacking.png")}
                width={790}
                rotate={-1.2}
                popFrame={849}
                monoFont={courierFont}
                sourceCaption="SUMBER: TU GRAZ • 7 APRIL 2026"
                highlights={[
                  { left: "32%", top: "86.2%", width: "58%", height: "3%", startFrame: 895, endFrame: 935 },
                  { left: "4.5%", top: "89.8%", width: "41.5%", height: "3%", startFrame: 938, endFrame: 968 },
                ]}
              />
            </div>
          )}
        </StationBackdropEp04>

        {/* ========== STATION 5: KEYBOARD SPOOF + 130MS (f=974..1292) ========== */}
        <StationBackdropEp04 cx={STATIONS.s5.cx} cy={STATIONS.s5.cy} bgFile="bg_03_dark_cyber_workbench.jpg" prefix={prefix} activeStart={974} activeEnd={1292} tint="rgba(6,8,14,0.42)">
          <DeskMask>
            <RiggedActorEp04 {...actorProps} id="act_hacker_01_sneaky_planting" x={220} y={1920} scale={1.0} popFrame={974} />
          </DeskMask>
          {frame < 1105 ? (
            <PopImg
              key="s5-phone02"
              src={staticFile("ep04/ui/phone_02_popup_allow_idle.png")}
              left={330}
              top={300}
              width={420}
              rotate={-2}
              popFrame={974}
              zIndex={22}
            />
          ) : (
            <PopImg
              key="s5-phone03"
              src={staticFile("ep04/ui/phone_03_popup_allow_clicked.png")}
              left={330}
              top={300}
              width={420}
              rotate={-2}
              popFrame={1105}
              zIndex={22}
            />
          )}
          <PopImg
            key="s5-keyboard"
            src={staticFile(`${prefix}/props/prop_06_mini_wireless_keyboard.png`)}
            left={180}
            top={1250}
            width={480}
            rotate={-8}
            bobPhase={2}
            popFrame={1010}
            zIndex={18}
          />
          {frame >= 1090 && frame < 1120 && (
            <PopImg
              key="s5-cursor"
              src={staticFile("ep04/ui/ui_ghost_cursor.png")}
              left={600}
              top={700}
              width={150}
              popFrame={1090}
              zIndex={26}
            />
          )}
          {frame >= 1120 && frame < 1195 && (
            <PopImg
              key="s5-stopwatch"
              src={staticFile("ep04/ui/ui_stopwatch_130ms.png")}
              left={170}
              top={110}
              width={740}
              rotate={-1.5}
              popFrame={1120}
              zIndex={28}
            />
          )}
          {frame >= 1120 && frame < 1195 && (
            <RiggedActorEp04
              key="s5-user02"
              {...actorProps}
              id="act_user_02_stunned_freeze"
              x={790}
              y={1890}
              scale={0.97}
              popFrame={1120}
              behindFx="fx_shock_rays"
              frontFx="fx_exclamation_mark"
              fxOffsetX={60}
            />
          )}
          {frame >= 1195 && (
            <>
              <RiggedActorEp04
                key="s5-researcher02"
                {...actorProps}
                id="act_researcher_02_warning_finger"
                x={860}
                y={1890}
                scale={0.97}
                popFrame={1195}
              />
              <PopImg
                key="s5-phonesfan"
                src={staticFile(`${prefix}/props/prop_07_multi_smartphones_fan.png`)}
                left={110}
                top={1150}
                width={860}
                popFrame={1195}
                zIndex={20}
              />
            </>
          )}
        </StationBackdropEp04>

        {/* ========== STATION 6: 3 SOLUSI (f=1297..1701) ========== */}
        <StationBackdropEp04 cx={STATIONS.s6.cx} cy={STATIONS.s6.cy} bgFile="bg_05_bright_cafe_airport_table.jpg" prefix={prefix} activeStart={1297} activeEnd={1701} tint="rgba(20,16,8,0.18)">
          <DeskMask>
            <RiggedActorEp04
              {...actorProps}
              id="host_07_stop_warning"
              x={540}
              y={1920}
              scale={1.05}
              popFrame={1297}
              frontFx={frame < 1346 ? "fx_question_mark" : frame >= 1647 ? "fx_exclamation_mark" : undefined}
              fxOffsetX={170}
              fxOffsetY={-175}
            />
            <RiggedActorEp04
              {...actorProps}
              id="act_traveler_02_relieved_plugging"
              x={880}
              y={1920}
              scale={0.98}
              flipX
              popFrame={1438}
            />
          </DeskMask>
          {frame < 1564 && (
            <>
              <PopImg
                key="s6-ac"
                src={staticFile(`${prefix}/props/prop_08_ac_wall_outlet_and_adapter.png`)}
                left={70}
                top={640}
                width={360}
                popFrame={1346}
                zIndex={18}
              />
              <PopImg
                key="s6-check1"
                src={staticFile("ep04/ui/ui_ink_check.png")}
                left={80}
                top={540}
                width={100}
                popFrame={1385}
                zIndex={24}
              />
              <PopLabel text="CHARGER SENDIRI" left={95} top={875} popFrame={1346} rotate={-2} />
            </>
          )}
          <PopImg
            key="s6-powerbank"
            src={staticFile(`${prefix}/props/prop_09_powerbank.png`)}
            left={440}
            top={680}
            width={300}
            bobPhase={1.2}
            popFrame={1438}
            zIndex={18}
          />
          <PopLabel text="POWER BANK" left={460} top={915} popFrame={1438} rotate={1.5} />
          <PopImg
            key="s6-blocker"
            src={staticFile(`${prefix}/props/prop_10_usb_data_blocker.png`)}
            left={730}
            top={730}
            width={170}
            bobPhase={2.4}
            popFrame={1497}
            zIndex={18}
          />
          <PopLabel text="DATA BLOCKER" left={725} top={885} popFrame={1497} rotate={-1.5} />
          <PopImg
            key="s6-blocker-diag"
            src={staticFile("ep04/ui/ui_usb_data_blocker_diagram.png")}
            left={190}
            top={180}
            width={700}
            rotate={1}
            popFrame={1520}
            zIndex={12}
          />
          {frame >= 1564 && (
            <>
              <PopImg
                key="s6-plate"
                src={staticFile(`${prefix}/props/prop_02_public_usb_port_plate.png`)}
                left={70}
                top={1150}
                width={300}
                bobPhase={1}
                popFrame={1564}
                zIndex={18}
              />
              <PopLabel text="USB UMUM" left={105} top={1095} popFrame={1564} rotate={-2} />
              {frame >= 1647 && (
                <PopImg
                  key="s6-cross"
                  src={staticFile("ep04/ui/ui_ink_cross.png")}
                  left={300}
                  top={1020}
                  width={120}
                  popFrame={1647}
                  zIndex={24}
                />
              )}
            </>
          )}
        </StationBackdropEp04>

        {/* ========== STATION 7: CTA BOOKEND (f=1702..1904) ========== */}
        <StationBackdropEp04 cx={STATIONS.s7.cx} cy={STATIONS.s7.cy} bgFile="bg_01_airport_lounge_gate.jpg" prefix={prefix} activeStart={1702} activeEnd={1904}>
          <RiggedActorEp04
            {...actorProps}
            id="act_traveler_01_panicked_lowbatt"
            x={240}
            y={1890}
            scale={0.98}
            popFrame={1706}
            frontFx="fx_sweat_drops"
            fxOffsetX={-165}
          />
          {frame < 1772 && (
            <PopImg
              key="s7-phone01"
              src={staticFile("ep04/ui/phone_01_lowbatt_3pct.png")}
              left={90}
              top={420}
              width={260}
              rotate={-6}
              popFrame={1706}
              zIndex={22}
            />
          )}
          <RiggedActorEp04
            {...actorProps}
            id="host_07_stop_warning"
            x={580}
            y={1920}
            scale={1.04}
            popFrame={1706}
            frontFx="fx_question_mark"
            fxOffsetX={170}
            fxOffsetY={-175}
          />
          {frame >= 1772 && (
            <div
              key="s7-opt1"
              style={{
                position: "absolute",
                left: 80,
                top: 330 + Math.sin(frame * 0.14) * 8,
                width: 290,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transform: `scale(${pulseAt(frame, 1772)})`,
                zIndex: 24,
              }}
            >
              <Img
                src={staticFile(`${prefix}/props/prop_02_public_usb_port_plate.png`)}
                style={{ width: 290, filter: "drop-shadow(0 22px 32px rgba(0,0,0,0.72))" }}
              />
              <TapeLabel text="USB UMUM" rotate={-2.5} fontFamily={courierFont} style={{ marginTop: 10 }} />
            </div>
          )}
          {frame >= 1816 && (
            <div
              key="s7-opt2"
              style={{
                position: "absolute",
                left: 395,
                top: 300 + Math.sin(frame * 0.14 + 2) * 8,
                width: 310,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transform: `scale(${pulseAt(frame, 1816)})`,
                zIndex: 24,
              }}
            >
              <Img
                src={staticFile(`${prefix}/props/prop_08_ac_wall_outlet_and_adapter.png`)}
                style={{ width: 310, filter: "drop-shadow(0 22px 32px rgba(0,0,0,0.72))" }}
              />
              <TapeLabel text="STOPKONTAK" rotate={1.5} fontFamily={courierFont} style={{ marginTop: 8 }} />
            </div>
          )}
          {frame >= 1847 && (
            <div
              key="s7-opt3"
              style={{
                position: "absolute",
                left: 720,
                top: 330 + Math.sin(frame * 0.14 + 4) * 8,
                width: 290,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transform: `scale(${pulseAt(frame, 1847)})`,
                zIndex: 24,
              }}
            >
              <Img
                src={staticFile(`${prefix}/props/prop_09_powerbank.png`)}
                style={{ width: 290, filter: "drop-shadow(0 22px 32px rgba(0,0,0,0.72))" }}
              />
              <TapeLabel text="POWER BANK" rotate={2.5} fontFamily={courierFont} style={{ marginTop: 10 }} />
            </div>
          )}
        </StationBackdropEp04>
      </CameraRigEp04>

      {/* ================= CINEMATIC SCREEN-SPACE OVERLAYS ================= */}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("ep04/bg/film_grain_tile.png")})`,
          backgroundRepeat: "repeat",
          opacity: 0.14,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.48) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
