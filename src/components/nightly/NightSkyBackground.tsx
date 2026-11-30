// NightSkyBackground — Cozy Dreamscape atmospheric backdrop v2
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle, Defs, Ellipse, LinearGradient,
  Path, RadialGradient, Stop,
} from 'react-native-svg';
import { C } from '@/constants/nightly-theme';

export function NightSkyBackground({ children }: { children?: React.ReactNode }) {
  return (
    <View style={styles.root}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 390 844"
          preserveAspectRatio="xMidYMid slice"
        >
          <Defs>
            <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%"   stopColor="#0A0618" />
              <Stop offset="30%"  stopColor="#110A22" />
              <Stop offset="70%"  stopColor="#160D2A" />
              <Stop offset="100%" stopColor="#120D24" />
            </LinearGradient>
            <RadialGradient id="moonHalo" cx="72%" cy="12%" r="50%">
              <Stop offset="0%"   stopColor="#C4A2FF" stopOpacity="0.22" />
              <Stop offset="40%"  stopColor="#9B72E8" stopOpacity="0.10" />
              <Stop offset="100%" stopColor="#9B72E8" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="moonFace" cx="34%" cy="28%" r="68%">
              <Stop offset="0%"   stopColor="#F5ECFF" />
              <Stop offset="30%"  stopColor="#E4CEFF" />
              <Stop offset="65%"  stopColor="#C4A2F8" />
              <Stop offset="100%" stopColor="#8057C4" />
            </RadialGradient>
            <RadialGradient id="moonRim" cx="80%" cy="78%" r="52%">
              <Stop offset="0%"   stopColor="#C4A2FF" stopOpacity="0.55" />
              <Stop offset="100%" stopColor="#C4A2FF" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="ambientL" cx="8%" cy="78%" r="48%">
              <Stop offset="0%"   stopColor="#6B3FA0" stopOpacity="0.22" />
              <Stop offset="100%" stopColor="#6B3FA0" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="ambientR" cx="92%" cy="55%" r="42%">
              <Stop offset="0%"   stopColor="#4A2880" stopOpacity="0.18" />
              <Stop offset="100%" stopColor="#4A2880" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="ambientB" cx="50%" cy="95%" r="50%">
              <Stop offset="0%"   stopColor="#3A1E70" stopOpacity="0.16" />
              <Stop offset="100%" stopColor="#3A1E70" stopOpacity="0" />
            </RadialGradient>
          </Defs>

          <Path d="M0 0H390V844H0Z" fill="url(#sky)" />

          <Ellipse cx="32"  cy="650" rx="210" ry="190" fill="url(#ambientL)" />
          <Ellipse cx="360" cy="490" rx="190" ry="170" fill="url(#ambientR)" />
          <Ellipse cx="195" cy="844" rx="230" ry="180" fill="url(#ambientB)" />

          <Ellipse cx="285" cy="102" rx="155" ry="140" fill="url(#moonHalo)" />
          <Circle cx="285" cy="102" r="68" fill="url(#moonFace)" />
          <Circle cx="314" cy="88"  r="56" fill="#09061A" />
          <Circle cx="285" cy="102" r="68" fill="url(#moonRim)" />

          {[
            [38,  44,  1.5, 0.80], [112, 28,  1.1, 0.60], [174, 60,  0.8, 0.42],
            [52,  88,  0.7, 0.32], [228, 36,  1.3, 0.70], [148, 18,  0.9, 0.55],
            [80,  130, 0.7, 0.28], [340, 160, 1.1, 0.50], [372, 44,  1.2, 0.65],
            [22,  170, 0.8, 0.32], [195, 102, 0.9, 0.38], [310, 225, 0.6, 0.22],
            [60,  200, 0.6, 0.20], [358,  92, 1.0, 0.44], [130, 182, 0.7, 0.30],
            [210, 55,  0.5, 0.25], [355, 290, 0.6, 0.18], [42,  260, 0.7, 0.22],
            [165, 240, 0.5, 0.18], [318,  58, 0.6, 0.20],
          ].map(([x, y, r, op], i) => (
            <Circle key={i} cx={x} cy={y} r={r} fill="#E8DAFF" opacity={op} />
          ))}

          <Ellipse cx="60"  cy="300" rx="120" ry="30" fill="#1C1236" opacity="0.60" />
          <Ellipse cx="200" cy="332" rx="160" ry="36" fill="#19102E" opacity="0.55" />
          <Ellipse cx="345" cy="308" rx="108" ry="26" fill="#1C1236" opacity="0.50" />
          <Ellipse cx="120" cy="358" rx="85"  ry="22" fill="#190F2C" opacity="0.38" />
          <Ellipse cx="295" cy="350" rx="96"  ry="24" fill="#1C1236" opacity="0.42" />
          <Ellipse cx="145" cy="168" rx="90"  ry="18" fill="#180E2A" opacity="0.40" />
          <Ellipse cx="380" cy="145" rx="60"  ry="14" fill="#180E2A" opacity="0.30" />

          <Path
            d="M0 480 L50 370 L105 418 L170 318 L238 388 L298 340 L365 402 L390 372 V844H0Z"
            fill="#150D2A"
            opacity="0.72"
          />
          <Path
            d="M0 480 L50 370 L105 418 L170 318 L238 388 L298 340 L365 402 L390 372"
            fill="none"
            stroke="#2A1848"
            strokeWidth="1.8"
            opacity="0.42"
          />
          <Path
            d="M0 530 L80 450 L150 480 L215 430 L280 462 L350 440 L390 460 V844H0Z"
            fill="#110B22"
            opacity="0.55"
          />
        </Svg>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
});
