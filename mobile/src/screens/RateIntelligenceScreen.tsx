import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Bookmark, Calculator, ChevronDown, ChevronUp, Copy } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import {
  Card,
  FormField,
  ScreenContainer,
  ScreenHeader,
  ToggleRow
} from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import { useToast } from "../context/ToastContext";
import { calculateRateQuote, fetchRateQuotes, saveRateQuote } from "../lib/api";
import { formatDate, formatMoney } from "../utils/format";

const PLATFORMS = ["Instagram", "YouTube", "X", "Telegram", "Other"];
const USAGE_OPTIONS = ["Organic only", "30 days paid", "90 days paid", "Perpetual"];

export default function RateIntelligenceScreen({ navigation }: any) {
  const { colors, typo, currency: studioCurrency } = useTheme();
  const { showToast } = useToast();
  const [platform, setPlatform] = useState("Instagram");
  const [currency, setCurrency] = useState<"INR" | "USD">(studioCurrency);
  const [deliverables, setDeliverables] = useState("1");
  const [usageRights, setUsageRights] = useState("Organic only");
  const [paidAdUsage, setPaidAdUsage] = useState(false);
  const [exclusivity, setExclusivity] = useState(false);
  const [rush, setRush] = useState(false);
  const [avgViews, setAvgViews] = useState("");
  const [engagement, setEngagement] = useState("");

  const [calculating, setCalculating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [expandedQuoteId, setExpandedQuoteId] = useState<string | null>(null);

  useEffect(() => {
    fetchRateQuotes()
      .then((res) => {
        const list = res?.quotes || [];
        setHistory(list);
        if (list[0]?.id) setExpandedQuoteId(list[0].id);
      })
      .catch(() => {});
  }, []);

  const calculate = async () => {
    setCalculating(true);
    try {
      const res = await calculateRateQuote({
        platform,
        currency,
        content_type: "paid",
        deliverables: Number(deliverables) || 1,
        usage_rights: usageRights,
        paid_ad_usage: paidAdUsage,
        exclusivity,
        turnaround: rush ? "Rush" : "Standard",
        average_views: Number(avgViews) || 0,
        engagement_rate: Number(engagement) || 0
      });
      setResult(res);
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not calculate rate quote", "error");
    } finally {
      setCalculating(false);
    }
  };

  const saveQuote = async () => {
    if (!result) return;
    setSaving(true);
    try {
      await saveRateQuote({
        quote_inputs: result.input,
        quote_result: result,
        negotiation_message: result.negotiation_message
      });
      showToast("Quote saved to history", "success");
      const updated = await fetchRateQuotes();
      const list = updated?.quotes || [];
      setHistory(list);
      if (list[0]?.id) setExpandedQuoteId(list[0].id);
    } catch {
      showToast("Failed to save quote", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Pricing Math"
        title="Rate Intelligence"
        subtitle="Grounded strictly in your recorded deals"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card style={styles.card}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Platform & Currency</Text>
          <View style={styles.chipWrap}>
            {PLATFORMS.map((p) => {
              const active = platform === p;
              return (
                <Pressable
                  key={p}
                  onPress={() => setPlatform(p)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.surfaceInput,
                      borderColor: active ? colors.primary : colors.border
                    }
                  ]}
                >
                  <Text style={[styles.chipText, { color: active ? colors.primaryText : colors.textSecondary }]}>
                    {p}
                  </Text>
                </Pressable>
              );
            })}
            {(["INR", "USD"] as const).map((c) => {
              const active = currency === c;
              return (
                <Pressable
                  key={c}
                  onPress={() => setCurrency(c)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.emeraldSoft : colors.surfaceInput,
                      borderColor: active ? colors.emerald : colors.border
                    }
                  ]}
                >
                  <Text style={[styles.chipText, { color: active ? colors.emeraldBright : colors.textSecondary }]}>
                    {c}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: colors.textSecondary }]}>Usage Rights</Text>
          <View style={styles.chipWrap}>
            {USAGE_OPTIONS.map((u) => {
              const active = usageRights === u;
              return (
                <Pressable
                  key={u}
                  onPress={() => setUsageRights(u)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.surfaceInput,
                      borderColor: active ? colors.primary : colors.border
                    }
                  ]}
                >
                  <Text style={[styles.chipText, { color: active ? colors.primaryText : colors.textSecondary }]}>
                    {u}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <FormField label="Deliverables" value={deliverables} onChangeText={setDeliverables} keyboardType="numeric" />
            </View>
            <View style={{ flex: 1 }}>
              <FormField label="Avg Views" value={avgViews} onChangeText={setAvgViews} keyboardType="numeric" placeholder="Optional" />
            </View>
            <View style={{ flex: 1 }}>
              <FormField label="Eng. %" value={engagement} onChangeText={setEngagement} keyboardType="numeric" placeholder="Optional" />
            </View>
          </View>

          <ToggleRow label="Paid Ad Whitelisting" value={paidAdUsage} onValueChange={setPaidAdUsage} />
          <ToggleRow label="Category Exclusivity" value={exclusivity} onValueChange={setExclusivity} />
          <ToggleRow label="Rush Turnaround" value={rush} onValueChange={setRush} />

          <TactileButton
            title="Calculate Quote Range"
            variant="accent"
            onPress={calculate}
            loading={calculating}
            icon={<Calculator size={16} color="#FFFFFF" />}
            style={{ marginTop: 14 }}
          />
        </Card>

        {result ? (
          <Card elevated style={[styles.resultCard, { borderColor: colors.borderWarm }]}>
            <Text style={typo.eyebrow}>Suggested Planning Range ({result.currency})</Text>
            <Text style={[styles.rangeText, { color: colors.emeraldBright }]}>
              {result.comparable_count > 0
                ? `${formatMoney(result.suggested_range?.low, result.currency)} - ${formatMoney(result.suggested_range?.high, result.currency)}`
                : "Not enough recorded deals"}
            </Text>
            <Text style={typo.bodyMuted}>
              Based on {result.comparable_count} comparable deal(s) · Multiplier x{result.attributes?.adjustment_factor}
            </Text>

            {result.explanation ? (
              <Text style={[styles.explain, { color: colors.text }]}>{result.explanation}</Text>
            ) : null}

            {result.negotiation_message ? (
              <View style={[styles.scriptBox, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
                <Text style={[styles.scriptTitle, { color: colors.accentBright }]}>Negotiation Script</Text>
                <Text style={[styles.scriptBody, { color: colors.text }]}>{result.negotiation_message}</Text>
                <View style={styles.scriptBtns}>
                  <TactileButton
                    title="Copy Script"
                    compact
                    variant="secondary"
                    icon={<Copy size={13} color={colors.text} />}
                    onPress={async () => {
                      await Clipboard.setStringAsync(result.negotiation_message);
                      showToast("Script copied", "success");
                    }}
                    style={{ flex: 1 }}
                  />
                  <TactileButton
                    title="Save Quote"
                    compact
                    variant="emerald"
                    loading={saving}
                    icon={<Bookmark size={13} color="#FFFFFF" />}
                    onPress={saveQuote}
                    style={{ flex: 1 }}
                  />
                </View>
              </View>
            ) : null}
          </Card>
        ) : null}

        {history.length > 0 ? (
          <>
            <Text style={[typo.h3, { marginBottom: 10 }]}>Saved Quotes ({history.length})</Text>
            {history.slice(0, 10).map((q) => {
              const inp = q.quote_inputs || {};
              const res = q.quote_result || {};
              const qCur = res.currency || inp.currency || "INR";
              const low = res.suggested_range?.low ?? 0;
              const high = res.suggested_range?.high ?? 0;
              const expanded = expandedQuoteId === q.id;
              const script = q.negotiation_message || res.negotiation_message;

              return (
                <Card key={q.id} style={styles.savedCard}>
                  <Pressable
                    onPress={() => setExpandedQuoteId(expanded ? null : q.id)}
                    style={styles.savedHead}
                  >
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={[styles.histTitle, { color: colors.text }]}>
                        {inp.platform || "Deal"} · {inp.deliverables || 1} deliverable
                        {(Number(inp.deliverables) || 1) === 1 ? "" : "s"}
                      </Text>
                      <Text style={[styles.savedRange, { color: colors.emeraldBright }]}>
                        {res.comparable_count === 0
                          ? "Not enough recorded deals"
                          : `${formatMoney(low, qCur)} - ${formatMoney(high, qCur)}`}
                      </Text>
                      <Text style={[styles.histDate, { color: colors.textMuted }]}>
                        {inp.usage_rights || "Organic only"} · {inp.turnaround || "Standard"} ·{" "}
                        {formatDate(q.created_at)}
                      </Text>
                    </View>
                    {expanded ? (
                      <ChevronUp size={18} color={colors.textSecondary} />
                    ) : (
                      <ChevronDown size={18} color={colors.textSecondary} />
                    )}
                  </Pressable>

                  {expanded ? (
                    <View style={[styles.savedDetails, { borderTopColor: colors.border }]}>
                      <View style={[styles.calcMetaGrid, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
                        <View style={styles.calcMetaCell}>
                          <Text style={[styles.calcMetaLbl, { color: colors.textMuted }]}>COMPARABLES</Text>
                          <Text style={[styles.calcMetaVal, { color: colors.text }]}>
                            {res.comparable_count ?? 0} deals
                          </Text>
                        </View>
                        <View style={styles.calcMetaCell}>
                          <Text style={[styles.calcMetaLbl, { color: colors.textMuted }]}>MULTIPLIER</Text>
                          <Text style={[styles.calcMetaVal, { color: colors.text }]}>
                            x{res.attributes?.adjustment_factor ?? "1.0"}
                          </Text>
                        </View>
                        <View style={styles.calcMetaCell}>
                          <Text style={[styles.calcMetaLbl, { color: colors.textMuted }]}>ADD-ONS</Text>
                          <Text style={[styles.calcMetaVal, { color: colors.text }]} numberOfLines={1}>
                            {[
                              inp.paid_ad_usage ? "Ads" : null,
                              inp.exclusivity ? "Excl." : null,
                              inp.turnaround === "Rush" ? "Rush" : null
                            ]
                              .filter(Boolean)
                              .join(", ") || "None"}
                          </Text>
                        </View>
                      </View>

                      {res.explanation ? (
                        <Text style={[styles.explain, { color: colors.textSecondary }]}>
                          {res.explanation}
                        </Text>
                      ) : null}

                      {script ? (
                        <View style={[styles.scriptBox, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
                          <Text style={[styles.scriptTitle, { color: colors.accentBright }]}>
                            Saved Negotiation Script
                          </Text>
                          <Text style={[styles.scriptBody, { color: colors.text }]}>{script}</Text>
                          <TactileButton
                            title="Copy Script"
                            compact
                            variant="secondary"
                            icon={<Copy size={13} color={colors.text} />}
                            onPress={async () => {
                              await Clipboard.setStringAsync(script);
                              showToast("Saved script copied", "success");
                            }}
                          />
                        </View>
                      ) : null}
                    </View>
                  ) : null}
                </Card>
              );
            })}
          </>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 48 },
  card: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: "600", marginBottom: 8 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: RADII.sm, borderWidth: 1 },
  chipText: { fontSize: 12, fontWeight: "600" },
  twoCol: { flexDirection: "row", gap: 8 },
  resultCard: { marginBottom: 16, gap: 8 },
  rangeText: { fontSize: 26, fontWeight: "700", marginTop: 4, fontVariant: ["tabular-nums"] },
  explain: { fontSize: 13, lineHeight: 19, marginTop: 4 },
  scriptBox: { borderRadius: RADII.md, borderWidth: 1, padding: 12, marginTop: 6, gap: 8 },
  scriptTitle: { fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  scriptBody: { fontSize: 13, lineHeight: 19 },
  scriptBtns: { flexDirection: "row", gap: 8, marginTop: 4 },
  savedCard: { marginBottom: 10 },
  savedHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  histTitle: { fontSize: 14, fontWeight: "700" },
  savedRange: { fontSize: 17, fontWeight: "800", fontVariant: ["tabular-nums"] },
  histDate: { fontSize: 11 },
  savedDetails: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, gap: 8 },
  calcMetaGrid: {
    flexDirection: "row",
    borderRadius: RADII.sm,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 10
  },
  calcMetaCell: { flex: 1 },
  calcMetaLbl: { fontSize: 9, fontWeight: "800", letterSpacing: 0.6 },
  calcMetaVal: { fontSize: 12, fontWeight: "700", marginTop: 2 }
});
