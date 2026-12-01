import React, { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { ChevronRight, Settings2, ShieldCheck, Wallet } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import {
  Card,
  FormField,
  LoadingBlock,
  ScreenContainer,
  ScreenHeader,
  SheetModal,
  StatusBadge,
  ToggleRow
} from "../components/UIPrimitives";
import MoneyFlowBar from "../components/MoneyFlowBar";
import { AreaTrendChart } from "../components/Charts";
import TactileButton from "../components/TactileButton";
import { useToast } from "../context/ToastContext";
import { fetchMoneyCockpit, updateMoneySettings } from "../lib/api";
import { formatDate, formatMoney } from "../utils/format";

export default function MoneyScreen({ navigation }: any) {
  const { colors, typo, currency } = useTheme();
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [taxPct, setTaxPct] = useState("20");
  const [gstNumber, setGstNumber] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [invoicePrefix, setInvoicePrefix] = useState("");
  const [tdsEnabled, setTdsEnabled] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const load = useCallback(
    async (cur = currency) => {
      try {
        const res = await fetchMoneyCockpit(cur);
        setData(res);
        const s = res?.settings || {};
        setTaxPct(String(s.tax_reserve_percentage ?? 20));
        setGstNumber(s.gst_number || "");
        setPanNumber(s.pan_number || "");
        setBusinessName(s.business_name || "");
        setInvoicePrefix(s.invoice_prefix || "");
        setTdsEnabled(Boolean(s.tds_tracking_enabled));
      } catch (err: any) {
        showToast(err?.response?.data?.message || "Could not load Money ledger", "error");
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

  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      await updateMoneySettings({
        tax_reserve_percentage: Number(taxPct) || 0,
        gst_number: gstNumber.trim(),
        pan_number: panNumber.trim(),
        business_name: businessName.trim(),
        invoice_prefix: invoicePrefix.trim(),
        tds_tracking_enabled: tdsEnabled
      });
      showToast("Tax & business settings saved", "success");
      setSettingsOpen(false);
      load(currency);
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to save settings", "error");
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingBlock label="Calculating cashflow & tax reserves..." />
      </ScreenContainer>
    );
  }

  const cur = data?.currency || currency;
  const summary = data?.summary || {};
  const paid = Number(summary.paid) || 0;
  const pending = Number(summary.pending) || 0;
  const overdue = Number(summary.overdue) || 0;
  const expected = Number(summary.expected) || 0;

  const chartData = [...(data?.revenue_by_month || [])]
    .reverse()
    .map((m: any) => ({ label: m.label, value: Number(m.revenue) || 0 }));

  const cashflow = (data?.cash_flow || []).slice(0, 15);

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Finance"
        title="Money"
        subtitle={`Cashflow & tax ledger in ${cur}`}
        onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        rightSlot={
          <Pressable
            onPress={() => setSettingsOpen(true)}
            style={[
              styles.pillBtn,
              { backgroundColor: colors.surface, borderColor: colors.borderStrong }
            ]}
          >
            <Settings2 size={16} color={colors.text} />
          </Pressable>
        }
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
        {/* Consolidated Cashflow Hero */}
        <Card elevated style={styles.heroCard}>
          <View style={styles.heroHead}>
            <View style={{ flex: 1 }}>
              <Text style={typo.eyebrow}>Total Collected</Text>
              <Text style={[styles.heroAmount, { color: colors.text }]}>
                {formatMoney(paid, cur)}
              </Text>
            </View>
            <View style={[styles.monthBadge, { backgroundColor: colors.emeraldSoft }]}>
              <Text style={[styles.monthBadgeLabel, { color: colors.emeraldBright }]}>
                THIS MONTH
              </Text>
              <Text style={[styles.monthBadgeVal, { color: colors.emeraldBright }]}>
                {formatMoney(summary.earned_this_month, cur)}
              </Text>
            </View>
          </View>

          <View style={{ marginTop: 14 }}>
            <MoneyFlowBar
              trackColor={colors.surfaceMuted}
              segments={[
                { value: paid, color: colors.emerald },
                { value: pending, color: colors.amber },
                { value: overdue, color: colors.danger }
              ]}
            />
          </View>

          <View style={[styles.flowGrid, { borderTopColor: colors.border }]}>
            <View style={styles.flowCell}>
              <Text style={[styles.flowLabel, { color: colors.textMuted }]}>PENDING</Text>
              <Text style={[styles.flowVal, { color: colors.amber }]}>
                {formatMoney(pending, cur)}
              </Text>
            </View>
            <View style={[styles.flowDivider, { backgroundColor: colors.border }]} />
            <View style={styles.flowCell}>
              <Text style={[styles.flowLabel, { color: colors.textMuted }]}>OVERDUE</Text>
              <Text style={[styles.flowVal, { color: overdue > 0 ? colors.danger : colors.text }]}>
                {formatMoney(overdue, cur)}
              </Text>
            </View>
            <View style={[styles.flowDivider, { backgroundColor: colors.border }]} />
            <View style={styles.flowCell}>
              <Text style={[styles.flowLabel, { color: colors.textMuted }]}>EXPECTED</Text>
              <Text style={[styles.flowVal, { color: colors.teal }]}>
                {formatMoney(expected, cur)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Tax Reserve & Expenses Split Card */}
        <View style={[styles.splitStrip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Pressable onPress={() => setSettingsOpen(true)} style={styles.splitLeft}>
            <View style={styles.splitLabelRow}>
              <ShieldCheck size={14} color={colors.emeraldBright} />
              <Text style={[styles.splitLabel, { color: colors.textSecondary }]}>
                TAX RESERVE ({data?.settings?.tax_reserve_percentage ?? 20}%)
              </Text>
            </View>
            <Text style={[styles.splitVal, { color: colors.emeraldBright }]}>
              {formatMoney(summary.suggested_tax_reserve, cur)}
            </Text>
            <Text style={[styles.splitSub, { color: colors.textMuted }]}>Tap to configure</Text>
          </Pressable>

          <View style={[styles.flowDivider, { backgroundColor: colors.border }]} />

          <View style={styles.splitRight}>
            <Text style={[styles.splitLabel, { color: colors.textSecondary }]}>EXPENSES</Text>
            <Text style={[styles.splitVal, { color: colors.text }]}>
              {formatMoney(summary.recorded_expenses, cur)}
            </Text>
            <Text style={[styles.splitSub, { color: colors.textMuted }]}>
              {data?.settings?.tds_tracking_enabled ? "TDS tracking on" : "Logged deal costs"}
            </Text>
          </View>
        </View>

        {/* Interactive Monthly Revenue Chart */}
        <Card style={styles.sectionCard}>
          <Text style={[typo.h3, { marginBottom: 12 }]}>Monthly Paid Revenue</Text>
          <AreaTrendChart data={chartData} currency={cur} />
        </Card>

        {/* Unified Cashflow Ledger */}
        <Text style={[typo.h2, { marginTop: 6, marginBottom: 10 }]}>Cashflow Ledger</Text>
        {cashflow.length ? (
          <View style={[styles.ledgerGroup, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {cashflow.map((item: any, idx: number) => (
              <Pressable
                key={item.id}
                onPress={() => navigation.navigate("DealWorkspace", { dealId: item.id })}
                style={[
                  styles.ledgerRow,
                  idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border }
                ]}
              >
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={[styles.ledgerBrand, { color: colors.text }]} numberOfLines={1}>
                    {item.brand_name}
                  </Text>
                  <Text style={[styles.ledgerMeta, { color: colors.textSecondary }]} numberOfLines={1}>
                    {item.platform} · Due {formatDate(item.payment_due_date)}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end", gap: 4 }}>
                  <Text style={[styles.ledgerAmount, { color: colors.text }]}>
                    {formatMoney(item.revenue, item.currency)}
                  </Text>
                  <StatusBadge status={item.status} />
                </View>
                <ChevronRight size={15} color={colors.textMuted} style={{ marginLeft: 4 }} />
              </Pressable>
            ))}
          </View>
        ) : (
          <Card>
            <View style={{ alignItems: "center", padding: 16, gap: 8 }}>
              <Wallet size={22} color={colors.accentBright} />
              <Text style={typo.h3}>No cashflow entries yet</Text>
              <Text style={typo.bodyMuted}>Deals in {cur} will appear here automatically.</Text>
            </View>
          </Card>
        )}
      </ScrollView>

      <SheetModal
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Tax & Business Settings"
      >
        <FormField label="Tax Reserve Percentage (%)" value={taxPct} onChangeText={setTaxPct} keyboardType="numeric" />
        <FormField label="Business / Legal Name" value={businessName} onChangeText={setBusinessName} placeholder="Studio Name" />
        <FormField label="GST Number" value={gstNumber} onChangeText={setGstNumber} placeholder="Optional" autoCapitalize="characters" />
        <FormField label="PAN Number" value={panNumber} onChangeText={setPanNumber} placeholder="Optional" autoCapitalize="characters" />
        <FormField label="Invoice Prefix" value={invoicePrefix} onChangeText={setInvoicePrefix} placeholder="e.g. BRD-2026" />
        <ToggleRow
          label="TDS Tracking Enabled"
          description="Highlight TDS withholding reminders in your money ledger"
          value={tdsEnabled}
          onValueChange={setTdsEnabled}
        />
        <TactileButton
          title="Save Money Settings"
          variant="accent"
          onPress={saveSettings}
          loading={savingSettings}
          style={{ marginTop: 16 }}
        />
      </SheetModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 112 },
  pillBtn: {
    minWidth: 38,
    height: 38,
    paddingHorizontal: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  heroCard: { marginBottom: 12 },
  heroHead: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  heroAmount: { fontSize: 34, fontWeight: "900", letterSpacing: -1.4, marginTop: 4, fontVariant: ["tabular-nums"] },
  monthBadge: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: RADII.md, alignItems: "flex-end" },
  monthBadgeLabel: { fontSize: 9, fontWeight: "900", letterSpacing: 0.7 },
  monthBadgeVal: { fontSize: 14, fontWeight: "800", marginTop: 2, fontVariant: ["tabular-nums"] },
  flowGrid: {
    flexDirection: "row",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1
  },
  flowCell: { flex: 1, alignItems: "center", paddingHorizontal: 4 },
  flowDivider: { width: 1, alignSelf: "stretch" },
  flowLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 0.6 },
  flowVal: { fontSize: 14, fontWeight: "800", marginTop: 3, fontVariant: ["tabular-nums"] },
  splitStrip: {
    flexDirection: "row",
    borderRadius: RADII.lg,
    borderWidth: 1,
    marginBottom: 12,
    overflow: "hidden"
  },
  splitLeft: { flex: 1.2, padding: 14, gap: 3 },
  splitRight: { flex: 1, padding: 14, gap: 3 },
  splitLabelRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  splitLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 0.6 },
  splitVal: { fontSize: 20, fontWeight: "800", fontVariant: ["tabular-nums"], marginTop: 2 },
  splitSub: { fontSize: 11 },
  sectionCard: { marginBottom: 14 },
  ledgerGroup: { borderRadius: RADII.lg, borderWidth: 1, overflow: "hidden" },
  ledgerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13
  },
  ledgerBrand: { fontSize: 15, fontWeight: "700" },
  ledgerMeta: { fontSize: 12, marginTop: 2 },
  ledgerAmount: { fontSize: 15, fontWeight: "800", fontVariant: ["tabular-nums"] }
});
