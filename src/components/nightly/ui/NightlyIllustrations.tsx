import {
  AUTH_COLORS,
  AUTH_FONTS,
} from "@/constants/onboarding-auth-theme";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";

// 01 Splash: Glowing crescent moon + black cat sitting on purple hill
export function SplashMoonCatIllustration({ size = 250 }: { size?: number }) {
  return (
    <Svg width={size} height={size * 0.92} viewBox="0 0 260 240" fill="none">
      <Defs>
        <RadialGradient id="spHaloOuter" cx="50%" cy="46%" r="50%">
          <Stop offset="0%" stopColor="#EADFFF" stopOpacity="0.52" />
          <Stop offset="34%" stopColor="#B88EFF" stopOpacity="0.28" />
          <Stop offset="68%" stopColor="#6D43C2" stopOpacity="0.1" />
          <Stop offset="100%" stopColor="#2D1B5A" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="spHaloInner" cx="50%" cy="46%" r="32%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
          <Stop offset="45%" stopColor="#DFCAFF" stopOpacity="0.32" />
          <Stop offset="100%" stopColor="#9A6CEB" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="spMoon" x1="20%" y1="15%" x2="82%" y2="85%">
          <Stop offset="0%" stopColor="#FFFDF7" />
          <Stop offset="52%" stopColor="#F1E6FF" />
          <Stop offset="100%" stopColor="#C8A8FF" />
        </LinearGradient>
        <LinearGradient id="spHill" x1="50%" y1="0%" x2="50%" y2="100%">
          <Stop offset="0%" stopColor="#7250C4" />
          <Stop offset="65%" stopColor="#4A2E8C" />
          <Stop offset="100%" stopColor="#2E1B5E" />
        </LinearGradient>
      </Defs>

      {/* Soft ambient halo glow */}
      <Ellipse cx="130" cy="112" rx="116" ry="104" fill="url(#spHaloOuter)" />
      <Circle cx="130" cy="110" r="68" fill="url(#spHaloInner)" />

      {/* Glowing crescent moon */}
      <Path
        d="M138 56C106 56 80 82 80 114C80 146 106 172 138 172C155 172 170 165 181 153C173 156 164 157 155 156C126 153 106 128 109 99C111 79 124 63 141 56C140 56 139 56 138 56Z"
        fill="url(#spMoon)"
      />

      {/* Tiny sparkle motes near moon */}
      <Circle cx="164" cy="84" r="1.4" fill="#FFFDF8" opacity="0.82" />
      <Circle cx="76" cy="96" r="1.1" fill="#F1E6FF" opacity="0.65" />
      <Circle cx="182" cy="126" r="1.0" fill="#EADFFF" opacity="0.55" />

      {/* Purple curved hill */}
      <Path
        d="M52 199C82 176 112 168 130 168C148 168 178 176 208 199C182 203 78 203 52 199Z"
        fill="url(#spHill)"
      />
      {/* Subtle moonlight rim on top of the hill */}
      <Path
        d="M78 184C98 173 116 168 130 168C144 168 162 173 182 184"
        stroke="#CBB2FF"
        strokeWidth="1.2"
        strokeOpacity="0.45"
        fill="none"
      />

      {/* Sitting black cat facing the moon */}
      <G transform="translate(112, 132)">
        {/* Tail curving gently upward to the right */}
        <Path
          d="M27 38C34 38 38 32 37 25C36.5 22 39 20 39 17.5C39 15.5 37.5 14.5 36 15.5C34.5 16.5 35.5 18.2 35.5 19.8C35.5 23.5 33 27.5 28 29.5"
          stroke="#140A29"
          strokeWidth="3.4"
          strokeLinecap="round"
          fill="none"
        />
        {/* Body + head + pointed ears */}
        <Path
          d="M7 40C7 31 9.2 25 11.8 21C13.2 18.6 12.2 16 12.2 14C12.2 11 13.7 8.5 15.8 8L14.2 3.8L18.8 6.8C20.2 6.4 21.8 6.4 23.2 6.8L27.8 3.8L26.2 8C28.2 8.8 29.8 11.2 29.8 14C29.8 16 28.8 18.6 30 21C32.2 25 33.2 31 32.2 40H7Z"
          fill="#140A29"
        />
        {/* Subtle moonlight rim highlight along left ear & back */}
        <Path
          d="M12.6 14.5C12.6 11.4 14 9 16 8.3L14.8 5"
          stroke="#D8C2FF"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.55"
        />
        <Path
          d="M11.6 22C9.6 26 8.2 31.5 8 38"
          stroke="#A882F0"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.32"
        />
      </G>
    </Svg>
  );
}

