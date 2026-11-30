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
import { ArrowUpRight, Layers, Lock, Plus, Search } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import {
  Card,
  EmptyState,
  FilterChips,
  LoadingBlock,
  ScreenContainer,
  ScreenHeader,
  StatusBadge
} from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import DealFormModal from "../components/DealFormModal";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { fetchDeals } from "../lib/api";
import { dealTotalRevenue, formatDate, formatMoney } from "../utils/format";
import { isFreeDealLimitUsed } from "../utils/pricing";

const STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Active", value: "active" },
  { label: "Overdue", value: "overdue" },
  { label: "Completed", value: "completed" }
];

export default function DealsScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const [deals, setDeals] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetchDeals();
      setDeals(res?.deals || []);
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not load deals", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return deals.filter((d) => {
      const matchStatus = statusFilter === "all" || d.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        String(d.brand_name || "").toLowerCase().includes(q) ||
        String(d.platform || "").toLowerCase().includes(q) ||
        String(d.product_name || "").toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [deals, statusFilter, search]);

  const limitUsed = isFreeDealLimitUsed(user, deals.length);

  const handleOpenAdd = () => {
    if (limitUsed) {
      showToast("Free deal slot used. Upgrade to Pro for unlimited deals.", "info");
      navigation.navigate("Billing");
      return;
    }
    setModalOpen(true);
  };

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingBlock label="Loading deals pipeline..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Pipeline"
        title="Brand Deals"
        subtitle={`${deals.length} total collaborations`}
        rightSlot={
          <TactileButton
            title="New"
            variant="accent"
            onPress={handleOpenAdd}
            compact
            icon={<Plus size={15} color="#FFFFFF" />}
          />
        }
      />

      <View style={styles.controls}>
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
            placeholder="Search brand, platform, product..."
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>
        <FilterChips
          options={STATUS_FILTERS}
          value={statusFilter}
          onChange={setStatusFilter}
        />

        {limitUsed ? (
          <Pressable
            onPress={() => navigation.navigate("Billing")}
            style={[
              styles.upgradeBanner,
              { backgroundColor: colors.accentSoft, borderColor: colors.borderWarm }
            ]}
          >
            <Lock size={16} color={colors.accentBright} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.upgradeTitle, { color: colors.text }]}>
                Upgrade for unlimited brand deals
              </Text>
              <Text style={[styles.upgradeSub, { color: colors.textSecondary }]}>
                Tap to unlock unlimited brand deals with Pro
              </Text>
            </View>
            <ArrowUpRight size={16} color={colors.accentBright} />
          </Pressable>
        ) : null}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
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
            icon={<Layers size={22} color={colors.accentBright} />}
            title="No deals match this view"
            description="Create a new deal or clear your search and status filters."
            action={<TactileButton title="Add Brand Deal" onPress={handleOpenAdd} compact />}
          />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate("DealWorkspace", { dealId: item.id })}
          >
            <Card style={styles.dealCard}>
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.brandName, { color: colors.text }]}>{item.brand_name}</Text>
                  <Text style={[styles.platform, { color: colors.textSecondary }]}>
                    {item.platform_custom || item.platform} · {(item.deal_type || "paid").toUpperCase()}
                  </Text>
                </View>
                <StatusBadge status={item.status} />
              </View>

              <View style={[styles.cardBottom, { borderTopColor: colors.border }]}>
                <View>
                  <Text style={[styles.metaLabel, { color: colors.textMuted }]}>Value</Text>
                  <Text style={[styles.amount, { color: colors.emeraldBright }]}>
                    {item.deal_type === "gifted" || item.deal_type === "barter"
                      ? item.product_name || "Gifted / Barter"
                      : formatMoney(dealTotalRevenue(item), item.currency)}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={[styles.metaLabel, { color: colors.textMuted }]}>Payment Due</Text>
                  <Text style={[styles.dueText, { color: colors.text }]}>
                    {formatDate(item.payment_due_date)}
                  </Text>
                </View>
              </View>
            </Card>
          </Pressable>
        )}
      />

      <DealFormModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => {
          setUser((prev: any) =>
            prev
              ? { ...prev, deal_creations_used: (Number(prev.deal_creations_used) || 0) + 1 }
              : prev
          );
          showToast("Deal added to pipeline", "success");
          load();
        }}
        onError={(msg) => showToast(msg, "error")}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  controls: { paddingHorizontal: SPACING.base, gap: 10, marginBottom: 8 },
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
  upgradeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1
  },
  upgradeTitle: { fontSize: 13, fontWeight: "700" },
  upgradeSub: { fontSize: 11, marginTop: 1 },
  list: { paddingHorizontal: SPACING.base, paddingTop: 6, paddingBottom: 112, gap: 10 },
  dealCard: { gap: 14 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
  brandName: { fontSize: 17, fontWeight: "700" },
  platform: { fontSize: 12, marginTop: 2 },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingTop: 12,
    borderTopWidth: 1
  },
  metaLabel: { fontSize: 11 },
  amount: { fontSize: 16, fontWeight: "700", marginTop: 2, fontVariant: ["tabular-nums"] },
  dueText: { fontSize: 13, fontWeight: "600", marginTop: 2 }
});
