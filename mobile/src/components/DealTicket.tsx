import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ArrowUpRight } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { StatusBadge } from "./UIPrimitives";
import { dealTotalRevenue, formatDate, formatMoney } from "../utils/format";

// Clean editorial deal ticket without colored top stripes.
export default function DealTicket({
  deal,
  width = 250,
  onPress
}: {
  deal: any;
  width?: number;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const isProduct = deal.deal_type === "gifted" || deal.deal_type === "barter";

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        { width, backgroundColor: colors.surface, borderColor: colors.border }
      ]}
    >
      <View style={styles.section}>
        <View style={styles.topRow}>
          <Text style={[styles.platform, { color: colors.textSecondary }]} numberOfLines={1}>
            {(deal.platform_custom || deal.platform || "Deal").toUpperCase()}
          </Text>
          <StatusBadge status={deal.status} />
        </View>
        <Text style={[styles.brand, { color: colors.text }]} numberOfLines={1}>
          {deal.brand_name}
        </Text>
        <Text style={[styles.amount, { color: colors.text }]} numberOfLines={1}>
          {isProduct
            ? deal.product_name || "Product deal"
            : formatMoney(dealTotalRevenue(deal), deal.currency)}
        </Text>
      </View>

      <View style={styles.perfWrap}>
        <View style={[styles.notch, styles.notchLeft, { backgroundColor: colors.bg, borderColor: colors.border }]} />
        <View style={[styles.notch, styles.notchRight, { backgroundColor: colors.bg, borderColor: colors.border }]} />
        <View style={styles.perfLineClip}>
          <View style={[styles.perfLine, { borderColor: colors.borderStrong }]} />
        </View>
      </View>

      <View style={[styles.section, styles.bottomRow]}>
        <View>
          <Text style={[styles.dueLabel, { color: colors.textMuted }]}>PAYMENT DUE</Text>
          <Text style={[styles.dueValue, { color: colors.text }]}>
            {deal.payment_due_date ? formatDate(deal.payment_due_date) : "Not set"}
          </Text>
        </View>
        <View style={[styles.go, { backgroundColor: colors.primary }]}>
          <ArrowUpRight size={16} color={colors.primaryText} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: "hidden"
  },
  section: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 12 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  platform: { fontSize: 10, fontWeight: "800", letterSpacing: 1.1, flex: 1, paddingRight: 8 },
  brand: { fontSize: 21, fontWeight: "800", letterSpacing: -0.6, marginTop: 10 },
  amount: { fontSize: 30, fontWeight: "800", letterSpacing: -1.1, marginTop: 2, fontVariant: ["tabular-nums"] },
  perfWrap: { height: 18, justifyContent: "center" },
  perfLineClip: { height: 1, overflow: "hidden", marginHorizontal: 16 },
  perfLine: { height: 2, borderWidth: 1, borderStyle: "dashed" },
  notch: { position: "absolute", width: 18, height: 18, borderRadius: 9, borderWidth: 1, top: 0 },
  notchLeft: { left: -10 },
  notchRight: { right: -10 },
  bottomRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 10 },
  dueLabel: { fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  dueValue: { fontSize: 14, fontWeight: "700", marginTop: 2 },
  go: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" }
});
