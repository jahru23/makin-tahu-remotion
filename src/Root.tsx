import React from "react";
import { Composition } from "remotion";
import { MakinTahuDemoV3 } from "./compositions/MakinTahuDemoV3";
import { MakinTahuDemoV4DeBeers } from "./compositions/MakinTahuDemoV4DeBeers";
import { MakinTahuEp03DeBeers } from "./compositions/MakinTahuEp03DeBeers";
import { MakinTahuEp04JuiceJacking } from "./compositions/MakinTahuEp04JuiceJacking";
import {
  EP05_DURATION,
  MakinTahuEp05NomorHangus,
} from "./compositions/MakinTahuEp05NomorHangus";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MakinTahuEp04JuiceJacking"
        component={MakinTahuEp04JuiceJacking}
        durationInFrames={1904}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ assetScale: 0.5 }}
      />
      <Composition
        id="MakinTahuEp05NomorHangus"
        component={MakinTahuEp05NomorHangus}
        durationInFrames={EP05_DURATION}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ assetScale: 0.5 }}
      />
      <Composition
        id="MakinTahuEp03DeBeers"
        component={MakinTahuEp03DeBeers}
        durationInFrames={2115}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MakinTahuDemoV3"
        component={MakinTahuDemoV3}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MakinTahuDemoV4DeBeers"
        component={MakinTahuDemoV4DeBeers}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
