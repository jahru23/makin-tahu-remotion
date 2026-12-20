import React from "react";
import { loadFont as loadCourier } from "@remotion/google-fonts/CourierPrime";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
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
import { EP05_ANCHORS } from "../data/ep05Anchors";

const { fontFamily: courierFont } = loadCourier("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

const { fontFamily: montserratFont } = loadMontserrat("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin"],
});

// ---------------------------------------------------------------------------
// SEGMENTS — timings from ep05_vo_beatmap.json (process_vo clean @30fps).
// Source VO: composite take3 (sentences 1-9, 12-15) + take4 (10-11),
// verbatim-verified via Groq Whisper. Sentences sharing one speech island
// are split by char-weighted proportion inside that island.
// ---------------------------------------------------------------------------
type SubWord = { t: string; size: "s" | "m" | "l" | "xl"; accent?: "gold" | "crimson" };
type Seg = { id: number; f0: number; f1: number; words: SubWord[] };

const W = (t: string, size: SubWord["size"] = "m", accent?: SubWord["accent"]): SubWord => ({
  t,
  size,
  accent,
});

const RAW_SEGS: { words: SubWord[]; gapAfter: number }[] = [
  { words: [W("Nomor", "s"), W("HP", "l", "gold"), W("yang", "s"), W("kamu", "s"), W("buang", "m"), W("bertahun-tahun", "m"), W("lalu,", "s")], gapAfter: 4 },
  { words: [W("sekarang", "s"), W("bisa", "s"), W("dipakai", "m"), W("orang", "m"), W("lain.", "m")], gapAfter: 4 },
  { words: [W("Buat", "m"), W("daftar", "m"), W("WhatsApp", "xl", "gold"), W("pula.", "s")], gapAfter: 6 },
  { words: [W("Begini", "s"), W("siklusnya:", "m"), W("habis", "s"), W("masa", "s"), W("aktif,", "m")], gapAfter: 4 },
  { words: [W("tenggang", "m"), W("30", "xl", "gold"), W("hari,", "s"), W("blokir", "m"), W("60", "xl", "gold"), W("hari,", "s"), W("hangus.", "l", "crimson")], gapAfter: 4 },
  { words: [W("Lewat", "s"), W("karantina", "m"), W("60", "xl", "gold"), W("hari,", "s"), W("nomornya", "m"), W("dijual", "m"), W("lagi", "s"), W("—", "s"), W("aturan", "s"), W("sejak", "s"), W("2018.", "l", "gold")], gapAfter: 6 },
  { words: [W("Masalahnya,", "m"), W("akunmu", "m"), W("masih", "s"), W("nempel", "l"), W("di", "s"), W("nomor", "m"), W("itu.", "s")], gapAfter: 4 },
  { words: [W("Telkomsel", "l"), W("sudah", "s"), W("memperingatkan:", "m")], gapAfter: 4 },
  { words: [W("kalau", "s"), W("nomornya", "m"), W("diambil", "m"), W("orang", "m"), W("dan", "s"), W("dipakai", "m"), W("daftar", "m"), W("WhatsApp,", "l", "gold")], gapAfter: 4 },
  { words: [W("kamu", "s"), W("kehilangan", "l", "crimson"), W("akses", "m"), W("dan", "s"), W("riwayat", "m"), W("chat-mu.", "m")], gapAfter: 4 },
  { words: [W("Pemilik", "m"), W("barunya?", "m"), W("Diteror", "l", "crimson"), W("pinjol.", "xl", "crimson")], gapAfter: 6 },
  { words: [W("Jadi", "s"), W("sebelum", "s"), W("nomor", "m"), W("lamamu", "m"), W("bangkit", "l"), W("jadi", "s"), W("milik", "m"), W("orang,", "m")], gapAfter: 4 },
  { words: [W("cabut", "l", "gold"), W("dulu", "s"), W("dari", "s"), W("WhatsApp", "l", "gold"), W("dan", "s"), W("banking-mu.", "m")], gapAfter: 4 },
  { words: [W("Atau", "s"), W("jaga", "m"), W("kartunya", "m"), W("tetap", "m"), W("aktif.", "l", "gold")], gapAfter: 4 },
  { words: [W("Sesederhana", "l"), W("itu.", "m")], gapAfter: 0 },
];

