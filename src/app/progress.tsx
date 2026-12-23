// Progress Screen — Cozy Dreamscape Redesign
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LIQUID_CONTENT_CLEARANCE } from '@/components/nightly/ui/LiquidBulgeTabBar';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgGrad, Rect, Stop, Text as SvgText, Circle } from 'react-native-svg';
import { C, F, R, S, shadow } from '@/constants/nightly-theme';
import { DayRecord, useRoutine } from '@/store/routine-store';
import { NightSkyBackground } from '@/components/nightly/NightSkyBackground';
import { SparkleIcon, TrophyIcon, FireIcon } from '@/components/nightly/NightlyIcons';
import { CircularProgress } from '@/components/nightly/CircularProgress';
import { MoonSmall } from '@/components/nightly/MoonIllustration';

// ── Helpers ───────────────────────────────────────────────────────────
function getLastNDays(n: number): string[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return d.toISOString().slice(0, 10);
  });
}

function getDayLabel(dateStr: string): string {
  const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  return days[new Date(dateStr + 'T12:00:00').getDay()];
}

// ── Week Chart ────────────────────────────────────────────────────────
function WeekChart({ history, today }: { history: DayRecord[]; today: string }) {
  const days = getLastNDays(7);
  const histMap = new Map(history.map(r => [r.date, r]));

  const BAR_MAX_H = 72;
  const BAR_W = 30;
  const CHART_W = 320;
  const GAP = (CHART_W - 7 * BAR_W) / 8;

  return (
    <View style={{ paddingVertical: S.sm }}>
      <Svg width="100%" height={BAR_MAX_H + 40} viewBox={`0 0 ${CHART_W} ${BAR_MAX_H + 40}`}>
        <Defs>
          <SvgGrad id="todayBar" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%"   stopColor="#EEE4FF" />
            <Stop offset="100%" stopColor="#8B5CF6" />
          </SvgGrad>
          <SvgGrad id="pastBar" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%"   stopColor="#C4A2FF" stopOpacity="0.60" />
            <Stop offset="100%" stopColor="#6B3FA0" stopOpacity="0.40" />
          </SvgGrad>
        </Defs>

        {days.map((day, i) => {
          const rec = histMap.get(day);
          const pct = rec && rec.total > 0 ? rec.completed / rec.total : 0;
          const barH = Math.max(pct * BAR_MAX_H, pct > 0 ? 5 : 2);
          const x = GAP + i * (BAR_W + GAP);
          const isToday = day === today;

          return (
            <React.Fragment key={day}>
              {/* Track */}
              <Rect
                x={x} y={0}
                width={BAR_W} height={BAR_MAX_H}
                rx={8}
                fill="rgba(185,138,245,0.08)"
              />
              {/* Fill */}
              {pct > 0 && (
                <Rect
                  x={x}
                  y={BAR_MAX_H - barH}
                  width={BAR_W}
                  height={barH}
                  rx={8}
                  fill={isToday ? 'url(#todayBar)' : 'url(#pastBar)'}
                />
              )}
              {/* Today dot */}
              {isToday && pct === 0 && (
                <Circle
                  cx={x + BAR_W / 2}
                  cy={BAR_MAX_H - 4}
                  r={4}
                  fill="#B98AF5"
                  opacity="0.5"
                />
              )}
              {/* Day label */}
              <SvgText
                x={x + BAR_W / 2}
                y={BAR_MAX_H + 18}
                textAnchor="middle"
                fontSize={10}
                fill={isToday ? '#D9B9FF' : '#5E5478'}
                fontWeight={isToday ? '700' : '400'}
              >
                {getDayLabel(day)}
              </SvgText>
              {isToday && (
                <SvgText
                  x={x + BAR_W / 2}
                  y={BAR_MAX_H + 32}
                  textAnchor="middle"
                  fontSize={7}
                  fill="#B98AF5"
                  fontWeight="700"
                >
                  TODAY
                </SvgText>
              )}
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────
interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  accent?: string;
}

function StatCard({ icon, label, value, sub, accent }: StatCardProps) {
  return (
    <View style={st.card}>
      <View style={st.cardHighlight} />
      <View style={[st.iconWrap, { backgroundColor: accent ? `${accent}18` : 'rgba(185,138,245,0.10)' }]}>
        {icon}
      </View>
      <Text style={st.value}>{value}</Text>
      <Text style={st.label}>{label}</Text>
      {sub ? <Text style={st.sub}>{sub}</Text> : null}
    </View>
  );
}

const st = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: C.bgCard,
    borderRadius: R.lg,
    padding: S.base,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(185,138,245,0.12)',
    minHeight: 118,
    justifyContent: 'center',
    overflow: 'hidden',
    ...shadow.cardSm,
  },
  cardHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: R.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  value: {
    color: C.textPrimary,
    fontSize: F.xxl,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  label: {
    color: C.textMuted,
    fontSize: F.xxs,
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  sub: { color: C.textDim, fontSize: F.xxs, textAlign: 'center' },
});

// ── Day History Row ───────────────────────────────────────────────────
function DayHistoryRow({ record, isToday }: { record: DayRecord; isToday: boolean }) {
  const pct = record.total > 0 ? Math.round((record.completed / record.total) * 100) : 0;
  const d = new Date(record.date + 'T12:00:00');
  const label = isToday
    ? 'Today'
    : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <View style={hr.row}>
      <View style={{ width: 72 }}>
        <Text style={[hr.date, isToday && hr.dateToday]}>{label}</Text>
      </View>
      <View style={hr.track}>
        <LinearGradient
          colors={isToday ? ['#EEE4FF', '#B98AF5', '#8B5CF6'] : ['#C4A2FF', '#6B3FA0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[hr.fill, { width: `${pct}%` as any }]}
        />
      </View>
      <Text style={[hr.pct, isToday && hr.pctToday]}>{pct}%</Text>
    </View>
  );
}

const hr = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.md,
    marginBottom: 10,
  },
  date: { color: C.textMuted, fontSize: F.xs, fontWeight: '500' },
  dateToday: { color: C.lavender, fontWeight: '700' },
  track: {
    flex: 1,
    height: 7,
    backgroundColor: 'rgba(185,138,245,0.10)',
    borderRadius: R.full,
    overflow: 'hidden',
  },
  fill: {
    height: 7,
    borderRadius: R.full,
  },
  pct: {
    color: C.textMuted,
    fontSize: F.xs,
    width: 32,
    textAlign: 'right',
    fontWeight: '600',
  },
  pctToday: { color: C.lavenderSoft },
});

// ── Progress Screen ───────────────────────────────────────────────────
export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const { items, history } = useRoutine();
  const today = new Date().toISOString().slice(0, 10);

  const completed = items.filter(i => i.completed).length;
  const total = items.length;
  const todayPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const weekDays = useMemo(() => getLastNDays(7), []);
  const histMap  = useMemo(() => new Map(history.map(r => [r.date, r])), [history]);

  const streak = useMemo(() => {
    let s = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const rec = histMap.get(key);
      if (rec && rec.total > 0 && rec.completed === rec.total) s++;
      else if (i === 0 && (!rec || rec.completed < rec.total)) {
        // today not done yet — keep scanning
      } else break;
    }
    return s;
  }, [histMap]);

  const weeklyCount = useMemo(() =>
    weekDays.filter(d => {
      const rec = histMap.get(d);
      return rec && rec.total > 0 && rec.completed > 0;
    }).length,
    [weekDays, histMap]
  );

  const encouragement = useMemo(() => {
    if (todayPct === 100) return 'Perfect tonight! You are absolutely crushing it.';
    if (todayPct >= 60)   return 'Great progress tonight. Keep the momentum!';
    if (todayPct > 0)     return 'Good start! Every step forward counts.';
    if (streak >= 3)      return `${streak}-night streak! Don't stop now.`;
    return 'Ready to build a beautiful night routine?';
  }, [todayPct, streak]);

  const recentHistory = useMemo(() =>
    weekDays
      .map(d => histMap.get(d) || { date: d, completed: 0, total: items.length })
      .reverse(),
    [weekDays, histMap, items.length]
  );

  return (
    <NightSkyBackground>
      <SafeAreaView style={s.safe} edges={['top']}>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

          {/* ── Header ── */}
          <View style={s.header}>
            <View>
              <Text style={s.headerTitle}>Progress</Text>
              <Text style={s.headerSub}>Your routine journey</Text>
            </View>
            <View style={s.sparkleWrap}>
              <SparkleIcon size={22} color={C.lavender} strokeWidth={1.4} />
            </View>
          </View>

          {/* ── Tonight's Overview Card ── */}
          <View style={[s.card, s.overviewCard]}>
            <View style={s.cardHighlight} />
            <View style={s.overviewLeft}>
              <Text style={s.overviewTag}>Tonight</Text>
              <Text style={s.overviewDate}>
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long', month: 'long', day: 'numeric',
                })}
              </Text>
              <Text style={s.overviewEncourage}>{encouragement}</Text>

              {/* Slim progress bar inside overview */}
              <View style={s.overviewBar}>
                <LinearGradient
                  colors={['#EEE4FF', '#B98AF5', '#8B5CF6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[s.overviewFill, { width: `${todayPct}%` as any }]}
                />
              </View>
            </View>

            <CircularProgress
              percentage={todayPct}
              size={102}
              strokeWidth={9}
              sublabel="done"
            />
          </View>

          {/* ── Stat Cards Row ── */}
          <View style={s.statsRow}>
            <StatCard
              icon={<TrophyIcon size={20} color={C.lavender} />}
              label="Completed"
              value={String(completed)}
              sub={`of ${total} tasks`}
              accent={C.lavender}
            />
            <StatCard
              icon={<FireIcon size={20} color="#E8956D" />}
              label="Streak"
              value={String(streak)}
              sub={streak === 1 ? '1 night' : streak > 1 ? `${streak} nights` : 'Start tonight'}
              accent="#E8956D"
            />
            <StatCard
              icon={<SparkleIcon size={20} color="#7ED9A5" strokeWidth={1.4} />}
              label="This Week"
              value={`${weeklyCount}/7`}
              sub="active days"
              accent="#7ED9A5"
            />
          </View>

          {/* ── Weekly Chart ── */}
          <View style={[s.card, s.sectionCard]}>
            <View style={s.cardHighlight} />
            <View style={s.sectionTitleRow}>
              <Text style={s.sectionTitle}>Weekly Overview</Text>
              <MoonSmall size={18} />
            </View>
            <WeekChart history={history} today={today} />
          </View>

          {/* ── Recent History ── */}
          <View style={[s.card, s.sectionCard]}>
            <View style={s.cardHighlight} />
            <Text style={s.sectionTitle}>Recent History</Text>
            <View style={{ marginTop: S.base }}>
              {recentHistory.map(r => (
                <DayHistoryRow key={r.date} record={r} isToday={r.date === today} />
              ))}
            </View>
          </View>

          <View style={{ height: insets.bottom + LIQUID_CONTENT_CLEARANCE }} />
        </ScrollView>
      </SafeAreaView>
    </NightSkyBackground>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: S.base, paddingTop: S.base },

  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: S.lg,
  },
  headerTitle: {
    color: C.textPrimary,
    fontSize: F.xxl,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  headerSub: {
    color: C.textMuted,
    fontSize: F.sm,
    marginTop: 2,
  },
  sparkleWrap: {
    width: 40,
    height: 40,
    borderRadius: R.full,
    backgroundColor: C.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(185,138,245,0.18)',
  },

  // Generic card
  card: {
    backgroundColor: C.bgCard,
    borderRadius: R.xl,
    borderWidth: 1,
    borderColor: 'rgba(185,138,245,0.14)',
    overflow: 'hidden',
    ...shadow.card,
  },
  cardHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },

  // Overview
  overviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: S.base,
    marginBottom: S.base,
    gap: S.base,
  },
  overviewLeft: { flex: 1 },
  overviewTag: {
    color: C.lavender,
    fontSize: F.xxs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.8,
    marginBottom: 4,
  },
  overviewDate: {
    color: C.textPrimary,
    fontSize: F.base,
    fontWeight: '700',
    marginBottom: 6,
  },
  overviewEncourage: {
    color: C.textMuted,
    fontSize: F.xs,
    lineHeight: 18,
    marginBottom: S.sm,
  },
  overviewBar: {
    height: 4,
    backgroundColor: 'rgba(185,138,245,0.12)',
    borderRadius: R.full,
    overflow: 'hidden',
  },
  overviewFill: {
    height: 4,
    borderRadius: R.full,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    gap: S.sm,
    marginBottom: S.base,
  },

  // Section card
  sectionCard: {
    padding: S.base,
    marginBottom: S.base,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sectionTitle: {
    color: C.textSoft,
    fontSize: F.base,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
});
