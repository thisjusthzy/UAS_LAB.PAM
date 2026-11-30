// CircularProgress — premium dimensional ring
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { C, F } from '@/constants/nightly-theme';

interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
}

export function CircularProgress({
  percentage,
  size = 110,
  strokeWidth = 10,
  label,
  sublabel,
}: CircularProgressProps) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const filled = circumference * (1 - percentage / 100);
  const pctText = label ?? `${Math.round(percentage)}%`;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%"   stopColor="#EEE4FF" />
            <Stop offset="50%"  stopColor="#D9B9FF" />
            <Stop offset="100%" stopColor="#8B5CF6" />
          </LinearGradient>
        </Defs>

        {/* Outer elevation shadow */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r + strokeWidth * 0.3}
          stroke="rgba(0,0,0,0.30)"
          strokeWidth={strokeWidth * 0.5}
          fill="none"
        />

        {/* Track ring */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="rgba(185,138,245,0.12)"
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Inner highlight ring */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r - strokeWidth * 0.5}
          stroke="rgba(255,255,255,0.03)"
          strokeWidth={1}
          fill="none"
        />

        {/* Progress arc */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#arcGrad)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={filled}
          strokeLinecap="round"
          transform={`rotate(-90, ${size / 2}, ${size / 2})`}
        />
      </Svg>

      <View style={{ alignItems: 'center' }}>
        <Text style={[styles.pct, { fontSize: size < 90 ? F.md : F.xl }]}>{pctText}</Text>
        {sublabel ? <Text style={styles.sub}>{sublabel}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pct: {
    color: C.textPrimary,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  sub: {
    color: C.textMuted,
    fontSize: F.xxs,
    marginTop: 2,
    letterSpacing: 0.3,
  },
});
