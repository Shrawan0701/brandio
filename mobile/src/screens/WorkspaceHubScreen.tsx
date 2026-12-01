import React, { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Briefcase,
  Calculator,
  CheckSquare,
  ChevronRight,
  CreditCard,
  FileCheck2,
  FileSearch,
  FileText,
  HelpCircle,
  LogOut,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Wallet
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import {
  Card,
  FormField,
  ScreenContainer,
  ScreenHeader,
  SheetModal,
  StatusBadge,
  ToggleRow
} from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { deleteAccount } from "../lib/api";
import { formatDate } from "../utils/format";
import { isProActive } from "../utils/pricing";

export default function WorkspaceHubScreen({ navigation }: any) {
  const { colors, typo, isDark, toggleTheme, currency, setCurrency } = useTheme();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const pro = isProActive(user);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmWord, setConfirmWord] = useState("");
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    if (confirmWord.trim().toUpperCase() !== "DELETE") {
      showToast('Type "DELETE" to confirm account removal', "error");
      return;
    }
    setDeleting(true);
    try {
      await deleteAccount();
      setDeleteOpen(false);
      showToast("Your account and data have been permanently deleted", "success");
      await logout();
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not delete account", "error");
    } finally {
      setDeleting(false);
    }
  };

  const MODULES = [
    {
      group: "Execution & CRM",
      items: [
        { route: "Money", title: "Money", desc: "Ledger, pending payouts & tax reserve", icon: Wallet, color: colors.emeraldBright },
        { route: "Brands", title: "Brands CRM", desc: "Repeat partners, history & payment speed", icon: Briefcase, color: colors.accentBright },
        { route: "Deliverables", title: "Deliverables", desc: "Global deadlines & approval statuses", icon: CheckSquare, color: colors.emeraldBright },
        { route: "Contracts", title: "Contracts", desc: "Agreements, uploads & signature status", icon: FileText, color: colors.amber }
      ]
    },
    {
      group: "Showcase & Growth",
      items: [
        { route: "Portfolio", title: "Portfolio", desc: "Proof-of-work case studies", icon: Award, color: colors.emeraldBright },
        { route: "MediaKit", title: "Media Kit", desc: "Public creator showcase & rates", icon: Sparkles, color: colors.accentBright }
      ]
    },
    {
      group: "Intelligence & Math",
      items: [
        { route: "RateIntelligence", title: "Rate Intelligence", desc: "Data-backed quote calculator & script", icon: Calculator, color: colors.amber },
        { route: "DealAnalyzer", title: "AI Deal Analyzer", desc: "Extract PDF, DOCX & brief terms", icon: FileSearch, color: colors.accentBright },
        { route: "Roi", title: "Deal ROI", desc: "Effective hourly rate & net margin", icon: TrendingUp, color: colors.emeraldBright },
        { route: "Analytics", title: "Analytics & Reports", desc: "Charts, PDF reports & CSV export", icon: BarChart3, color: colors.text },
        { route: "Intelligence", title: "Business Brief", desc: "Executive summary & revenue momentum", icon: Activity, color: colors.accentBright }
      ]
    },
    {
      group: "Account & Alerts",
      items: [
        { route: "Notifications", title: "Notifications", desc: "Deal, payment & brand lead alerts", icon: Bell, color: colors.accentBright },
        { route: "Billing", title: "Billing & Pro Plan", desc: "Current plan, auto-renew & cancellation", icon: CreditCard, color: colors.emeraldBright }
      ]
    },
    {
      group: "Support & Legal",
      items: [
        { route: "Support", title: "Support", desc: "Mail support@brandio.world · Mon - Sat UTC", icon: HelpCircle, color: colors.accentBright },
        { route: "PrivacyPolicy", title: "Privacy Policy", desc: "How your data is collected and protected", icon: ShieldCheck, color: colors.emeraldBright },
        { route: "Terms", title: "Terms & Conditions", desc: "Service usage and subscription terms", icon: FileCheck2, color: colors.textSecondary }
      ]
    }
  ];

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Studio"
        title="Studio Hub"
        subtitle="Profile, tools, billing & preferences"
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile & Socials at top */}
        <Pressable onPress={() => navigation.navigate("Profile")}>
          <Card elevated style={[styles.profileCard, { borderColor: colors.borderWarm }]}>
            <View style={[styles.profileAvatar, { backgroundColor: colors.primary }]}>
              {user?.profile_image_url ? (
                <Image source={{ uri: user.profile_image_url }} style={styles.profileAvatarImg} />
              ) : (
                <Text style={[styles.profileInitial, { color: colors.primaryText }]}>
                  {(user?.username || "B").slice(0, 1).toUpperCase()}
                </Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.profileNameRow}>
                <Text style={[styles.profileName, { color: colors.text }]} numberOfLines={1}>
                  {user?.username || "Creator"}
                </Text>
                {pro ? <StatusBadge status="pro" /> : null}
              </View>
              <Text style={[styles.profileEmail, { color: colors.textSecondary }]} numberOfLines={1}>
                {user?.email}
              </Text>
              <Text style={[styles.profileAction, { color: colors.accentBright }]}>
                Profile & Socials · Edit handle & links
              </Text>
            </View>
            <ChevronRight size={18} color={colors.textMuted} />
          </Card>
        </Pressable>

        {/* Current plan banner */}
        <Pressable onPress={() => navigation.navigate("Billing")}>
          <Card style={styles.planBanner}>
            <View style={{ flex: 1 }}>
              <Text style={typo.eyebrow}>{pro ? "Brandio Pro Active" : "Starter Plan"}</Text>
              <Text style={[styles.planTitle, { color: colors.text }]}>
                {pro ? "Unlimited deals unlocked" : "Upgrade to unlock unlimited deals"}
              </Text>
              <Text style={[styles.planDesc, { color: colors.textSecondary }]}>
                {pro
                  ? `${user?.cancel_at_period_end ? "Ends" : "Renews"} ${formatDate(user?.plan_expiry)} · Manage subscription`
                  : "Instant in-app checkout"}
              </Text>
            </View>
            <ChevronRight size={18} color={colors.textMuted} />
          </Card>
        </Pressable>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>Preferences</Text>
          <Card style={{ paddingVertical: 6 }}>
            <ToggleRow
              label={isDark ? "Dark Studio Mode" : "Light Paper Mode"}
              description="Switch between warm paper and dark canvas"
              value={isDark}
              onValueChange={toggleTheme}
            />
            <View style={styles.currencyRow}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={[styles.currencyTitle, { color: colors.text }]}>Display Currency</Text>
                <Text style={[styles.currencySub, { color: colors.textSecondary }]}>
                  Used across Overview, Money, ROI & Analytics
                </Text>
              </View>
              <View style={[styles.currSegment, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
                {(["INR", "USD"] as const).map((c) => {
                  const active = currency === c;
                  return (
                    <Pressable
                      key={c}
                      onPress={() => setCurrency(c)}
                      style={[
                        styles.currOption,
                        active && { backgroundColor: colors.primary }
                      ]}
                    >
                      <Text
                        style={[
                          styles.currOptionText,
                          { color: active ? colors.primaryText : colors.textSecondary }
                        ]}
                      >
                        {c === "INR" ? "₹ INR" : "$ USD"}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </Card>
        </View>

        {MODULES.map((section) => (
          <View key={section.group} style={styles.section}>
            <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>{section.group}</Text>
            <View
              style={[
                styles.groupCard,
                { backgroundColor: colors.surface, borderColor: colors.border }
              ]}
            >
              {section.items.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Pressable
                    key={item.route}
                    onPress={() => navigation.navigate(item.route)}
                    style={[
                      styles.row,
                      idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border }
                    ]}
                  >
                    <View
                      style={[
                        styles.iconBox,
                        { backgroundColor: colors.surfaceMuted, borderColor: colors.border }
                      ]}
                    >
                      <Icon size={18} color={item.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.rowTitle, { color: colors.text }]}>{item.title}</Text>
                      <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>{item.desc}</Text>
                    </View>
                    <ChevronRight size={17} color={colors.textMuted} />
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}

        {/* Sign out & Delete account at the bottom */}
        <View style={styles.accountFooter}>
          <TactileButton
            title="Sign Out"
            variant="secondary"
            onPress={logout}
            icon={<LogOut size={16} color={colors.text} />}
          />
          <Pressable
            onPress={() => {
              setConfirmWord("");
              setDeleteOpen(true);
            }}
            style={[
              styles.deleteTrigger,
              { backgroundColor: colors.dangerSoft, borderColor: "rgba(198,40,40,0.28)" }
            ]}
          >
            <Trash2 size={16} color={colors.danger} />
            <Text style={[styles.deleteTriggerText, { color: colors.danger }]}>
              Delete Account & All Data
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <SheetModal
        visible={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Account"
      >
        <Text style={[styles.deleteWarnTitle, { color: colors.danger }]}>
          This permanently erases all your Brandio data.
        </Text>
        <Text style={[styles.deleteWarnBody, { color: colors.textSecondary }]}>
          Your profile, deals, deliverables, contracts, portfolio items, rate quotes, inbound leads, and billing history will be permanently removed and cannot be recovered.
        </Text>
        <FormField
          label='Type "DELETE" to confirm'
          value={confirmWord}
          onChangeText={setConfirmWord}
          placeholder="DELETE"
          autoCapitalize="characters"
        />
        <View style={{ flexDirection: "row", gap: 10 }}>
          <TactileButton
            title="Cancel"
            variant="secondary"
            onPress={() => setDeleteOpen(false)}
            style={{ flex: 1 }}
          />
          <TactileButton
            title="Delete Forever"
            variant="danger"
            loading={deleting}
            onPress={handleDeleteAccount}
            style={{ flex: 1 }}
          />
        </View>
      </SheetModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 118 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 12
  },
  profileAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden"
  },
  profileAvatarImg: { width: 54, height: 54 },
  profileInitial: { fontSize: 22, fontWeight: "800" },
  profileNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  profileName: { fontSize: 17, fontWeight: "800", flexShrink: 1 },
  profileEmail: { fontSize: 12, marginTop: 2 },
  profileAction: { fontSize: 12, fontWeight: "700", marginTop: 4 },
  planBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16
  },
  planTitle: { fontSize: 15, fontWeight: "700", marginTop: 3 },
  planDesc: { fontSize: 12, marginTop: 2 },
  section: { marginBottom: 18 },
  groupTitle: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.0,
    marginBottom: 8
  },
  groupCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: "hidden"
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: RADII.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  rowTitle: { fontSize: 15, fontWeight: "600" },
  rowDesc: { fontSize: 12, marginTop: 1 },
  currencyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12
  },
  currencyTitle: { fontSize: 14, fontWeight: "600" },
  currencySub: { fontSize: 12, marginTop: 2 },
  currSegment: {
    flexDirection: "row",
    borderRadius: RADII.sm,
    borderWidth: 1,
    padding: 3,
    gap: 4
  },
  currOption: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 7
  },
  currOptionText: { fontSize: 12, fontWeight: "700" },
  accountFooter: { gap: 10, marginTop: 6 },
  deleteTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: RADII.md,
    borderWidth: 1
  },
  deleteTriggerText: { fontSize: 14, fontWeight: "700" },
  deleteWarnTitle: { fontSize: 15, fontWeight: "800", marginBottom: 6 },
  deleteWarnBody: { fontSize: 13, lineHeight: 19, marginBottom: 16 }
});
