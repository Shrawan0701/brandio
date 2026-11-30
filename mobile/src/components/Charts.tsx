import React, { useMemo, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient as SvgGradient,
  Path,
  Rect,
  Stop
} from "react-native-svg";
import { useTheme } from "../context/ThemeContext";
import { RADII } from "../theme/tokens";
import { formatMoney } from "../utils/format";

export interface ChartDatum {
  label: string;
  value: number;
  sublabel?: string;
}

export interface BreakdownDatum {
  label: string;
  value: number;
  meta?: string;
}

function buildSmoothPaths(
  points: { x: number; y: number }[],
  baselineY: number
): { linePath: string; areaPath: string } {
  if (!points.length) return { linePath: "", areaPath: "" };
  if (points.length === 1) {
    const p = points[0];
    return {
      linePath: `M ${p.x - 18} ${p.y} L ${p.x + 18} ${p.y}`,
      areaPath: `M ${p.x - 18} ${baselineY} L ${p.x - 18} ${p.y} L ${p.x + 18} ${p.y} L ${p.x + 18} ${baselineY} Z`
    };
  }

  let line = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    line += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }

  const first = points[0];
  const last = points[points.length - 1];
  const area = `${line} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
  return { linePath: line, areaPath: area };
}

export function AreaTrendChart({
  data,
  currency = "INR",
  height = 196,
  accentColor
}: {
  data: ChartDatum[];
  currency?: string;
  height?: number;
  accentColor?: string;
}) {
  const { colors, isDark } = useTheme();
  const [width, setWidth] = useState(300);
  const [selectedIndex, setSelectedIndex] = useState<number>(
    data.length ? data.length - 1 : 0
  );

  const safeIdx = Math.min(Math.max(selectedIndex, 0), Math.max(data.length - 1, 0));

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 40) setWidth(w);
  };

  const strokeColor = accentColor || (isDark ? "#D4F24A" : "#0F3D2E");
  const gradTop = isDark ? "#D4F24A" : "#0F3D2E";

  const chartMeta = useMemo(() => {
    if (!data.length) return null;
    const padX = 18;
    const padTop = 14;
    const svgH = height - 66;
    const padBottom = 14;
    const plotW = Math.max(width - padX * 2, 40);
    const plotH = Math.max(svgH - padTop - padBottom, 40);
    const maxVal = Math.max(...data.map((d) => Number(d.value) || 0), 1);

    const pts = data.map((d, i) => {
      const val = Math.max(0, Number(d.value) || 0);
      const x =
        data.length === 1
          ? padX + plotW / 2
          : padX + (i / (data.length - 1)) * plotW;
      const y = padTop + plotH - (val / maxVal) * plotH;
      return { x, y, val, label: d.label, sublabel: d.sublabel };
    });

    const baselineY = padTop + plotH;
    const { linePath, areaPath } = buildSmoothPaths(pts, baselineY);

    return { svgH, padX, plotW, padTop, baselineY, pts, linePath, areaPath };
  }, [data, height, width]);

  if (!data.length || !chartMeta) {
    return (
      <View
        style={[
          styles.empty,
          { height, backgroundColor: colors.surfaceMuted, borderColor: colors.border }
        ]}
      >
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>
          No trend data recorded yet
        </Text>
      </View>
    );
  }

  const active = data[safeIdx];
  const prev = safeIdx > 0 ? Number(data[safeIdx - 1]?.value || 0) : null;
  const activeVal = Number(active?.value || 0);
  const deltaPct =
    prev !== null && prev > 0 ? Math.round(((activeVal - prev) / prev) * 100) : null;

  return (
    <View onLayout={onLayout}>
      <View
        style={[
          styles.tooltipRow,
          { backgroundColor: colors.surfaceMuted, borderColor: colors.border }
        ]}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={[styles.activeDot, { backgroundColor: strokeColor }]} />
          <View>
            <Text style={[styles.tooltipLabel, { color: colors.textSecondary }]}>
              {active?.label}
              {active?.sublabel ? ` · ${active.sublabel}` : ""}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {deltaPct !== null ? (
            <View
              style={[
                styles.deltaPill,
                {
                  backgroundColor:
                    deltaPct >= 0 ? colors.emeraldSoft : colors.dangerSoft
                }
              ]}
            >
              <Text
                style={[
                  styles.deltaText,
                  { color: deltaPct >= 0 ? colors.emeraldBright : colors.danger }
                ]}
              >
                {deltaPct >= 0 ? `+${deltaPct}%` : `${deltaPct}%`}
              </Text>
            </View>
          ) : null}
          <Text style={[styles.tooltipValue, { color: colors.text }]}>
            {formatMoney(activeVal, currency)}
          </Text>
        </View>
      </View>

      <View style={{ position: "relative", height: chartMeta.svgH }}>
        <Svg width={width} height={chartMeta.svgH}>
          <Defs>
            <SvgGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={gradTop} stopOpacity={isDark ? 0.34 : 0.22} />
              <Stop offset="100%" stopColor={gradTop} stopOpacity={0.0} />
            </SvgGradient>
          </Defs>

          {[0, 0.5, 1].map((step) => {
            const y =
              chartMeta.padTop +
              (chartMeta.baselineY - chartMeta.padTop) * step;
            return (
              <Line
                key={step}
                x1={chartMeta.padX}
                y1={y}
                x2={width - chartMeta.padX}
                y2={y}
                stroke={colors.border}
                strokeDasharray="4 4"
                strokeWidth={1}
              />
            );
          })}

          <Path d={chartMeta.areaPath} fill="url(#areaFill)" />
          <Path
            d={chartMeta.linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth={2.75}
            strokeLinecap="round"
          />

          {chartMeta.pts.map((pt, idx) => {
            const isSel = idx === safeIdx;
            return (
              <React.Fragment key={`${pt.label}-${idx}`}>
                {isSel ? (
                  <>
                    <Line
                      x1={pt.x}
                      y1={chartMeta.padTop}
                      x2={pt.x}
                      y2={chartMeta.baselineY}
                      stroke={strokeColor}
                      strokeOpacity={0.28}
                      strokeWidth={1.2}
                    />
                    <Circle
                      cx={pt.x}
                      cy={pt.y}
                      r={9}
                      fill={strokeColor}
                      fillOpacity={0.2}
                    />
                  </>
                ) : null}
                <Circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSel ? 4.8 : 3.2}
                  fill={isSel ? strokeColor : colors.surface}
                  stroke={strokeColor}
                  strokeWidth={2}
                />
              </React.Fragment>
            );
          })}
        </Svg>

        {/* Touchable hit columns */}
        <View style={styles.hitOverlay}>
          {chartMeta.pts.map((pt, idx) => (
            <Pressable
              key={`hit-${pt.label}-${idx}`}
              style={styles.hitCol}
              onPress={() => setSelectedIndex(idx)}
            />
          ))}
        </View>
      </View>

      <View style={styles.xLabelsRow}>
        {data.map((d, idx) => {
          const isSel = idx === safeIdx;
          return (
            <Pressable
              key={`lbl-${d.label}-${idx}`}
              onPress={() => setSelectedIndex(idx)}
              style={styles.xLabelCol}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.barLabel,
                  { color: isSel ? colors.text : colors.textMuted, fontWeight: isSel ? "800" : "600" }
                ]}
              >
                {d.label.slice(0, 6)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function BreakdownBars({
  data,
  currency = "INR"
}: {
  data: BreakdownDatum[];
  currency?: string;
}) {
  const { colors, isDark } = useTheme();
  const palette = isDark
    ? ["#D4F24A", "#22B568", "#F09B3E", "#2BA4A8"]
    : ["#0F3D2E", "#17130D", "#C67A1E", "#0F6B6E"];

  if (!data.length) {
    return (
      <Text style={[styles.emptyText, { color: colors.textMuted }]}>
        No breakdown data yet
      </Text>
    );
  }

  const total = data.reduce((sum, item) => sum + Math.max(0, Number(item.value) || 0), 0) || 1;
  const maxVal = Math.max(...data.map((item) => Math.max(0, Number(item.value) || 0)), 1);

  return (
    <View style={{ gap: 12 }}>
      {data.map((item, idx) => {
        const val = Math.max(0, Number(item.value) || 0);
        const sharePct = Math.round((val / total) * 100);
        const widthPct = Math.max(4, Math.round((val / maxVal) * 100));
        const barColor = palette[idx % palette.length];
        return (
          <View key={`${item.label}-${idx}`} style={{ gap: 5 }}>
            <View style={styles.bdHead}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 7, flex: 1 }}>
                <View style={[styles.bdDot, { backgroundColor: barColor }]} />
                <Text style={[styles.bdLabel, { color: colors.text }]} numberOfLines={1}>
                  {item.label}
                </Text>
                {item.meta ? (
                  <Text style={[styles.bdMeta, { color: colors.textMuted }]} numberOfLines={1}>
                    {item.meta}
                  </Text>
                ) : null}
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Text style={[styles.bdShare, { color: colors.textSecondary }]}>
                  {sharePct}%
                </Text>
                <Text style={[styles.bdVal, { color: colors.text }]}>
                  {formatMoney(val, currency)}
                </Text>
              </View>
            </View>
            <View style={[styles.bdTrack, { backgroundColor: colors.surfaceMuted }]}>
              <View
                style={[
                  styles.bdFill,
                  { width: `${widthPct}%`, backgroundColor: barColor }
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function BarChart3D({
  data,
  currency = "INR",
  height = 175
}: {
  data: ChartDatum[];
  currency?: string;
  height?: number;
}) {
  const { colors, isDark } = useTheme();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    data.length ? data.length - 1 : null
  );

  if (!data.length) {
    return (
      <View
        style={[
          styles.empty,
          { height, backgroundColor: colors.surfaceMuted, borderColor: colors.border }
        ]}
      >
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>
          No chart activity recorded yet
        </Text>
      </View>
    );
  }

  const maxVal = Math.max(...data.map((d) => Number(d.value) || 0), 1);
  const active = selectedIndex !== null ? data[selectedIndex] : null;
  const chartHeight = height - 48;

  return (
    <View>
      {active ? (
        <View
          style={[
            styles.tooltipRow,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border }
          ]}
        >
          <Text style={[styles.tooltipLabel, { color: colors.textSecondary }]}>
            {active.label}
          </Text>
          <Text style={[styles.tooltipValue, { color: colors.text }]}>
            {formatMoney(active.value, currency)}
          </Text>
        </View>
      ) : null}
      <View style={[styles.barsRow, { height: chartHeight + 26 }]}>
        {data.map((item, idx) => {
          const val = Number(item.value) || 0;
          const barH = Math.max(8, Math.round((val / maxVal) * chartHeight));
          const isSelected = idx === selectedIndex;
          return (
            <Pressable
              key={`${item.label}-${idx}`}
              style={styles.barCol}
              onPress={() => setSelectedIndex(idx)}
            >
              <View style={[styles.barTrack, { height: chartHeight }]}>
                <Svg width={24} height={barH}>
                  <Defs>
                    <SvgGradient id={`bar-${idx}`} x1="0" y1="0" x2="0" y2="1">
                      <Stop
                        offset="0%"
                        stopColor={
                          isSelected
                            ? colors.accent
                            : isDark
                              ? "#475569"
                              : "#17130D"
                        }
                        stopOpacity="1"
                      />
                      <Stop
                        offset="100%"
                        stopColor={
                          isSelected
                            ? colors.emerald
                            : isDark
                              ? "#2C2922"
                              : "#5C5546"
                        }
                        stopOpacity="0.9"
                      />
                    </SvgGradient>
                  </Defs>
                  <Rect
                    x={0}
                    y={0}
                    width={24}
                    height={barH}
                    rx={6}
                    fill={`url(#bar-${idx})`}
                  />
                </Svg>
              </View>
              <Text
                numberOfLines={1}
                style={[
                  styles.barLabel,
                  { color: isSelected ? colors.accentBright : colors.textMuted }
                ]}
              >
                {item.label.slice(0, 6)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function RingGauge({
  progress,
  size = 84,
  strokeWidth = 8,
  color,
  label,
  sublabel
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label: string;
  sublabel?: string;
}) {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clamped);

  return (
    <View style={[styles.ringWrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color || colors.accent}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
          fill="none"
        />
      </Svg>
      <View style={styles.ringCenter}>
        <Text style={[styles.ringValue, { color: colors.text }]}>{label}</Text>
        {sublabel ? (
          <Text style={[styles.ringSub, { color: colors.textMuted }]}>{sublabel}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RADII.md,
    borderWidth: 1
  },
  emptyText: { fontSize: 13 },
  tooltipRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.sm,
    borderWidth: 1
  },
  activeDot: { width: 8, height: 8, borderRadius: 4 },
  tooltipLabel: { fontSize: 12, fontWeight: "700" },
  tooltipValue: { fontSize: 14, fontWeight: "800", fontVariant: ["tabular-nums"] },
  deltaPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: RADII.pill },
  deltaText: { fontSize: 11, fontWeight: "800" },
  hitOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: "row"
  },
  hitCol: { flex: 1 },
  xLabelsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
  xLabelCol: { flex: 1, alignItems: "center" },
  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 6
  },
  barCol: { flex: 1, alignItems: "center" },
  barTrack: { justifyContent: "flex-end", alignItems: "center", width: "100%" },
  barLabel: { marginTop: 4, fontSize: 10, fontWeight: "600" },
  bdHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  bdDot: { width: 8, height: 8, borderRadius: 4 },
  bdLabel: { fontSize: 13, fontWeight: "700", flexShrink: 1 },
  bdMeta: { fontSize: 11 },
  bdShare: { fontSize: 11, fontWeight: "700", fontVariant: ["tabular-nums"] },
  bdVal: { fontSize: 13, fontWeight: "800", fontVariant: ["tabular-nums"] },
  bdTrack: { height: 7, borderRadius: 4, overflow: "hidden" },
  bdFill: { height: 7, borderRadius: 4 },
  ringWrap: { alignItems: "center", justifyContent: "center" },
  ringCenter: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center"
  },
  ringValue: { fontSize: 15, fontWeight: "800" },
  ringSub: { fontSize: 10 }
});
