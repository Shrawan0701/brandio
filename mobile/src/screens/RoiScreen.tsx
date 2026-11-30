import React, { useCallback, useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { TrendingUp } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { SPACING } from "../theme/tokens";
import {
  Card,
  EmptyState,
  LoadingBlock,
  MetricTile,
  ScreenContainer,
  ScreenHeader
} from "../components/UIPrimitives";
import { AreaTrendChart, BreakdownBars, RingGauge } from "../components/Charts";
import { useToast } from "../context/ToastContext";
import { fetchRoi } from "../lib/api";
import { formatMoney } from "../utils/format";

export default function RoiScreen({ navigation }: any) {
  const { colors, typo, currency } = useTheme();
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (cur = currency) => {
      try {
        const res = await fetchRoi(cur);
        setData(res);
      } catch (err: any) {
        showToast(err?.response?.data?.message || "Could not load ROI data", "error");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [currency, showToast]
  );

  useEffect(() => {
    load(currency);
  }, [load, currency]);

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingBlock label="Computing creator hourly ROI..." />
      </ScreenContainer>
    );
  }

  const cur = data?.currency || currency;
  const totals = data?.totals || {};
  const timeline = (data?.timeline || []).map((t: any) => ({
    label: t.month,
    value: Number(t.net ?? t.revenue) || 0,
    sublabel: t.hourly != null ? `${formatMoney(t.hourly, cur)}/hr` : undefined
  }));

  const grossRev = Number(totals.revenue) || 0;
  const netProfit = Number(totals.net) || 0;
  const marginRatio = grossRev > 0 ? Math.max(0, Math.min(1, netProfit / grossRev)) : 0;

  const platformBars = (data?.byPlatform || []).map((p: any) => ({
    label: p.name,
    value: Number(p.net) || 0,
    meta: p.hourly != null ? `${formatMoney(p.hourly, cur)}/hr` : `${p.deals} deals`
  }));

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Efficiency"
        title="Deal ROI"
        subtitle="Real net profit & effective hourly rate"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load(currency);
            }}
            tintColor={colors.accent}
          />
        }
      >
        <Card elevated style={styles.marginCard}>
          <View style={styles.marginRow}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={typo.eyebrow}>Net Profit</Text>
              <Text style={[styles.netBig, { color: colors.emeraldBright }]}>
                {formatMoney(netProfit, cur)}
              </Text>
              <Text style={[styles.marginSub, { color: colors.textSecondary }]}>
                {totals.avgHourly != null
                  ? `Avg ${formatMoney(totals.avgHourly, cur)}/hr across ${totals.hours || 0}h`
                  : "Log hours spent inside deals to unlock hourly rate"}
              </Text>
            </View>
            <RingGauge
              progress={marginRatio}
              size={82}
              strokeWidth={8}
              color={colors.emeraldBright}
              label={`${Math.round(marginRatio * 100)}%`}
              sublabel="margin"
            />
          </View>
        </Card>

        <View style={styles.grid}>
          <MetricTile label="Total Hours" value={`${totals.hours || 0}h`} hint={`${totals.withHourly || 0} logged`} />
          <MetricTile label="Expenses" value={formatMoney(totals.expenses || 0, cur)} tone="amber" />
        </View>

        <Card style={styles.card}>
          <Text style={[typo.h3, { marginBottom: 12 }]}>Net Profit Trend</Text>
          <AreaTrendChart data={timeline} currency={cur} />
        </Card>

        {platformBars.length ? (
          <Card style={styles.card}>
            <Text style={[typo.h3, { marginBottom: 12 }]}>Net ROI by Platform</Text>
            <BreakdownBars data={platformBars} currency={cur} />
          </Card>
        ) : null}

        {data?.top?.length ? (
          <Card style={styles.card}>
            <Text style={[typo.h3, { marginBottom: 10 }]}>Top Completed Deals</Text>
            {data.top.map((d: any) => (
              <Pressable
                key={d.id}
                onPress={() => navigation.navigate("DealWorkspace", { dealId: d.id })}
                style={[styles.rowItem, { borderTopColor: colors.border }]}
              >
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>{d.brand_name}</Text>
                  <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                    {d.roi?.hours != null ? `${d.roi.hours}h logged` : "Hours not logged"} ·{" "}
                    {d.roi?.hourly != null ? `${formatMoney(d.roi.hourly, cur)}/hr` : "Hourly pending"}
                  </Text>
                </View>
                <Text style={[styles.rowVal, { color: colors.emeraldBright }]}>
                  {formatMoney(d.roi?.net || 0, cur)}
                </Text>
              </Pressable>
            ))}
          </Card>
        ) : (
          <EmptyState
            icon={<TrendingUp size={22} color={colors.accentBright} />}
            title="No completed deal ROI yet"
            description="Complete a deal and log hours spent + expenses in its workspace to see real hourly earnings."
          />
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 48 },
  marginCard: { marginBottom: 12 },
  marginRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  netBig: { fontSize: 30, fontWeight: "900", letterSpacing: -1.1, fontVariant: ["tabular-nums"] },
  marginSub: { fontSize: 12, lineHeight: 17 },
  grid: { flexDirection: "row", gap: 10, marginBottom: 12 },
  card: { marginBottom: 12 },
  rowItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 11,
    borderTopWidth: 1
  },
  rowTitle: { fontSize: 14, fontWeight: "700" },
  rowSub: { fontSize: 12, marginTop: 2 },
  rowVal: { fontSize: 15, fontWeight: "800", fontVariant: ["tabular-nums"] }
});