// 02 Onboarding 1: Checklist card + glowing crescent moon inside soft circle halo
export function ChecklistIllustration({ size = 236 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
      <Defs>
        <RadialGradient id="ob1Halo" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#8F67E3" stopOpacity="0.3" />
          <Stop offset="70%" stopColor="#4F3296" stopOpacity="0.22" />
          <Stop offset="100%" stopColor="#351E6E" stopOpacity="0.14" />
        </RadialGradient>
        <RadialGradient id="ob1MoonGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.78" />
          <Stop offset="42%" stopColor="#CEB0FF" stopOpacity="0.34" />
          <Stop offset="100%" stopColor="#8D5FE8" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="ob1Card" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#4B3385" stopOpacity="0.96" />
          <Stop offset="100%" stopColor="#2D1C59" stopOpacity="0.96" />
        </LinearGradient>
        <LinearGradient id="ob1Check" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#E6D5FF" />
          <Stop offset="100%" stopColor="#9C72ED" />
        </LinearGradient>
      </Defs>

      {/* Outer translucent circle halo */}
      <Circle
        cx="120"
        cy="120"
        r="102"
        fill="url(#ob1Halo)"
        stroke="rgba(212,184,255,0.12)"
        strokeWidth="1"
      />

      {/* Glowing moon peeking behind top-right of card */}
      <Circle cx="154" cy="70" r="46" fill="url(#ob1MoonGlow)" />
      <Path
        d="M150 42C134 42 121 55 121 71C121 87 134 100 150 100C158 100 165 97 170 91C166 93 162 93 158 92C144 90 134 78 136 64C137 54 143 46 152 42Z"
        fill="#FFF9FF"
      />

      {/* Checklist card */}
      <Rect
        x="46"
        y="76"
        width="148"
        height="104"
        rx="18"
        fill="url(#ob1Card)"
        stroke="rgba(224,204,255,0.32)"
        strokeWidth="1.2"
      />
      {/* Top inner sheen */}
      <Path
        d="M64 77H176"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Row 1 (checked) */}
      <Circle cx="72" cy="102" r="9.5" fill="url(#ob1Check)" />
      <Path
        d="M67.6 102L70.7 105.1L76.6 99"
        stroke="#1C1036"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Rect x="92" y="98" width="80" height="8" rx="4" fill="#EFE6FF" />

      {/* Row 2 (checked) */}
      <Circle cx="72" cy="129" r="9.5" fill="url(#ob1Check)" />
      <Path
        d="M67.6 129L70.7 132.1L76.6 126"
        stroke="#1C1036"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Rect x="92" y="125" width="62" height="8" rx="4" fill="#CDB9F2" />

      {/* Row 3 (unchecked) */}
      <Circle
        cx="72"
        cy="156"
        r="8.7"
        stroke="#CBB8EE"
        strokeWidth="1.8"
        strokeOpacity="0.78"
      />
      <Rect
        x="92"
        y="152"
        width="46"
        height="8"
        rx="4"
        fill="#8267BC"
        opacity="0.65"
      />
    </Svg>
  );
}

