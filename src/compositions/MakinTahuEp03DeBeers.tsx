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
} from "../components/CameraRig";
import {
  NewsClippingCard,
  PriceTagPaper,
  ScarcityPaperSketch,
  TapeLabel,
  TornMonopolySplit,
  TornPaperClipping,
  VintageJapanMapClipping,
} from "../components/EditorialProps";
import { RiggedActor } from "../components/RiggedActor";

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

const WORLD_W = 5400;
const WORLD_H = 6300;

// 7 Photoreal World Stations arranged cleanly across 3 rows (zero overlap)
const STATIONS = {
  s1: { cx: 900, cy: 1100 }, // Boutique Hook (f=0..236 | 00:00–00:07.87)
  s2a: { cx: 2700, cy: 1100 }, // Kimberley Mine + Not Rare + De Beers Supply (f=236..540)
  s2c: { cx: 4450, cy: 1100 }, // Vault Supply Cap + "Belum Cukup" Pivot (f=540..722)
  s3a: { cx: 4450, cy: 3200 }, // 1930s Dip + Ad Campaign + 1947 Typewriter (f=722..1060)
  s3b: { cx: 2700, cy: 3200 }, // Symbol of Love & Must-Have Proposal (f=1060..1222)
  s4: { cx: 900, cy: 3200 }, // Japan Sedikit -> Populer + Tokyo Proposal (f=1222..1442)
  s5: { cx: 2700, cy: 5250 }, // Lab-Grown Competitor + Reflection + 3-Choice CTA (f=1442..2115)
} as const;

