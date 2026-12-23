import { C, F, R } from "@/constants/nightly-theme";
import { useEffect, useRef } from "react";
import {
    FlatList,
    NativeScrollEvent,
    NativeSyntheticEvent,
    StyleSheet,
    Text,
    View,
} from "react-native";

const ITEM_HEIGHT = 40;
const VISIBLE_ROWS = 5;
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ROWS;
const PAD_Y = (PICKER_HEIGHT - ITEM_HEIGHT) / 2;

const MINUTES = Array.from({ length: 61 }, (_, i) => i);
const SECONDS = Array.from({ length: 60 }, (_, i) => i);

interface WheelColumnProps {
  values: number[];
  selected: number;
  label: string;
  onChange: (val: number) => void;
}

function WheelColumn({ values, selected, label, onChange }: WheelColumnProps) {
  const listRef = useRef<FlatList<number>>(null);
  const lastIndexRef = useRef(selected);

  useEffect(() => {
    const safeIdx = Math.max(0, Math.min(values.length - 1, selected));
    if (lastIndexRef.current !== safeIdx) {
      lastIndexRef.current = safeIdx;
      requestAnimationFrame(() => {
        listRef.current?.scrollToOffset({
          offset: safeIdx * ITEM_HEIGHT,
          animated: false,
        });
      });
    }
  }, [selected, values.length]);

  const commitOffset = (offsetY: number) => {
    const rawIdx = Math.round(offsetY / ITEM_HEIGHT);
    const idx = Math.max(0, Math.min(values.length - 1, rawIdx));
    lastIndexRef.current = idx;
    const nextVal = values[idx];
    if (nextVal !== selected) {
      onChange(nextVal);
    }
  };

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    commitOffset(e.nativeEvent.contentOffset.y);
  };

  return (
    <View style={ws.colWrap}>
      <FlatList
        ref={listRef}
        data={values}
        keyExtractor={(v) => `${label}-${v}`}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        bounces={false}
        initialScrollIndex={Math.max(0, Math.min(values.length - 1, selected))}
        getItemLayout={(_, index) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index,
          index,
        })}
        contentContainerStyle={{ paddingVertical: PAD_Y }}
        onMomentumScrollEnd={handleMomentumEnd}
        onScrollEndDrag={(e) => {
          const { velocity, contentOffset } = e.nativeEvent;
          if (!velocity || Math.abs(velocity.y) < 0.05) {
            commitOffset(contentOffset.y);
          }
        }}
        renderItem={({ item }) => {
          const isSelected = item === selected;
          return (
            <View style={ws.item}>
              <Text style={[ws.itemText, isSelected && ws.itemTextActive]}>
                {String(item).padStart(2, "0")}
              </Text>
            </View>
          );
        }}
      />
      <Text style={ws.unit} pointerEvents="none">
        {label}
      </Text>
    </View>
  );
}

interface WheelDurationPickerProps {
  totalSeconds: number;
  onChangeSeconds: (nextSeconds: number) => void;
}

export function WheelDurationPicker({
  totalSeconds,
  onChangeSeconds,
}: WheelDurationPickerProps) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.min(60, Math.floor(safe / 60));
  const secs = safe % 60;

  const handleMinutes = (nextMins: number) => {
    const nextTotal = nextMins * 60 + secs;
    onChangeSeconds(nextTotal > 0 ? nextTotal : 60);
  };

  const handleSeconds = (nextSecs: number) => {
    const nextTotal = mins * 60 + nextSecs;
    onChangeSeconds(nextTotal > 0 ? nextTotal : 10);
  };

  return (
    <View style={ws.container}>
      <View pointerEvents="none" style={ws.selectionBar} />

      <View style={ws.columns}>
        <WheelColumn
          values={MINUTES}
          selected={mins}
          label="m"
          onChange={handleMinutes}
        />
        <Text style={ws.colon}>:</Text>
        <WheelColumn
          values={SECONDS}
          selected={secs}
          label="s"
          onChange={handleSeconds}
        />
      </View>
    </View>
  );
}

const ws = StyleSheet.create({
  container: {
    height: PICKER_HEIGHT,
    borderRadius: R.lg,
    backgroundColor: C.bgCard,
    borderWidth: 1,
    borderColor: "rgba(185, 138, 245, 0.16)",
    justifyContent: "center",
    overflow: "hidden",
  },
  selectionBar: {
    position: "absolute",
    left: 12,
    right: 12,
    height: ITEM_HEIGHT,
    borderRadius: R.md,
    backgroundColor: "rgba(196, 162, 255, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(196, 162, 255, 0.34)",
  },
  columns: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  colWrap: {
    width: 84,
    height: PICKER_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
  },
  item: {
    height: ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  itemText: {
    color: C.textDim,
    fontSize: F.lg,
    fontWeight: "600",
  },
  itemTextActive: {
    color: "#E9D5FF",
    fontSize: F.xl,
    fontWeight: "800",
  },
  unit: {
    position: "absolute",
    right: 6,
    color: C.lavender,
    fontSize: F.xs,
    fontWeight: "700",
  },
  colon: {
    color: C.lavender,
    fontSize: F.xl,
    fontWeight: "800",
    marginHorizontal: 2,
  },
});