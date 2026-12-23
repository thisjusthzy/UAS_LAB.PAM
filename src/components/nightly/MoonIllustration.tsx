// Moon SVG illustration — premium soft-3D crescent
import React from 'react';
import Svg, { Circle, Defs, RadialGradient, Stop, G } from 'react-native-svg';

interface MoonIllustrationProps {
  size?: number;
}

export function MoonIllustration({ size = 100 }: MoonIllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id="moonAura" cx="50%" cy="50%" r="50%">
          <Stop offset="0%"   stopColor="#C4A2FF" stopOpacity="0.20" />
          <Stop offset="60%"  stopColor="#8B5CF6" stopOpacity="0.08" />
          <Stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="moonSurf" cx="32%" cy="28%" r="68%">
          <Stop offset="0%"   stopColor="#F5ECFF" />
          <Stop offset="25%"  stopColor="#EDD5FF" />
          <Stop offset="60%"  stopColor="#C4A8F8" />
          <Stop offset="100%" stopColor="#8057C4" />
        </RadialGradient>
        <RadialGradient id="moonRim" cx="78%" cy="78%" r="48%">
          <Stop offset="0%"   stopColor="#D9B9FF" stopOpacity="0.60" />
          <Stop offset="100%" stopColor="#D9B9FF" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="moonDepth" cx="65%" cy="62%" r="52%">
          <Stop offset="0%"   stopColor="#07041A" stopOpacity="0.28" />
          <Stop offset="100%" stopColor="#07041A" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      <Circle cx="50" cy="50" r="48" fill="url(#moonAura)" />

      <G>
        <Circle cx="50" cy="50" r="31" fill="url(#moonSurf)" />
        <Circle cx="62.5" cy="44" r="25" fill="#08051C" />
        <Circle cx="50" cy="50" r="31" fill="url(#moonRim)" />
        <Circle cx="50" cy="50" r="31" fill="url(#moonDepth)" />
      </G>

      {/* Tiny craters */}
      <Circle cx="38" cy="58" r="2.0" fill="#9B72E8" opacity="0.25" />
      <Circle cx="43" cy="52" r="1.3" fill="#9B72E8" opacity="0.18" />
      <Circle cx="34" cy="46" r="1.0" fill="#C4A8F8" opacity="0.20" />

      {/* Stars */}
      <Circle cx="82" cy="20" r="1.3" fill="#D9B9FF" opacity="0.85" />
      <Circle cx="88" cy="34" r="0.9" fill="#D9B9FF" opacity="0.65" />
      <Circle cx="76" cy="13" r="1.0" fill="#D9B9FF" opacity="0.55" />
      <Circle cx="20" cy="26" r="0.8" fill="#D9B9FF" opacity="0.45" />
      <Circle cx="14" cy="62" r="0.7" fill="#D9B9FF" opacity="0.35" />
      <Circle cx="90" cy="68" r="0.6" fill="#D9B9FF" opacity="0.30" />
    </Svg>
  );
}

export function MoonSmall({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Defs>
        <RadialGradient id="smSurf" cx="32%" cy="28%" r="68%">
          <Stop offset="0%"   stopColor="#EDD5FF" />
          <Stop offset="60%"  stopColor="#C4A8F8" />
          <Stop offset="100%" stopColor="#9B72E8" />
        </RadialGradient>
        <RadialGradient id="smRim" cx="78%" cy="78%" r="48%">
          <Stop offset="0%"   stopColor="#D9B9FF" stopOpacity="0.55" />
          <Stop offset="100%" stopColor="#D9B9FF" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="10" cy="10" r="9.5" fill="#B98AF5" opacity="0.10" />
      <Circle cx="10" cy="10" r="8"   fill="url(#smSurf)" />
      <Circle cx="13.5" cy="8.5" r="6" fill="#19142D" />
      <Circle cx="10" cy="10" r="8"   fill="url(#smRim)" />
    </Svg>
  );
}