// VO-synced infinite-canvas camera choreography (70.50s = 2115 frames @ 30fps)
const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  // --- BEAT 1: HOOK (f=0..236) ---
  { frame: 0, x: 900, y: 1100, zoom: 1.0, rotate: -0.8 },
  { frame: 60, x: 900, y: 1085, zoom: 1.07, rotate: 0.4, easing: Easing.inOut(Easing.sin) },
  { frame: 108, x: 900, y: 1080, zoom: 1.08, rotate: 0.5, easing: Easing.inOut(Easing.sin) },
  // Price drop impact punch ("pas dijual lagi harganya bisa anjlok sampai setengahnya")
  { frame: 116, x: 900, y: 1090, zoom: 1.05, rotate: -1.1, easing: Easing.out(Easing.cubic) },
  { frame: 162, x: 900, y: 1100, zoom: 1.02, rotate: 0.3, easing: Easing.inOut(Easing.cubic) },
  // Clean framing for CNBC Indonesia news proof + Host ("Loh, katanya berlian itu langka?")
  { frame: 182, x: 900, y: 1095, zoom: 1.01, rotate: -0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: 230, x: 900, y: 1090, zoom: 1.04, rotate: 0.0, easing: Easing.inOut(Easing.sin) },

  // --- WHIP-PAN 1 -> 2A (Kimberley Mine: Abundant Diamonds -> Why Expensive?) ---
  { frame: 236, x: 1820, y: 1100, zoom: 0.78, rotate: 3.5, easing: Easing.in(Easing.quad) },
  { frame: 246, x: 2685, y: 1085, zoom: 1.03, rotate: -0.4, easing: Easing.out(Easing.cubic) },
  { frame: 325, x: 2715, y: 1090, zoom: 1.05, rotate: 0.4, easing: Easing.inOut(Easing.sin) },
  // "Terus kenapa harganya bisa mahal banget?" micro push-in
  { frame: 344, x: 2705, y: 1085, zoom: 1.07, rotate: -0.5, easing: Easing.inOut(Easing.cubic) },
  { frame: 390, x: 2700, y: 1095, zoom: 1.04, rotate: 0.2, easing: Easing.inOut(Easing.sin) },
  // 2B: Miner pickaxe action -> De Beers supply clipping -> Wikipedia proof
  { frame: 406, x: 2700, y: 1120, zoom: 1.02, rotate: -0.5, easing: Easing.inOut(Easing.cubic) },
  { frame: 472, x: 2700, y: 1095, zoom: 1.01, rotate: 0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: 530, x: 2700, y: 1095, zoom: 1.04, rotate: 0.0, easing: Easing.inOut(Easing.sin) },

  // --- WHIP-PAN 2B -> 2C (Vault Supply Cap & "Strategi Belum Cukup") ---
  { frame: 538, x: 3580, y: 1100, zoom: 0.76, rotate: -3.5, easing: Easing.in(Easing.quad) },
  { frame: 546, x: 4450, y: 1095, zoom: 1.02, rotate: 0.4, easing: Easing.out(Easing.cubic) },
  // Push-in toward open stone doorway glittering with diamonds
  { frame: 582, x: 4465, y: 1060, zoom: 1.13, rotate: -0.5, easing: Easing.inOut(Easing.cubic) },
  // Pull-back sharply as heavy steel vault door slams shut
  { frame: 606, x: 4450, y: 1100, zoom: 1.01, rotate: 0.5, easing: Easing.out(Easing.cubic) },
  // ScarcityPaperSketch payoff ("supaya harganya tetap tinggi")
  { frame: 652, x: 4450, y: 1075, zoom: 1.03, rotate: -0.3, easing: Easing.inOut(Easing.cubic) },
  // Pivot ("Tapi ternyata strategi itu belum cukup.")
  { frame: 672, x: 4450, y: 1090, zoom: 1.01, rotate: 0.5, easing: Easing.inOut(Easing.cubic) },
  { frame: 714, x: 4450, y: 1085, zoom: 1.04, rotate: 0.0, easing: Easing.inOut(Easing.sin) },

  // --- TAPE-REWIND WHIP-PAN 2C -> 3A (1930s Dip -> Ad Campaign -> 1947 Typewriter) ---
  { frame: 720, x: 4450, y: 2150, zoom: 0.72, rotate: 4.5, easing: Easing.in(Easing.quad) },
  { frame: 728, x: 4450, y: 3200, zoom: 1.01, rotate: -0.4, easing: Easing.out(Easing.cubic) },
  // 1930s dip -> Ad campaign clipping
  { frame: 814, x: 4450, y: 3190, zoom: 1.02, rotate: 0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: 892, x: 4450, y: 3195, zoom: 1.03, rotate: -0.2, easing: Easing.inOut(Easing.sin) },
  // Bold dramatic push-in onto the typewriter cream paper ("Sampai akhirnya tahun 1947...")
  { frame: 930, x: 4585, y: 3210, zoom: 1.28, rotate: -1.2, easing: Easing.inOut(Easing.cubic) },
  { frame: 1034, x: 4585, y: 3205, zoom: 1.28, rotate: -0.8, easing: Easing.inOut(Easing.sin) },
  // Energetic pull-back on Writer eureka + highlighter payoff ("...Forever.")
  { frame: 1048, x: 4450, y: 3200, zoom: 1.02, rotate: 0.4, easing: Easing.out(Easing.cubic) },
  { frame: 1056, x: 4450, y: 3195, zoom: 1.04, rotate: 0.0, easing: Easing.inOut(Easing.sin) },

  // --- WHIP-PAN 3A -> 3B (Simbol Cinta & Wajib Saat Lamaran) ---
  { frame: 1060, x: 3560, y: 3200, zoom: 0.76, rotate: -3.5, easing: Easing.in(Easing.quad) },
  { frame: 1068, x: 2700, y: 3210, zoom: 1.02, rotate: 0.5, easing: Easing.out(Easing.cubic) },
  { frame: 1136, x: 2700, y: 3195, zoom: 1.05, rotate: -0.4, easing: Easing.inOut(Easing.sin) },
  // Sub-beat 3B.2 ("...dan dianggap harus ada dalam sebuah lamaran.")
  { frame: 1152, x: 2700, y: 3195, zoom: 1.01, rotate: 0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: 1214, x: 2700, y: 3190, zoom: 1.04, rotate: 0.0, easing: Easing.inOut(Easing.sin) },

  // --- WHIP-PAN 3B -> 4 (Japan Sedikit -> Populer -> Tokyo Proposal Tilt-Down) ---
  { frame: 1220, x: 1800, y: 3200, zoom: 0.76, rotate: 3.8, easing: Easing.in(Easing.quad) },
  // Upper-map focus ("Bahkan di Jepang, yang awalnya cuma sedikit pasangan...")
  { frame: 1228, x: 900, y: 3040, zoom: 1.06, rotate: -0.4, easing: Easing.out(Easing.cubic) },
  { frame: 1352, x: 900, y: 3035, zoom: 1.07, rotate: 0.4, easing: Easing.inOut(Easing.cubic) },
  // Smooth tilt-down onto Tokyo avenue as Groom -> Ring -> Bride enter!
  { frame: 1376, x: 900, y: 3215, zoom: 1.01, rotate: -0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: 1434, x: 900, y: 3215, zoom: 1.04, rotate: 0.0, easing: Easing.inOut(Easing.sin) },

  // --- WHIP-PAN 4 -> 5 (Lab-Grown Competitor, VOA Proof, Reflection & 3-Choice CTA) ---
  { frame: 1440, x: 1800, y: 4220, zoom: 0.70, rotate: -4.2, easing: Easing.in(Easing.quad) },
  { frame: 1448, x: 2700, y: 5230, zoom: 1.05, rotate: 0.5, easing: Easing.out(Easing.cubic) },
  { frame: 1514, x: 2700, y: 5250, zoom: 1.02, rotate: -0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: 1624, x: 2700, y: 5240, zoom: 1.01, rotate: 0.2, easing: Easing.inOut(Easing.cubic) },
  { frame: 1680, x: 2700, y: 5240, zoom: 1.01, rotate: -0.2, easing: Easing.inOut(Easing.cubic) },
  { frame: 1726, x: 2700, y: 5240, zoom: 1.04, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // 5B.1 Reflection ("mengira mahal karena langka -> strategi marketing berperan besar")
  { frame: 1742, x: 2700, y: 5250, zoom: 1.01, rotate: -0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: 1824, x: 2700, y: 5242, zoom: 1.02, rotate: 0.3, easing: Easing.inOut(Easing.cubic) },
  { frame: 1924, x: 2700, y: 5235, zoom: 1.05, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
  // 5B.2 3-Choice Finale ("Kalau kamu sendiri, lebih pilih berlian tambang, lab-grown, atau emas?")
  { frame: 1942, x: 2700, y: 5250, zoom: 1.01, rotate: 0.0, easing: Easing.inOut(Easing.cubic) },
  { frame: 2114, x: 2700, y: 5235, zoom: 1.05, rotate: 0.0, easing: Easing.inOut(Easing.sin) },
];

const CAMERA_SHAKES: readonly CameraShake[] = [
  { frame: 116, duration: 14, intensity: 26 }, // Rp 50 JT -> Rp 25 JT slam
  { frame: 428, duration: 9, intensity: 16 }, // Miner pickaxe strike 1
  { frame: 470, duration: 9, intensity: 16 }, // Miner pickaxe strike 2
  { frame: 512, duration: 9, intensity: 16 }, // Miner pickaxe strike 3
  { frame: 606, duration: 15, intensity: 28 }, // Vault door metallic slam
  { frame: 1078, duration: 6, intensity: 12 }, // Paparazzi flash 1
  { frame: 1110, duration: 6, intensity: 12 }, // Paparazzi flash 2
  { frame: 1370, duration: 13, intensity: 22 }, // Japan explosion climax
  { frame: 1474, duration: 16, intensity: 30 }, // Competitor rip
  { frame: 2056, duration: 10, intensity: 16 }, // Emas batangan pop accent
];

const TYPEWRITER_SLOGAN = '"A DIAMOND IS FOREVER."';

const StationBackdrop: React.FC<{
  readonly cx: number;
  readonly cy: number;
  readonly bgFile: string;
  readonly activeStart: number;
  readonly activeEnd: number;
  readonly tint?: string;
  readonly children: React.ReactNode;
}> = ({ cx, cy, bgFile, activeStart, activeEnd, tint = "rgba(9,11,16,0.34)", children }) => {
  const frame = useCurrentFrame();
  // Continuous subtle 2.5D Ken Burns background drift independent of foreground cutouts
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
      {/* Full-bleed photoreal 9:16 scene with gentle 2.5D Ken Burns depth */}
      <Img
        src={staticFile(`ep03/bg/${bgFile}`)}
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
      {/* Subtle atmospheric contrast gradient so cutouts & editorial overlays pop */}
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

export const MakinTahuEp03DeBeers: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ---------------- BEAT 1 ANIMATIONS (f=0..236) ----------------
  const priceDrop = frame >= 116;
  const ringShowcaseScale = interpolate(frame, [58, 76, 112, 117], [1.0, 1.12, 1.12, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const moneySlideX = interpolate(frame, [14, 72], [260, 520], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const host1Slide =
    frame >= 176
      ? spring({
          frame: frame - 176,
          fps,
          config: { damping: 12, stiffness: 195, mass: 0.8 },
        })
      : 0;

  // ---------------- BEAT 2 ANIMATIONS (f=236..722) ----------------
  const showMineAction = frame >= 396;
  const showWhyExpensive = frame >= 336 && frame < 396;
  const heapPop =
    frame >= 246
      ? spring({
          frame: frame - 246,
          fps,
          config: { damping: 12, stiffness: 210, mass: 0.75 },
        })
      : 0;
  const macro2aPop =
    frame >= 286
      ? spring({
          frame: frame - 286,
          fps,
          config: { damping: 11, stiffness: 220, mass: 0.7 },
        })
      : 0;
  const money2aPop =
    frame >= 342
      ? spring({
          frame: frame - 342,
          fps,
          config: { damping: 11, stiffness: 225, mass: 0.7 },
        })
      : 0;

  // 3-pose pickaxe cycle during f=396..540 (every 42f: up -> mid -> strike!)
  const minerCycle = Math.max(0, frame - 396) % 42;
  const minerPose: "act_miner_01_up" | "act_miner_02_mid" | "act_miner_03_strike" =
    minerCycle < 16
      ? "act_miner_01_up"
      : minerCycle < 30
        ? "act_miner_02_mid"
        : "act_miner_03_strike";
  const minerDoodle =
    minerPose === "act_miner_01_up"
      ? "miner_3q_right_09_tired"
      : minerPose === "act_miner_02_mid"
        ? "miner_3q_right_06_grit"
        : "miner_3q_right_04_shocked";
  const strikeImpact = minerCycle >= 30 && minerCycle < 39;
  const clipSupplyPop =
    frame >= 408
      ? spring({
          frame: frame - 408,
          fps,
          config: { damping: 12, stiffness: 210, mass: 0.75 },
        })
      : 0;
  const highlightSupply = interpolate(frame, [422, 450], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const circleSupply = interpolate(frame, [444, 468], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Physical steel vault door swing angle (-72deg ajar -> 0deg slammed shut + micro bounce)
  const vaultBaseAngle = interpolate(frame, [584, 606], [-72, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const vaultBounce =
    frame >= 606 && frame <= 618
      ? -Math.abs(Math.sin((frame - 606) * 1.2)) * Math.exp(-(frame - 606) * 0.3) * 5
      : 0;
  const vaultAngle = vaultBaseAngle + vaultBounce;
  const scarcityPop =
    frame >= 612
      ? spring({
          frame: frame - 612,
          fps,
          config: { damping: 12, stiffness: 205, mass: 0.75 },
        })
      : 0;
  const vaultPivot = frame >= 662;

  // ---------------- BEAT 3 ANIMATIONS (f=722..1222) ----------------
  const clip1930Opacity = interpolate(frame, [728, 738, 800, 811], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const campaignPop =
    frame >= 812
      ? spring({
          frame: frame - 812,
          fps,
          config: { damping: 12, stiffness: 210, mass: 0.75 },
        })
      : 0;
  const campaignFadeOut = interpolate(frame, [886, 897], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const highlightCampaign = interpolate(frame, [828, 874], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const typedCount = Math.floor(
    interpolate(frame, [955, 1038], [0, TYPEWRITER_SLOGAN.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const typedText = TYPEWRITER_SLOGAN.slice(0, typedCount);
  const isTypingActive = frame >= 955 && frame <= 1038;
  const typeJiggleY = isTypingActive ? Math.sin(frame * 2.4) * 1.6 : 0;
  const writerEureka = frame >= 1036;
  const sloganHighlight = interpolate(frame, [1036, 1055], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // 2 Hollywood Paparazzi camera flashes at f=1078, 1110
  const flashOp = Math.max(
    frame >= 1078 && frame <= 1086 ? interpolate(frame, [1078, 1086], [0.78, 0]) : 0,
    frame >= 1110 && frame <= 1118 ? interpolate(frame, [1110, 1118], [0.80, 0]) : 0,
  );
  const showProposalPhase = frame >= 1142;
  const promoLovePop =
    frame >= 1068
      ? spring({
          frame: frame - 1068,
          fps,
          config: { damping: 12, stiffness: 210, mass: 0.75 },
        })
      : 0;
  const highlightLove = interpolate(frame, [1084, 1122], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const proposalCardPop =
    frame >= 1142
      ? spring({
          frame: frame - 1142,
          fps,
          config: { damping: 12, stiffness: 210, mass: 0.75 },
        })
      : 0;
  const highlightProposal = interpolate(frame, [1154, 1192], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const ring3bPop =
    frame >= 1150
      ? spring({
          frame: frame - 1150,
          fps,
          config: { damping: 11, stiffness: 225, mass: 0.7 },
        })
      : 0;

  // ---------------- BEAT 4 ANIMATIONS (f=1222..1442) ----------------
  const groomSlide =
    frame >= 1358
      ? spring({
          frame: frame - 1358,
          fps,
          config: { damping: 12, stiffness: 195, mass: 0.8 },
        })
      : 0;
  const jpRingPop =
    frame >= 1378
      ? spring({
          frame: frame - 1378,
          fps,
          config: { damping: 10, stiffness: 230, mass: 0.7 },
        })
      : 0;
  const brideSlide =
    frame >= 1398
      ? spring({
          frame: frame - 1398,
          fps,
          config: { damping: 12, stiffness: 195, mass: 0.8 },
        })
      : 0;

  // ---------------- BEAT 5 ANIMATIONS (f=1442..2115) ----------------
  const showReflection = frame >= 1732 && frame < 1932;
  const showFinaleChoices = frame >= 1932;
  const plasmaPop =
    frame >= 1518
      ? spring({
          frame: frame - 1518,
          fps,
          config: { damping: 11, stiffness: 220, mass: 0.7 },
        })
      : 0;
  const macroLabPop =
    frame >= 1558
      ? spring({
          frame: frame - 1558,
          fps,
          config: { damping: 11, stiffness: 220, mass: 0.7 },
        })
      : 0;
  const chemCardPop =
    frame >= 1620
      ? spring({
          frame: frame - 1620,
          fps,
          config: { damping: 12, stiffness: 210, mass: 0.75 },
        })
      : 0;
  const highlightIdentik = interpolate(frame, [1628, 1660], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // 5B.1 Reflection ("mengira mahal karena langka" -> "strategi marketing berperan besar")
  const reflectMythPop =
    frame >= 1735
      ? spring({
          frame: frame - 1735,
          fps,
          config: { damping: 12, stiffness: 210, mass: 0.75 },
        })
      : 0;
  const reflectMarketingPop =
    frame >= 1818
      ? spring({
          frame: frame - 1818,
          fps,
          config: { damping: 12, stiffness: 210, mass: 0.75 },
        })
      : 0;
  const highlightMarketing = interpolate(frame, [1828, 1876], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // 5B.2 Word-synced 3-choice pop-in + spotlight pulse
  const opt1Pop =
    frame >= 1982
      ? spring({
          frame: frame - 1982,
          fps,
          config: { damping: 11, stiffness: 225, mass: 0.7 },
        })
      : 0;
  const opt2Pop =
    frame >= 2013
      ? spring({
          frame: frame - 2013,
          fps,
          config: { damping: 11, stiffness: 225, mass: 0.7 },
        })
      : 0;
  const opt3Pop =
    frame >= 2056
      ? spring({
          frame: frame - 2056,
          fps,
          config: { damping: 11, stiffness: 225, mass: 0.7 },
        })
      : 0;
  const pulseOpt1 =
    frame >= 1982 && frame <= 2012
      ? 1 + 0.12 * Math.sin(((frame - 1982) / 30) * Math.PI)
      : 1;
  const pulseOpt2 =
    frame >= 2013 && frame <= 2044
      ? 1 + 0.12 * Math.sin(((frame - 2013) / 31) * Math.PI)
      : 1;
  const pulseOpt3 =
    frame >= 2056 && frame <= 2095
      ? 1 + 0.12 * Math.sin(((frame - 2056) / 39) * Math.PI)
      : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0C10", fontFamily: jakartaFont }}>
      {/* ================= LAYER 0: HERO CLEANED VO (48kHz WAV, -15 LUFS) ================= */}
      <Sequence from={0}>
        <Audio src={staticFile("ep03/vo/ep03_vo_clean.wav")} volume={1.0} />
      </Sequence>

      {/* ================= LAYER 1: DUCKED AMBIENT RHYTHM BEDS ================= */}
      <Sequence from={0} durationInFrames={718}>
        <Audio
          src={staticFile("ep03/sfx/1047-percussion-tick-tock-timer.mp3")}
          volume={0.055}
          loop
        />
      </Sequence>
      <Sequence from={722} durationInFrames={716}>
        <Audio
          src={staticFile("ep03/sfx/1047-percussion-tick-tock-timer.mp3")}
          volume={0.055}
          loop
        />
      </Sequence>
      <Sequence from={1442} durationInFrames={673}>
        <Audio
          src={staticFile("ep03/sfx/559-horror-deep-drum-heartbeat.mp3")}
          volume={0.075}
          loop
        />
      </Sequence>

      {/* ================= LAYER 2 & 3: VO-SYNCED FOLEY & ACCENTS (DUCKED UNDER VO) ================= */}
      {/* Beat 1 — Hook (f=0..236) */}
      <Sequence from={36} durationInFrames={44}>
        <Audio src={staticFile("ep03/sfx/myinstants_cha_ching.mp3")} volume={0.22} />
      </Sequence>
      <Sequence from={110} durationInFrames={20}>
        <Audio src={staticFile("ep03/sfx/myinstants_record_scratch.mp3")} volume={0.22} />
      </Sequence>
      <Sequence from={116} durationInFrames={36}>
        <Audio src={staticFile("ep03/sfx/myinstants_vine_boom.mp3")} volume={0.25} />
      </Sequence>
      <Sequence from={122} durationInFrames={22}>
        <Audio src={staticFile("ep03/sfx/1110-click-error.mp3")} volume={0.20} />
      </Sequence>
      <Sequence from={176} durationInFrames={18}>
        <Audio src={staticFile("ep03/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={178} durationInFrames={28}>
        <Audio src={staticFile("ep03/sfx/1097-turning-the-newspaper-big-page.mp3")} volume={0.20} />
      </Sequence>

      {/* Beat 2A/2B — Kimberley Mine & De Beers Supply (f=236..540) */}
      <Sequence from={232} durationInFrames={32}>
        <Audio src={staticFile("ep03/sfx/1144-short-space-stutter-intro-riser.mp3")} volume={0.20} />
      </Sequence>
      <Sequence from={286} durationInFrames={16}>
        <Audio src={staticFile("ep03/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={342} durationInFrames={16}>
        <Audio src={staticFile("ep03/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={408} durationInFrames={28}>
        <Audio src={staticFile("ep03/sfx/1097-turning-the-newspaper-big-page.mp3")} volume={0.20} />
      </Sequence>
      <Sequence from={424} durationInFrames={30}>
        <Audio src={staticFile("ep03/sfx/2368-signing-on-a-paper.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={475} durationInFrames={28}>
        <Audio src={staticFile("ep03/sfx/1097-turning-the-newspaper-big-page.mp3")} volume={0.20} />
      </Sequence>

      {/* Beat 2C — Vault Supply Cap & Pivot (f=540..722) */}
      <Sequence from={536} durationInFrames={32}>
        <Audio src={staticFile("ep03/sfx/2295-pulsating-bass-transition.mp3")} volume={0.20} />
      </Sequence>
      <Sequence from={584} durationInFrames={36}>
        <Audio src={staticFile("ep03/sfx/1523-heavy-sliding-door.mp3")} volume={0.22} />
      </Sequence>
      <Sequence from={606} durationInFrames={36}>
        <Audio src={staticFile("ep03/sfx/1520-metallic-impact-with-whip.mp3")} volume={0.25} />
      </Sequence>
      <Sequence from={650} durationInFrames={26}>
        <Audio src={staticFile("ep03/sfx/2368-signing-on-a-paper.mp3")} volume={0.16} />
      </Sequence>
      <Sequence from={660} durationInFrames={20}>
        <Audio src={staticFile("ep03/sfx/myinstants_record_scratch.mp3")} volume={0.20} />
      </Sequence>

      {/* Beat 3A — 1930s Dip, Ad Campaign & 1947 Typewriter (f=722..1060) */}
      <Sequence from={718} durationInFrames={30}>
        <Audio src={staticFile("ep03/sfx/1088-tape-rewind-cinematic-transition.mp3")} volume={0.20} />
      </Sequence>
      <Sequence from={812} durationInFrames={28}>
        <Audio src={staticFile("ep03/sfx/1097-turning-the-newspaper-big-page.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={955} durationInFrames={84}>
        <Audio src={staticFile("ep03/sfx/1372-old-typewriter-typing.mp3")} volume={0.14} loop />
      </Sequence>
      <Sequence from={1036} durationInFrames={22}>
        <Audio src={staticFile("ep03/sfx/1996-slot-machine-payout-alarm.mp3")} volume={0.14} />
      </Sequence>

      {/* Beat 3B — Symbol of Love & Must-Have Proposal (f=1060..1222) */}
      <Sequence from={1056} durationInFrames={30}>
        <Audio src={staticFile("ep03/sfx/2295-pulsating-bass-transition.mp3")} volume={0.20} />
      </Sequence>
      {[1078, 1110].map((f, i) => (
        <Sequence key={`shutter-${i}`} from={f} durationInFrames={16}>
          <Audio src={staticFile("ep03/sfx/1430-camera-shutter-hard-click.mp3")} volume={0.22} />
        </Sequence>
      ))}
      <Sequence from={1142} durationInFrames={26}>
        <Audio src={staticFile("ep03/sfx/1097-turning-the-newspaper-big-page.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={1150} durationInFrames={16}>
        <Audio src={staticFile("ep03/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.16} />
      </Sequence>

      {/* Beat 4 — Japan Sedikit -> Populer + Proposal (f=1222..1442) */}
      <Sequence from={1218} durationInFrames={32}>
        <Audio src={staticFile("ep03/sfx/2295-pulsating-bass-transition.mp3")} volume={0.20} />
      </Sequence>
      {[1342, 1352, 1362, 1378].map((f, i) => (
        <Sequence key={`jpop-${i}`} from={f} durationInFrames={14}>
          <Audio src={staticFile("ep03/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.16} />
        </Sequence>
      ))}
      <Sequence from={1370} durationInFrames={34}>
        <Audio src={staticFile("ep03/sfx/myinstants_vine_boom.mp3")} volume={0.22} />
      </Sequence>

      {/* Beat 5A/5B — Lab-Grown Competitor, VOA Proof, Reflection & 3-Choice CTA (f=1442..2115) */}
      <Sequence from={1438} durationInFrames={30}>
        <Audio src={staticFile("ep03/sfx/1144-short-space-stutter-intro-riser.mp3")} volume={0.20} />
      </Sequence>
      <Sequence from={1474} durationInFrames={40}>
        <Audio src={staticFile("ep03/sfx/759-glass-break-with-hammer-thud.mp3")} volume={0.23} />
      </Sequence>
      <Sequence from={1480} durationInFrames={36}>
        <Audio src={staticFile("ep03/sfx/2942-system-break.mp3")} volume={0.21} />
      </Sequence>
      {[1518, 1558].map((f, i) => (
        <Sequence key={`lpop-${i}`} from={f} durationInFrames={16}>
          <Audio src={staticFile("ep03/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.16} />
        </Sequence>
      ))}
      <Sequence from={1675} durationInFrames={28}>
        <Audio src={staticFile("ep03/sfx/1097-turning-the-newspaper-big-page.mp3")} volume={0.20} />
      </Sequence>
      <Sequence from={1818} durationInFrames={26}>
        <Audio src={staticFile("ep03/sfx/1097-turning-the-newspaper-big-page.mp3")} volume={0.18} />
      </Sequence>
      <Sequence from={1830} durationInFrames={28}>
        <Audio src={staticFile("ep03/sfx/2368-signing-on-a-paper.mp3")} volume={0.16} />
      </Sequence>
      {[1982, 2013].map((f, i) => (
        <Sequence key={`fpop-${i}`} from={f} durationInFrames={16}>
          <Audio src={staticFile("ep03/sfx/3005-explainer-video-pops-whoosh-light-pop.mp3")} volume={0.18} />
        </Sequence>
      ))}
      <Sequence from={2056} durationInFrames={38}>
        <Audio src={staticFile("ep03/sfx/myinstants_cha_ching.mp3")} volume={0.22} />
      </Sequence>

      {/* ================= INFINITE EDITORIAL WORLD + CAMERA RIG ================= */}
      <CameraRig
        keyframes={CAMERA_KEYFRAMES}
        shakes={CAMERA_SHAKES}
        worldWidth={WORLD_W}
        worldHeight={WORLD_H}
        samples={4}
      >
        {/* Infinite dark graph grid backdrop */}
        <div
          style={{
            position: "absolute",
            inset: -2400,
            backgroundImage: `url(${staticFile("ep03/bg/dark_grid_black.png")})`,
            backgroundSize: "540px 960px",
            backgroundRepeat: "repeat",
            opacity: 0.96,
          }}
        />

        {/* Glowing Dashed Red Bezier Detective-Board Paths Connecting All Stations */}
        <svg
          width={WORLD_W}
          height={WORLD_H}
          viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
          style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
        >
          <path
            d={`M ${STATIONS.s1.cx} ${STATIONS.s1.cy}
                C 1800 720, 1800 1420, ${STATIONS.s2a.cx} ${STATIONS.s2a.cy}
                C 3560 760, 3580 1420, ${STATIONS.s2c.cx} ${STATIONS.s2c.cy}
                C 4920 2120, 4920 2280, ${STATIONS.s3a.cx} ${STATIONS.s3a.cy}
                C 3580 3560, 3560 2840, ${STATIONS.s3b.cx} ${STATIONS.s3b.cy}
                C 1800 3560, 1800 2840, ${STATIONS.s4.cx} ${STATIONS.s4.cy}
                C 900 4420, 1800 5250, ${STATIONS.s5.cx} ${STATIONS.s5.cy}`}
            fill="none"
            stroke="#EF4444"
            strokeWidth={14}
            strokeDasharray="28 22"
            strokeLinecap="round"
            opacity={0.78}
            style={{ filter: "drop-shadow(0 0 18px rgba(239,68,68,0.8))" }}
          />
        </svg>

        {/* ===================================================================== */}
        {/* STATION 1: HOOK — Rp 50 JT -> Rp 25 JT + CNBC NEWS PROOF (f=0..236)   */}
        {/* ===================================================================== */}
        <StationBackdrop cx={STATIONS.s1.cx} cy={STATIONS.s1.cy} bgFile="bg_01_boutique.jpg" activeStart={0} activeEnd={236}>
          {/* Top editorial proof: PriceTagPaper (f=0..175) -> swapped cleanly for real CNBC Indonesia screenshot (f=176..236) */}
          {frame < 176 ? (
            <div style={{ position: "absolute", left: 215, top: 110, zIndex: 25 }}>
              <PriceTagPaper
                dropFrame={116}
                serifFont={playfairFont}
                monoFont={courierFont}
              />
            </div>
          ) : (
            <div style={{ position: "absolute", left: 130, top: 82, zIndex: 28 }}>
              <NewsClippingCard
                src={staticFile("ep03/news/news_01_cnbc_ambrol.png")}
                width={820}
                rotate={-1.5}
                popFrame={178}
                monoFont={courierFont}
                sourceCaption="SUMBER: CNBC INDONESIA • 22 JUNI 2023"
                highlights={[
                  { left: "73%", top: "19.5%", width: "24%", height: "7.5%", startFrame: 186, endFrame: 202 },
                  { left: "7%", top: "26.5%", width: "16%", height: "7.5%", startFrame: 202, endFrame: 216 },
                ]}
              />
            </div>
          )}

          {/* Floating Photoreal Diamond Ring Box — pops forward during f=58..115, hides cleanly under CNBC card at f=176 */}
          {frame < 176 && (
            <Img
              src={staticFile("ep03/props/prop_01_ring_box.png")}
              style={{
                position: "absolute",
                left: 365,
                top: 455 + Math.sin(frame * 0.14) * 10,
                width: 350,
                transform: `scale(${ringShowcaseScale})`,
                filter:
                  frame >= 58 && frame < 116
                    ? "drop-shadow(0 24px 44px rgba(250,204,21,0.48))"
                    : "drop-shadow(0 28px 40px rgba(0,0,0,0.75))",
                zIndex: 14,
              }}
            />
          )}

          {/* Cash stack sliding across counter on purchase */}
          {!priceDrop && (
            <Img
              src={staticFile("ep03/props/prop_06_money_stack.png")}
              style={{
                position: "absolute",
                left: moneySlideX - 150,
                top: 1020,
                width: 300,
                transform: "rotate(-10deg)",
                filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.75))",
                zIndex: 16,
              }}
            />
          )}

          {/* Buyer Actor (left) + Clerk Actor (right) -> Host + Buyer Shock */}
          {!priceDrop ? (
            <>
              <RiggedActor
                id="act_buyer_01_paying"
                x={270}
                y={1840}
                scale={0.96}
                popFrame={4}
              />
              <RiggedActor id="act_clerk_01_bowing" x={810} y={1840} scale={0.96} popFrame={8} />
            </>
          ) : frame < 176 ? (
            <>
              <RiggedActor
                id="act_buyer_02_presenting"
                doodle="male_front_02_confused"
                x={270}
                y={1840}
                scale={0.96}
                popFrame={116}
                frontFx="fx_question_mark"
              />
              <RiggedActor
                id="act_clerk_02_crossed"
                x={805}
                y={1840}
                scale={0.98}
                popFrame={116}
                frontFx="fx_anger_vein"
                fxOffsetX={-155}
              />
            </>
          ) : (
            <>
              <RiggedActor
                id="act_buyer_03_disbelief"
                x={765}
                y={1850}
                scale={0.92}
                popFrame={176}
                behindFx="fx_shock_rays"
              />
              {/* Host pops in from bottom-left on "Loh, katanya berlian itu langka?" */}
              <RiggedActor
                id={frame < 204 ? "host_01_questioning" : "host_02_shocked"}
                doodle={frame < 204 ? "host_02_confused" : "host_04_shocked"}
                x={280}
                y={1920 + interpolate(host1Slide, [0, 1], [380, 0])}
                scale={1.04}
                frontFx={frame >= 204 ? "fx_exclamation_mark" : "fx_question_mark"}
                fxOffsetX={155}
                fxOffsetY={-160}
              />
            </>
          )}
        </StationBackdrop>

        {/* ===================================================================== */}
        {/* STATION 2A & 2B: KIMBERLEY MINE — NOT RARE + DE BEERS SUPPLY (236..540)*/}
        {/* ===================================================================== */}
        <StationBackdrop cx={STATIONS.s2a.cx} cy={STATIONS.s2a.cy} bgFile="bg_02_kimberley_mine.jpg" activeStart={236} activeEnd={540}>
          {!showMineAction ? (
            /* Sub-beat 2A (f=236..395): Abundant Diamond Heap -> "Terus kenapa mahal banget?" (NO RUBY) */
            <>
              {/* Abundant Uncut Diamond Heap floating cleanly upper-left */}
              <div
                style={{
                  position: "absolute",
                  left: 80,
                  top: 215 + Math.sin(frame * 0.12) * 8,
                  transform: `scale(${interpolate(heapPop, [0, 1], [0.82, 1])})`,
                  opacity: interpolate(heapPop, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  zIndex: 18,
                }}
              >
                <Img
                  src={staticFile("ep03/props/prop_04_uncut_heap.png")}
                  style={{
                    width: 540,
                    filter: "drop-shadow(0 26px 36px rgba(0,0,0,0.72))",
                  }}
                />
                <TapeLabel
                  text="BERLIAN MELIMPAH"
                  rotate={-2}
                  fontFamily={courierFont}
                  style={{ marginTop: 10 }}
                />
              </div>

              {/* Phase 2A.1 (f=286..335): Macro Diamond -> Phase 2A.2 (f=336..395): Money Stack ("KENAPA MAHAL?") */}
              {!showWhyExpensive ? (
                frame >= 286 && (
                  <div
                    key="macro-2a"
                    style={{
                      position: "absolute",
                      right: 75,
                      top: 530 + Math.cos(frame * 0.14) * 8,
                      transform: `scale(${interpolate(macro2aPop, [0, 1], [0.76, 1])})`,
                      opacity: interpolate(macro2aPop, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      zIndex: 20,
                    }}
                  >
                    <Img
                      src={staticFile("ep03/props/prop_02_diamond_macro.png")}
                      style={{
                        width: 320,
                        filter: "drop-shadow(0 20px 34px rgba(0,0,0,0.68))",
                      }}
                    />
                    <TapeLabel
                      text="TIDAK LANGKA"
                      rotate={2}
                      fontFamily={courierFont}
                      style={{ marginTop: 10 }}
                    />
                  </div>
                )
              ) : (
                frame >= 342 && (
                  <div
                    key="money-2a"
                    style={{
                      position: "absolute",
                      right: 75,
                      top: 520 + Math.cos(frame * 0.15) * 8,
                      transform: `scale(${interpolate(money2aPop, [0, 1], [0.74, 1])})`,
                      opacity: interpolate(money2aPop, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      zIndex: 20,
                    }}
                  >
                    <Img
                      src={staticFile("ep03/props/prop_06_money_stack.png")}
                      style={{
                        width: 320,
                        transform: "rotate(8deg)",
                        filter: "drop-shadow(0 20px 36px rgba(0,0,0,0.78))",
                      }}
                    />
                    <TapeLabel
                      text="KENAPA MAHAL?"
                      rotate={2.5}
                      fontFamily={courierFont}
                      style={{ marginTop: 14 }}
                    />
                  </div>
                )
              )}

              {/* Host pointing up ("nggak selangka...") -> questioning ("kenapa mahal banget?") */}
              {!showWhyExpensive ? (
                <RiggedActor
                  id="host_03_pointing"
                  doodle={frame >= 290 ? "host_03_surprised" : "host_07_happy"}
                  frontFx={frame >= 290 ? "fx_exclamation_mark" : undefined}
                  fxOffsetX={160}
                  fxOffsetY={-160}
                  x={330}
                  y={1920}
                  scale={1.08}
                  popFrame={248}
                />
              ) : (
                <RiggedActor
                  id="host_01_questioning"
                  doodle="host_02_confused"
                  frontFx="fx_question_mark"
                  fxOffsetX={155}
                  fxOffsetY={-160}
                  x={330}
                  y={1920}
                  scale={1.06}
                  popFrame={336}
                />
              )}
            </>
          ) : (
            /* Sub-beat 2B (f=396..540): Miner Action -> De Beers Supply Clipping -> Wikipedia ID Proof */
            <>
              {/* De Beers Archival Clipping drops in at f=408..474 (NO unmentioned 1888 / 90%) */}
              {frame >= 408 && frame < 475 && (
                <div
                  style={{
                    position: "absolute",
                    left: 120,
                    top: 175,
                    transform: `scale(${interpolate(clipSupplyPop, [0, 1], [0.88, 1])})`,
                    opacity: interpolate(clipSupplyPop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                    zIndex: 24,
                  }}
                >
                  <TornPaperClipping width={840} rotate={-1.5} pushPin>
                    <div
                      style={{
                        fontFamily: courierFont,
                        fontSize: 22,
                        fontWeight: 700,
                        letterSpacing: 3,
                        color: "#78716C",
                        borderBottom: "2px solid #A8A29E",
                        paddingBottom: 8,
                        marginBottom: 14,
                      }}
                    >
                      ARSIP SEJARAH • AFRIKA SELATAN
                    </div>
                    <div
                      style={{
                        fontFamily: playfairFont,
                        fontSize: 50,
                        fontWeight: 900,
                        lineHeight: 1.14,
                        color: "#1C1917",
                        position: "relative",
                      }}
                    >
                      DE BEERS KUASAI{" "}
                      <span style={{ position: "relative", display: "inline-block", padding: "0 10px" }}>
                        <span
                          style={{
                            position: "absolute",
                            left: 0,
                            top: 8,
                            height: "84%",
                            width: `${highlightSupply * 100}%`,
                            backgroundColor: "#FACC15",
                            mixBlendMode: "multiply",
                          }}
                        />
                        <span style={{ position: "relative" }}>PASOKAN BERLIAN</span>
                        {/* Responsive hand-drawn SVG red ellipse cleanly wrapping PASOKAN BERLIAN */}
                        <svg
                          viewBox="0 0 420 96"
                          preserveAspectRatio="none"
                          style={{
                            position: "absolute",
                            left: "-4%",
                            top: "-14%",
                            width: "108%",
                            height: "128%",
                            overflow: "visible",
                            pointerEvents: "none",
                          }}
                        >
                          <ellipse
                            cx="210"
                            cy="48"
                            rx="202"
                            ry="42"
                            fill="none"
                            stroke="#DC2626"
                            strokeWidth={6.5}
                            strokeDasharray={860}
                            strokeDashoffset={860 * (1 - circleSupply)}
                          />
                        </svg>
                      </span>{" "}
                      DUNIA
                    </div>
                  </TornPaperClipping>
                </div>
              )}

              {/* Real Wikipedia Indonesia De Beers Proof (f=475..540) replacing clipping cleanly */}
              {frame >= 475 && (
                <div style={{ position: "absolute", left: 155, top: 64, zIndex: 26 }}>
                  <NewsClippingCard
                    src={staticFile("ep03/news/news_02_wiki_debeers.png")}
                    width={770}
                    rotate={1.3}
                    popFrame={475}
                    monoFont={courierFont}
                    sourceCaption="SUMBER: WIKIPEDIA BAHASA INDONESIA"
                    highlights={[
                      { left: "3%", top: "82.5%", width: "57%", height: "5.2%", startFrame: 486, endFrame: 522 },
                    ]}
                  />
                </div>
              )}

              {/* Animated 3-Pose Pickaxe Miner */}
              <RiggedActor
                id={minerPose}
                doodle={minerDoodle}
                x={510}
                y={1840}
                scale={0.96}
                bobAmp={0}
                squashX={strikeImpact ? 1.04 : 1}
                squashY={strikeImpact ? 0.96 : 1}
                frontFx={strikeImpact ? "fx_sweat_drops" : undefined}
                fxOffsetX={-110}
                fxOffsetY={-95}
              />

              {/* Pickaxe spark burst strictly at pickaxe strike tip */}
              {strikeImpact && (
                <Img
                  src={staticFile("ep03/fx/fx_pop_burst.png")}
                  style={{
                    position: "absolute",
                    left: 565,
                    top: 1585,
                    width: 220,
                    transform: "rotate(-15deg)",
                    zIndex: 28,
                  }}
                />
              )}
            </>
          )}
        </StationBackdrop>

        {/* ===================================================================== */}
        {/* STATION 2C: VAULT SUPPLY CAP & "BELUM CUKUP" PIVOT (f=540..722)        */}
        {/* ===================================================================== */}
        <StationBackdrop cx={STATIONS.s2c.cx} cy={STATIONS.s2c.cy} bgFile="bg_03_vault.jpg" activeStart={540} activeEnd={722}>
          {/* Vault Doorway Cavity Mask matching bg_03_vault.jpg's stone arch (x:340..740, y:655..1230) */}
          <div
            style={{
              position: "absolute",
              left: 340,
              top: 655,
              width: 400,
              height: 575,
              overflow: "hidden",
              borderRadius: "200px 200px 0 0 / 38px 38px 0 0",
              zIndex: 14,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 24,
                bottom: 4,
                width: 352,
                height: 44,
                borderRadius: "50%",
                background: "radial-gradient(ellipse at center, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0) 72%)",
              }}
            />
            <Img
              src={staticFile("ep03/props/prop_04_uncut_heap.png")}
              style={{
                position: "absolute",
                left: 6,
                bottom: 14,
                width: 388,
                filter: "brightness(0.86) contrast(1.06) drop-shadow(0 18px 20px rgba(0,0,0,0.9))",
              }}
            />
          </div>

          {/* Single Real Photoreal Steel Vault Door hinged on right jamb */}
          <div
            style={{
              position: "absolute",
              left: 322,
              top: 612,
              width: 438,
              height: 646,
              perspective: 1200,
              zIndex: 20,
            }}
          >
            <Img
              src={staticFile("ep03/props/prop_05_vault_door.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "fill",
                transformOrigin: "100% 50%",
                transform: `rotateY(${vaultAngle}deg)`,
                filter: "drop-shadow(-14px 20px 30px rgba(0,0,0,0.85))",
              }}
            />
          </div>

          {/* Subtle dramatic crimson dim overlay on "Tapi ternyata strategi itu belum cukup." */}
          {vaultPivot && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "rgba(18, 6, 10, 0.26)",
                zIndex: 22,
                pointerEvents: "none",
              }}
            />
          )}

          {/* De Beers Victorian Tycoon foreground-left */}
          <div style={{ position: "absolute", inset: 0, zIndex: 28, pointerEvents: "none" }}>
            <RiggedActor
              id={frame < 614 ? "act_tycoon_01_leaning" : "act_tycoon_02_finger"}
              x={275}
              y={1920}
              scale={1.06}
              popFrame={548}
            />
          </div>

          {/* Host questioning pops in foreground-right on "Tapi ternyata strategi itu belum cukup." */}
          {vaultPivot && (
            <div style={{ position: "absolute", inset: 0, zIndex: 30, pointerEvents: "none" }}>
              <RiggedActor
                id="host_01_questioning"
                doodle="host_02_confused"
                x={805}
                y={1920}
                scale={0.98}
                popFrame={664}
                frontFx="fx_question_mark"
                fxOffsetX={-155}
                fxOffsetY={-160}
              />
            </div>
          )}

          {/* Tactile Paper Sketch of Artificial Scarcity cleanly in open stone ceiling */}
          {frame >= 612 && (
            <div
              style={{
                position: "absolute",
                left: 220,
                top: 100,
                transform: `scale(${interpolate(scarcityPop, [0, 1], [0.88, 1])})`,
                opacity: interpolate(scarcityPop, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
                zIndex: 26,
              }}
            >
              <ScarcityPaperSketch
                drawStart={614}
                drawEnd={648}
                circleFrame={648}
                serifFont={playfairFont}
                monoFont={courierFont}
              />
            </div>
          )}
        </StationBackdrop>

        {/* ===================================================================== */}
        {/* STATION 3A: 1930s DIP -> AD CAMPAIGN -> 1947 TYPEWRITER (f=722..1060) */}
        {/* ===================================================================== */}
        <StationBackdrop cx={STATIONS.s3a.cx} cy={STATIONS.s3a.cy} bgFile="bg_04_ny_office.jpg" activeStart={722} activeEnd={1060}>
          {/* Copywriter Actor seated naturally behind desk edge with subtle bottom fade */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              WebkitMaskImage: "linear-gradient(to bottom, black 82%, transparent 93%)",
              maskImage: "linear-gradient(to bottom, black 82%, transparent 93%)",
              zIndex: 18,
              pointerEvents: "none",
            }}
          >
            <RiggedActor
              id={writerEureka ? "act_writer_02_eureka" : "act_writer_01_typing"}
              x={255}
              y={1730}
              scale={0.96}
              popFrame={writerEureka ? 1036 : 732}
              frontFx={writerEureka ? "fx_exclamation_mark" : undefined}
            />
          </div>

          {/* Photoreal Vintage Typewriter (halo-free base!) + Bold Readable Slogan inside Cream Paper */}
          <div
            style={{
              position: "absolute",
              left: 385,
              top: 865 + typeJiggleY,
              width: 650,
              height: 676,
              zIndex: 24,
            }}
          >
            <Img
              src={staticFile("ep03/props/prop_07_typewriter.png")}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "contain",
                filter: "drop-shadow(0 28px 46px rgba(0,0,0,0.85))",
              }}
            />
            {/* Crisp aligned text region matching cream paper sheet of prop_07_typewriter */}
            <div
              style={{
                position: "absolute",
                left: "17%",
                top: "9%",
                width: "39%",
                height: "32%",
                transform: "rotate(-3.2deg)",
                padding: "10px 8px",
                boxSizing: "border-box",
                fontFamily: courierFont,
                fontSize: 21,
                fontWeight: 700,
                lineHeight: 1.25,
                color: "#1C1917",
                letterSpacing: 0.3,
                textAlign: "center",
                wordWrap: "break-word",
              }}
            >
              <div style={{ fontSize: 13, color: "#78716C", marginBottom: 8 }}>1947 • DE BEERS</div>
              <span style={{ position: "relative", display: "inline" }}>
                {sloganHighlight > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      left: -4,
                      top: -2,
                      width: `${sloganHighlight * 104}%`,
                      height: "110%",
                      backgroundColor: "rgba(250, 204, 21, 0.72)",
                      mixBlendMode: "multiply",
                      zIndex: 0,
                    }}
                  />
                )}
                <span style={{ position: "relative", zIndex: 1 }}>
                  {typedText}
                  {typedCount < TYPEWRITER_SLOGAN.length && frame >= 950 && frame % 12 < 6 ? "|" : ""}
                </span>
              </span>
            </div>
          </div>

          {/* 1930s sales dip archival note (f=728..811) */}
          {frame < 812 && (
            <div
              style={{
                position: "absolute",
                right: 54,
                top: 145,
                opacity: clip1930Opacity,
                transform: `translateY(${interpolate(clip1930Opacity, [0, 1], [-18, 0])}px)`,
                zIndex: 28,
              }}
            >
              <TornPaperClipping width={440} rotate={3.2} pushPin>
                <div style={{ fontFamily: courierFont, fontSize: 18, color: "#991B1B", fontWeight: 700 }}>
                  ERA 1930-AN
                </div>
                <div style={{ fontFamily: playfairFont, fontSize: 34, fontWeight: 900, marginTop: 4 }}>
                  Penjualan Berlian Sempat Turun!
                </div>
              </TornPaperClipping>
            </div>
          )}

          {/* Ad campaign clipping (f=812..896) — fades out cleanly before 1947 push-in */}
          {frame >= 812 && frame < 897 && (
            <div
              style={{
                position: "absolute",
                left: 130,
                top: 135,
                transform: `scale(${interpolate(campaignPop, [0, 1], [0.88, 1])})`,
                opacity:
                  interpolate(campaignPop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }) *
                  campaignFadeOut,
                zIndex: 28,
              }}
            >
              <TornPaperClipping width={820} rotate={-1.4} pushPin>
                <div
                  style={{
                    fontFamily: courierFont,
                    fontSize: 20,
                    fontWeight: 700,
                    letterSpacing: 3,
                    color: "#78716C",
                    borderBottom: "1.5px solid #B5AA96",
                    paddingBottom: 8,
                    marginBottom: 12,
                  }}
                >
                  STRATEGI DE BEERS
                </div>
                <div
                  style={{
                    fontFamily: playfairFont,
                    fontSize: 48,
                    fontWeight: 900,
                    lineHeight: 1.12,
                    color: "#1C1917",
                  }}
                >
                  KAMPANYE{" "}
                  <span style={{ position: "relative", display: "inline-block", padding: "0 6px" }}>
                    <span
                      style={{
                        position: "absolute",
                        left: 0,
                        top: 6,
                        height: "84%",
                        width: `${highlightCampaign * 100}%`,
                        backgroundColor: "#FACC15",
                        mixBlendMode: "multiply",
                      }}
                    />
                    <span style={{ position: "relative" }}>IKLAN BESAR-BESARAN</span>
                  </span>
                </div>
              </TornPaperClipping>
            </div>
          )}
        </StationBackdrop>

        {/* ===================================================================== */}
        {/* STATION 3B: SIMBOL CINTA & WAJIB SAAT LAMARAN (f=1060..1222)          */}
        {/* ===================================================================== */}
        <StationBackdrop cx={STATIONS.s3b.cx} cy={STATIONS.s3b.cy} bgFile="bg_05_red_carpet.jpg" activeStart={1060} activeEnd={1222}>
          {/* Starlet posing on red carpet */}
          <div style={{ position: "absolute", inset: 0, zIndex: 16, pointerEvents: "none" }}>
            <RiggedActor
              id={!showProposalPhase ? "act_starlet_01_ring" : "act_starlet_02_waving"}
              x={showProposalPhase ? 310 : 340}
              y={showProposalPhase ? 1870 : 1860}
              scale={showProposalPhase ? 0.98 : 1.04}
              popFrame={1068}
            />
          </div>

          {/* Phase 3B.1 (f=1060..1141): Promoted as Symbol of Love + Press Camera */}
          {!showProposalPhase && (
            <>
              <Img
                src={staticFile("ep03/props/prop_08_press_camera.png")}
                style={{
                  position: "absolute",
                  right: 20,
                  bottom: 110,
                  width: 440,
                  transform: `rotate(${-6 + Math.sin(frame * 0.2) * 2}deg)`,
                  filter: "drop-shadow(0 28px 46px rgba(0,0,0,0.88))",
                  zIndex: 26,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 160,
                  top: 140,
                  transform: `scale(${interpolate(promoLovePop, [0, 1], [0.86, 1])})`,
                  opacity: interpolate(promoLovePop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                  zIndex: 24,
                }}
              >
                <TornPaperClipping width={760} rotate={-1.8} pushPin>
                  <div
                    style={{
                      fontFamily: courierFont,
                      fontSize: 20,
                      fontWeight: 700,
                      letterSpacing: 3,
                      color: "#991B1B",
                      borderBottom: "1.5px solid #B5AA96",
                      paddingBottom: 8,
                      marginBottom: 12,
                    }}
                  >
                    PROMOSI DE BEERS
                  </div>
                  <div
                    style={{
                      fontFamily: playfairFont,
                      fontSize: 52,
                      fontWeight: 900,
                      lineHeight: 1.12,
                      color: "#1C1917",
                    }}
                  >
                    <span style={{ position: "relative", display: "inline-block", padding: "0 6px" }}>
                      <span
                        style={{
                          position: "absolute",
                          left: 0,
                          top: 6,
                          height: "84%",
                          width: `${highlightLove * 100}%`,
                          backgroundColor: "#FACC15",
                          mixBlendMode: "multiply",
                        }}
                      />
                      <span style={{ position: "relative" }}>SIMBOL CINTA</span>
                    </span>{" "}
                    ABADI
                  </div>
                </TornPaperClipping>
              </div>
            </>
          )}

          {/* Phase 3B.2 (f=1142..1222): Must-Have in a Proposal + Gleaming Ring Box + Host */}
          {showProposalPhase && (
            <>
              <div
                style={{
                  position: "absolute",
                  left: 130,
                  top: 120,
                  transform: `scale(${interpolate(proposalCardPop, [0, 1], [0.88, 1])})`,
                  opacity: interpolate(proposalCardPop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                  zIndex: 28,
                }}
              >
                <TornPaperClipping width={820} rotate={-1.2} pushPin>
                  <div
                    style={{
                      fontFamily: courierFont,
                      fontSize: 20,
                      fontWeight: 700,
                      letterSpacing: 3,
                      color: "#78716C",
                      borderBottom: "1.5px solid #B5AA96",
                      paddingBottom: 8,
                      marginBottom: 12,
                    }}
                  >
                    TRADISI BARU • LAMARAN
                  </div>
                  <div
                    style={{
                      fontFamily: playfairFont,
                      fontSize: 50,
                      fontWeight: 900,
                      lineHeight: 1.12,
                      color: "#1C1917",
                    }}
                  >
                    <span style={{ position: "relative", display: "inline-block", padding: "0 6px" }}>
                      <span
                        style={{
                          position: "absolute",
                          left: 0,
                          top: 6,
                          height: "84%",
                          width: `${highlightProposal * 100}%`,
                          backgroundColor: "#FACC15",
                          mixBlendMode: "multiply",
                        }}
                      />
                      <span style={{ position: "relative" }}>WAJIB ADA SAAT LAMARAN</span>
                    </span>
                  </div>
                </TornPaperClipping>
              </div>

              {/* Gleaming Diamond Ring Box bridging directly into Japan proposal */}
              {frame >= 1150 && (
                <Img
                  src={staticFile("ep03/props/prop_01_ring_box.png")}
                  style={{
                    position: "absolute",
                    left: 385,
                    top: 470 + Math.sin(frame * 0.16) * 8,
                    width: 310,
                    transform: `scale(${interpolate(ring3bPop, [0, 1], [0.55, 1])})`,
                    opacity: interpolate(ring3bPop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                    filter: "drop-shadow(0 24px 40px rgba(250,204,21,0.42))",
                    zIndex: 22,
                  }}
                />
              )}

              <div style={{ position: "absolute", inset: 0, zIndex: 26, pointerEvents: "none" }}>
                <RiggedActor
                  id="host_04_hoodie"
                  x={765}
                  y={1920}
                  scale={1.06}
                  popFrame={1146}
                />
              </div>
            </>
          )}
        </StationBackdrop>

        {/* ===================================================================== */}
        {/* STATION 4: JEPANG — SEDIKIT -> POPULER + TOKYO PROPOSAL (f=1222..1442)*/}
        {/* ===================================================================== */}
        <StationBackdrop cx={STATIONS.s4.cx} cy={STATIONS.s4.cy} bgFile="bg_06_tokyo_avenue.jpg" activeStart={1222} activeEnd={1442}>
          {/* Single Archival Torn-Paper Map Clipping matched to VO */}
          <div style={{ position: "absolute", left: 130, top: 120, zIndex: 22 }}>
            <VintageJapanMapClipping
              explosionStart={1340}
              serifFont={playfairFont}
              monoFont={courierFont}
              headerText="ARSIP EKSPANSI • JEPANG"
              arcLabel="IKLAN"
              beforeTag="AWALNYA"
              beforeValue="SEDIKIT"
              afterTag="SETELAH IKLAN"
              afterValue="POPULER!"
              afterSubtitle="Tradisi cincin berlian meluas"
            />
          </div>

          {/* Staggered Tokyo Proposal synced with Camera Tilt-Down (f=1358..1442) */}
          {frame >= 1358 && (
            <RiggedActor
              id="act_japan_groom"
              x={295 - interpolate(groomSlide, [0, 1], [260, 0])}
              y={1905}
              scale={0.80}
              popFrame={1358}
            />
          )}
          {frame >= 1378 && (
            <Img
              src={staticFile("ep03/props/prop_01_ring_box.png")}
              style={{
                position: "absolute",
                left: 445,
                top: 1265 + Math.sin(frame * 0.16) * 8,
                width: 195,
                transform: `scale(${interpolate(jpRingPop, [0, 1], [0.4, 1])})`,
                opacity: interpolate(jpRingPop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.85))",
                zIndex: 26,
              }}
            />
          )}
          {frame >= 1398 && (
            <RiggedActor
              id="act_japan_bride"
              x={785 + interpolate(brideSlide, [0, 1], [260, 0])}
              y={1905}
              scale={0.80}
              popFrame={1398}
            />
          )}
        </StationBackdrop>

        {/* ===================================================================== */}
        {/* STATION 5: LAB-GROWN, VOA PROOF, REFLECTION & 3-CHOICE CTA (1442..2115)*/}
        {/* ===================================================================== */}
        <StationBackdrop cx={STATIONS.s5.cx} cy={STATIONS.s5.cy} bgFile="bg_07_lab_bench.jpg" activeStart={1442} activeEnd={2115}>
          {!showReflection && !showFinaleChoices ? (
            /* Sub-beat 5A (f=1442..1731): Competitor Rip -> Lab-Grown Props -> Chemistry Same -> VOA Proof */
            <>
              {/* Torn Newspaper Headline ripping cleanly in half at f=1474 */}
              <div style={{ position: "absolute", left: 200, top: 240, zIndex: 34 }}>
                <TornMonopolySplit
                  shatterFrame={1474}
                  serifFont={playfairFont}
                  monoFont={courierFont}
                  kicker="SAINGAN BARU"
                  title="BERLIAN TAMBANG"
                />
              </div>

              {/* Phase 5A.2 (f=1620..1674): Chemistry Same Clipping (NO Russia/Canada text!) */}
              {frame >= 1620 && frame < 1675 && (
                <div
                  style={{
                    position: "absolute",
                    left: 150,
                    top: 125,
                    transform: `scale(${interpolate(chemCardPop, [0, 1], [0.88, 1])})`,
                    opacity: interpolate(chemCardPop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                    zIndex: 24,
                  }}
                >
                  <TornPaperClipping width={780} rotate={-1.0} pushPin>
                    <div
                      style={{
                        fontFamily: courierFont,
                        fontSize: 19,
                        fontWeight: 700,
                        letterSpacing: 2.5,
                        color: "#78716C",
                        borderBottom: "1.5px solid #B5AA96",
                        paddingBottom: 8,
                        marginBottom: 12,
                      }}
                    >
                      LAB-GROWN DIAMOND
                    </div>
                    <div
                      style={{
                        fontFamily: playfairFont,
                        fontSize: 44,
                        fontWeight: 900,
                        color: "#1C1917",
                        lineHeight: 1.14,
                      }}
                    >
                      BENTUK &amp;{" "}
                      <span style={{ position: "relative", display: "inline-block", padding: "0 6px" }}>
                        <span
                          style={{
                            position: "absolute",
                            left: 0,
                            top: 6,
                            height: "84%",
                            width: `${highlightIdentik * 100}%`,
                            backgroundColor: "#FACC15",
                            mixBlendMode: "multiply",
                          }}
                        />
                        <span style={{ position: "relative" }}>STRUKTUR KIMIA SAMA</span>
                      </span>
                    </div>
                  </TornPaperClipping>
                </div>
              )}

              {/* Phase 5A.3 (f=1675..1731): Real VOA Indonesia Proof ("De Beers Pangkas Harga Berlian") */}
              {frame >= 1675 && (
                <div style={{ position: "absolute", left: 165, top: 82, zIndex: 26 }}>
                  <NewsClippingCard
                    src={staticFile("ep03/news/news_04_voa_pangkas.png")}
                    width={750}
                    rotate={1.2}
                    popFrame={1675}
                    monoFont={courierFont}
                    sourceCaption="SUMBER: VOA INDONESIA • EKONOMI"
                    highlights={[
                      { left: "24%", top: "27.5%", width: "56%", height: "6.5%", startFrame: 1686, endFrame: 1716 },
                    ]}
                  />
                </div>
              )}

              {/* Photoreal Plasma Chamber (halo-free!) enters at f=1518, clears Scientist shoulder cleanly */}
              {frame >= 1518 && frame < 1675 && (
                <div
                  style={{
                    position: "absolute",
                    left: 60,
                    top: 455 + Math.sin(frame * 0.14) * 10,
                    transform: `scale(${interpolate(plasmaPop, [0, 1], [0.7, 1])})`,
                    opacity: interpolate(plasmaPop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    zIndex: 20,
                  }}
                >
                  <Img
                    src={staticFile("ep03/props/prop_09_plasma_chamber.png")}
                    style={{
                      width: 245,
                      filter: "drop-shadow(0 18px 34px rgba(56,189,248,0.55))",
                    }}
                  />
                  <TapeLabel
                    text="LAB-GROWN"
                    rotate={-2}
                    fontFamily={courierFont}
                    style={{ marginTop: 8 }}
                  />
                </div>
              )}

              {/* Photoreal Macro Diamond enters at f=1558, hides cleanly before VOA card */}
              {frame >= 1558 && frame < 1675 && (
                <div
                  style={{
                    position: "absolute",
                    right: 65,
                    top: 525 + Math.cos(frame * 0.14) * 10,
                    transform: `scale(${interpolate(macroLabPop, [0, 1], [0.7, 1])})`,
                    opacity: interpolate(macroLabPop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    zIndex: 20,
                  }}
                >
                  <Img
                    src={staticFile("ep03/props/prop_02_diamond_macro.png")}
                    style={{
                      width: 280,
                      filter: "drop-shadow(0 20px 35px rgba(0,0,0,0.65))",
                    }}
                  />
                  <TapeLabel
                    text="BUATAN LAB"
                    rotate={2}
                    fontFamily={courierFont}
                    style={{ marginTop: 8 }}
                  />
                </div>
              )}

              {/* Scientist Actor enters cleanly after tear at f=1506 */}
              {frame >= 1506 && (
                <RiggedActor
                  id={frame < 1622 ? "act_scientist_01_tweezers" : "act_scientist_02_presenting"}
                  x={540}
                  y={1920}
                  scale={1.06}
                  popFrame={1506}
                />
              )}
            </>
          ) : showReflection ? (
            /* Sub-beat 5B.1 (f=1732..1931): Reflection — "Mengira mahal karena langka" -> "Strategi marketing berperan besar" */
            <>
              {frame < 1818 ? (
                <div
                  style={{
                    position: "absolute",
                    left: 150,
                    top: 145,
                    transform: `scale(${interpolate(reflectMythPop, [0, 1], [0.88, 1])})`,
                    opacity: interpolate(reflectMythPop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                    zIndex: 24,
                  }}
                >
                  <TornPaperClipping width={780} rotate={-1.3} pushPin>
                    <div
                      style={{
                        fontFamily: courierFont,
                        fontSize: 20,
                        fontWeight: 700,
                        letterSpacing: 3,
                        color: "#78716C",
                        borderBottom: "1.5px solid #B5AA96",
                        paddingBottom: 8,
                        marginBottom: 12,
                      }}
                    >
                      ANGGAPAN UMUM
                    </div>
                    <div
                      style={{
                        fontFamily: playfairFont,
                        fontSize: 52,
                        fontWeight: 900,
                        color: "#1C1917",
                        lineHeight: 1.12,
                      }}
                    >
                      MAHAL KARENA LANGKA?
                    </div>
                  </TornPaperClipping>
                </div>
              ) : (
                <div
                  style={{
                    position: "absolute",
                    left: 140,
                    top: 140,
                    transform: `scale(${interpolate(reflectMarketingPop, [0, 1], [0.88, 1])})`,
                    opacity: interpolate(reflectMarketingPop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                    zIndex: 24,
                  }}
                >
                  <TornPaperClipping width={800} rotate={1.2} pushPin>
                    <div
                      style={{
                        fontFamily: courierFont,
                        fontSize: 20,
                        fontWeight: 700,
                        letterSpacing: 3,
                        color: "#991B1B",
                        borderBottom: "1.5px solid #B5AA96",
                        paddingBottom: 8,
                        marginBottom: 12,
                      }}
                    >
                      DI BALIK HARGA BERLIAN
                    </div>
                    <div
                      style={{
                        fontFamily: playfairFont,
                        fontSize: 48,
                        fontWeight: 900,
                        color: "#1C1917",
                        lineHeight: 1.14,
                      }}
                    >
                      <span style={{ position: "relative", display: "inline-block", padding: "0 6px" }}>
                        <span
                          style={{
                            position: "absolute",
                            left: 0,
                            top: 6,
                            height: "84%",
                            width: `${highlightMarketing * 100}%`,
                            backgroundColor: "#FACC15",
                            mixBlendMode: "multiply",
                          }}
                        />
                        <span style={{ position: "relative" }}>STRATEGI MARKETING</span>
                      </span>{" "}
                      BERPERAN BESAR
                    </div>
                  </TornPaperClipping>
                </div>
              )}

              {/* Floating Macro Diamond cleanly positioned between card and Host */}
              <Img
                src={staticFile("ep03/props/prop_02_diamond_macro.png")}
                style={{
                  position: "absolute",
                  left: 380,
                  top: 530 + Math.sin(frame * 0.14) * 10,
                  width: 320,
                  filter: "drop-shadow(0 24px 38px rgba(0,0,0,0.75))",
                  zIndex: 20,
                }}
              />

              {/* Host: open palms ("selama ini kita mengira...") -> pointing up ("strategi marketing berperan besar") */}
              {frame < 1818 ? (
                <RiggedActor
                  id="host_05_open_palms"
                  x={540}
                  y={1920}
                  scale={1.08}
                  popFrame={1735}
                />
              ) : (
                <RiggedActor
                  id="host_03_pointing"
                  doodle="host_03_surprised"
                  x={540}
                  y={1920}
                  scale={1.08}
                  popFrame={1818}
                  frontFx="fx_exclamation_mark"
                  fxOffsetX={165}
                  fxOffsetY={-160}
                />
              )}
            </>
          ) : (
            /* Sub-beat 5B.2 (f=1932..2115): Word-Synced Boxless 3-Prop Arc + Host Shrugging */
            <>
              {/* Option 1 (Left): Berlian Tambang — pops on "berlian tambang" (f=1982) */}
              {frame >= 1982 && (
                <div
                  style={{
                    position: "absolute",
                    left: 55,
                    top: 475 + Math.sin(frame * 0.14) * 8,
                    width: 310,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    transform: `scale(${interpolate(opt1Pop, [0, 1], [0.72, 1]) * pulseOpt1})`,
                    opacity: interpolate(opt1Pop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                    zIndex: 24,
                  }}
                >
                  <Img
                    src={staticFile("ep03/props/prop_04_uncut_heap.png")}
                    style={{
                      width: 310,
                      filter: "drop-shadow(0 22px 32px rgba(0,0,0,0.72))",
                    }}
                  />
                  <TapeLabel
                    text="TAMBANG"
                    rotate={-2.5}
                    fontFamily={courierFont}
                    style={{ marginTop: 10 }}
                  />
                </div>
              )}

              {/* Option 2 (Center-Top): Lab-Grown — pops on "berlian lab-grown" (f=2013) */}
              {frame >= 2013 && (
                <div
                  style={{
                    position: "absolute",
                    left: 415,
                    top: 235 + Math.sin(frame * 0.14 + 2) * 8,
                    width: 250,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    transform: `scale(${interpolate(opt2Pop, [0, 1], [0.72, 1]) * pulseOpt2})`,
                    opacity: interpolate(opt2Pop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                    zIndex: 24,
                  }}
                >
                  <Img
                    src={staticFile("ep03/props/prop_09_plasma_chamber.png")}
                    style={{
                      width: 220,
                      filter: "drop-shadow(0 20px 34px rgba(56,189,248,0.45))",
                    }}
                  />
                  <TapeLabel
                    text="LAB-GROWN"
                    rotate={1.5}
                    fontFamily={courierFont}
                    style={{ marginTop: 8 }}
                  />
                </div>
              )}

              {/* Option 3 (Right): Emas Batangan — pops on "emas batangan" (f=2056) */}
              {frame >= 2056 && (
                <div
                  style={{
                    position: "absolute",
                    right: 55,
                    top: 465 + Math.sin(frame * 0.14 + 4) * 8,
                    width: 305,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    transform: `scale(${interpolate(opt3Pop, [0, 1], [0.72, 1]) * pulseOpt3})`,
                    opacity: interpolate(opt3Pop, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
                    zIndex: 24,
                  }}
                >
                  <Img
                    src={staticFile("ep03/props/prop_10_gold_bar.png")}
                    style={{
                      width: 305,
                      filter: "drop-shadow(0 22px 32px rgba(250,204,21,0.35))",
                    }}
                  />
                  <TapeLabel
                    text="EMAS"
                    rotate={2.5}
                    fontFamily={courierFont}
                    style={{ marginTop: 10 }}
                  />
                </div>
              )}

              {/* Host Shrugging Asking the Audience ("Kalau kamu sendiri...") */}
              <RiggedActor
                id="host_06_shrugging"
                x={540}
                y={1920}
                scale={1.10}
                popFrame={1934}
                frontFx="fx_question_mark"
                fxOffsetX={175}
                fxOffsetY={-165}
              />
            </>
          )}
        </StationBackdrop>
      </CameraRig>

      {/* ================= CINEMATIC SCREEN-SPACE OVERLAYS ================= */}
      {/* Hollywood Paparazzi Flash */}
      {flashOp > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFFFFF",
            opacity: flashOp,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Subtle Editorial Film Grain Tile */}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("ep03/bg/film_grain_tile.png")})`,
          backgroundRepeat: "repeat",
          opacity: 0.14,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />

      {/* Subtle Cinematic Vignette */}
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
