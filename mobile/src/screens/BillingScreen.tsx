import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { Check, CreditCard, RefreshCw, ShieldCheck, Sparkles, XCircle } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import {
  Card,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
  ToggleRow
} from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import DodoCheckoutModal from "../components/DodoCheckoutModal";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { cancelSubscription, createUpgradeSession, updateAutoRenew } from "../lib/api";
import { formatDate } from "../utils/format";
import {
  assertCheckoutPrice,
  getPaidPlans,
  isProActive,
  PRO_FEATURES
} from "../utils/pricing";

export default function BillingScreen({ navigation }: any) {
  const { colors, typo } = useTheme();
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const [loadingPlan, setLoadingPlan] = useState<string>("");
  const [updatingSub, setUpdatingSub] = useState(false);
  const [checkoutData, setCheckoutData] = useState<{
    checkoutUrl: string;
    sessionId: string;
    planType: string;
    returnUrl?: string;
  } | null>(null);

  const proActive = isProActive(user);
  const countryCode = user?.country_code || "IN";
  const plans = getPaidPlans(countryCode);
  const autoRenewOn = Boolean(user?.auto_renew && !user?.cancel_at_period_end);

  const startInAppCheckout = async (planType: "monthly" | "quarterly" | "yearly") => {
    setLoadingPlan(planType);
    try {
      const session = await createUpgradeSession(planType);
      assertCheckoutPrice(countryCode, planType, session);
      if (!session?.checkoutUrl) {
        throw new Error("Could not initialize checkout session");
      }
      setCheckoutData({
        checkoutUrl: session.checkoutUrl,
        sessionId: session.sessionId,
        planType,
        returnUrl: session.returnUrl
      });
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || "Checkout unavailable", "error");
    } finally {
      setLoadingPlan("");
    }
  };

  const handleToggleAutoRenew = async (nextVal: boolean) => {
    if (!proActive || updatingSub) return;
    setUpdatingSub(true);
    try {
      const res = await updateAutoRenew(nextVal);
      if (res?.user) setUser(res.user);
      showToast(
        nextVal
          ? "Auto-renew enabled for your Pro plan"
          : "Auto-renew turned off. Pro stays active until expiry.",
        "success"
      );
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not update auto-renew", "error");
    } finally {
      setUpdatingSub(false);
    }
  };

  const confirmCancel = () => {
    if (!proActive || updatingSub) return;
    Alert.alert(
      "Cancel Subscription?",
      `You will keep full Brandio Pro access until ${formatDate(user?.plan_expiry)}, and you will not be billed again.`,
      [
        { text: "Keep Pro", style: "cancel" },
        {
          text: "Cancel Subscription",
          style: "destructive",
          onPress: async () => {
            setUpdatingSub(true);
            try {
              const res = await cancelSubscription("Cancelled from mobile billing screen");
              if (res?.user) setUser(res.user);
              showToast("Subscription cancelled. Access remains until period end.", "success");
            } catch (err: any) {
              showToast(err?.response?.data?.message || "Could not cancel subscription", "error");
            } finally {
              setUpdatingSub(false);
            }
          }
        }
      ]
    );
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Account"
        title="Billing & Pro"
        subtitle="Manage your plan & renewals"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.heroBlock, { borderBottomColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={typo.eyebrow}>Current Plan</Text>
            <Text style={[typo.hero, { marginTop: 4 }]}>
              {proActive ? "Brandio Pro" : "Free Starter"}
            </Text>
            <Text style={[typo.bodyMuted, { marginTop: 6 }]}>
              {proActive
                ? user?.cancel_at_period_end
                  ? `Access ends on ${formatDate(user?.plan_expiry)}. Auto-renew is off.`
                  : `Valid until ${formatDate(user?.plan_expiry)}. Renewals extend your expiry.`
                : "Upgrade for unlimited deals."}
            </Text>
            <View style={{ marginTop: 10, flexDirection: "row", alignItems: "center", gap: 8 }}>
              {proActive ? <StatusBadge status="pro" /> : null}
              <ShieldCheck size={14} color={colors.emeraldBright} />
              <Text style={{ color: colors.textMuted, fontSize: 11 }}>Encrypted in-app checkout</Text>
            </View>
            <View style={{ marginTop: 12, alignSelf: "flex-start" }}>
              <TactileButton
                title="Payment history"
                variant="secondary"
                icon={<CreditCard size={14} color={colors.text} />}
                onPress={() => navigation.navigate("PaymentHistory")}
              />
            </View>
          </View>
        </View>

        {/* Subscription & Auto-Renew Management Card */}
        <Card elevated style={styles.subCard}>
          <View style={styles.subHeader}>
            <RefreshCw size={17} color={colors.accentBright} />
            <Text style={[typo.h3, { flex: 1 }]}>Subscription Settings</Text>
          </View>

          <View style={[styles.subGrid, { borderColor: colors.border, backgroundColor: colors.surfaceMuted }]}>
            <View style={styles.subCell}>
              <Text style={[styles.subLabel, { color: colors.textMuted }]}>PLAN</Text>
              <Text style={[styles.subVal, { color: colors.text }]}>
                {proActive ? "Pro" : "Starter Free"}
              </Text>
            </View>
            <View style={[styles.subDivider, { backgroundColor: colors.border }]} />
            <View style={styles.subCell}>
              <Text style={[styles.subLabel, { color: colors.textMuted }]}>STATUS</Text>
              <Text style={[styles.subVal, { color: proActive ? colors.emeraldBright : colors.text }]}>
                {!proActive
                  ? "Free Tier"
                  : user?.cancel_at_period_end
                    ? "Cancels at end"
                    : "Active"}
              </Text>
            </View>
            <View style={[styles.subDivider, { backgroundColor: colors.border }]} />
            <View style={styles.subCell}>
              <Text style={[styles.subLabel, { color: colors.textMuted }]}>
                {autoRenewOn ? "RENEWS" : "EXPIRES"}
              </Text>
              <Text style={[styles.subVal, { color: colors.text }]} numberOfLines={1}>
                {proActive ? formatDate(user?.plan_expiry) : "No expiry"}
              </Text>
            </View>
          </View>

          {proActive ? (
            <>
              <ToggleRow
                label="Auto-Renew"
                description={
                  autoRenewOn
                    ? "Automatically extends your Pro membership when the current period ends"
                    : "Turned off. Your Pro access continues until expiry with no automatic charge"
                }
                value={autoRenewOn}
                onValueChange={handleToggleAutoRenew}
              />

              {user?.cancel_at_period_end ? (
                <View style={[styles.cancelNotice, { backgroundColor: colors.amberSoft }]}>
                  <Text style={[styles.cancelNoticeText, { color: colors.amber }]}>
                    Subscription cancelled. You retain all Pro features until{" "}
                    {formatDate(user?.plan_expiry)}.
                  </Text>
                  <TactileButton
                    title="Turn Auto-Renew Back On"
                    compact
                    variant="primary"
                    loading={updatingSub}
                    onPress={() => handleToggleAutoRenew(true)}
                  />
                </View>
              ) : (
                <TactileButton
                  title="Cancel Subscription"
                  variant="danger"
                  loading={updatingSub}
                  icon={<XCircle size={15} color={colors.dangerText} />}
                  onPress={confirmCancel}
                  style={{ marginTop: 4 }}
                />
              )}
            </>
          ) : (
            <Text style={[styles.freeNote, { color: colors.textSecondary }]}>
              Choose a Pro plan below to unlock unlimited brand deals. You can turn off auto-renew or cancel anytime from this screen.
            </Text>
          )}
        </Card>

        <Text style={[typo.h3, { marginBottom: 10 }]}>
          {proActive ? "Extend or Switch Plan" : "Upgrade to Pro"}
        </Text>

        {plans.map((plan) => (
          <Card
            key={plan.id}
            elevated={Boolean(plan.featured)}
            style={[
              styles.planCard,
              plan.featured && { borderColor: colors.borderWarm }
            ]}
          >
            <View style={styles.planTop}>
              <View style={{ flex: 1 }}>
                {plan.badge ? (
                  <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
                    <Sparkles size={11} color={colors.accentBright} />
                    <Text style={[styles.badgeText, { color: colors.accentBright }]}>
                      {plan.badge}
                    </Text>
                  </View>
                ) : null}
                <Text style={[styles.planName, { color: colors.text }]}>{plan.name}</Text>
                <Text style={[styles.planDesc, { color: colors.textSecondary }]}>
                  {plan.description}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6 }}>
                  {plan.originalPrice ? (
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "600",
                        color: colors.textMuted,
                        textDecorationLine: "line-through"
                      }}
                    >
                      {plan.originalPrice}
                    </Text>
                  ) : null}
                  <Text style={[styles.planPrice, { color: colors.text }]}>{plan.price}</Text>
                </View>
                <Text style={[styles.planCadence, { color: colors.textMuted }]}>{plan.cadence}</Text>
                {plan.savings ? (
                  <View
                    style={{
                      marginTop: 4,
                      paddingHorizontal: 7,
                      paddingVertical: 2,
                      borderRadius: 999,
                      backgroundColor: colors.emeraldSoft
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: "700", color: colors.emeraldBright }}>
                      {plan.savings}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={[styles.featureList, { borderTopColor: colors.border }]}>
              {PRO_FEATURES.slice(0, 4).map((feat) => (
                <View key={feat} style={styles.featRow}>
                  <Check size={14} color={colors.emeraldBright} />
                  <Text style={[styles.featText, { color: colors.textSecondary }]}>{feat}</Text>
                </View>
              ))}
            </View>

            <TactileButton
              title={
                loadingPlan === plan.id
                  ? "Opening Checkout..."
                  : proActive
                    ? `Extend ${plan.name.replace("Pro ", "")}`
                    : `Choose ${plan.name.replace("Pro ", "")} (${plan.price})`
              }
              variant={plan.featured ? "accent" : "primary"}
              loading={loadingPlan === plan.id}
              disabled={Boolean(loadingPlan)}
              icon={
                <CreditCard
                  size={15}
                  color={plan.featured ? "#FFFFFF" : colors.primaryText}
                />
              }
              onPress={() => startInAppCheckout(plan.id)}
            />
          </Card>
        ))}
      </ScrollView>

      <DodoCheckoutModal
        visible={Boolean(checkoutData)}
        checkoutUrl={checkoutData?.checkoutUrl || null}
        sessionId={checkoutData?.sessionId || null}
        planType={checkoutData?.planType || null}
        returnUrl={checkoutData?.returnUrl || null}
        onClose={() => setCheckoutData(null)}
        onSuccess={(updatedUser) => {
          setCheckoutData(null);
          setUser(updatedUser);
          showToast("Payment confirmed! Brandio Pro is now active.", "success");
        }}
        onError={(msg) => {
          setCheckoutData(null);
          showToast(msg, "error");
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 48 },
  heroBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingBottom: 16,
    marginBottom: 16,
    borderBottomWidth: 1
  },
  subCard: { marginBottom: 18, gap: 12 },
  subHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  subGrid: {
    flexDirection: "row",
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 8
  },
  subCell: { flex: 1, alignItems: "center", paddingHorizontal: 4 },
  subDivider: { width: 1, alignSelf: "stretch" },
  subLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 0.7 },
  subVal: { fontSize: 13, fontWeight: "700", marginTop: 3 },
  cancelNotice: { borderRadius: RADII.md, padding: 12, gap: 10 },
  cancelNoticeText: { fontSize: 12, fontWeight: "600", lineHeight: 17 },
  freeNote: { fontSize: 12, lineHeight: 18 },
  planCard: { marginBottom: 14, gap: 14 },
  planTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.xs,
    marginBottom: 6
  },
  badgeText: { fontSize: 10, fontWeight: "700" },
  planName: { fontSize: 18, fontWeight: "700" },
  planDesc: { fontSize: 12, marginTop: 2 },
  planPrice: { fontSize: 22, fontWeight: "700", fontVariant: ["tabular-nums"] },
  planCadence: { fontSize: 11 },
  featureList: { gap: 6, paddingTop: 10, borderTopWidth: 1 },
  featRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  featText: { fontSize: 12 }
});
