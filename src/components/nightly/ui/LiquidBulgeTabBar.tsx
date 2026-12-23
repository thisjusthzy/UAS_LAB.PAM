import { AUTH_FONTS } from "@/constants/onboarding-auth-theme";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
import {
  LayoutChangeEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);

// Geometry constants exported so tab screens can reserve exact bottom clearance
export const LIQUID_BAR_HEIGHT = 66;
export const LIQUID_BULGE_HEIGHT = 28;
export const LIQUID_BOTTOM_MARGIN = 10;
export const LIQUID_TAB_TOTAL_HEIGHT =
  LIQUID_BAR_HEIGHT + LIQUID_BULGE_HEIGHT + LIQUID_BOTTOM_MARGIN;
export const LIQUID_CONTENT_CLEARANCE = LIQUID_TAB_TOTAL_HEIGHT + 20;

const BAR_FILL_TOP = "#1E1536";
const BAR_FILL = "#120D24";
const BAR_BORDER = "rgba(185, 138, 245, 0.22)";
const GRADIENT_START = "#D4B8FF";
const GRADIENT_END = "#B28CFF";
const ACTIVE_ICON_COLOR = "#120D24";
const INACTIVE_ICON_COLOR = "#9B90B4";
const ACTIVE_LABEL_COLOR = "#F4EFFF";
const INACTIVE_LABEL_COLOR = "#8C80A6";

const HORIZONTAL_MARGIN = 16;
const BAR_RADIUS = 22;
const INNER_PAD = 18;
const CIRCLE_SIZE = 44;
const STROKE_INSET = 1.5;

const SPRING_CONFIG = {
  damping: 18,
  stiffness: 155,
  mass: 0.9,
} as const;

export interface LiquidTabRoute {
  key: string;
  name: string;
}

export interface LiquidTabBarDescriptor {
  options: {
    title?: string;
    tabBarLabel?: unknown;
    tabBarAccessibilityLabel?: string;
    tabBarButtonTestID?: string;
    href?: string | null;
    tabBarIcon?: (props: {
      focused: boolean;
      color: string;
      size: number;
    }) => React.ReactNode;
  };
}

export interface LiquidBulgeTabBarProps {
  state: {
    index: number;
    routes: LiquidTabRoute[];
  };
  descriptors: Record<string, LiquidTabBarDescriptor>;
  onTabPress: (routeKey: string, focused: boolean) => void;
  onTabLongPress?: (routeKey: string) => void;
  insets?: {
    bottom: number;
  };
  /** Route names to display inside the bar (filters hidden Expo Router routes). */
  visibleRouteNames?: readonly string[];
}

