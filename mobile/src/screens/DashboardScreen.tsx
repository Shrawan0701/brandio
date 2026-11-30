import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  BarChart3,
  Bell,
  Calculator,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  Clock,
  FileSearch,
  Inbox,
  Lock,
  Plus,
  Share2,
  Sparkles,
  TrendingUp,
  Wallet
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import ArchitecturalCanvas from "../components/ArchitecturalCanvas";
import DealTicket from "../components/DealTicket";
import MoneyFlowBar from "../components/MoneyFlowBar";
import { EmptyState, LoadingBlock, StatusBadge } from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import DealFormModal from "../components/DealFormModal";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  fetchDeals,
  fetchDeliverables,
  fetchInboundInquiries,
  fetchMoneyCockpit,
  fetchNotificationUnreadCount
} from "../lib/api";
import { dealTotalRevenue, formatDate, formatMoney } from "../utils/format";
import { isFreeDealLimitUsed } from "../utils/pricing";

const INK = "#17130D";
const normCur = (c?: string) => (c === "$" || String(c).toUpperCase() === "USD" ? "USD" : "INR");

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Late night";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardScreen({ navigation }: any) {
  const { colors, typo, currency } = useTheme();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [deals, setDeals] = useState<any[]>([]);
  const [money, setMoney] = useState<any>(null);
  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dealModalOpen, setDealModalOpen] = useState(false);

  const load = useCallback(
    async (cur = currency) => {
      try {
        const [dealsRes, moneyRes, delivRes, inbRes, unreadRes] = await Promise.all([
          fetchDeals(),
          fetchMoneyCockpit(cur).catch(() => null),
          fetchDeliverables().catch(() => ({ deliverables: [] })),
          fetchInboundInquiries("new").catch(() => ({ inquiries: [] })),
          fetchNotificationUnreadCount().catch(() => ({ count: 0 }))
        ]);
        setDeals(dealsRes?.deals || []);
        setMoney(moneyRes);
        setDeliverables(delivRes?.deliverables || []);
        setInquiries(inbRes?.inquiries || []);
        setUnreadCount(unreadRes?.count || 0);
      } catch (err: any) {
        showToast(err?.response?.data?.message || "Could not refresh overview", "error");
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

  const displayCurrency = money?.currency || currency;
  const summary = money?.summary || {};

  const stats = useMemo(() => {
    const by = (s: string) => deals.filter((d) => d.status === s).length;
    return {
      pending: by("pending"),
      active: by("active"),
      overdue: by("overdue"),
      completed: by("completed"),
      overdueDeals: deals.filter((d) => d.status === "overdue"),
      openDeliverables: deliverables.filter(
        (dv) => dv.status !== "completed" && dv.status !== "published"
      )
    };
  }, [deals, deliverables]);

  const nextPayday = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const candidates = deals
      .filter(
        (d) =>
          (d.status === "pending" || d.status === "active") &&
          d.payment_due_date &&
          normCur(d.currency) === displayCurrency
      )
      .map((d) => {
        const due = new Date(d.payment_due_date);
        due.setHours(0, 0, 0, 0);
        return { deal: d, days: Math.round((due.getTime() - today.getTime()) / 86400000) };
      })
      .filter((x) => x.days >= 0)
      .sort((a, b) => a.days - b.days);
    return candidates[0] || null;
  }, [deals, displayCurrency]);

  const freeUsed = isFreeDealLimitUsed(user, deals.length);

  const openAddDeal = () => {
    if (freeUsed) {
      showToast("Free deal slot used. Upgrade to Pro for unlimited deals.", "info");
      navigation.navigate("Billing");
      return;
    }
    setDealModalOpen(true);
  };

  const publicHandle = user?.public_slug || user?.username || "";
  const mediaKitUrl = publicHandle ? `https://www.brandio.world/${publicHandle}` : "";

  const shareMediaKit = async () => {
    if (!mediaKitUrl) return;
    await Share.share({
      message: `View my creator media kit & work with me on Brandio: ${mediaKitUrl}`,
      url: mediaKitUrl
    }).catch(() => {});
  };

  const needs: {
    key: string;
    title: string;
    sub: string;
    Icon: any;
    iconColor: string;
    iconBg: string;
    onPress: () => void;
  }[] = [];

  if (stats.overdue > 0) {
    needs.push({
      key: "overdue",
      title: `${stats.overdue} overdue ${stats.overdue === 1 ? "payment" : "payments"}`,
      sub: `Follow up with ${stats.overdueDeals[0]?.brand_name || "your brand"} today`,
      Icon: AlertTriangle,
      iconColor: colors.danger,
      iconBg: colors.dangerSoft,
      onPress: () => navigation.navigate("DealsTab")
    });
  }
  if (stats.openDeliverables.length > 0) {
    needs.push({
      key: "deliv",
      title: `${stats.openDeliverables.length} deliverable${stats.openDeliverables.length === 1 ? "" : "s"} in progress`,
      sub: "Keep campaign approvals moving",
      Icon: Clock,
      iconColor: colors.amber,
      iconBg: colors.amberSoft,
      onPress: () => navigation.navigate("Deliverables")
    });
  }
  if (inquiries.length > 0) {
    needs.push({
      key: "leads",
      title: `${inquiries.length} new brand ${inquiries.length === 1 ? "inquiry" : "inquiries"}`,
      sub: "Reply while the brief is fresh",
      Icon: Inbox,
      iconColor: colors.teal,
      iconBg: colors.tealSoft,
      onPress: () => navigation.navigate("InboundTab")
    });
  }
  if (freeUsed) {
    needs.push({
      key: "free",
      title: "Free deal slot used",
      sub: "Upgrade to Pro for unlimited brand deals",
      Icon: Lock,
      iconColor: colors.accentBright,
      iconBg: colors.accentSoft,
      onPress: () => navigation.navigate("Billing")
    });
  }

  if (loading) {
    return (
      <ArchitecturalCanvas>
        <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
          <LoadingBlock label="Loading your studio..." />
        </SafeAreaView>
      </ArchitecturalCanvas>
    );
  }

  const paid = Number(summary.paid) || 0;
  const pending = Number(summary.pending) || 0;
  const overdue = Number(summary.overdue) || 0;

  return (
    <ArchitecturalCanvas>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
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
              tintColor={colors.accentBright}
            />
          }
        >
          {/* Greeting row */}
          <View style={styles.greetRow}>
            <Pressable onPress={() => navigation.navigate("Profile")} style={styles.greetLeft}>
              <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                {user?.profile_image_url ? (
                  <Image source={{ uri: user.profile_image_url }} style={styles.avatarImg} />
                ) : (
                  <Text style={[styles.avatarText, { color: colors.primaryText }]}>
                    {(user?.username || "B").slice(0, 1).toUpperCase()}
                  </Text>
                )}
              </View>
              <View>
                <Text style={[styles.greetSmall, { color: colors.textSecondary }]}>{greeting()}</Text>
                <Text style={[styles.greetName, { color: colors.text }]} numberOfLines={1}>
                  {user?.username || "Creator"}
                </Text>
              </View>
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate("Notifications")}
              hitSlop={8}
              style={[styles.bell, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Bell size={19} color={colors.text} />
              {unreadCount > 0 ? (
                <View style={[styles.bellDot, { borderColor: colors.bg }]}>
                  <Text style={styles.bellDotText}>{unreadCount > 9 ? "9+" : unreadCount}</Text>
                </View>
              ) : null}
            </Pressable>
          </View>

          {/* Payday hero (preserved) */}
          <View style={[styles.hero, { backgroundColor: colors.highlight }]}>
            <View style={styles.heroTop}>
              <Text style={styles.heroEyebrow}>NEXT PAYDAY</Text>
            </View>

            {nextPayday ? (
              <>
                <Text style={styles.heroAmount}>
                  {formatMoney(dealTotalRevenue(nextPayday.deal), nextPayday.deal.currency)}
                </Text>
                <Text style={styles.heroSub}>
                  {nextPayday.deal.brand_name} pays{" "}
                  {nextPayday.days === 0
                    ? "today"
                    : nextPayday.days === 1
                      ? "tomorrow"
                      : `in ${nextPayday.days} days`}
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.heroAmount}>{formatMoney(pending, displayCurrency)}</Text>
                <Text style={styles.heroSub}>
                  {pending > 0 ? "Pending, add due dates to see your payday" : "No payout scheduled yet"}
                </Text>
              </>
            )}

            <View style={{ marginTop: 20 }}>
              <MoneyFlowBar
                trackColor="rgba(23,19,13,0.14)"
                segments={[
                  { value: paid, color: INK },
                  { value: pending, color: "rgba(23,19,13,0.42)" },
                  { value: overdue, color: "#D13438" }
                ]}
              />
              <View style={styles.legendRow}>
                <View style={styles.legendCell}>
                  <View style={[styles.dot, { backgroundColor: INK }]} />
                  <View>
                    <Text style={styles.legendLabel}>Paid</Text>
                    <Text style={styles.legendValue}>{formatMoney(paid, displayCurrency)}</Text>
                  </View>
                </View>
                <View style={styles.legendCell}>
                  <View style={[styles.dot, { backgroundColor: "rgba(23,19,13,0.42)" }]} />
                  <View>
                    <Text style={styles.legendLabel}>Pending</Text>
                    <Text style={styles.legendValue}>{formatMoney(pending, displayCurrency)}</Text>
                  </View>
                </View>
                <View style={styles.legendCell}>
                  <View style={[styles.dot, { backgroundColor: "#D13438" }]} />
                  <View>
                    <Text style={styles.legendLabel}>Overdue</Text>
                    <Text style={styles.legendValue}>{formatMoney(overdue, displayCurrency)}</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* 4 Quick actions (preserved) */}
          <View style={styles.actionsRow}>
            {[
              { label: "New deal", icon: Plus, onPress: openAddDeal, solid: true },
              { label: "Analyze", icon: FileSearch, onPress: () => navigation.navigate("DealAnalyzer") },
              { label: "Rate quote", icon: Calculator, onPress: () => navigation.navigate("RateIntelligence") },
              { label: "Media kit", icon: Sparkles, onPress: () => navigation.navigate("MediaKit") }
            ].map((a) => {
              const Icon = a.icon;
              return (
                <Pressable key={a.label} onPress={a.onPress} style={styles.actionItem}>
                  <View
                    style={[
                      styles.actionCircle,
                      a.solid
                        ? { backgroundColor: colors.primary, borderColor: colors.primary }
                        : { backgroundColor: colors.surface, borderColor: colors.border }
                    ]}
                  >
                    <Icon size={20} color={a.solid ? colors.primaryText : colors.text} />
                  </View>
                  <Text style={[styles.actionLabel, { color: colors.text }]}>{a.label}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Needs you today: clean icon rows without colored side stripes */}
          <Text style={[typo.h2, styles.sectionTitle]}>Needs you today</Text>
          <View style={[styles.surfaceCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {needs.length === 0 ? (
              <View style={styles.caughtUp}>
                <View style={[styles.needIconWrap, { backgroundColor: colors.emeraldSoft }]}>
                  <CheckCircle2 size={18} color={colors.emeraldBright} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.needTitle, { color: colors.text }]}>All clear today</Text>
                  <Text style={[styles.needSub, { color: colors.textSecondary }]}>
                    No overdue payments, open tasks, or unread inquiries.
                  </Text>
                </View>
              </View>
            ) : (
              needs.map((n, idx) => {
                const NIcon = n.Icon;
                return (
                  <Pressable
                    key={n.key}
                    onPress={n.onPress}
                    style={[
                      styles.needRow,
                      idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border }
                    ]}
                  >
                    <View style={[styles.needIconWrap, { backgroundColor: n.iconBg }]}>
                      <NIcon size={17} color={n.iconColor} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.needTitle, { color: colors.text }]}>{n.title}</Text>
                      <Text style={[styles.needSub, { color: colors.textSecondary }]}>{n.sub}</Text>
                    </View>
                    <ChevronRight size={18} color={colors.textMuted} />
                  </Pressable>
                );
              })
            )}
          </View>

          {/* Pipeline: clean unified hairline card without colored bars */}
          <View style={styles.sectionHead}>
            <Text style={typo.h2}>Pipeline</Text>
            <Pressable onPress={() => navigation.navigate("DealsTab")} hitSlop={8}>
              <Text style={[styles.viewAll, { color: colors.accentBright }]}>Manage</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={() => navigation.navigate("DealsTab")}
            style={[styles.pipeStrip, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            {[
              { label: "Pending", value: stats.pending },
              { label: "Active", value: stats.active },
              { label: "Overdue", value: stats.overdue, highlightDanger: stats.overdue > 0 },
              { label: "Paid", value: stats.completed }
            ].map((p, idx) => (
              <View
                key={p.label}
                style={[
                  styles.pipeCell,
                  idx > 0 && { borderLeftWidth: 1, borderLeftColor: colors.border }
                ]}
              >
                <Text
                  style={[
                    styles.pipeNum,
                    { color: p.highlightDanger ? colors.danger : colors.text }
                  ]}
                >
                  {p.value}
                </Text>
                <Text style={[styles.pipeLabel, { color: colors.textSecondary }]}>{p.label}</Text>
              </View>
            ))}
          </Pressable>

          {/* Your deals */}
          <View style={styles.sectionHead}>
            <Text style={typo.h2}>Your deals</Text>
            <Pressable onPress={() => navigation.navigate("DealsTab")} hitSlop={8}>
              <Text style={[styles.viewAll, { color: colors.accentBright }]}>View all</Text>
            </Pressable>
          </View>

          {deals.length === 0 ? (
            <View style={{ marginTop: 10 }}>
              <EmptyState
                icon={<Plus size={22} color={colors.accentBright} />}
                title="Add your first deal"
                description="Track deliverables, contract status, due dates and hourly ROI in one place."
                action={<TactileButton title="Create first deal" onPress={openAddDeal} compact />}
              />
            </View>
          ) : (
            <FlatList
              horizontal
              data={deals.slice(0, 8)}
              keyExtractor={(d) => String(d.id)}
              showsHorizontalScrollIndicator={false}
              snapToInterval={262}
              decelerationRate="fast"
              style={{ marginHorizontal: -SPACING.base }}
              contentContainerStyle={{ paddingHorizontal: SPACING.base, paddingTop: 10, gap: 12 }}
              renderItem={({ item }) => (
                <DealTicket
                  deal={item}
                  width={250}
                  onPress={() => navigation.navigate("DealWorkspace", { dealId: item.id })}
                />
              )}
            />
          )}

          {/* Upcoming Deliverables */}
          <View style={styles.sectionHead}>
            <Text style={typo.h2}>Deliverables</Text>
            <Pressable onPress={() => navigation.navigate("Deliverables")} hitSlop={8}>
              <Text style={[styles.viewAll, { color: colors.accentBright }]}>View all</Text>
            </Pressable>
          </View>
          <View style={[styles.surfaceCard, { backgroundColor: colors.surface, borderColor: colors.border, marginTop: 10 }]}>
            {stats.openDeliverables.length === 0 ? (
              <Pressable onPress={() => navigation.navigate("Deliverables")} style={styles.caughtUp}>
                <View style={[styles.needIconWrap, { backgroundColor: colors.surfaceMuted }]}>
                  <CheckSquare size={17} color={colors.textSecondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.needTitle, { color: colors.text }]}>No pending deliverables</Text>
                  <Text style={[styles.needSub, { color: colors.textSecondary }]}>
                    Tap to review completed deliverables or add campaign milestones.
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.textMuted} />
              </Pressable>
            ) : (
              stats.openDeliverables.slice(0, 3).map((dv, idx) => (
                <Pressable
                  key={dv.id}
                  onPress={() =>
                    dv.deal_id
                      ? navigation.navigate("DealWorkspace", { dealId: dv.deal_id })
                      : navigation.navigate("Deliverables")
                  }
                  style={[
                    styles.delivRow,
                    idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border }
                  ]}
                >
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={[styles.needTitle, { color: colors.text }]} numberOfLines={1}>
                      {dv.title}
                    </Text>
                    <Text style={[styles.needSub, { color: colors.textSecondary }]} numberOfLines={1}>
                      {dv.brand_name ? `${dv.brand_name} · ` : ""}
                      {dv.due_date ? `Due ${formatDate(dv.due_date)}` : "No due date"}
                    </Text>
                  </View>
                  <StatusBadge status={dv.status} />
                </Pressable>
              ))
            )}
          </View>

          {/* Public Showcase Card: Media Kit & Portfolio */}
          <Text style={[typo.h2, styles.sectionTitle]}>Public showcase</Text>
          <View style={[styles.showcaseCard, { backgroundColor: colors.primary }]}>
            <View style={styles.showcaseTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.showcaseEyebrow}>CREATOR MEDIA KIT</Text>
                <Text style={[styles.showcaseTitle, { color: colors.primaryText }]} numberOfLines={1}>
                  {user?.media_kit_enabled ? "Live & ready for brands" : "Finish & publish your kit"}
                </Text>
                {mediaKitUrl ? (
                  <Text style={styles.showcaseUrl} numberOfLines={1}>
                    {mediaKitUrl.replace(/^https?:\/\//, "")}
                  </Text>
                ) : null}
              </View>
              <View style={[styles.showcaseStatus, { backgroundColor: user?.media_kit_enabled ? "#D4F24A" : "rgba(255,253,248,0.14)" }]}>
                <Text style={[styles.showcaseStatusText, { color: user?.media_kit_enabled ? INK : "#FFFDF8" }]}>
                  {user?.media_kit_enabled ? "LIVE" : "DRAFT"}
                </Text>
              </View>
            </View>

            <View style={styles.showcaseBtns}>
              <Pressable
                onPress={() => navigation.navigate("MediaKit")}
                style={[styles.showcasePrimaryBtn, { backgroundColor: colors.highlight }]}
              >
                <Sparkles size={14} color={INK} />
                <Text style={[styles.showcasePrimaryText, { color: INK }]}>View Media Kit</Text>
              </Pressable>

              <Pressable onPress={shareMediaKit} style={styles.showcaseSecondaryBtn}>
                <Share2 size={14} color="#FFFDF8" />
                <Text style={styles.showcaseSecondaryText}>Share</Text>
              </Pressable>

              <Pressable
                onPress={() => navigation.navigate("Portfolio")}
                style={styles.showcaseSecondaryBtn}
              >
                <Award size={14} color="#FFFDF8" />
                <Text style={styles.showcaseSecondaryText}>Portfolio</Text>
              </Pressable>
            </View>
          </View>

          {/* Financial & Insights Shortcuts */}
          <Text style={[typo.h2, styles.sectionTitle]}>Money & reports</Text>
          <View style={styles.shortcutsRow}>
            {[
              { label: "Money", sub: "Ledger & tax", Icon: Wallet, route: "MoneyTab" },
              { label: "Deal ROI", sub: "Hourly rate", Icon: TrendingUp, route: "Roi" },
              { label: "Analytics", sub: "PDF & charts", Icon: BarChart3, route: "Analytics" }
            ].map((sc) => {
              const SIcon = sc.Icon;
              return (
                <Pressable
                  key={sc.label}
                  onPress={() => navigation.navigate(sc.route)}
                  style={[
                    styles.shortcutCard,
                    { backgroundColor: colors.surface, borderColor: colors.border }
                  ]}
                >
                  <View style={styles.shortcutTop}>
                    <SIcon size={17} color={colors.accentBright} />
                    <ArrowUpRight size={14} color={colors.textMuted} />
                  </View>
                  <Text style={[styles.shortcutTitle, { color: colors.text }]}>{sc.label}</Text>
                  <Text style={[styles.shortcutSub, { color: colors.textSecondary }]}>{sc.sub}</Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <DealFormModal
          visible={dealModalOpen}
          onClose={() => setDealModalOpen(false)}
          onSaved={() => {
            showToast("Brand deal created", "success");
            load(currency);
          }}
          onError={(msg) => showToast(msg, "error")}
        />
      </SafeAreaView>
    </ArchitecturalCanvas>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 120 },
  greetRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6, marginBottom: 16 },
  greetLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  avatarImg: { width: 46, height: 46 },
  avatarText: { fontSize: 19, fontWeight: "800" },
  greetSmall: { fontSize: 13, fontWeight: "600" },
  greetName: { fontSize: 22, fontWeight: "800", letterSpacing: -0.7, marginTop: 1 },
  bell: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  bellDot: {
    position: "absolute", top: -3, right: -3, minWidth: 18, height: 18, paddingHorizontal: 4,
    borderRadius: 9, backgroundColor: "#D13438", alignItems: "center", justifyContent: "center", borderWidth: 2
  },
  bellDotText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },

  hero: { borderRadius: 30, padding: 22 },
  heroTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heroEyebrow: { fontSize: 11, fontWeight: "900", letterSpacing: 1.6, color: INK },
  heroAmount: { fontSize: 54, fontWeight: "900", letterSpacing: -2.4, color: INK, marginTop: 10, fontVariant: ["tabular-nums"] },
  heroSub: { fontSize: 15, fontWeight: "700", color: "rgba(23,19,13,0.72)", marginTop: 2 },
  legendRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 14 },
  legendCell: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  legendLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 0.8, color: "rgba(23,19,13,0.6)", textTransform: "uppercase" },
  legendValue: { fontSize: 14, fontWeight: "800", color: INK, marginTop: 1, fontVariant: ["tabular-nums"] },

  actionsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 20, marginBottom: 6 },
  actionItem: { alignItems: "center", width: "24%", gap: 8 },
  actionCircle: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  actionLabel: { fontSize: 12, fontWeight: "700" },

  sectionTitle: { marginTop: 24, marginBottom: 10 },
  sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 24, marginBottom: 2 },
  viewAll: { fontSize: 13, fontWeight: "800" },

  surfaceCard: { borderRadius: RADII.lg, borderWidth: 1, overflow: "hidden" },
  needRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
  needIconWrap: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  needTitle: { fontSize: 15, fontWeight: "700", letterSpacing: -0.2 },
  needSub: { fontSize: 12, marginTop: 2 },
  caughtUp: { flexDirection: "row", alignItems: "center", gap: 12, padding: 15 },

  pipeStrip: {
    flexDirection: "row",
    borderRadius: RADII.lg,
    borderWidth: 1,
    marginTop: 10,
    overflow: "hidden"
  },
  pipeCell: { flex: 1, paddingVertical: 15, paddingHorizontal: 8, alignItems: "center" },
  pipeNum: { fontSize: 26, fontWeight: "900", letterSpacing: -1, fontVariant: ["tabular-nums"] },
  pipeLabel: { fontSize: 11, fontWeight: "700", marginTop: 3 },

  delivRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 13
  },

  showcaseCard: { borderRadius: RADII.xl, padding: 18, gap: 16 },
  showcaseTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  showcaseEyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 1.2, color: "rgba(255,253,248,0.65)" },
  showcaseTitle: { fontSize: 18, fontWeight: "800", letterSpacing: -0.4, marginTop: 3 },
  showcaseUrl: { fontSize: 12, color: "rgba(255,253,248,0.72)", marginTop: 3 },
  showcaseStatus: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADII.pill },
  showcaseStatusText: { fontSize: 10, fontWeight: "900", letterSpacing: 0.8 },
  showcaseBtns: { flexDirection: "row", gap: 8 },
  showcasePrimaryBtn: {
    flex: 1.4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 40,
    borderRadius: RADII.md
  },
  showcasePrimaryText: { fontSize: 13, fontWeight: "800" },
  showcaseSecondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    height: 40,
    borderRadius: RADII.md,
    backgroundColor: "rgba(255,253,248,0.12)"
  },
  showcaseSecondaryText: { fontSize: 12, fontWeight: "700", color: "#FFFDF8" },

  shortcutsRow: { flexDirection: "row", gap: 10 },
  shortcutCard: { flex: 1, borderRadius: RADII.lg, borderWidth: 1, padding: 13, gap: 6 },
  shortcutTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  shortcutTitle: { fontSize: 14, fontWeight: "800", marginTop: 4 },
  shortcutSub: { fontSize: 11 }
});