// 03 Onboarding 2: Focus timer ring (all text & badge rendered via RN code!)
export function TimerRingIllustration({
  size = 236,
  timerValue,
  timerLabel,
  alarmTime,
}: {
  size?: number;
  timerValue: string;
  timerLabel: string;
  alarmTime: string;
}) {
  return (
    <View style={[styles.centerBox, { width: size, height: size }]}>
      <Svg
        width={size}
        height={size}
        viewBox="0 0 240 240"
        fill="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <RadialGradient id="ob2Halo" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#8F67E3" stopOpacity="0.3" />
            <Stop offset="70%" stopColor="#4F3296" stopOpacity="0.22" />
            <Stop offset="100%" stopColor="#351E6E" stopOpacity="0.14" />
          </RadialGradient>
          <RadialGradient id="ob2RingGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="55%" stopColor="#C4A0FF" stopOpacity="0.22" />
            <Stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id="ob2Arc" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#F2E8FF" />
            <Stop offset="48%" stopColor="#CCA6FF" />
            <Stop offset="100%" stopColor="#8E5EEB" />
          </LinearGradient>
        </Defs>

        {/* Outer translucent circle halo */}
        <Circle
          cx="120"
          cy="120"
          r="102"
          fill="url(#ob2Halo)"
          stroke="rgba(212,184,255,0.12)"
          strokeWidth="1"
        />
        <Circle cx="120" cy="120" r="88" fill="url(#ob2RingGlow)" />

        {/* Track ring */}
        <Circle
          cx="120"
          cy="120"
          r="66"
          stroke="rgba(212,184,255,0.22)"
          strokeWidth="10"
          fill="rgba(32, 18, 64, 0.72)"
        />
        {/* Active glowing arc */}
        <Circle
          cx="120"
          cy="120"
          r="66"
          stroke="url(#ob2Arc)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray="340 415"
          transform="rotate(-90 120 120)"
          fill="none"
        />
      </Svg>

      {/* Text inside ring rendered in code */}
      <View style={styles.timerCenter}>
        <Text style={styles.timerValue}>{timerValue}</Text>
        <Text style={styles.timerLabel}>{timerLabel}</Text>
      </View>

      {/* Floating alarm badge rendered in code */}
      <View style={styles.alarmBadge}>
        <Text style={styles.alarmBadgeText}>{alarmTime}</Text>
      </View>
    </View>
  );
}

// 04 Onboarding 3: Sleeping black cat + glowing moon (streak badge rendered via RN code!)
export function SleepCatIllustration({
  size = 236,
  streakBadge,
}: {
  size?: number;
  streakBadge: string;
}) {
  return (
    <View style={[styles.centerBox, { width: size, height: size }]}>
      <Svg
        width={size}
        height={size}
        viewBox="0 0 240 240"
        fill="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <RadialGradient id="ob3Halo" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#8F67E3" stopOpacity="0.28" />
            <Stop offset="70%" stopColor="#4F3296" stopOpacity="0.22" />
            <Stop offset="100%" stopColor="#351E6E" stopOpacity="0.14" />
          </RadialGradient>
          <RadialGradient id="ob3MoonGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <Stop offset="45%" stopColor="#C9A8FF" stopOpacity="0.28" />
            <Stop offset="100%" stopColor="#8D5FE8" stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id="ob3Cushion" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#704DC2" />
            <Stop offset="100%" stopColor="#38226E" />
          </LinearGradient>
        </Defs>

        {/* Outer translucent circle halo */}
        <Circle
          cx="120"
          cy="120"
          r="102"
          fill="url(#ob3Halo)"
          stroke="rgba(212,184,255,0.12)"
          strokeWidth="1"
        />

        {/* Crescent moon top-left */}
        <Circle cx="90" cy="76" r="46" fill="url(#ob3MoonGlow)" />
        <Path
          d="M90 50C75 50 63 62 63 77C63 92 75 104 90 104C98 104 105 101 110 95C106 97 102 97 98 96C84 94 74 82 76 69C77 60 83 53 91 50Z"
          fill="#FFF9FF"
        />

        {/* Little stars */}
        <Circle cx="152" cy="74" r="1.4" fill="#F4ECFF" opacity="0.78" />
        <Circle cx="168" cy="96" r="1.0" fill="#DFCAFF" opacity="0.6" />

        {/* Soft cushion/cloud mound */}
        <Ellipse cx="122" cy="144" rx="58" ry="18" fill="url(#ob3Cushion)" />
        <Ellipse
          cx="122"
          cy="137"
          rx="42"
          ry="8"
          fill="#9E7CEB"
          opacity="0.22"
        />

        {/* Curled-up sleeping black cat */}
        <Path
          d="M86 140C86 121 105 110 130 110C148 110 162 120 162 135C162 145 153 149 141 149H103C92 149 86 146 86 140Z"
          fill="#120926"
        />
        {/* Cat ears */}
        <Path d="M98 122L101 108L111 117L122 108L122 122Z" fill="#120926" />
        {/* Rim light on head/back */}
        <Path
          d="M101 109L111 117L121 109"
          stroke="#D4B8FF"
          strokeWidth="0.9"
          strokeOpacity="0.45"
          fill="none"
        />
        {/* Closed sleepy eyes */}
        <Path
          d="M102 132C104.5 134.5 107.5 134.5 110 132"
          stroke="#C8B2F0"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <Path
          d="M113 132C115.5 134.5 118.5 134.5 121 132"
          stroke="#C8B2F0"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Tail tucked around right side */}
        <Path
          d="M150 142C160 144 168 138 166 128"
          stroke="#120926"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Soft floating Zzz marks */}
        <SvgText
          x="130"
          y="102"
          fill="#E4D4FF"
          fontSize="11"
          fontWeight="700"
          opacity="0.72"
        >
          z
        </SvgText>
        <SvgText
          x="140"
          y="92"
          fill="#F2E9FF"
          fontSize="14"
          fontWeight="700"
          opacity="0.88"
        >
          Z
        </SvgText>
      </Svg>

      {/* Streak badge rendered in code */}
      <View style={styles.streakBadge}>
        <Text style={styles.streakBadgeText}>{streakBadge}</Text>
      </View>
    </View>
  );
}

