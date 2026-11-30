import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Download, FileSpreadsheet, FileText } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { SPACING } from "../theme/tokens";
import {
  Card,
  LoadingBlock,
  MetricTile,
  ScreenContainer,
  ScreenHeader
} from "../components/UIPrimitives";
import { AreaTrendChart, BreakdownBars, RingGauge } from "../components/Charts";
import TactileButton from "../components/TactileButton";
import { useToast } from "../context/ToastContext";
import { API_BASE_URL, fetchAnalytics, fetchIntelligence, getAuthToken } from "../lib/api";
import { formatMoney } from "../utils/format";

export default function AnalyticsScreen({ navigation }: any) {
  const { colors, typo, currency } = useTheme();
  const { showToast } = useToast();
  const [analytics, setAnalytics] = useState<any>(null);
  const [intel, setIntel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const load = useCallback(
    async (cur = currency) => {
      try {
        const [aRes, iRes] = await Promise.all([
          fetchAnalytics(cur),
          fetchIntelligence(cur).catch(() => null)
        ]);
        setAnalytics(aRes);
        setIntel(iRes);
      } catch (err: any) {
        showToast(err?.response?.data?.message || "Could not load analytics", "error");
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

  const downloadReport = async (kind: "pdf" | "csv") => {
    const isPdf = kind === "pdf";
    isPdf ? setExportingPdf(true) : setExportingCsv(true);
    try {
      const token = await getAuthToken();
      const cur = analytics?.currency || currency;
      const endpoint = isPdf
        ? `${API_BASE_URL}/api/analytics/export-pdf?currency=${encodeURIComponent(cur)}`
        : `${API_BASE_URL}/api/analytics/export`;
      const filename = isPdf ? "brandio-analytics-report.pdf" : "brandio-analytics.csv";
      const target = new File(Paths.document, filename);
      const result = await File.downloadFileAsync(endpoint, target, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        idempotent: true
      });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(result.uri, {
          mimeType: isPdf ? "application/pdf" : "text/csv",
          UTI: isPdf ? "com.adobe.pdf" : "public.comma-separated-values-text"
        });
      } else {
        showToast(`${isPdf ? "PDF report" : "CSV"} saved to app storage`, "success");
      }
    } catch {
      showToast(`Could not export ${isPdf ? "PDF report" : "analytics CSV"}`, "error");
    } finally {
      isPdf ? setExportingPdf(false) : setExportingCsv(false);
    }
  };

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingBlock label="Crunching revenue analytics..." />
      </ScreenContainer>
    );
  }

  const cur = analytics?.currency || currency;
  const counts = analytics?.counts || {};
  const totalDeals = Number(counts.total_deals) || 0;
  const completedDeals = Number(counts.completed) || 0;
  const completionRate = totalDeals > 0 ? completedDeals / totalDeals : 0;

  const trend = (intel?.revenueTrend || []).map((t: any) => ({
    label: t.label,
    value: Number(t.revenue) || 0,
    sublabel: `${t.deals || 0} deals`
  }));

  const platformBars = (intel?.platformRevenue || []).map((p: any) => ({
    label: p.platform,
    value: Number(p.revenue) || 0,
    meta: `${p.deals} deals`
  }));

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Reporting"
        title="Analytics"
        subtitle={`Performance & exportable reports (${cur})`}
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
        <Card elevated style={styles.topCard}>
          <View style={styles.topRow}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={typo.eyebrow}>Total Earned</Text>
              <Text style={[styles.bigEarned, { color: colors.emeraldBright }]}>
                {formatMoney(analytics?.totalEarned || 0, cur)}
              </Text>
              <Text style={[styles.topMeta, { color: colors.textSecondary }]}>
                {completedDeals} of {totalDeals} deals completed
              </Text>
            </View>
            <RingGauge
              progress={completionRate}
              size={80}
              strokeWidth={8}
              color={colors.emeraldBright}
              label={`${Math.round(completionRate * 100)}%`}
              sublabel="paid"
            />
          </View>
        </Card>

        <View style={styles.grid}>
          <MetricTile label="Pending Pipeline" value={formatMoney(analytics?.pendingAmount || 0, cur)} tone="amber" />
          <MetricTile label="This Month" value={formatMoney(analytics?.thisMonth || 0, cur)} tone="teal" />
        </View>

        <Card style={styles.card}>
          <Text style={[typo.h3, { marginBottom: 12 }]}>6-Month Revenue Trend</Text>
          <AreaTrendChart data={trend} currency={cur} />
        </Card>

        {platformBars.length ? (
          <Card style={styles.card}>
            <Text style={[typo.h3, { marginBottom: 12 }]}>Platform Breakdown</Text>
            <BreakdownBars data={platformBars} currency={cur} />
          </Card>
        ) : null}

        <View style={styles.exportGroup}>
          <TactileButton
            title="Download PDF Report"
            variant="primary"
            loading={exportingPdf}
            icon={<FileText size={16} color={colors.primaryText} />}
            onPress={() => downloadReport("pdf")}
          />
          <TactileButton
            title="Export Deals CSV"
            variant="secondary"
            loading={exportingCsv}
            icon={<FileSpreadsheet size={16} color={colors.text} />}
            onPress={() => downloadReport("csv")}
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 48 },
  topCard: { marginBottom: 12 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  bigEarned: { fontSize: 30, fontWeight: "900", letterSpacing: -1.1, fontVariant: ["tabular-nums"] },
  topMeta: { fontSize: 12 },
  grid: { flexDirection: "row", gap: 10, marginBottom: 12 },
  card: { marginBottom: 14 },
  exportGroup: { gap: 10, marginTop: 4 }
});
