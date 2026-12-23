// Home Screen — Cozy Dreamscape Redesign
import { CircularProgress } from "@/components/nightly/CircularProgress";
import { MoonIllustration } from "@/components/nightly/MoonIllustration";
import {
  CheckIcon,
  ChevronRightIcon,
  SparkleIcon,
} from "@/components/nightly/NightlyIcons";
import { NightSkyBackground } from "@/components/nightly/NightSkyBackground";
import { ProfileAvatar } from "@/components/nightly/ui/ProfileAvatar";
import { C, F, R, S, shadow } from "@/constants/nightly-theme";
import { useUserProfile } from "@/store/profile-store";
import { useRoutine } from "@/store/routine-store";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LIQUID_CONTENT_CLEARANCE } from "@/components/nightly/ui/LiquidBulgeTabBar";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 20) return "Good evening,";
  if (hour >= 17) return "Good evening,";
  if (hour >= 12) return "Good afternoon,";
  return "Good morning,";
}

function getMotivationalTag(pct: number): string {
  if (pct === 100) return "Your night is complete. Well done!";
  if (pct >= 60) return "Your night is unfolding beautifully.";
  if (pct > 0) return "Every step takes you closer to rest.";
  return "Slow down. Breathe. Make tonight yours.";
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { items } = useRoutine();
  const { nickname, avatarUri } = useUserProfile();
  const completed = items.filter((i) => i.completed).length;
  const total = items.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const preview = items.slice(0, 4);
  const greeting = useMemo(() => getGreeting(), []);
  const greetingTitle = nickname ? `Good night, ${nickname}!` : "Good night!";

  return (
    <NightSkyBackground>
      <SafeAreaView style={s.safe} edges={["top"]}>
        <ScrollView
          contentContainerStyle={s.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Header ── */}
          <View style={s.header}>
            <View style={s.logoRow}>
              <SparkleIcon size={16} color={C.lavender} strokeWidth={1.5} />
              <Text style={s.logoText}>NIGHTLY</Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push("/profile")}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              hitSlop={6}
            >
              <ProfileAvatar
                key={avatarUri ?? "default"}
                uri={avatarUri}
                size={48}
                borderWidth={2}
              />
            </TouchableOpacity>
          </View>

          {/* ── Welcome Hero — organic layout ── */}
          <View style={s.hero}>
            {/* Text block */}
            <View style={s.heroText}>
              <Text style={s.greetLabel}>{greeting}</Text>
              <Text
                style={s.greetName}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {greetingTitle}
              </Text>
              <Text style={s.greetSub}>
                Slow down. Breathe.{"\n"}Make tonight yours.
              </Text>
            </View>

            {/* Floating moon — clean without empty glow box */}
            <View style={s.moonWrap} pointerEvents="none">
              <MoonIllustration size={98} />
            </View>
          </View>

          {/* ── Tonight's Progress ── */}
          <View style={[s.card, s.progressCard]}>
            {/* Card inner top highlight (soft 3D) */}
            <View style={s.cardHighlight} />

            <View style={s.progressTop}>
              <Text style={s.cardTitle}>Tonight&apos;s Progress</Text>
              <SparkleIcon size={15} color={C.lavender} strokeWidth={1.4} />
            </View>

            <View style={s.progressBody}>
              {/* Large dimensional ring */}
              <CircularProgress percentage={pct} size={116} strokeWidth={10} />

              {/* Right-side info */}
              <View style={s.progressInfo}>
                <View style={s.statRow}>
                  <Text style={s.statBig}>{completed}</Text>
                  <Text style={s.statSep}> / </Text>
                  <Text style={s.statTotal}>{total}</Text>
                </View>
                <Text style={s.statLabel}>tasks completed</Text>

                {/* Slim progress bar */}
                <View style={s.barTrack}>
                  <LinearGradient
                    colors={["#EEE4FF", "#B98AF5", "#8B5CF6"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[s.barFill, { width: `${pct}%` as any }]}
                  />
                </View>

                <Text style={s.statHint}>{getMotivationalTag(pct)}</Text>
              </View>
            </View>
          </View>

          {/* ── Routine Preview ── */}
          <View style={s.sectionRow}>
            <Text style={s.sectionTitle}>Your Night Routine</Text>
            <TouchableOpacity
              onPress={() => router.push("/routine")}
              activeOpacity={0.7}
            >
              <View style={s.seeAllRow}>
                <Text style={s.seeAll}>See all</Text>
                <ChevronRightIcon size={13} color={C.lavender} />
              </View>
            </TouchableOpacity>
          </View>

          <View style={s.routineCard}>
            <View style={s.cardHighlight} />
            {preview.length === 0 ? (
              <View style={s.emptyRoutine}>
                <Text style={s.emptyText}>
                  No activities yet — add some in Routine!
                </Text>
              </View>
            ) : (
              preview.map((item, idx) => (
                <View
                  key={item.id}
                  style={[
                    s.routineItem,
                    item.completed && s.routineItemDone,
                    idx < preview.length - 1 && s.routineItemBorder,
                  ]}
                >
                  <View style={[s.check, item.completed && s.checkDone]}>
                    {item.completed && (
                      <CheckIcon size={11} color="#fff" strokeWidth={2.8} />
                    )}
                  </View>
                  <Text
                    style={[s.routineText, item.completed && s.routineTextDone]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  {item.completed && (
                    <View style={s.doneBadge}>
                      <Text style={s.doneBadgeText}>done</Text>
                    </View>
                  )}
                </View>
              ))
            )}
            {items.length > 4 && (
              <TouchableOpacity
                onPress={() => router.push("/routine")}
                activeOpacity={0.7}
                style={s.moreRow}
              >
                <Text style={s.moreText}>
                  +{items.length - 4} more activities
                </Text>
                <ChevronRightIcon size={12} color={C.lavender} />
              </TouchableOpacity>
            )}
          </View>

          {/* ── CTA Button ── */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => router.push("/routine")}
            style={s.ctaWrap}
          >
            <LinearGradient
              colors={["#C4A2FF", "#9B6BE8", "#7C3FD6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.ctaBtn}
            >
              {/* Inner top highlight */}
              <View style={s.ctaHighlight} />
              <SparkleIcon
                size={17}
                color="rgba(255,255,255,0.90)"
                strokeWidth={1.6}
              />
              <Text style={s.ctaText}>Start My Night</Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={{ height: insets.bottom + LIQUID_CONTENT_CLEARANCE }} />
        </ScrollView>
      </SafeAreaView>
    </NightSkyBackground>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: S.base,
    paddingTop: S.base,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: S.xl,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: S.xs,
  },
  logoText: {
    color: C.textPrimary,
    fontSize: F.sm,
    fontWeight: "800",
    letterSpacing: 3.0,
  },
  iconPill: {
    width: 38,
    height: 38,
    borderRadius: R.full,
    backgroundColor: C.bgCard,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(185,138,245,0.18)",
    ...shadow.cardSm,
  },

  // Hero
  hero: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: S.lg,
    gap: S.sm,
  },
  heroText: {
    flex: 1,
    paddingTop: S.xs,
    minWidth: 0,
  },
  greetLabel: {
    color: C.textMuted,
    fontSize: F.sm,
    fontWeight: "500",
    marginBottom: 2,
    letterSpacing: 0.2,
  },
  greetName: {
    color: C.textPrimary,
    fontSize: F.xxl,
    fontWeight: "800",
    letterSpacing: -0.8,
    lineHeight: 36,
    marginBottom: S.sm,
  },
  greetSub: {
    color: C.lavender,
    fontSize: F.sm,
    fontWeight: "500",
    lineHeight: 20,
  },
  moonWrap: {
    marginTop: 2,
    marginRight: -4,
    flexShrink: 0,
  },

  // Cards
  card: {
    borderRadius: R.xl,
    backgroundColor: C.bgCard,
    borderWidth: 1,
    borderColor: "rgba(185,138,245,0.14)",
    overflow: "hidden",
    marginBottom: S.base,
    ...shadow.card,
  },
  cardHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
  },

  // Progress Card
  progressCard: {
    padding: S.base,
  },
  progressTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: S.base,
  },
  cardTitle: {
    color: C.textSoft,
    fontSize: F.base,
    fontWeight: "700",
    letterSpacing: 0.1,
  },
  progressBody: {
    flexDirection: "row",
    alignItems: "center",
    gap: S.base,
  },
  progressInfo: { flex: 1 },
  statRow: { flexDirection: "row", alignItems: "baseline", marginBottom: 2 },
  statBig: {
    color: C.textPrimary,
    fontSize: F.xxxl,
    fontWeight: "800",
    letterSpacing: -1.2,
  },
  statSep: {
    color: C.textDim,
    fontSize: F.xl,
    fontWeight: "300",
    marginHorizontal: 2,
  },
  statTotal: { color: C.textMuted, fontSize: F.xl, fontWeight: "500" },
  statLabel: {
    color: C.textMuted,
    fontSize: F.xs,
    fontWeight: "500",
    marginBottom: S.sm,
  },
  barTrack: {
    height: 5,
    backgroundColor: "rgba(185,138,245,0.12)",
    borderRadius: R.full,
    overflow: "hidden",
    marginBottom: S.sm,
  },
  barFill: {
    height: 5,
    borderRadius: R.full,
  },
  statHint: {
    color: C.lavenderSoft,
    fontSize: F.xs,
    fontWeight: "500",
    lineHeight: 17,
  },

  // Section header
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: S.sm,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    color: C.textSoft,
    fontSize: F.base,
    fontWeight: "700",
  },
  seeAllRow: { flexDirection: "row", alignItems: "center", gap: 2 },
  seeAll: {
    color: C.lavender,
    fontSize: F.xs,
    fontWeight: "600",
  },

  // Routine Card
  routineCard: {
    borderRadius: R.xl,
    backgroundColor: C.bgCard,
    borderWidth: 1,
    borderColor: "rgba(185,138,245,0.14)",
    overflow: "hidden",
    marginBottom: S.base,
    ...shadow.card,
  },
  emptyRoutine: {
    paddingVertical: S.xl,
    paddingHorizontal: S.base,
    alignItems: "center",
  },
  emptyText: {
    color: C.textMuted,
    fontSize: F.sm,
    textAlign: "center",
  },
  routineItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: S.base,
    paddingVertical: 13,
    gap: S.md,
  },
  routineItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(185,138,245,0.08)",
  },
  routineItemDone: {
    backgroundColor: "rgba(140,100,220,0.10)",
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: R.full,
    borderWidth: 1.5,
    borderColor: C.textDim,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  checkDone: {
    backgroundColor: C.lavender,
    borderColor: C.lavender,
  },
  routineText: {
    flex: 1,
    color: C.textPrimary,
    fontSize: F.base,
    fontWeight: "500",
  },
  routineTextDone: {
    color: C.textMuted,
    textDecorationLine: "line-through",
  },
  doneBadge: {
    backgroundColor: "rgba(185,138,245,0.16)",
    borderRadius: R.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  doneBadgeText: {
    color: C.lavender,
    fontSize: F.xxs,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  moreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: S.base,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(185,138,245,0.08)",
  },
  moreText: {
    color: C.lavender,
    fontSize: F.xs,
    fontWeight: "600",
  },

  // CTA
  ctaWrap: {
    marginBottom: S.base,
    borderRadius: R.xl,
    shadowColor: "#9B6BE8",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: S.sm,
    paddingVertical: 17,
    borderRadius: R.xl,
    overflow: "hidden",
  },
  ctaHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  ctaText: {
    color: "#fff",
    fontSize: F.base,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
});