// 05 Login: Glowing crescent moon at top right
export function LoginMoonIllustration({ size = 104 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 110 110" fill="none">
      <Defs>
        <RadialGradient id="lgHalo" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
          <Stop offset="42%" stopColor="#C8A6FF" stopOpacity="0.28" />
          <Stop offset="100%" stopColor="#7A4CD6" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="lgMoon" x1="15%" y1="15%" x2="85%" y2="85%">
          <Stop offset="0%" stopColor="#FFFDF7" />
          <Stop offset="58%" stopColor="#F0E4FF" />
          <Stop offset="100%" stopColor="#C4A2FF" />
        </LinearGradient>
      </Defs>
      <Circle cx="55" cy="55" r="52" fill="url(#lgHalo)" />
      <Path
        d="M58 26C42 26 29 39 29 55C29 71 42 84 58 84C67 84 75 80 81 74C76 76 72 76 67 75C52 73 41 60 43 46C44 37 50 30 58 26Z"
        fill="url(#lgMoon)"
      />
      <Circle cx="76" cy="36" r="1.2" fill="#FFFDF8" opacity="0.8" />
      <Circle cx="24" cy="70" r="1.0" fill="#E8DAFF" opacity="0.6" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  centerBox: {
    alignItems: "center",
    justifyContent: "center",
  },
  timerCenter: {
    alignItems: "center",
    justifyContent: "center",
  },
  timerValue: {
    fontFamily: AUTH_FONTS.extraBold,
    fontSize: 28,
    color: AUTH_COLORS.white,
    letterSpacing: -0.5,
  },
  timerLabel: {
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 9.5,
    color: AUTH_COLORS.textBody,
    letterSpacing: 1.4,
    marginTop: 2,
  },
  alarmBadge: {
    position: "absolute",
    top: 34,
    right: 26,
    backgroundColor: AUTH_COLORS.badgeBg,
    borderWidth: 1,
    borderColor: AUTH_COLORS.badgeBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  alarmBadgeText: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 10.5,
    color: AUTH_COLORS.white,
    letterSpacing: 0.4,
  },
  streakBadge: {
    position: "absolute",
    bottom: 24,
    backgroundColor: AUTH_COLORS.badgeBg,
    borderWidth: 1,
    borderColor: AUTH_COLORS.badgeBorder,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    shadowColor: "#B28CFF",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  streakBadgeText: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 11.5,
    color: AUTH_COLORS.white,
    letterSpacing: 0.2,
  },
});
