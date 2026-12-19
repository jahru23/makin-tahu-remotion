import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type FarmerPose = "up" | "mid" | "down";
export type FarmerExpression = "tired" | "surprised" | "shocked";

type PoseAnchor = {
  readonly headCx: number;
  readonly headCy: number;
  readonly headScale: number;
  readonly headRot: number;
};

const POSE_ANCHORS: Record<FarmerPose, PoseAnchor> = {
  down: { headCx: 833, headCy: 608, headScale: 0.365, headRot: 11.0 },
  mid: { headCx: 817, headCy: 598, headScale: 0.36, headRot: 10.0 },
  up: { headCx: 768, headCy: 640, headScale: 0.335, headRot: 5.0 },
};

const HEAD_FILES: Record<FarmerExpression, string> = {
  tired: "demo-v3/doodle/kakek_side_tired.png",
  surprised: "demo-v3/doodle/kakek_side_surprised.png",
  shocked: "demo-v3/doodle/kakek_side_shocked.png",
};

type FarmerActorProps = {
  readonly pose: FarmerPose;
  readonly expression: FarmerExpression;
  readonly scale?: number;
  readonly left: number;
  readonly top: number;
  readonly impactFrames?: readonly number[];
  readonly shockStartFrame?: number;
  readonly showSweat?: boolean;
};

export const FarmerActor: React.FC<FarmerActorProps> = ({
  pose,
  expression,
  scale = 0.875,
  left,
  top,
  impactFrames = [],
  shockStartFrame = 9999,
  showSweat = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const anchor = POSE_ANCHORS[pose];
  const headPx = 1024 * anchor.headScale;

  // Squash & stretch impulse on hoe impact
  let squashY = 1;
  let stretchX = 1;
  for (const imp of impactFrames) {
    const dt = frame - imp;
    if (dt >= 0 && dt <= 10) {
      const k = Math.sin((dt / 10) * Math.PI);
      squashY = 1 - 0.04 * k;
      stretchX = 1 + 0.03 * k;
    }
  }

  // Head subtle anticipation bob + shock spring pop
  const idleBobY = Math.sin(frame * 0.28) * 3;
  const shockElapsed = frame - shockStartFrame;
  const shockPop =
    shockElapsed >= 0
      ? spring({
          frame: shockElapsed,
          fps,
          config: { damping: 10, stiffness: 220, mass: 0.7 },
        })
      : 0;
  const headPopScale = shockElapsed >= 0 ? interpolate(shockPop, [0, 1], [1.22, 1.06]) : 1;

  const mudDroplets = [
    { angle: -135, dist: 145, size: 18 },
    { angle: -105, dist: 185, size: 24 },
    { angle: -72, dist: 165, size: 16 },
    { angle: -42, dist: 130, size: 20 },
    { angle: -155, dist: 110, size: 14 },
  ];

  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: 1280,
        height: 2100,
        transformOrigin: "560px 1980px",
        transform: `scale(${scale * stretchX}, ${scale * squashY})`,
      }}
    >
      {/* Layer 1: Aligned cutout farmer body + hoe */}
      <Img
        src={staticFile(`demo-v3/images/farmer_${pose}.png`)}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1280,
          height: 2100,
        }}
      />

      {/* Layer 2: FX shock rays behind Doodle head when shocked */}
      {shockElapsed >= 0 && (
        <Img
          src={staticFile("demo-v3/fx/fx_shock_rays.png")}
          style={{
            position: "absolute",
            left: anchor.headCx - 290,
            top: anchor.headCy - 310,
            width: 580,
            height: 580,
            transform: `scale(${interpolate(shockPop, [0, 1], [0.3, 1.12])}) rotate(${Math.sin(frame * 0.4) * 4}deg)`,
            opacity: interpolate(shockElapsed, [0, 4], [0, 0.95], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        />
      )}

      {/* Layer 3: Locked Doodle Pack v2.1 side-right head covering original face */}
      <Img
        src={staticFile(HEAD_FILES[expression])}
        style={{
          position: "absolute",
          left: anchor.headCx - headPx / 2,
          top: anchor.headCy - headPx / 2 + idleBobY,
          width: headPx,
          height: headPx,
          transform: `rotate(${anchor.headRot}deg) scale(${headPopScale})`,
          filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.35))",
        }}
      />

      {/* Layer 4: Photoreal straw hat cleanly layered ON TOP of Doodle head */}
      <Img
        src={staticFile(`demo-v3/images/farmer_${pose}_hat.png`)}
        style={{
          position: "absolute",
          left: 0,
          top: idleBobY * 0.6,
          width: 1280,
          height: 2100,
        }}
      />

      {/* Layer 5: Sweat drops when working */}
      {showSweat && (
        <Img
          src={staticFile("demo-v3/fx/fx_sweat_drops.png")}
          style={{
            position: "absolute",
            left: anchor.headCx - 245,
            top: anchor.headCy - 170 + Math.sin(frame * 0.35) * 10,
            width: 165,
            height: 165,
            transform: "rotate(-18deg)",
          }}
        />
      )}

      {/* Layer 6: Exclamation mark burst on shock */}
      {shockElapsed >= 2 && (
        <Img
          src={staticFile("demo-v3/fx/fx_exclamation_mark.png")}
          style={{
            position: "absolute",
            left: anchor.headCx + 135,
            top: anchor.headCy - 300,
            width: 210,
            height: 210,
            transform: `scale(${interpolate(shockPop, [0, 1], [0.2, 1.05])}) rotate(12deg)`,
          }}
        />
      )}

      {/* Layer 7: Mud splash particles at hoe impact point */}
      {impactFrames.map((imp) => {
        const dt = frame - imp;
        if (dt < 0 || dt > 16) return null;
        const t = dt / 16;
        return (
          <React.Fragment key={imp}>
            {mudDroplets.map((d, i) => {
              const rad = (d.angle * Math.PI) / 180;
              const px = 1045 + Math.cos(rad) * d.dist * t;
              const py = 1765 + Math.sin(rad) * d.dist * t + 110 * t * t;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: px - d.size / 2,
                    top: py - d.size / 2,
                    width: d.size,
                    height: d.size * 0.8,
                    borderRadius: "50%",
                    backgroundColor: i % 2 === 0 ? "#4E3422" : "#2D1E13",
                    opacity: 1 - t * t,
                    transform: `rotate(${d.angle + dt * 12}deg)`,
                  }}
                />
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};
