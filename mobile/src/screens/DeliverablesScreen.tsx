import React, { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { CheckSquare, Trash2 } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { SPACING } from "../theme/tokens";
import {
  Card,
  EmptyState,
  FilterChips,
  LoadingBlock,
  ScreenContainer,
  ScreenHeader,
  StatusBadge
} from "../components/UIPrimitives";
import { useToast } from "../context/ToastContext";
import { deleteDeliverable, fetchDeliverables, updateDeliverable } from "../lib/api";
import { formatDate } from "../utils/format";

const FILTERS = [
  { label: "All", value: "all" },
  { label: "In Progress", value: "in_progress" },
  { label: "Submitted", value: "submitted" },
  { label: "Approved", value: "approved" },
  { label: "Completed", value: "completed" }
];

const CYCLE = ["not_started", "in_progress", "submitted", "changes_requested", "approved", "published", "completed"];

export default function DeliverablesScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { showToast } = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (f = filter) => {
      try {
        const res = await fetchDeliverables(f);
        setItems(res?.deliverables || []);
      } catch (err: any) {
        showToast(err?.response?.data?.message || "Could not load deliverables", "error");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filter, showToast]
  );

  useEffect(() => {
    load(filter);
  }, [load, filter]);

  const advance = async (item: any) => {
    const idx = CYCLE.indexOf(item.status);
    const next = CYCLE[(idx + 1) % CYCLE.length];
    try {
      await updateDeliverable(item.id, { status: next });
      load(filter);
    } catch {
      showToast("Failed to update status", "error");
    }
  };

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingBlock label="Loading deliverables..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Execution"
        title="Deliverables"
        subtitle="Tap status badge to advance workflow"
        onBack={() => navigation.goBack()}
      />

      <View style={{ paddingHorizontal: SPACING.base, marginBottom: 8 }}>
        <FilterChips options={FILTERS} value={filter} onChange={setFilter} />
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load(filter);
            }}
            tintColor={colors.accent}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon={<CheckSquare size={22} color={colors.accentBright} />}
            title="No deliverables found"
            description="Open any deal workspace to add deliverables with due dates."
          />
        }
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <View style={styles.rowBetween}>
              <Pressable
                style={{ flex: 1 }}
                onPress={() =>
                  item.deal_id && navigation.navigate("DealWorkspace", { dealId: item.deal_id })
                }
              >
                <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.meta, { color: colors.textSecondary }]}>
                  {item.brand_name ? `${item.brand_name} · ` : ""}
                  {item.platform || "Content"} · Due {formatDate(item.due_date)}
                </Text>
              </Pressable>
              <Pressable onPress={() => advance(item)}>
                <StatusBadge status={item.status} />
              </Pressable>
            </View>
            <View style={[styles.bottomRow, { borderTopColor: colors.border }]}>
              <Text style={[styles.revText, { color: colors.textMuted }]}>
                Revisions: {item.revision_count || 0}
              </Text>
              <Pressable
                onPress={async () => {
                  await deleteDeliverable(item.id);
                  load(filter);
                }}
              >
                <Trash2 size={15} color={colors.dangerText} />
              </Pressable>
            </View>
          </Card>
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: SPACING.base, paddingBottom: 40, gap: 10 },
  card: { gap: 8 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
  title: { fontSize: 15, fontWeight: "700" },
  meta: { fontSize: 12, marginTop: 2 },
  bottomRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 8, borderTopWidth: 1 },
  revText: { fontSize: 11 }
});
