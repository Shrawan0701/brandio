import React, { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import {
  ArrowUpRight,
  Bell,
  Briefcase,
  CheckCheck,
  CheckSquare,
  CreditCard,
  FileText,
  Inbox
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import {
  Card,
  EmptyState,
  LoadingBlock,
  ScreenContainer,
  ScreenHeader
} from "../components/UIPrimitives";
import { useToast } from "../context/ToastContext";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead
} from "../lib/api";
import { routeFromNotificationData } from "../lib/pushNotifications";
import { formatDate } from "../utils/format";

function getCategoryMeta(item: any, colors: any) {
  const type = String(item?.type || "").toLowerCase();
  const entity = String(item?.entity_type || "").toLowerCase();
  if (entity === "inbound" || type.includes("inbound") || type.includes("inquiry")) {
    return { Icon: Inbox, color: colors.teal, bg: colors.tealSoft };
  }
  if (entity === "deliverable" || type.includes("deliverable")) {
    return { Icon: CheckSquare, color: colors.amber, bg: colors.amberSoft };
  }
  if (entity === "contract" || type.includes("contract")) {
    return { Icon: FileText, color: colors.amber, bg: colors.amberSoft };
  }
  if (entity === "subscription" || type.includes("subscription") || type.includes("payment")) {
    return { Icon: CreditCard, color: colors.emeraldBright, bg: colors.emeraldSoft };
  }
  if (entity === "deal" || type.includes("deal") || type.includes("posting")) {
    return { Icon: Briefcase, color: colors.accentBright, bg: colors.accentSoft };
  }
  return { Icon: Bell, color: colors.textSecondary, bg: colors.surfaceMuted };
}

export default function NotificationsScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { showToast } = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetchNotifications({ limit: 40 });
      setItems(res?.notifications || []);
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not load notifications", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleOpen = async (item: any) => {
    if (!item.read_at) {
      markNotificationRead(item.id).catch(() => {});
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, read_at: new Date().toISOString() } : n))
      );
    }
    const target = routeFromNotificationData(item);
    if (target.screen !== "Notifications") {
      navigation.navigate(target.screen, target.params);
    }
  };

  const handleReadAll = async () => {
    await markAllNotificationsRead().catch(() => {});
    setItems((prev) => prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() })));
    showToast("All notifications marked read", "success");
  };

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingBlock label="Loading notifications..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Alerts"
        title="Notifications"
        subtitle="Deal, payment & brand inquiry updates"
        onBack={() => navigation.goBack()}
        rightSlot={
          <Pressable
            onPress={handleReadAll}
            style={[styles.readAllBtn, { backgroundColor: colors.emeraldSoft }]}
          >
            <CheckCheck size={16} color={colors.emeraldBright} />
            <Text style={[styles.readAllText, { color: colors.emeraldBright }]}>Read all</Text>
          </Pressable>
        }
      />

      <FlatList
        data={items}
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
            icon={<Bell size={22} color={colors.accentBright} />}
            title="All caught up"
            description="Reminders for posting dates, payments, deliverables, and brand inquiries appear here."
          />
        }
        renderItem={({ item }) => {
          const target = routeFromNotificationData(item);
          const hasAction = target.screen !== "Notifications";
          const cat = getCategoryMeta(item, colors);
          const CatIcon = cat.Icon;

          return (
            <Pressable onPress={() => handleOpen(item)}>
              <Card
                elevated={!item.read_at}
                style={[
                  styles.card,
                  !item.read_at && { borderColor: colors.borderWarm }
                ]}
              >
                <View style={styles.rowTop}>
                  <View style={[styles.catBadge, { backgroundColor: cat.bg }]}>
                    <CatIcon size={16} color={cat.color} />
                  </View>

                  <View style={{ flex: 1 }}>
                    <View style={styles.titleRow}>
                      <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                        {item.title}
                      </Text>
                      {!item.read_at ? (
                        <View style={[styles.dot, { backgroundColor: colors.accentBright }]} />
                      ) : null}
                    </View>
                    <Text style={[styles.msg, { color: colors.textSecondary }]}>
                      {item.message}
                    </Text>
                  </View>
                </View>

                <View style={[styles.cardFoot, { borderTopColor: colors.border }]}>
                  <Text style={[styles.date, { color: colors.textMuted }]}>
                    {formatDate(item.created_at)}
                  </Text>
                  {hasAction ? (
                    <Pressable
                      onPress={() => handleOpen(item)}
                      hitSlop={6}
                      style={[
                        styles.viewBtn,
                        { backgroundColor: colors.surfaceMuted, borderColor: colors.borderStrong }
                      ]}
                    >
                      <Text style={[styles.viewBtnText, { color: colors.text }]}>View</Text>
                      <ArrowUpRight size={13} color={colors.text} />
                    </Pressable>
                  ) : null}
                </View>
              </Card>
            </Pressable>
          );
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  readAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    height: 36,
    borderRadius: RADII.sm
  },
  readAllText: { fontSize: 12, fontWeight: "700" },
  list: { paddingHorizontal: SPACING.base, paddingBottom: 40, gap: 10 },
  card: { gap: 10 },
  rowTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  catBadge: {
    width: 36,
    height: 36,
    borderRadius: RADII.sm,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8
  },
  title: { fontSize: 15, fontWeight: "700", flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  msg: { fontSize: 13, lineHeight: 18, marginTop: 3 },
  cardFoot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1
  },
  date: { fontSize: 11, fontWeight: "500" },
  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1
  },
  viewBtnText: { fontSize: 12, fontWeight: "700" }
});
