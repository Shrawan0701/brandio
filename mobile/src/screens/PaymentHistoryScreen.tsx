import React, { useEffect, useState } from "react";
import { Linking, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { Copy, Mail, Receipt } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { RADII, SPACING } from "../theme/tokens";
import { Card, ScreenContainer, ScreenHeader, StatusBadge } from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import { fetchPaymentHistory } from "../lib/api";
import { formatDate } from "../utils/format";

const PLAN_LABELS: Record<string, string> = {
  monthly: "Pro Monthly",
  quarterly: "Pro Quarterly",
  yearly: "Pro Yearly"
};

function formatAmount(amount: number | string, currency?: string) {
  const code = String(currency || "USD").toUpperCase();
  const num = Number(amount || 0);
  if (code === "INR") {
    return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
  }
  return `$${num.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

export default function PaymentHistoryScreen({ navigation }: any) {
  const { colors, typo } = useTheme();
  const { showToast } = useToast();
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPaymentHistory()
      .then((res) => {
        if (!active) return;
        setPayments(Array.isArray(res?.payments) ? res.payments : []);
      })
      .catch((err: any) => {
        if (!active) return;
        showToast(err?.response?.data?.message || "Could not load payment history", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sharePaymentId = async (pid: string) => {
    try {
      await Share.share({ message: `Brandio Payment ID: ${pid}` });
    } catch {
      // ignore share cancel
    }
  };

  const emailSupport = (pid: string) => {
    const subject = encodeURIComponent(`Brandio Billing Help - Payment ID ${pid}`);
    Linking.openURL(`mailto:support@brandio.world?subject=${subject}`).catch(() => {
      showToast("Email support@brandio.world with your Payment ID", "info");
    });
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Billing"
        title="Payment History"
        subtitle="Receipts & reference IDs for support"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading ? (
          <Card>
            <Text style={typo.bodyMuted}>Loading payment history...</Text>
          </Card>
        ) : payments.length === 0 ? (
          <Card>
            <View style={{ alignItems: "center", paddingVertical: 14, gap: 8 }}>
              <Receipt size={28} color={colors.textMuted} />
              <Text style={typo.h3}>No payments yet</Text>
              <Text style={[typo.bodyMuted, { textAlign: "center" }]}>
                Your completed Pro plan payments and reference IDs will appear here.
              </Text>
            </View>
          </Card>
        ) : (
          payments.map((item) => {
            const planLabel = PLAN_LABELS[String(item.plan || "").toLowerCase()] || `Pro ${item.plan || ""}`.trim();
            const pid = String(item.payment_id || item.id);
            const rawStatus = String(item.status || "").toLowerCase();
            const badgeStatus =
              rawStatus === "success" || rawStatus === "succeeded" || rawStatus === "paid"
                ? "paid"
                : rawStatus === "failed" || rawStatus === "cancelled"
                  ? "overdue"
                  : "pending";

            return (
              <Card key={item.id} elevated style={styles.card}>
                <View style={styles.rowBetween}>
                  <Text style={typo.h3}>{planLabel}</Text>
                  <StatusBadge status={badgeStatus} />
                </View>

                <Text style={[typo.body, { fontWeight: "700", marginTop: 4 }]}>
                  {formatAmount(item.amount, item.currency)} · {formatDate(item.created_at)}
                </Text>

                <View
                  style={[
                    styles.idBox,
                    { backgroundColor: colors.surfaceMuted, borderColor: colors.border }
                  ]}
                >
                  <Text style={[styles.idLabel, { color: colors.textMuted }]}>PAYMENT ID</Text>
                  <Text selectable style={[styles.idVal, { color: colors.text }]}>
                    {pid}
                  </Text>
                </View>

                <View style={styles.actions}>
                  <TactileButton
                    title="Share ID"
                    variant="secondary"
                    icon={<Copy size={13} color={colors.text} />}
                    onPress={() => sharePaymentId(pid)}
                    style={{ flex: 1 }}
                  />
                  <TactileButton
                    title="Get Help"
                    variant="ghost"
                    icon={<Mail size={13} color={colors.text} />}
                    onPress={() => emailSupport(pid)}
                    style={{ flex: 1 }}
                  />
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 48, gap: 12 },
  card: { gap: 8 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  idBox: {
    marginTop: 6,
    padding: 10,
    borderRadius: RADII.sm,
    borderWidth: 1,
    gap: 3
  },
  idLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 0.6 },
  idVal: { fontSize: 12, fontWeight: "600" },
  actions: { flexDirection: "row", gap: 8, marginTop: 6 }
});