function TabSlotItem({
  label,
  focused,
  width,
  accessibilityLabel,
  testID,
  onPress,
  onLongPress,
  renderIcon,
  reduceMotion,
}: {
  label: string;
  focused: boolean;
  width: number;
  accessibilityLabel?: string;
  testID?: string;
  onPress: () => void;
  onLongPress: () => void;
  renderIcon: (props: {
    focused: boolean;
    color: string;
    size: number;
  }) => React.ReactNode;
  reduceMotion: boolean;
}) {
  const lift = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    lift.value = reduceMotion
      ? withTiming(focused ? 1 : 0, { duration: 0 })
      : withSpring(focused ? 1 : 0, SPRING_CONFIG);
  }, [focused, lift, reduceMotion]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -22 * lift.value },
      { scale: 1 + 0.04 * lift.value },
    ],
  }));

  const labelStyle = useAnimatedStyle(() => ({
    opacity: 0.78 + 0.22 * lift.value,
    transform: [{ translateY: -1 * lift.value }],
  }));

  return (
    <TouchableOpacity
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={accessibilityLabel ?? label}
      testID={testID}
      activeOpacity={0.85}
      onPress={onPress}
      onLongPress={onLongPress}
      style={[styles.tabSlot, { width }]}
    >
      <Animated.View style={[styles.iconSlot, iconStyle]}>
        {renderIcon({
          focused,
          color: focused ? ACTIVE_ICON_COLOR : INACTIVE_ICON_COLOR,
          size: 21,
        })}
      </Animated.View>

      <Animated.View style={labelStyle}>
        <Text
          numberOfLines={1}
          allowFontScaling={false}
          style={[
            styles.label,
            focused ? styles.labelActive : styles.labelInactive,
          ]}
        >
          {label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

export function LiquidBulgeTabBar({
  state,
  descriptors,
  onTabPress,
  onTabLongPress,
  insets: propInsets,
  visibleRouteNames,
}: LiquidBulgeTabBarProps) {
  const safeInsets = useSafeAreaInsets();
  const bottomInset = propInsets?.bottom ?? safeInsets.bottom;
  const reduceMotion = useReducedMotion();
  const [barWidth, setBarWidth] = useState(0);

  const visibleRoutes = state.routes.filter((route) => {
    if (visibleRouteNames) {
      return visibleRouteNames.includes(route.name);
    }
    const opts = descriptors[route.key]?.options;
    return opts?.href !== null;
  });

  const activeRoute = state.routes[state.index];
  const activeRouteKey = activeRoute?.key;
  const isRouteVisible = visibleRoutes.some((r) => r.key === activeRouteKey);
  const activeVisibleIndex = Math.max(
    0,
    visibleRoutes.findIndex((r) => r.key === activeRouteKey),
  );
  const tabCount = Math.max(1, visibleRoutes.length);

  const innerWidth = Math.max(0, barWidth - INNER_PAD * 2);
  const tabWidth = innerWidth / tabCount;
  const baseHalfW = Math.min(46, Math.max(36, tabWidth * 0.42));

  const targetCenterX =
    barWidth > 0 ? INNER_PAD + tabWidth * activeVisibleIndex + tabWidth / 2 : 0;

  const activeX = useSharedValue(0);
  const goalX = useSharedValue(0);
  const initialized = useSharedValue(false);

  useEffect(() => {
    if (barWidth <= 0) return;

    if (!initialized.value) {
      initialized.value = true;
      activeX.value = targetCenterX;
      goalX.value = targetCenterX;
      return;
    }

    goalX.value = targetCenterX;
    if (reduceMotion) {
      activeX.value = withTiming(targetCenterX, {
        duration: 120,
        easing: Easing.out(Easing.quad),
      });
    } else {
      // Interruptible spring smoothly continues from current position & velocity on rapid taps
      activeX.value = withSpring(targetCenterX, SPRING_CONFIG);
    }
  }, [activeX, barWidth, goalX, initialized, reduceMotion, targetCenterX]);

  const svgHeight = LIQUID_BULGE_HEIGHT + LIQUID_BAR_HEIGHT;

  const animatedPathProps = useAnimatedProps(() => {
    const w = barWidth;
    if (w <= 0) {
      return { d: "" };
    }

    const topY = LIQUID_BULGE_HEIGHT;
    const bottomY = svgHeight - STROKE_INSET;
    const leftX = STROKE_INSET;
    const rightX = w - STROKE_INSET;
    const r = BAR_RADIUS;

    const cx = activeX.value;
    const distance = Math.abs(goalX.value - cx);
    const stretchT =
      reduceMotion || tabWidth <= 0 ? 0 : Math.min(distance / tabWidth, 1);

    // Subtle liquid squash & stretch while traveling between tabs
    const halfW = baseHalfW * (1 + stretchT * 0.26);
    const peakY = STROKE_INSET + 0.5 + stretchT * 2.5;
    const shoulder = halfW * 0.56;
    const crest = halfW * 0.42;

    const bulgeStartX = Math.max(leftX + r, cx - halfW);
    const bulgeEndX = Math.min(rightX - r, cx + halfW);

    const d = [
      `M ${leftX + r} ${topY}`,
      `L ${bulgeStartX} ${topY}`,
      `C ${bulgeStartX + shoulder} ${topY}, ${cx - crest} ${peakY}, ${cx} ${peakY}`,
      `C ${cx + crest} ${peakY}, ${bulgeEndX - shoulder} ${topY}, ${bulgeEndX} ${topY}`,
      `L ${rightX - r} ${topY}`,
      `Q ${rightX} ${topY} ${rightX} ${topY + r}`,
      `L ${rightX} ${bottomY - r}`,
      `Q ${rightX} ${bottomY} ${rightX - r} ${bottomY}`,
      `L ${leftX + r} ${bottomY}`,
      `Q ${leftX} ${bottomY} ${leftX} ${bottomY - r}`,
      `L ${leftX} ${topY + r}`,
      `Q ${leftX} ${topY} ${leftX + r} ${topY}`,
      "Z",
    ].join(" ");

    return { d };
  }, [barWidth, baseHalfW, reduceMotion, svgHeight, tabWidth]);

  const activeCircleStyle = useAnimatedStyle(() => {
    const distance = Math.abs(goalX.value - activeX.value);
    const stretchT =
      reduceMotion || tabWidth <= 0 ? 0 : Math.min(distance / tabWidth, 1);

    return {
      opacity: barWidth > 0 ? 1 : 0,
      transform: [
        { translateX: activeX.value - CIRCLE_SIZE / 2 },
        { scaleX: 1 + stretchT * 0.14 },
        { scaleY: 1 - stretchT * 0.08 },
      ],
    };
  }, [barWidth, reduceMotion, tabWidth]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth > 0 && nextWidth !== barWidth) {
      setBarWidth(nextWidth);
    }
  };

  if (!isRouteVisible) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.outer,
        {
          paddingBottom: Math.max(bottomInset, LIQUID_BOTTOM_MARGIN),
        },
      ]}
    >
      <View
        style={[styles.barContainer, { height: svgHeight }]}
        onLayout={handleLayout}
      >
        {/* Unified Bezier bar + liquid bulge silhouette */}
        {barWidth > 0 ? (
          <Svg
            width={barWidth}
            height={svgHeight}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          >
            <Defs>
              <SvgLinearGradient id="barBodyGrad" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={BAR_FILL_TOP} stopOpacity="0.96" />
                <Stop offset="100%" stopColor={BAR_FILL} stopOpacity="0.98" />
              </SvgLinearGradient>
            </Defs>
            <AnimatedPath
              animatedProps={animatedPathProps}
              fill="url(#barBodyGrad)"
              stroke={BAR_BORDER}
              strokeWidth={1.2}
            />
          </Svg>
        ) : null}

        {/* Floating gradient circle nestled inside the liquid bulge */}
        <Animated.View
          pointerEvents="none"
          style={[styles.activeCircleWrap, activeCircleStyle]}
        >
          <LinearGradient
            colors={[GRADIENT_START, GRADIENT_END]}
            start={{ x: 0.15, y: 0 }}
            end={{ x: 0.85, y: 1 }}
            style={styles.activeCircle}
          />
        </Animated.View>

        {/* Interactive tab slots */}
        <View style={styles.slotsRow}>
          {visibleRoutes.map((route, idx) => {
            const descriptor = descriptors[route.key];
            const options = descriptor?.options ?? {};
            const focused = idx === activeVisibleIndex;
            const label =
              typeof options.tabBarLabel === "string"
                ? options.tabBarLabel
                : options.title ?? route.name;

            const onPress = () => onTabPress(route.key, focused);
            const onLongPress = () => onTabLongPress?.(route.key);

            return (
              <TabSlotItem
                key={route.key}
                label={label}
                focused={focused}
                width={tabWidth > 0 ? tabWidth : 0}
                accessibilityLabel={options.tabBarAccessibilityLabel}
                testID={options.tabBarButtonTestID}
                onPress={onPress}
                onLongPress={onLongPress}
                reduceMotion={Boolean(reduceMotion)}
                renderIcon={(props) =>
                  options.tabBarIcon ? options.tabBarIcon(props) : null
                }
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: HORIZONTAL_MARGIN,
    backgroundColor: "transparent",
  },
  barContainer: {
    width: "100%",
    position: "relative",
    backgroundColor: "transparent",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
  },
  activeCircleWrap: {
    position: "absolute",
    top: LIQUID_BULGE_HEIGHT - CIRCLE_SIZE / 2 + 1,
    left: 0,
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    shadowColor: "#C09CFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.42,
    shadowRadius: 10,
    elevation: 8,
  },
  activeCircle: {
    width: "100%",
    height: "100%",
    borderRadius: CIRCLE_SIZE / 2,
  },
  slotsRow: {
    position: "absolute",
    left: INNER_PAD,
    right: INNER_PAD,
    top: LIQUID_BULGE_HEIGHT,
    height: LIQUID_BAR_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tabSlot: {
    minHeight: 54,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 6,
    paddingBottom: 8,
  },
  iconSlot: {
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  label: {
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlign: "center",
  },
  labelActive: {
    color: ACTIVE_LABEL_COLOR,
    fontFamily: AUTH_FONTS.bold,
  },
  labelInactive: {
    color: INACTIVE_LABEL_COLOR,
  },
});