const SEG_FRAMES: readonly (readonly [number, number])[] = [
  [1, 77],
  [77, 132],
  [136, 174],
  [179, 250],
  [253, 340],
  [344, 490],
  [496, 586],
  [590, 628],
  [631, 711],
  [715, 780],
  [780, 842],
  [847, 937],
  [937, 1007],
  [1011, 1061],
  [1066, 1108],
];
const SEGMENTS: Seg[] = RAW_SEGS.map((raw, i) => ({
  id: i + 1,
  f0: SEG_FRAMES[i][0],
  f1: SEG_FRAMES[i][1],
  words: raw.words,
}));

export const EP05_DURATION = SEGMENTS[SEGMENTS.length - 1].f1 + 24;
const segF0 = (id: number) => SEGMENTS[id - 1].f0;
const segF1 = (id: number) => SEGMENTS[id - 1].f1;

const F = {
  hookPhone: 2,
  hookPlace: segF0(2),
  hostStop: segF0(3),
  siklus: segF0(4),
  tenggang: segF0(5),
  jualLagi: segF0(6),
  risk: segF0(7),
  telkomselCard: segF0(8),
  kehilangan: segF0(10),
  pinjol: segF0(11),
  solusi: segF0(12),
  cabut: segF0(13),
  jagaAktif: segF0(14),
  loop: segF0(15),
} as const;

const WORLD_W = 5400;
const WORLD_H = 6300;

const STATIONS = {
  s1: { cx: 900, cy: 1100 },
  s2: { cx: 2700, cy: 1100 },
  s3: { cx: 4450, cy: 1100 },
  s4: { cx: 4450, cy: 3200 },
} as const;

