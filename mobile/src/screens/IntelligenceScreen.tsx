import React, { useCallback, useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { Activity, RefreshCw } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { SPACING } from "../theme/tokens";
import {
  Card,
  LoadingBlock,
  MetricTile,
  ScreenContainer,
  ScreenHeader,
  StatusBadge
} from "../components/UIPrimitives";
import { AreaTrendChart, BreakdownBars } from "../components/Charts";
import { useToast } from "../context/ToastContext";
import { fetchAiBrief, fetchIntelligence } from "../lib/api";
import { formatMoney } from "../utils/format";

export default function IntelligenceScreen({ navigation }: any) {
  const { colors, typo, currency } = useTheme();
  const { showToast } = useToast();
  const [intel, setIntel] = useState<any>(null);
  const [brief, setBrief] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (cur = currency) => {
      try {
        const [iRes, bRes] = await Promise.all([
          fetchIntelligence(cur),
          fetchAiBrief().catch(() => null)
        ]);
        setIntel(iRes);
        setBrief(bRes);
      } catch (err: any) {
        showToast(err?.response?.data?.message || "Could not load insights", "error");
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
        <LoadingBlock label="Synthesizing creator business brief..." />
      </ScreenContainer>
    );
  }

  const cur = intel?.currency || currency;
  const totals = intel?.totals || {};
  const trend = (intel?.revenueTrend || []).map((t: any) => ({
    label: t.label,
    value: Number(t.revenue) || 0,
    sublabel: `${t.deals || 0} deals`
  }));

  const brandBars = (intel?.brandRevenue || []).slice(0, 6).map((b: any) => ({
    label: b.brand,
    value: Number(b.revenue) || 0,
    meta: `${b.deals} deals`
  }));

  const platformBars = (intel?.platformRevenue || []).map((p: any) => ({
    label: p.platform,
    value: Number(p.revenue) || 0,
    meta: `${p.deals} deals`
  }));

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Insights"
        title="Business Brief"
        subtitle={`Momentum & partner mix (${cur})`}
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
        <Card elevated style={[styles.briefCard, { borderColor: colors.borderWarm }]}>
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Activity size={17} color={colors.accentBright} />
              <Text style={typo.eyebrow}>Executive Brief</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <StatusBadge status={brief?.source === "ai" ? "pro" : "active"} />
              <Pressable onPress={() => load(currency)} hitSlop={8}>
                <RefreshCw size={15} color={colors.textSecondary} />
              </Pressable>
            </View>
          </View>
          <Text style={[styles.briefText, { color: colors.text }]}>
            {brief?.brief || "Add and complete deals to generate your personalized business brief."}
          </Text>
        </Card>

        <View style={styles.grid}>
          <MetricTile label="Completed Value" value={formatMoney(totals.totalEarned || 0, cur)} tone="emerald" />
          <MetricTile label="Avg Deal Value" value={formatMoney(totals.avgDealValue || 0, cur)} tone="teal" />
        </View>

        <Card style={styles.card}>
          <Text style={[typo.h3, { marginBottom: 12 }]}>Revenue Momentum</Text>
          <AreaTrendChart data={trend} currency={cur} />
        </Card>

        {brandBars.length ? (
          <Card style={styles.card}>
            <Text style={[typo.h3, { marginBottom: 12 }]}>Top Brand Partners</Text>
            <BreakdownBars data={brandBars} currency={cur} />
          </Card>
        ) : null}

        {platformBars.length ? (
          <Card style={styles.card}>
            <Text style={[typo.h3, { marginBottom: 12 }]}>Channel Mix</Text>
            <BreakdownBars data={platformBars} currency={cur} />
          </Card>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 48 },
  briefCard: { marginBottom: 14, gap: 10 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  briefText: { fontSize: 14, lineHeight: 21 },
  grid: { flexDirection: "row", gap: 10, marginBottom: 12 },
  card: { marginBottom: 12 }
});
