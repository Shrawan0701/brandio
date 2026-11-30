import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII } from "../theme/tokens";
import { FormField, SheetModal } from "./UIPrimitives";
import TactileButton from "./TactileButton";
import { createDeal, updateDeal } from "../lib/api";
import { toIsoDateInput } from "../utils/format";

const DEAL_TYPES = [
  { id: "paid", label: "Paid" },
  { id: "gifted", label: "Gifted" },
  { id: "barter", label: "Barter" },
  { id: "affiliate", label: "Affiliate" },
  { id: "hybrid", label: "Hybrid" }
];

const PLATFORMS = ["Instagram", "YouTube", "X", "Telegram", "Other"];
const STATUSES = ["pending", "active", "completed"];

interface DealFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: (deal: any) => void;
  editingDeal?: any;
  initialData?: any;
  onError?: (msg: string) => void;
}

const num = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export default function DealFormModal({
  visible,
  onClose,
  onSaved,
  editingDeal,
  initialData,
  onError
}: DealFormModalProps) {
  const { colors } = useTheme();
  const [brandName, setBrandName] = useState("");
  const [dealType, setDealType] = useState("paid");
  const [platform, setPlatform] = useState("Instagram");
  const [platformCustom, setPlatformCustom] = useState("");
  const [status, setStatus] = useState("pending");
  const [currency, setCurrency] = useState("₹");
  const [amount, setAmount] = useState("");
  const [fixedAmount, setFixedAmount] = useState("");
  const [commissionPct, setCommissionPct] = useState("");
  const [commissionEarned, setCommissionEarned] = useState("");
  const [productName, setProductName] = useState("");
  const [productValue, setProductValue] = useState("");
  const [shippingTracking, setShippingTracking] = useState("");
  const [deliverables, setDeliverables] = useState("");
  const [postingDate, setPostingDate] = useState("");
  const [paymentDueDate, setPaymentDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const src = editingDeal || initialData || {};
    setBrandName(src.brand_name || "");
    setDealType(src.deal_type || "paid");
    setPlatform(src.platform || "Instagram");
    setPlatformCustom(src.platform_custom || "");
    setStatus(src.status || "pending");
    setCurrency(src.currency === "USD" || src.currency === "$" ? "$" : "₹");
    setAmount(src.amount ? String(src.amount) : "");
    setFixedAmount(src.fixed_amount ? String(src.fixed_amount) : "");
    setCommissionPct(src.commission_percentage ? String(src.commission_percentage) : "");
    setCommissionEarned(src.commission_earned ? String(src.commission_earned) : "");
    setProductName(src.product_name || "");
    setProductValue(src.product_value ? String(src.product_value) : "");
    setShippingTracking(src.shipping_tracking || "");
    setDeliverables(src.deliverables || "");
    setPostingDate(toIsoDateInput(src.posting_date));
    setPaymentDueDate(toIsoDateInput(src.payment_due_date));
    setNotes(src.notes || "");
  }, [editingDeal, initialData, visible]);

  const isProduct = dealType === "gifted" || dealType === "barter";
  const isCommission = dealType === "affiliate" || dealType === "commission" || dealType === "hybrid";
  const isFixed = dealType === "paid" || dealType === "hybrid";

  const handleSubmit = async () => {
    if (!brandName.trim()) {
      onError?.("Brand name is required");
      return;
    }

    setSaving(true);
    try {
      const fixedVal = dealType === "paid" ? num(amount) : num(fixedAmount);
      const commEarned = isCommission ? num(commissionEarned) : 0;
      const totalEarned =
        dealType === "hybrid"
          ? fixedVal + commEarned
          : isCommission
            ? commEarned
            : dealType === "paid"
              ? num(amount)
              : 0;

      const payload = {
        brand_name: brandName.trim(),
        deal_type: dealType,
        platform,
        platform_custom: platform === "Other" ? platformCustom.trim() || null : null,
        status,
        currency,
        amount: dealType === "paid" ? num(amount) : fixedVal,
        fixed_amount: fixedVal,
        commission_percentage: isCommission ? num(commissionPct) : 0,
        commission_earned: commEarned,
        total_earned: totalEarned,
        product_name: isProduct ? productName.trim() || null : null,
        product_value: isProduct ? num(productValue) : 0,
        shipping_tracking: isProduct ? shippingTracking.trim() || null : null,
        deliverables: deliverables.trim() || null,
        posting_date: postingDate.trim() || null,
        payment_due_date: paymentDueDate.trim() || null,
        notes: notes.trim() || null
      };

      const saved = editingDeal?.id
        ? await updateDeal(editingDeal.id, payload)
        : await createDeal(payload);

      onSaved(saved);
      onClose();
    } catch (err: any) {
      onError?.(err?.response?.data?.message || err?.message || "Could not save deal");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SheetModal
      visible={visible}
      onClose={onClose}
      title={editingDeal ? "Edit Brand Deal" : "New Brand Deal"}
    >
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Deal Structure</Text>
      <View style={styles.chipWrap}>
        {DEAL_TYPES.map((t) => {
          const active = dealType === t.id;
          return (
            <Pressable
              key={t.id}
              onPress={() => setDealType(t.id)}
              style={[
                styles.selectChip,
                {
                  backgroundColor: active ? colors.primary : colors.surfaceInput,
                  borderColor: active ? colors.primary : colors.border
                }
              ]}
            >
              <Text style={[styles.selectChipText, { color: active ? colors.primaryText : colors.textSecondary }]}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FormField
        label="Brand Name"
        value={brandName}
        onChangeText={setBrandName}
        placeholder="e.g. Nike, Notion, Dyson"
      />

      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Platform</Text>
      <View style={styles.chipWrap}>
        {PLATFORMS.map((p) => {
          const active = platform === p;
          return (
            <Pressable
              key={p}
              onPress={() => setPlatform(p)}
              style={[
                styles.selectChip,
                {
                  backgroundColor: active ? colors.primary : colors.surfaceInput,
                  borderColor: active ? colors.primary : colors.border
                }
              ]}
            >
              <Text style={[styles.selectChipText, { color: active ? colors.primaryText : colors.textSecondary }]}>
                {p}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {platform === "Other" ? (
        <FormField
          label="Custom Platform"
          value={platformCustom}
          onChangeText={setPlatformCustom}
          placeholder="Podcast, Newsletter, TikTok"
        />
      ) : null}

      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Status & Currency</Text>
      <View style={styles.rowBetween}>
        <View style={[styles.chipWrap, { flex: 1 }]}>
          {STATUSES.map((s) => {
            const active = status === s;
            return (
              <Pressable
                key={s}
                onPress={() => setStatus(s)}
                style={[
                  styles.selectChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceInput,
                    borderColor: active ? colors.primary : colors.border
                  }
                ]}
              >
                <Text style={[styles.selectChipText, { color: active ? colors.primaryText : colors.textSecondary }]}>
                  {s}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.currencyGroup}>
          {["₹", "$"].map((c) => {
            const active = currency === c;
            return (
              <Pressable
                key={c}
                onPress={() => setCurrency(c)}
                style={[
                  styles.currBtn,
                  {
                    backgroundColor: active ? colors.emeraldSoft : colors.surfaceInput,
                    borderColor: active ? colors.emerald : colors.border
                  }
                ]}
              >
                <Text style={[styles.currText, { color: active ? colors.emeraldBright : colors.textSecondary }]}>
                  {c}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {isFixed ? (
        <FormField
          label={dealType === "hybrid" ? "Fixed Fee" : "Deal Amount"}
          value={dealType === "paid" ? amount : fixedAmount}
          onChangeText={dealType === "paid" ? setAmount : setFixedAmount}
          keyboardType="numeric"
          placeholder="0"
        />
      ) : null}

      {isCommission ? (
        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <FormField label="Commission %" value={commissionPct} onChangeText={setCommissionPct} keyboardType="numeric" placeholder="15" />
          </View>
          <View style={{ flex: 1 }}>
            <FormField label="Commission Earned" value={commissionEarned} onChangeText={setCommissionEarned} keyboardType="numeric" placeholder="0" />
          </View>
        </View>
      ) : null}

      {isProduct ? (
        <>
          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <FormField label="Product Name" value={productName} onChangeText={setProductName} placeholder="Item description" />
            </View>
            <View style={{ flex: 1 }}>
              <FormField label="Product Value" value={productValue} onChangeText={setProductValue} keyboardType="numeric" placeholder="0" />
            </View>
          </View>
          <FormField label="Shipping / Tracking" value={shippingTracking} onChangeText={setShippingTracking} placeholder="Courier tracking ID or note" />
        </>
      ) : null}

      <View style={styles.twoCol}>
        <View style={{ flex: 1 }}>
          <FormField label="Posting Date (YYYY-MM-DD)" value={postingDate} onChangeText={setPostingDate} placeholder="2026-12-15" />
        </View>
        <View style={{ flex: 1 }}>
          <FormField label="Payment Due (YYYY-MM-DD)" value={paymentDueDate} onChangeText={setPaymentDueDate} placeholder="2026-12-30" />
        </View>
      </View>

      <FormField label="Deliverables Summary" value={deliverables} onChangeText={setDeliverables} placeholder="2 Reels + 3 Stories with link sticker" multiline />
      <FormField label="Notes" value={notes} onChangeText={setNotes} placeholder="Brief notes, usage terms, POC details" multiline />

      <TactileButton
        title={editingDeal ? "Save Deal Changes" : "Create Brand Deal"}
        onPress={handleSubmit}
        loading={saving}
        style={{ marginTop: 6 }}
      />
    </SheetModal>
  );
}

const styles = StyleSheet.create({
  sectionLabel: { fontSize: 12, fontWeight: "600", marginBottom: 8 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  selectChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADII.sm, borderWidth: 1 },
  selectChipText: { fontSize: 12, fontWeight: "600", textTransform: "capitalize" },
  rowBetween: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  currencyGroup: { flexDirection: "row", gap: 6 },
  currBtn: { width: 38, height: 34, borderRadius: RADII.sm, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  currText: { fontWeight: "700", fontSize: 14 },
  twoCol: { flexDirection: "row", gap: 10 }
});
