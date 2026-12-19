import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type HumanAnchor = {
  readonly group: string;
  readonly folder: "host" | "actors";
  readonly width: number;
  readonly height: number;
  readonly footY: number;
  readonly headCx: number;
  readonly headCy: number;
  readonly headW: number;
  readonly headH: number;
  readonly headRot: number;
  readonly defaultDoodle: string;
  readonly hasHat: boolean;
};

export type FxSticker =
  | "fx_shock_rays"
  | "fx_sweat_drops"
  | "fx_exclamation_mark"
  | "fx_anger_vein"
  | "fx_pop_burst"
  | "fx_question_mark"
  | "fx_sound_waves";

export type RiggedActorEp04Props<TAnchors extends Record<string, HumanAnchor>> = {
  readonly anchors: TAnchors;
  readonly assetPrefix: string; // "ep04" (full 4x render) or "ep04prev" (2x preview)
  readonly doodleSubdir?: string;
  readonly id: keyof TAnchors & string;
  readonly doodle?: string;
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

export function RiggedActorEp04<TAnchors extends Record<string, HumanAnchor>>({
  anchors,
  assetPrefix,
  doodleSubdir = "doodle/custom",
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
}: RiggedActorEp04Props<TAnchors>): React.ReactElement {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const anchor = anchors[id];

  const popSpringValue =
    popFrame > -900
      ? spring({
          frame: Math.max(0, frame - popFrame),
          fps,
          config: { damping: 12, stiffness: 210, mass: 0.7 },
        })
      : 1;
  const popScale = popFrame > -900 ? interpolate(popSpringValue, [0, 1], [0.86, 1]) : 1;
  // Ep04 fix vs template: actors must be fully invisible before popFrame
  // (template only shrinks to 0.86 and would show the actor from frame 0).
  const popOpacity =
    popFrame > -900
      ? interpolate(popSpringValue, [0, 0.35], [0, 1], { extrapolateRight: "clamp" })
      : 1;

  // Keep body + Doodle face moving together (<= 1.1deg micro-nod) so real facial edges never slip out
  const bodyBobY = Math.sin(frame * bobFreq + x * 0.01) * bobAmp;
  const headNod = Math.sin(frame * (bobFreq * 1.15) + x * 0.01) * 1.1;
  const dirSub = anchor.folder === "host" ? "host" : "actors";

  const bodySrc = staticFile(`${assetPrefix}/${dirSub}/${id}.png`);
  const hatSrc = anchor.hasHat ? staticFile(`${assetPrefix}/${dirSub}/${id}_hat.png`) : null;
  const doodleName = doodle ?? anchor.defaultDoodle;
  const headSrc = staticFile(`${assetPrefix}/${doodleSubdir}/${doodleName}.png`);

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
        opacity: opacity * popOpacity,
        pointerEvents: "none",
      }}
    >
      {/* Layer 1: 100% Untouched Photoreal Body Cutout (ZERO face erasing) */}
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

      {/* Layer 2: Behind-head FX sticker (e.g. fx_shock_rays) */}
      {behindFx && (
        <Img
          src={staticFile(`${assetPrefix}/fx/${behindFx}.png`)}
          style={{
            position: "absolute",
            left: anchor.headCx - 220 * (anchor.width / 720),
            top: anchor.headCy - 220 * (anchor.width / 720),
            width: 440 * (anchor.width / 720),
            height: 440 * (anchor.width / 720),
            transform: `rotate(${Math.sin(frame * 0.25) * 6}deg) scale(${
              0.92 + 0.08 * Math.sin(frame * 0.35)
            })`,
            opacity: 0.94,
          }}
        />
      )}

      {/* Layer 3: Bespoke FigCraft Face-Only / 3-4 Doodle covering 100% of face */}
      <Img
        src={headSrc}
        style={{
          position: "absolute",
          left: anchor.headCx - anchor.headW / 2,
          top: anchor.headCy - anchor.headH / 2,
          width: anchor.headW,
          height: anchor.headH,
          transform: `rotate(${anchor.headRot + headTilt + headNod}deg)`,
          filter: `drop-shadow(0 ${6 * (anchor.width / 720)}px ${12 * (anchor.width / 720)}px rgba(0,0,0,0.32))`,
        }}
      />

      {/* Layer 4: Additive Hat Brim Overlay cleanly ON TOP of Doodle forehead */}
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
          src={staticFile(`${assetPrefix}/fx/${frontFx}.png`)}
          style={{
            position: "absolute",
            left: anchor.headCx + (fxOffsetX - 90) * (anchor.width / 720),
            top: anchor.headCy + (fxOffsetY - 90) * (anchor.width / 720),
            width: 180 * (anchor.width / 720),
            height: 180 * (anchor.width / 720),
            transform: `rotate(${Math.sin(frame * 0.3) * 8}deg)`,
          }}
        />
      )}
    </div>
  );
}
