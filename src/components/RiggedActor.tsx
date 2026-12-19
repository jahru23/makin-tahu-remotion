import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EP03_ANCHORS, Ep03HumanId } from "../data/ep03Anchors";

export type CustomDoodleId =
  | "host_01_neutral"
  | "host_02_confused"
  | "host_03_surprised"
  | "host_04_shocked"
  | "host_07_happy"
  | "host_08_blissful"
  | "host_09_smug"
  | "male_front_01_neutral"
  | "male_front_02_confused"
  | "male_front_04_shocked"
  | "woman_front_01_neutral_glasses"
  | "woman_front_07_happy_glasses"
  | "woman_front_03_surprised"
  | "woman_front_07_happy_glam"
  | "woman_front_08_blissful"
  | "male_3q_right_07_happy"
  | "male_3q_left_07_happy"
  | "male_3q_left_06_suspicious"
  | "woman_3q_right_01_focused"
  | "tycoon_3q_right_06_smug"
  | "tycoon_front_07_smug"
  | "miner_3q_right_09_tired"
  | "miner_3q_right_06_grit"
  | "miner_3q_right_04_shocked";

export type FxSticker =
  | "fx_shock_rays"
  | "fx_sweat_drops"
  | "fx_exclamation_mark"
  | "fx_anger_vein"
  | "fx_pop_burst"
  | "fx_question_mark"
  | "fx_sound_waves";

type RiggedActorProps = {
  readonly id: Ep03HumanId;
  readonly doodle?: CustomDoodleId;
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly flipX?: boolean;
  readonly rotate?: number;
  readonly opacity?: number;
  readonly bobAmp?: number;
  readonly bobFreq?: number;
  readonly popFrame?: number;
  readonly behindFx?: FxSticker;
  readonly frontFx?: FxSticker;
  readonly fxOffsetX?: number;
  readonly fxOffsetY?: number;
  readonly headTilt?: number;
  readonly squashX?: number;
  readonly squashY?: number;
};

export const RiggedActor: React.FC<RiggedActorProps> = ({
  id,
  doodle,
  x,
  y,
  scale = 1,
  flipX = false,
  rotate = 0,
  opacity = 1,
  bobAmp = 2.0,
  bobFreq = 0.16,
  popFrame = -999,
  behindFx,
  frontFx,
  fxOffsetX = 165,
  fxOffsetY = -170,
  headTilt = 0,
  squashX = 1,
  squashY = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const anchor = EP03_ANCHORS[id];

  const popScale =
    popFrame > -900
      ? interpolate(
          spring({
            frame: Math.max(0, frame - popFrame),
            fps,
            config: { damping: 12, stiffness: 210, mass: 0.7 },
          }),
          [0, 1],
          [0.86, 1],
        )
      : 1;

  // Keep body+head moving together (tiny 1.2deg micro-nod only) so real face never slips out!
  const bodyBobY = Math.sin(frame * bobFreq + x * 0.01) * bobAmp;
  const headNod = Math.sin(frame * (bobFreq * 1.15) + x * 0.01) * 1.1;
  const dirSub = anchor.folder === "host" ? "host" : "actors";

  const bodySrc = staticFile(`ep03/${dirSub}/${id}.png`);
  const hatSrc = anchor.hasHat ? staticFile(`ep03/${dirSub}/${id}_hat.png`) : null;
  const doodleName = doodle ?? anchor.defaultDoodle;
  const headSrc = staticFile(`ep03/doodle/ep03_custom/${doodleName}.png`);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + bodyBobY,
        width: anchor.width,
        height: anchor.height,
        transformOrigin: `${anchor.width / 2}px ${anchor.footY}px`,
        transform: `translate(${-anchor.width / 2}px, ${-anchor.footY}px) scale(${
          scale * popScale * squashX * (flipX ? -1 : 1)
        }, ${scale * popScale * squashY}) rotate(${rotate}deg)`,
        opacity,
        pointerEvents: "none",
      }}
    >
      {/* Layer 1: 100% Untouched Photoreal Body Cutout */}
      <Img
        src={bodySrc}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: anchor.width,
          height: anchor.height,
        }}
      />

      {/* Layer 2: Behind-head FX sticker (e.g., shock rays / pop burst) */}
      {behindFx && (
        <Img
          src={staticFile(`ep03/fx/${behindFx}.png`)}
          style={{
            position: "absolute",
            left: anchor.headCx - 220,
            top: anchor.headCy - 220,
            width: 440,
            height: 440,
            transform: `rotate(${Math.sin(frame * 0.25) * 6}deg) scale(${
              0.92 + 0.08 * Math.sin(frame * 0.35)
            })`,
            opacity: 0.94,
          }}
        />
      )}

      {/* Layer 3: Bespoke FigCraft 3/4 or Face-Only Doodle covering 100% of face */}
      <Img
        src={headSrc}
        style={{
          position: "absolute",
          left: anchor.headCx - anchor.headW / 2,
          top: anchor.headCy - anchor.headH / 2,
          width: anchor.headW,
          height: anchor.headH,
          transform: `rotate(${anchor.headRot + headTilt + headNod}deg)`,
          filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.32))",
        }}
      />

      {/* Layer 4: Additive Hat Brim Overlay cleanly ON TOP of Doodle forehead (Miners) */}
      {hatSrc && (
        <Img
          src={hatSrc}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: anchor.width,
            height: anchor.height,
          }}
        />
      )}

      {/* Layer 5: Foreground FX sticker (? ! sweat anger) */}
      {frontFx && (
        <Img
          src={staticFile(`ep03/fx/${frontFx}.png`)}
          style={{
            position: "absolute",
            left: anchor.headCx + fxOffsetX - 90,
            top: anchor.headCy + fxOffsetY - 90,
            width: 180,
            height: 180,
            transform: `rotate(${Math.sin(frame * 0.3) * 8}deg)`,
          }}
        />
      )}
    </div>
  );
};
