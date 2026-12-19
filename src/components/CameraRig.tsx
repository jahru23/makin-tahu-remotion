import React from "react";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type CameraKeyframe = {
  readonly frame: number;
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
  readonly rotate: number;
  readonly easing?: (t: number) => number;
};

export type CameraShake = {
  readonly frame: number;
  readonly duration: number;
  readonly intensity: number;
};

export type CameraState = {
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
  readonly rotate: number;
};

export const evaluateCameraAt = (
  frame: number,
  keyframes: readonly CameraKeyframe[],
  shakes: readonly CameraShake[],
): CameraState => {
  if (keyframes.length === 0) {
    return { x: 540, y: 960, zoom: 1, rotate: 0 };
  }

  let base: CameraState;
  if (frame <= keyframes[0].frame) {
    const k = keyframes[0];
    base = { x: k.x, y: k.y, zoom: k.zoom, rotate: k.rotate };
  } else if (frame >= keyframes[keyframes.length - 1].frame) {
    const k = keyframes[keyframes.length - 1];
    base = { x: k.x, y: k.y, zoom: k.zoom, rotate: k.rotate };
  } else {
    let idx = 0;
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (frame >= keyframes[i].frame && frame <= keyframes[i + 1].frame) {
        idx = i;
        break;
      }
    }
    const a = keyframes[idx];
    const b = keyframes[idx + 1];
    const rawT = (frame - a.frame) / Math.max(1e-6, b.frame - a.frame);
    const easeFn = b.easing ?? Easing.inOut(Easing.cubic);
    const t = easeFn(Math.min(1, Math.max(0, rawT)));

    base = {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      zoom: a.zoom + (b.zoom - a.zoom) * t,
      rotate: a.rotate + (b.rotate - a.rotate) * t,
    };
  }

  // Deterministic decaying trauma shake on ground impacts / slam transitions
  let shakeX = 0;
  let shakeY = 0;
  let shakeRot = 0;
  for (const s of shakes) {
    const dt = frame - s.frame;
    if (dt >= 0 && dt < s.duration) {
      const decay = 1 - dt / s.duration;
      const amp = s.intensity * decay * decay;
      shakeX += Math.sin(dt * 2.9) * amp * 0.7;
      shakeY += Math.cos(dt * 3.7) * amp;
      shakeRot += Math.sin(dt * 4.3) * (amp * 0.08);
    }
  }

  return {
    x: base.x + shakeX,
    y: base.y + shakeY,
    zoom: base.zoom,
    rotate: base.rotate + shakeRot,
  };
};

type CameraRigProps = {
  readonly keyframes: readonly CameraKeyframe[];
  readonly shakes?: readonly CameraShake[];
  readonly worldWidth: number;
  readonly worldHeight: number;
  readonly enableMotionBlur?: boolean;
  readonly samples?: number;
  readonly children: React.ReactNode;
};

const CameraViewport: React.FC<{
  readonly keyframes: readonly CameraKeyframe[];
  readonly shakes: readonly CameraShake[];
  readonly worldWidth: number;
  readonly worldHeight: number;
  readonly children: React.ReactNode;
}> = ({ keyframes, shakes, worldWidth, worldHeight, children }) => {
  const sampleFrame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = evaluateCameraAt(sampleFrame, keyframes, shakes);

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        overflow: "hidden",
        backgroundColor: "#111215",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: worldWidth,
          height: worldHeight,
          transformOrigin: "0 0",
          transform: `translate(${width / 2}px, ${height / 2}px) scale(${cam.zoom}) rotate(${cam.rotate}deg) translate(${-cam.x}px, ${-cam.y}px)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const CameraRig: React.FC<CameraRigProps> = ({
  keyframes,
  shakes = [],
  worldWidth,
  worldHeight,
  enableMotionBlur = true,
  samples = 8,
  children,
}) => {
  const frame = useCurrentFrame();

  // Compute shutter angle purely from smooth camera path velocity (not micro-shakes)
  const camNoShake = evaluateCameraAt(frame, keyframes, []);
  const prev = evaluateCameraAt(frame - 0.5, keyframes, []);
  const next = evaluateCameraAt(frame + 0.5, keyframes, []);

  const screenVel = Math.hypot(
    (next.x - prev.x) * camNoShake.zoom,
    (next.y - prev.y) * camNoShake.zoom,
  );
  const zoomVel = Math.abs(next.zoom - prev.zoom) * 900;
  const rotVel = Math.abs(next.rotate - prev.rotate) * 18;
  const totalSpeed = screenVel + zoomVel + rotVel;

  const shutterAngle = enableMotionBlur
    ? Math.round(
        interpolate(totalSpeed, [52, 165], [0, 185], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      )
    : 0;

  const viewport = (
    <CameraViewport
      keyframes={keyframes}
      shakes={shakes}
      worldWidth={worldWidth}
      worldHeight={worldHeight}
    >
      {children}
    </CameraViewport>
  );

  if (!enableMotionBlur || shutterAngle === 0) {
    return viewport;
  }

  return (
    <CameraMotionBlur samples={samples} shutterAngle={shutterAngle}>
      {viewport}
    </CameraMotionBlur>
  );
};
