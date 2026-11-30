import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { ArrowUpRight, Briefcase, ChevronRight, Mail, Search } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import {
  Card,
  EmptyState,
  LoadingBlock,
  ScreenContainer,
  ScreenHeader,
  SheetModal,
  StatusBadge
} from "../components/UIPrimitives";
import { useToast } from "../context/ToastContext";
import { fetchBrandRelationships } from "../lib/api";
import { formatDate, formatMoney } from "../utils/format";

export default function BrandsScreen({ navigation }: any) {
  const { colors, typo } = useTheme();
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<any>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetchBrandRelationships();
      setData(res);
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not load brands", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const brands = useMemo(() => {
    const list = data?.brands || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((b: any) => String(b.brand || "").toLowerCase().includes(q));
  }, [data, search]);

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingBlock label="Aggregating brand relationships..." />
      </ScreenContainer>
    );
  }

  const totals = data?.totals || {};

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="CRM"
        title="Brands"
        subtitle="Tap any partner to inspect full deal history"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.top}>
        <View style={[styles.summaryBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.summaryCell}>
            <Text style={[styles.summaryNum, { color: colors.text }]}>{totals.brands || 0}</Text>
            <Text style={[styles.summaryLbl, { color: colors.textSecondary }]}>Total Brands</Text>
          </View>
          <View style={[styles.summaryDiv, { backgroundColor: colors.border }]} />
          <View style={styles.summaryCell}>
            <Text style={[styles.summaryNum, { color: colors.emeraldBright }]}>
              {totals.repeat_brands || 0}
            </Text>
            <Text style={[styles.summaryLbl, { color: colors.textSecondary }]}>Repeat</Text>
          </View>
          <View style={[styles.summaryDiv, { backgroundColor: colors.border }]} />
          <View style={styles.summaryCell}>
            <Text style={[styles.summaryNum, { color: colors.teal }]}>
              {totals.active_brand_relationships || 0}
            </Text>
            <Text style={[styles.summaryLbl, { color: colors.textSecondary }]}>Active</Text>
          </View>
        </View>

        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.borderStrong }
          ]}
        >
          <Search size={16} color={colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Filter brands..."
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>
      </View>

      <FlatList
        data={brands}
        keyExtractor={(item) => item.brand}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            tintColor={colors.accent}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Briefcase size={22} color={colors.accentBright} />}
            title="No brand relationships yet"
            description="Brands from your deals and inbound inquiries appear automatically here."
          />
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => setSelectedBrand(item)}>
            <Card style={styles.card}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={[styles.brandName, { color: colors.text }]} numberOfLines={1}>
                    {item.brand}
                  </Text>
                  <Text style={[styles.meta, { color: colors.textSecondary }]} numberOfLines={2}>
                    {item.total_deals} deal{item.total_deals === 1 ? "" : "s"} ·{" "}
                    {item.completed_campaigns} completed ·{" "}
                    {item.average_payment_days != null
                      ? `${item.average_payment_days}d avg payout`
                      : "No payout history"}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end", gap: 4 }}>
                  <Text style={[styles.rev, { color: colors.emeraldBright }]}>
                    {formatMoney(item.total_revenue, item.currency)}
                  </Text>
                  <View style={styles.historyLink}>
                    <Text style={[styles.historyLinkText, { color: colors.textMuted }]}>
                      History
                    </Text>
                    <ChevronRight size={14} color={colors.textMuted} />
                  </View>
                </View>
              </View>
              {(item.indicators || []).length ? (
                <View style={styles.tags}>
                  {item.indicators.slice(0, 3).map((ind: string) => (
                    <StatusBadge key={ind} status={ind} />
                  ))}
                </View>
              ) : null}
            </Card>
          </Pressable>
        )}
      />

      {/* Brand Deal History Sheet */}
      <SheetModal
        visible={Boolean(selectedBrand)}
        onClose={() => setSelectedBrand(null)}
        title={selectedBrand?.brand || "Brand History"}
      >
        {selectedBrand ? (
          <View style={{ gap: 14 }}>
            <View style={[styles.modalSummary, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
              <View style={styles.modalStat}>
                <Text style={[styles.modalStatLbl, { color: colors.textMuted }]}>REVENUE</Text>
                <Text style={[styles.modalStatVal, { color: colors.emeraldBright }]}>
                  {formatMoney(selectedBrand.total_revenue, selectedBrand.currency)}
                </Text>
              </View>
              <View style={[styles.summaryDiv, { backgroundColor: colors.border }]} />
              <View style={styles.modalStat}>
                <Text style={[styles.modalStatLbl, { color: colors.textMuted }]}>DEALS</Text>
                <Text style={[styles.modalStatVal, { color: colors.text }]}>
                  {selectedBrand.total_deals || 0} ({selectedBrand.completed_campaigns || 0} paid)
                </Text>
              </View>
              <View style={[styles.summaryDiv, { backgroundColor: colors.border }]} />
              <View style={styles.modalStat}>
                <Text style={[styles.modalStatLbl, { color: colors.textMuted }]}>AVG PAYOUT</Text>
                <Text style={[styles.modalStatVal, { color: colors.text }]}>
                  {selectedBrand.average_payment_days != null
                    ? `${selectedBrand.average_payment_days}d`
                    : "-"}
                </Text>
              </View>
            </View>

            <Text style={typo.h3}>Deals History ({(selectedBrand.deals || []).length})</Text>
            {!(selectedBrand.deals || []).length ? (
              <Text style={[typo.bodyMuted, { marginBottom: 4 }]}>
                No recorded deals with this brand yet.
              </Text>
            ) : (
              <View style={[styles.histList, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                {selectedBrand.deals.map((d: any, idx: number) => (
                  <Pressable
                    key={d.id}
                    onPress={() => {
                      setSelectedBrand(null);
                      navigation.navigate("DealWorkspace", { dealId: d.id });
                    }}
                    style={[
                      styles.histRow,
                      idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border }
                    ]}
                  >
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <Text style={[styles.histPlatform, { color: colors.text }]}>
                          {d.platform || "Brand Deal"}
                        </Text>
                        <StatusBadge status={d.status} />
                      </View>
                      <Text style={[styles.histDate, { color: colors.textSecondary }]}>
                        {d.posting_date ? `Posted ${formatDate(d.posting_date)} · ` : ""}
                        {d.payment_due_date ? `Due ${formatDate(d.payment_due_date)}` : formatDate(d.created_at)}
                      </Text>
                    </View>
                    <View style={{ alignItems: "flex-end", flexDirection: "row", gap: 6 }}>
                      <Text style={[styles.histAmt, { color: colors.text }]}>
                        {formatMoney(d.revenue, d.currency)}
                      </Text>
                      <ArrowUpRight size={15} color={colors.accentBright} />
                    </View>
                  </Pressable>
                ))}
              </View>
            )}

            {(selectedBrand.inquiries || []).length > 0 ? (
              <>
                <Text style={[typo.h3, { marginTop: 4 }]}>
                  Inbound Inquiries ({selectedBrand.inquiries.length})
                </Text>
                <View style={[styles.histList, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                  {selectedBrand.inquiries.map((inq: any, idx: number) => (
                    <View
                      key={`${inq.email}-${idx}`}
                      style={[
                        styles.histRow,
                        idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border }
                      ]}
                    >
                      <View style={{ flex: 1, gap: 2 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                          <Mail size={13} color={colors.teal} />
                          <Text style={[styles.histPlatform, { color: colors.text }]}>
                            {inq.contact || inq.email}
                          </Text>
                        </View>
                        <Text style={[styles.histDate, { color: colors.textSecondary }]}>
                          {inq.email} · {formatDate(inq.created_at)}
                        </Text>
                      </View>
                      <StatusBadge status={inq.status || "new"} />
                    </View>
                  ))}
                </View>
              </>
            ) : null}
          </View>
        ) : null}
      </SheetModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: SPACING.base, gap: 10, marginBottom: 10 },
  summaryBar: {
    flexDirection: "row",
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingVertical: 12
  },
  summaryCell: { flex: 1, alignItems: "center", paddingHorizontal: 6 },
  summaryDiv: { width: 1, alignSelf: "stretch" },
  summaryNum: { fontSize: 22, fontWeight: "900", fontVariant: ["tabular-nums"] },
  summaryLbl: { fontSize: 11, fontWeight: "700", marginTop: 2 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: RADII.sm,
    borderWidth: 1
  },
  searchInput: { flex: 1, fontSize: 14 },
  list: { paddingHorizontal: SPACING.base, paddingBottom: 40, gap: 10 },
  card: { gap: 10 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  brandName: { fontSize: 17, fontWeight: "800" },
  rev: { fontSize: 16, fontWeight: "800", fontVariant: ["tabular-nums"] },
  historyLink: { flexDirection: "row", alignItems: "center", gap: 2 },
  historyLinkText: { fontSize: 11, fontWeight: "700" },
  meta: { fontSize: 12, marginTop: 3, lineHeight: 17 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  modalSummary: {
    flexDirection: "row",
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 6
  },
  modalStat: { flex: 1, alignItems: "center", paddingHorizontal: 4 },
  modalStatLbl: { fontSize: 9, fontWeight: "800", letterSpacing: 0.7 },
  modalStatVal: { fontSize: 13, fontWeight: "800", marginTop: 3, fontVariant: ["tabular-nums"] },
  histList: { borderRadius: RADII.md, borderWidth: 1, overflow: "hidden" },
  histRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 8
  },
  histPlatform: { fontSize: 14, fontWeight: "700" },
  histDate: { fontSize: 11 },
  histAmt: { fontSize: 14, fontWeight: "800", fontVariant: ["tabular-nums"] }
});