const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  // S1 hook (konter) — push in on dead phone
  { frame: 0, x: 900, y: 1100, zoom: 1.0, rotate: -0.6 },
  { frame: F.hookPlace, x: 895, y: 1095, zoom: 1.08, rotate: 0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: F.hostStop, x: 900, y: 1092, zoom: 1.12, rotate: -0.8, easing: Easing.out(Easing.cubic) },
  { frame: segF1(3), x: 900, y: 1095, zoom: 1.06, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // Whip -> S2 siklus diagram
  { frame: F.siklus, x: 1780, y: 1100, zoom: 0.76, rotate: 3.8, easing: Easing.in(Easing.quad) },
  { frame: F.siklus + 11, x: 2690, y: 1100, zoom: 1.02, rotate: -0.3, easing: Easing.out(Easing.cubic) },
  // Pan across diagram stages: tenggang -> blokir -> hangus -> karantina/jual lagi
  { frame: F.tenggang, x: 2420, y: 1100, zoom: 1.12, rotate: 0.4, easing: Easing.inOut(Easing.cubic) },
  { frame: F.tenggang + 34, x: 2620, y: 1100, zoom: 1.15, rotate: 0.2, easing: Easing.inOut(Easing.cubic) },
  { frame: F.jualLagi, x: 2700, y: 1100, zoom: 1.05, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  { frame: F.jualLagi + 26, x: 2700, y: 1100, zoom: 1.14, rotate: 0.0, easing: Easing.out(Easing.cubic) },
  { frame: F.jualLagi + 40, x: 2700, y: 1100, zoom: 1.06, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  { frame: segF1(6), x: 2700, y: 1100, zoom: 1.04, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // Whip -> S3 risiko (kartu Telkomsel macro)
  { frame: F.risk, x: 3580, y: 1100, zoom: 0.78, rotate: -3.8, easing: Easing.in(Easing.quad) },
  { frame: F.risk + 11, x: 4440, y: 1095, zoom: 1.09, rotate: 0.3, easing: Easing.out(Easing.cubic) },
  { frame: F.risk + 14, x: 4440, y: 1095, zoom: 1.09, rotate: 0.3, easing: Easing.linear },
  { frame: F.risk + 24, x: 4440, y: 1095, zoom: 1.02, rotate: 0.3, easing: Easing.inOut(Easing.sin) },
  // Macro push ke baris "kehilangan akses" pada kartu (seg10)
  { frame: F.kehilangan, x: 4620, y: 1180, zoom: 1.38, rotate: -0.6, easing: Easing.inOut(Easing.cubic) },
  { frame: segF1(10), x: 4600, y: 1170, zoom: 1.34, rotate: -0.4, easing: Easing.inOut(Easing.sin) },
  // Pull-back + swap kartu pinjol (seg11)
  { frame: F.pinjol, x: 4450, y: 1100, zoom: 1.08, rotate: 0.3, easing: Easing.out(Easing.cubic) },
  { frame: segF1(11), x: 4450, y: 1100, zoom: 1.05, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // Whip down -> S4 solusi
  { frame: F.solusi, x: 4450, y: 2150, zoom: 0.76, rotate: 4.0, easing: Easing.in(Easing.quad) },
  { frame: F.solusi + 11, x: 4442, y: 3195, zoom: 1.02, rotate: -0.3, easing: Easing.out(Easing.cubic) },
  { frame: F.cabut, x: 4450, y: 3205, zoom: 1.08, rotate: 0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: F.jagaAktif, x: 4445, y: 3200, zoom: 1.1, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  { frame: segF1(14), x: 4450, y: 3200, zoom: 1.06, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // Whip balik ke S1 untuk ending loop
  { frame: F.loop, x: 2600, y: 2100, zoom: 0.72, rotate: -4.2, easing: Easing.in(Easing.quad) },
  { frame: F.loop + 6, x: 1500, y: 1450, zoom: 1.75, rotate: 1.2, easing: Easing.in(Easing.cubic) },
  { frame: F.loop + 13, x: 900, y: 1100, zoom: 1.04, rotate: -0.3, easing: Easing.out(Easing.cubic) },
  { frame: EP05_DURATION - 1, x: 900, y: 1100, zoom: 1.05, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
];

const CAMERA_SHAKES: readonly CameraShake[] = [
  { frame: F.hostStop, duration: 8, intensity: 14 },
  { frame: segF0(5) + 75, duration: 7, intensity: 10 },
  { frame: F.pinjol, duration: 10, intensity: 18 },
  { frame: F.loop, duration: 10, intensity: 16 },
];

const StationBackdropEp05: React.FC<{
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
}> = ({ src, left, top, width, popFrame, rotate = 0, bobPhase = 0, zIndex = 14 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - popFrame),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.75 },
  });
  return (
    <Img
      src={src}
      style={{
        position: "absolute",
        left,
        top: top + Math.sin(frame * 0.14 + bobPhase) * 8,
        width,
        transform: `scale(${interpolate(pop, [0, 1], [0.86, 1])}) rotate(${rotate}deg)`,
        opacity: interpolate(pop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
        filter: "drop-shadow(0 28px 40px rgba(0,0,0,0.72))",
        zIndex,
      }}
    />
  );
};

// Kinetic subtitle: 2-4 words per pop is handled by segment word grouping in
// render (words appear progressively). Sizes are proportional per word role.
const SIZE_PX: Record<SubWord["size"], number> = { s: 44, m: 64, l: 76, xl: 104 };

const KineticSubtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = SEGMENTS.find((s) => frame >= s.f0 && frame < s.f1 + 6);
  if (!seg) return null;
  const totalChars = seg.words.reduce((a, w) => a + w.t.length + 1, 0);
  let acc = 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        top: 950,
        width: 796,
        height: 170,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
        columnGap: 18,
        rowGap: 4,
        textAlign: "center",
        pointerEvents: "none",
      }}
    >
      {seg.words.map((w, i) => {
        const wStart = seg.f0 + Math.round((acc / totalChars) * (seg.f1 - seg.f0));
        acc += w.t.length + 1;
        const pop = spring({
          frame: Math.max(0, frame - wStart),
          fps,
          config: { damping: 11, stiffness: 230, mass: 0.65 },
        });
        const color = w.accent === "gold" ? "#F5B800" : w.accent === "crimson" ? "#FF6B5E" : "#F4F1EA";
        return (
          <span
            key={`${seg.id}-${i}`}
            style={{
              fontFamily: montserratFont,
              fontWeight: 800,
              fontSize: SIZE_PX[w.size],
              lineHeight: 1.08,
              color,
              opacity: interpolate(pop, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
              transform: `scale(${interpolate(pop, [0, 1], [0.55, 1])}) rotate(${interpolate(pop, [0, 1], [-3, 0])}deg)`,
              textShadow:
                "0 3px 0 rgba(10,10,12,0.85), 0 -2px 0 rgba(10,10,12,0.85), 2px 0 0 rgba(10,10,12,0.85), -2px 0 0 rgba(10,10,12,0.85), 0 10px 28px rgba(0,0,0,0.55)",
              WebkitTextStroke: "2px rgba(10,10,12,0.55)",
            }}
          >
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

const GlitchCut: React.FC = () => {
  const frame = useCurrentFrame();
  const d = frame - segF0(11);
  if (d < 0 || d > 6) return null;
  const rnd = (n: number) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const colors = ["#00E5FF", "#FF2D78", "#050607", "#FFFDF4"];
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: "#FFFDF4", opacity: d % 2 === 0 ? 0.16 : 0.05 }} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            width: 1080,
            top: rnd(frame * 7 + i * 13) * 1700,
            height: 8 + rnd(frame * 3 + i * 29) * 70,
            backgroundColor: colors[i % colors.length],
            opacity: 0.25 + rnd(frame + i * 41) * 0.4,
          }}
        />
      ))}
      <div style={{ position: "absolute", left: 0, top: 0, width: 10, height: 1920, backgroundColor: "#00E5FF", opacity: 0.45 }} />
      <div style={{ position: "absolute", right: 0, top: 0, width: 10, height: 1920, backgroundColor: "#FF2D78", opacity: 0.45 }} />
    </AbsoluteFill>
  );
};

