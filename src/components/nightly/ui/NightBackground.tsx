import { AUTH_COLORS } from "@/constants/onboarding-auth-theme";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from "react-native-svg";

interface NightBackgroundProps {
  children: React.ReactNode;
  showClouds?: boolean;
  starDensity?: "normal" | "subtle";
}

// Deterministic star positions in 390x844 viewBox so layout is consistent across renders
const DOT_STARS: readonly [number, number, number, number][] = [
  [26, 64, 1.3, 0.72],
  [78, 42, 0.9, 0.45],
  [124, 96, 1.1, 0.55],
  [188, 52, 0.8, 0.35],
  [244, 78, 1.2, 0.65],
  [308, 46, 0.9, 0.48],
  [356, 84, 1.4, 0.78],
  [44, 152, 0.9, 0.42],
  [98, 186, 1.2, 0.62],
  [162, 134, 0.7, 0.34],
  [222, 162, 1.0, 0.5],
  [288, 140, 0.8, 0.36],
  [342, 172, 1.1, 0.58],
  [18, 248, 1.0, 0.46],
  [68, 286, 0.7, 0.3],
  [136, 238, 1.1, 0.44],
  [268, 224, 0.9, 0.38],
  [364, 256, 1.0, 0.5],
  [34, 358, 0.8, 0.32],
  [326, 336, 1.2, 0.52],
  [54, 442, 0.9, 0.34],
  [352, 424, 0.8, 0.3],
  [24, 540, 1.0, 0.38],
  [338, 520, 0.9, 0.32],
  [82, 608, 0.7, 0.28],
  [304, 622, 1.0, 0.36],
  [46, 682, 0.8, 0.24],
  [360, 670, 0.7, 0.25],
];

const SPARKLE_STARS: readonly [number, number, number, number][] = [
  [36, 198, 6.5, 0.85],
  [292, 118, 7.5, 0.9],
  [112, 112, 4.5, 0.7],
  [348, 294, 5.0, 0.68],
  [62, 396, 4.0, 0.52],
];

function FourPointStar({
  cx,
  cy,
  size,
  opacity,
}: {
  cx: number;
  cy: number;
  size: number;
  opacity: number;
}) {
  const inner = size * 0.24;
  const d = [
    `M ${cx} ${cy - size}`,
    `Q ${cx + inner * 0.4} ${cy - inner * 0.4} ${cx + size} ${cy}`,
    `Q ${cx + inner * 0.4} ${cy + inner * 0.4} ${cx} ${cy + size}`,
    `Q ${cx - inner * 0.4} ${cy + inner * 0.4} ${cx - size} ${cy}`,
    `Q ${cx - inner * 0.4} ${cy - inner * 0.4} ${cx} ${cy - size}`,
    "Z",
  ].join(" ");
  return <Path d={d} fill={AUTH_COLORS.star} opacity={opacity} />;
}

export function NightBackground({
  children,
  showClouds = true,
  starDensity = "normal",
}: NightBackgroundProps) {
  const dotStars =
    starDensity === "subtle" ? DOT_STARS.slice(0, 18) : DOT_STARS;
  const sparkles =
    starDensity === "subtle" ? SPARKLE_STARS.slice(0, 3) : SPARKLE_STARS;

  return (
    <View style={styles.root}>
      {/* Vertical sky gradient #0F0A1F -> #2D1B5A */}
      <LinearGradient
        colors={[AUTH_COLORS.bgTop, AUTH_COLORS.bgMid, AUTH_COLORS.bgBottom]}
        locations={[0, 0.52, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Stars layer */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 390 844"
          preserveAspectRatio="xMidYMid slice"
        >
          {dotStars.map(([cx, cy, r, op], idx) => (
            <Circle
              key={`dot-${idx}`}
              cx={cx}
              cy={cy}
              r={r}
              fill={idx % 3 === 0 ? AUTH_COLORS.star : AUTH_COLORS.starSoft}
              opacity={op}
            />
          ))}
          {sparkles.map(([cx, cy, size, op], idx) => (
            <FourPointStar
              key={`sp-${idx}`}
              cx={cx}
              cy={cy}
              size={size}
              opacity={op}
            />
          ))}
        </Svg>
      </View>

      {/* Layered purple clouds anchored at bottom */}
      {showClouds ? (
        <View style={styles.cloudsWrap} pointerEvents="none">
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 390 150"
            preserveAspectRatio="none"
          >
            <Defs>
              <SvgLinearGradient id="cloudBackG" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#5D3BA8" stopOpacity="0.45" />
                <Stop offset="100%" stopColor="#351E6E" stopOpacity="0.72" />
              </SvgLinearGradient>
              <SvgLinearGradient id="cloudMidG" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#724DC4" stopOpacity="0.52" />
                <Stop offset="100%" stopColor="#3E247E" stopOpacity="0.82" />
              </SvgLinearGradient>
              <SvgLinearGradient id="cloudFrontG" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#8E67DE" stopOpacity="0.62" />
                <Stop offset="55%" stopColor="#5E3CA8" stopOpacity="0.84" />
                <Stop offset="100%" stopColor="#432985" stopOpacity="0.96" />
              </SvgLinearGradient>
            </Defs>

            {/* Back fluffy cloud ridge */}
            <Path
              d="M -10 150 L -10 88 C 18 58 64 56 96 76 C 122 44 176 40 212 68 C 242 48 288 46 318 72 C 344 50 378 56 400 80 L 400 150 Z"
              fill="url(#cloudBackG)"
            />

            {/* Mid cloud ridge */}
            <Path
              d="M -10 150 L -10 104 C 24 76 74 82 108 98 C 148 66 206 66 244 96 C 282 70 338 72 372 98 C 384 94 394 94 400 98 L 400 150 Z"
              fill="url(#cloudMidG)"
            />

            {/* Front cloud ridge */}
            <Path
              d="M -10 150 L -10 116 C 32 98 80 104 116 122 C 154 88 228 84 274 116 C 314 96 364 100 400 122 L 400 150 Z"
              fill="url(#cloudFrontG)"
            />

            {/* Soft top rim sheen */}
            <Path
              d="M 116 122 C 154 88 228 84 274 116"
              fill="none"
              stroke={AUTH_COLORS.cloudHighlight}
              strokeWidth="1.4"
            />
          </Svg>
        </View>
      ) : null}

      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AUTH_COLORS.bgTop,
  },
  cloudsWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 148,
  },
  content: {
    flex: 1,
  },
});