const Letterbox: React.FC = () => {
  const frame = useCurrentFrame();
  const clamp01 = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  const close = interpolate(frame, [segF0(10), segF0(10) + 13], [0, 170], clamp01);
  const open = interpolate(frame, [segF0(11) + 2, segF0(11) + 14], [0, 170], clamp01);
  const h = Math.max(0, close - open);
  if (h <= 0) return null;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: h, backgroundColor: "#050607" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: h, backgroundColor: "#050607" }} />
    </>
  );
};

const FLASH_FRAMES: readonly number[] = [F.siklus + 11, F.risk + 11, F.solusi + 11, F.loop + 13];

const WhipFlash: React.FC = () => {
  const frame = useCurrentFrame();
  let opacity = 0;
  for (const ff of FLASH_FRAMES) {
    const d = frame - ff;
    if (d >= 0 && d < 4) opacity = Math.max(opacity, 0.5 * (1 - d / 4));
  }
  if (opacity <= 0) return null;
  return (
    <AbsoluteFill
      style={{ backgroundColor: "#FFFDF4", opacity, pointerEvents: "none" }}
    />
  );
};

export const MakinTahuEp05NomorHangus: React.FC<{ readonly assetScale?: number }> = ({
  assetScale = 0.5,
}) => {
  const frame = useCurrentFrame();
  const prefix = assetScale >= 1 ? "ep05" : "ep05prev";
  const samples = assetScale >= 1 ? 7 : 4;
  const actorProps = { anchors: EP05_ANCHORS, assetPrefix: prefix } as const;

  // Hook first-frame composition, reused verbatim for the ending loop.
  const hookGroup = (popBase: number, showFx: boolean) => (
    <>
      <RiggedActorEp04
        {...actorProps}
        id="act_pengguna_01_panic_deadphone"
        x={290}
        y={1910}
        scale={0.92}
        popFrame={popBase + 4}
        frontFx={showFx ? "fx_question_mark" : undefined}
        fxOffsetX={-170}
      />
      <PopImg
        key={`hook-phone01-${popBase}`}
        src={staticFile("ep05/ui/phone_01_no_service_lock.png")}
        left={620}
        top={360}
        width={280}
        rotate={6}
        popFrame={popBase + 2}
        zIndex={22}
      />
      <PopImg
        key={`hook-stack-${popBase}`}
        src={staticFile(`${prefix}/props/prop_08_tumpukan_sim_lama.png`)}
        left={60}
        top={1440}
        width={270}
        rotate={-5}
        bobPhase={2}
        popFrame={popBase + 30}
        zIndex={12}
      />
    </>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0C10" }}>
      {/* VO placeholder (silent) — replaced by process_vo clean WAV after talent recording */}
      <Sequence from={0}>
        <Audio src={staticFile("ep05/vo/ep05_vo_clean.wav")} volume={1.0} />
      </Sequence>
      <Sequence from={0} durationInFrames={EP05_DURATION}>
        <Audio src={staticFile("ep05/sfx/1047-percussion-tick-tock-timer.mp3")} volume={0.08} loop />
      </Sequence>
      <Sequence from={segF0(1)} durationInFrames={12}>
        <Audio src={staticFile("ep05/sfx/2365-electric-pop.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={segF0(1)} durationInFrames={14}>
        <Audio src={staticFile("ep05/sfx/1022-cinematic-sci-fi-glitch.mp3")} volume={0.14} />
      </Sequence>
      <Sequence from={segF0(2)} durationInFrames={12}>
        <Audio src={staticFile("ep05/sfx/1116-single-classic-click.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={F.hostStop} durationInFrames={20}>
        <Audio src={staticFile("ep05/sfx/myinstants_record_scratch.mp3")} volume={0.20} />
      </Sequence>
      <Sequence from={F.hostStop} durationInFrames={38}>
        <Audio src={staticFile("ep05/sfx/559-horror-deep-drum-heartbeat.mp3")} volume={0.14} />
      </Sequence>
      <Sequence from={segF0(3) + 17} durationInFrames={10}>
        <Audio src={staticFile("ep05/sfx/911-interface-hint-notification.mp3")} volume={0.14} />
      </Sequence>
      <Sequence from={F.siklus} durationInFrames={24}>
        <Audio src={staticFile("ep05/sfx/1465-vacuum-swoosh-transition.mp3")} volume={0.20} />
      </Sequence>
      <Sequence from={F.siklus + 11} durationInFrames={12}>
        <Audio src={staticFile("ep05/sfx/2070-light-impact-on-the-ground.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={segF0(5)} durationInFrames={14}>
        <Audio src={staticFile("ep05/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.17} />
      </Sequence>
      <Sequence from={segF0(5) + 39} durationInFrames={16}>
        <Audio src={staticFile("ep05/sfx/2964-system-beep-buzzer-fail.mp3")} volume={0.15} />
      </Sequence>
      <Sequence from={segF0(5) + 75} durationInFrames={18}>
        <Audio src={staticFile("ep05/sfx/759-glass-break-with-hammer-thud.mp3")} volume={0.12} />
      </Sequence>
      <Sequence from={segF0(5) + 75} durationInFrames={16}>
        <Audio src={staticFile("ep05/sfx/549-deep-cinematic-subtle-drum-impact.mp3")} volume={0.12} />
      </Sequence>
      <Sequence from={segF0(6)} durationInFrames={20}>
        <Audio src={staticFile("ep05/sfx/myinstants_cha_ching.mp3")} volume={0.17} />
      </Sequence>
      <Sequence from={segF0(6) + 114} durationInFrames={12}>
        <Audio src={staticFile("ep05/sfx/221-positive-interface-beep.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={F.risk} durationInFrames={24}>
        <Audio src={staticFile("ep05/sfx/1520-metallic-impact-with-whip.mp3")} volume={0.13} />
      </Sequence>
      <Sequence from={segF0(7) + 6} durationInFrames={14}>
        <Audio src={staticFile("ep05/sfx/674-cartoon-suspense.mp3")} volume={0.12} />
      </Sequence>
      <Sequence from={segF0(8)} durationInFrames={16}>
        <Audio src={staticFile("ep05/sfx/1097-turning-the-newspaper-big-page.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={segF0(9)} durationInFrames={34}>
        <Audio src={staticFile("ep05/sfx/1372-old-typewriter-typing.mp3")} volume={0.10} />
      </Sequence>
      <Sequence from={segF0(9) + 66} durationInFrames={10}>
        <Audio src={staticFile("ep05/sfx/911-interface-hint-notification.mp3")} volume={0.14} />
      </Sequence>
      <Sequence from={segF0(10)} durationInFrames={20}>
        <Audio src={staticFile("ep05/sfx/2295-pulsating-bass-transition.mp3")} volume={0.10} />
      </Sequence>
      <Sequence from={segF0(10) + 23} durationInFrames={22}>
        <Audio src={staticFile("ep05/sfx/471-sad-game-over-trombone.mp3")} volume={0.13} />
      </Sequence>
      <Sequence from={segF0(11) - 10} durationInFrames={12}>
        <Audio src={staticFile("ep05/sfx/790-cinematic-trailer-riser.mp3")} volume={0.13} />
      </Sequence>
      <Sequence from={segF0(11)} durationInFrames={8}>
        <Audio src={staticFile("ep05/sfx/1022-cinematic-sci-fi-glitch.mp3")} volume={0.13} />
      </Sequence>
      <Sequence from={segF0(11)} durationInFrames={22}>
        <Audio src={staticFile("ep05/sfx/1359-marimba-ringtone.mp3")} volume={0.13} />
      </Sequence>
      <Sequence from={segF0(11) + 35} durationInFrames={18}>
        <Audio src={staticFile("ep05/sfx/myinstants_vine_boom.mp3")} volume={0.14} />
      </Sequence>
      <Sequence from={F.solusi} durationInFrames={24}>
        <Audio src={staticFile("ep05/sfx/1523-heavy-sliding-door.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={F.solusi + 8} durationInFrames={10}>
        <Audio src={staticFile("ep05/sfx/1430-camera-shutter-hard-click.mp3")} volume={0.13} />
      </Sequence>
      <Sequence from={F.cabut} durationInFrames={12}>
        <Audio src={staticFile("ep05/sfx/2925-soap-bubble-sound.mp3")} volume={0.17} />
      </Sequence>
      <Sequence from={F.jagaAktif} durationInFrames={14}>
        <Audio src={staticFile("ep05/sfx/1791-cooking-bell-ding.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={F.jagaAktif + 28} durationInFrames={12}>
        <Audio src={staticFile("ep05/sfx/1104-page-turn-single.mp3")} volume={0.14} />
      </Sequence>
      <Sequence from={F.loop} durationInFrames={24}>
        <Audio src={staticFile("ep05/sfx/1088-tape-rewind-cinematic-transition.mp3")} volume={0.17} />
      </Sequence>
      <Sequence from={F.loop + 2} durationInFrames={16}>
        <Audio src={staticFile("ep05/sfx/1465-vacuum-swoosh-transition.mp3")} volume={0.14} />
      </Sequence>
      <Sequence from={F.loop + 12} durationInFrames={18}>
        <Audio src={staticFile("ep05/sfx/2908-movie-trailer-epic-impact.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={segF0(15) + 29} durationInFrames={16}>
        <Audio src={staticFile("ep05/sfx/571-fail-drum-and-bells.mp3")} volume={0.12} />
      </Sequence>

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
            backgroundImage: `url(${staticFile("ep05/bg/dark_grid_black.png")})`,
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
                C 4920 2120, 4920 2280, ${STATIONS.s4.cx} ${STATIONS.s4.cy}`}
            fill="none"
            stroke="#EF4444"
            strokeWidth={14}
            strokeDasharray="28 22"
            strokeLinecap="round"
            opacity={0.78}
            style={{ filter: "drop-shadow(0 0 18px rgba(239,68,68,0.8))" }}
          />
        </svg>

        {/* S1 HOOK (konter) + ending loop reprise */}
        <StationBackdropEp05 cx={STATIONS.s1.cx} cy={STATIONS.s1.cy} bgFile="bg_01_konter_kartu_perdana.jpg" prefix={prefix} activeStart={0} activeEnd={F.siklus}>
          {frame < F.loop && hookGroup(0, frame >= F.hostStop)}
          {frame >= F.loop && hookGroup(F.loop, false)}
          {frame >= F.hostStop && frame < F.loop && (
            <RiggedActorEp04
              {...actorProps}
              id="host_08_stop_warning"
              x={815}
              y={1920}
              scale={0.95}
              popFrame={F.hostStop}
              frontFx="fx_exclamation_mark"
              fxOffsetX={55}
              fxOffsetY={-180}
            />
          )}
        </StationBackdropEp05>

        {/* S2 SIKLUS (ruang operator) */}
        <StationBackdropEp05 cx={STATIONS.s2.cx} cy={STATIONS.s2.cy} bgFile="bg_02_ruang_operator_teknis.jpg" prefix={prefix} activeStart={F.siklus} activeEnd={F.risk} tint="rgba(6,8,14,0.42)">
          <DeskMask>
            <RiggedActorEp04 {...actorProps} id="act_petugas_01_presenting" x={880} y={1920} scale={0.92} popFrame={F.jualLagi} />
          </DeskMask>
          <PopImg
            key="s2-diag"
            src={staticFile("ep05/ui/diag_siklus_nomor_recycle.png")}
            left={80}
            top={300}
            width={920}
            popFrame={F.siklus + 2}
            zIndex={24}
          />
          {frame >= segF0(6) && frame < F.risk && (
            <PopImg
              key="s2-timer"
              src={staticFile("ep05/ui/ui_karantina_60hari.png")}
              left={590}
              top={760}
              width={380}
              rotate={-2}
              popFrame={segF0(6) + 6}
              zIndex={28}
            />
          )}
        </StationBackdropEp05>

        {/* S3 RISIKO (meja rumah) */}
        <StationBackdropEp05 cx={STATIONS.s3.cx} cy={STATIONS.s3.cy} bgFile="bg_03_meja_rumah_laci.jpg" prefix={prefix} activeStart={F.risk} activeEnd={F.solusi} tint="rgba(10,10,12,0.16)">
          <RiggedActorEp04 {...actorProps} id="act_pengguna_01_panic_deadphone" x={200} y={1910} scale={0.92} popFrame={F.risk + 4} />
          {frame >= F.pinjol && (
            <RiggedActorEp04
              key="s3-pemilikbaru"
              {...actorProps}
              id="act_pemilikbaru_01_confused_calls"
              x={850}
              y={1910}
              scale={0.92}
              popFrame={F.pinjol}
              frontFx="fx_question_mark"
              fxOffsetX={-160}
            />
          )}
          {frame >= F.risk + 10 && frame < F.pinjol && (
            <div key="s3-news01" style={{ position: "absolute", left: 140, top: 300, zIndex: 28 }}>
              <NewsClippingCard
                src={staticFile("ep05/news/news_01_telkomsel.png")}
                width={800}
                rotate={-1.2}
                popFrame={F.risk + 10}
                monoFont={courierFont}
                sourceCaption="SUMBER: TELKOMSEL RESMI • JAGA MASA AKTIF KARTU"
                highlights={[
                  { left: "51%", top: "37%", width: "22%", height: "6%", startFrame: segF0(9) + 18, endFrame: segF0(9) + 62 },
                  { left: "38%", top: "59%", width: "31%", height: "6%", startFrame: F.kehilangan - 24, endFrame: F.kehilangan + 16 },
                  { left: "43%", top: "72%", width: "46%", height: "6%", startFrame: F.kehilangan + 14, endFrame: F.kehilangan + 58 },
                ]}
              />
            </div>
          )}
          {frame >= F.pinjol && (
            <div key="s3-news03" style={{ position: "absolute", left: 190, top: 230, zIndex: 28 }}>
              <NewsClippingCard
                src={staticFile("ep05/news/news_03_kompas_pinjol.png")}
                width={700}
                rotate={-4.5}
                popFrame={F.pinjol}
                monoFont={courierFont}
                sourceCaption="SUMBER: KOMPAS.COM • 20 SEPTEMBER 2023"
                highlights={[
                  { left: "0.5%", top: "4.2%", width: "37%", height: "3.4%", startFrame: F.pinjol + 8, endFrame: F.pinjol + 40 },
                ]}
              />
            </div>
          )}
        </StationBackdropEp05>

        {/* S4 SOLUSI (gerai layanan) */}
        <StationBackdropEp05 cx={STATIONS.s4.cx} cy={STATIONS.s4.cy} bgFile="bg_04_gerai_layanan_operator.jpg" prefix={prefix} activeStart={F.solusi} activeEnd={F.loop} tint="rgba(20,16,8,0.18)">
          <DeskMask>
            <RiggedActorEp04
              {...actorProps}
              id="host_10_presenting_relaxed"
              x={540}
              y={1920}
              scale={0.97}
              popFrame={F.solusi}
              frontFx={frame >= F.jagaAktif ? "fx_exclamation_mark" : undefined}
              fxOffsetX={170}
              fxOffsetY={-175}
            />
            <RiggedActorEp04
              {...actorProps}
              id="act_pengguna_02_relieved_reactivate"
              x={880}
              y={1920}
              scale={0.92}
              flipX
              popFrame={F.cabut}
            />
          </DeskMask>
          {frame >= F.solusi + 8 && frame < F.jagaAktif && (
            <PopImg
              key="s4-phone03"
              src={staticFile("ep05/ui/phone_03_ganti_nomor.png")}
              left={90}
              top={440}
              width={255}
              rotate={-4}
              popFrame={F.solusi + 8}
              zIndex={22}
            />
          )}
          <PopImg
            key="s4-receipt"
            src={staticFile(`${prefix}/props/prop_05_struk_pulsa_blank.png`)}
            left={150}
            top={1110}
            width={130}
            rotate={5}
            bobPhase={1.5}
            popFrame={F.jagaAktif}
            zIndex={18}
          />
          {frame >= F.jagaAktif + 28 && (
            <PopImg
              key="s4-check"
              src={staticFile("ep05/ui/ui_ink_check.png")}
              left={170}
              top={1010}
              width={90}
              popFrame={F.jagaAktif + 28}
              zIndex={24}
            />
          )}
          {frame >= F.jagaAktif && (
            <div key="s4-label" style={{ position: "absolute", left: 160, top: 1065, zIndex: 26 }}>
              <TapeLabel text="TETAP AKTIF" rotate={-2} fontFamily={courierFont} />
            </div>
          )}
        </StationBackdropEp05>
      </CameraRigEp04>

      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("ep05/bg/film_grain_tile.png")})`,
          backgroundRepeat: "repeat",
          opacity: 0.14,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.48) 100%)",
          pointerEvents: "none",
        }}
      />
      <Letterbox />
      <GlitchCut />
      <WhipFlash />
      <KineticSubtitle />
    </AbsoluteFill>
  );
};
