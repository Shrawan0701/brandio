import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  Share,
  StyleSheet,
  Text,
  View
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { Copy, Inbox, Share2, Sparkles } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import {
  Card,
  EmptyState,
  FilterChips,
  FormField,
  LoadingBlock,
  ScreenContainer,
  ScreenHeader,
  SheetModal,
  StatusBadge
} from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import DealFormModal from "../components/DealFormModal";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { fetchInboundInquiries, updateInboundInquiry } from "../lib/api";
import { formatDate } from "../utils/format";

const FILTERS = [
  { label: "All", value: "all" },
  { label: "New", value: "new" },
  { label: "Reviewing", value: "reviewing" },
  { label: "Negotiating", value: "negotiating" },
  { label: "Accepted", value: "accepted" },
  { label: "Converted", value: "converted" },
  { label: "Archived", value: "archived" }
];

const STATUS_OPTIONS = ["new", "reviewing", "negotiating", "accepted", "rejected", "archived"];

export default function InboundScreen({ navigation }: any) {
  const { colors, typo } = useTheme();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selected, setSelected] = useState<any>(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("new");
  const [saving, setSaving] = useState(false);
  const [convertDealOpen, setConvertDealOpen] = useState(false);

  const slug = user?.public_slug || user?.username || "creator";
  const workUrl = `https://www.brandio.world/${slug}/work-with-me`;

  const load = useCallback(
    async (f = filter) => {
      try {
        const res = await fetchInboundInquiries(f);
        setInquiries(res?.inquiries || []);
      } catch (err: any) {
        showToast(err?.response?.data?.message || "Could not load inbound inquiries", "error");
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

  const openInquiry = (item: any) => {
    setSelected(item);
    setStatus(item.status || "new");
    setNotes(item.notes || "");
  };

  const saveUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await updateInboundInquiry(selected.id, { status, notes });
      showToast("Inquiry updated", "success");
      setSelected(null);
      load(filter);
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to update inquiry", "error");
    } finally {
      setSaving(false);
    }
  };

  const copyLink = async () => {
    await Clipboard.setStringAsync(workUrl);
    showToast("Work With Me URL copied", "success");
  };

  const shareLink = async () => {
    await Share.share({
      message: `Collaborate with me on Brandio: ${workUrl}`,
      url: workUrl
    });
  };

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingBlock label="Loading brand inbox..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Pipeline"
        title="Inbound Leads"
        subtitle="Collab requests from your Work With Me page"
      />

      <View style={styles.topSection}>
        <Card elevated style={styles.linkCard}>
          <Text style={typo.eyebrow}>Public Inquiry Form</Text>
          <Text style={[styles.urlText, { color: colors.text }]} numberOfLines={1}>
            {workUrl}
          </Text>
          <View style={styles.linkBtns}>
            <TactileButton
              title="Copy Link"
              onPress={copyLink}
              variant="secondary"
              compact
              icon={<Copy size={14} color={colors.text} />}
              style={{ flex: 1 }}
            />
            <TactileButton
              title="Share"
              variant="accent"
              onPress={shareLink}
              compact
              icon={<Share2 size={14} color="#FFFFFF" />}
              style={{ flex: 1 }}
            />
          </View>
        </Card>

        <FilterChips options={FILTERS} value={filter} onChange={setFilter} />
      </View>

      <FlatList
        data={inquiries}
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
            icon={<Inbox size={22} color={colors.accentBright} />}
            title="No inbound inquiries yet"
            description="Share your Work With Me link in your bio so brands submit structured campaign briefs directly here."
          />
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => openInquiry(item)}>
            <Card style={styles.inqCard}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.brand, { color: colors.text }]}>{item.brand}</Text>
                  <Text style={[styles.contact, { color: colors.textSecondary }]}>
                    {item.contact} · {item.email}
                  </Text>
                </View>
                <StatusBadge status={item.converted_deal_id ? "accepted" : item.status} />
              </View>
              <Text style={[styles.meta, { color: colors.text }]}>
                {item.campaign || item.campaign_type || "Campaign"} · Budget: {item.budget || "Open"} ·{" "}
                {item.platform || "Multi-platform"}
              </Text>
              <Text style={[styles.date, { color: colors.textMuted }]}>
                Received {formatDate(item.created_at)}
              </Text>
            </Card>
          </Pressable>
        )}
      />

      <SheetModal
        visible={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.brand || "Inquiry Details"}
      >
        {selected ? (
          <>
            <Card style={{ marginBottom: 14, gap: 6 }}>
              <Text style={[styles.detailRow, { color: colors.text }]}>
                Contact: {selected.contact} ({selected.email})
              </Text>
              {selected.website ? (
                <Text style={[styles.detailRow, { color: colors.text }]}>Website: {selected.website}</Text>
              ) : null}
              {selected.budget ? (
                <Text style={[styles.detailRow, { color: colors.text }]}>Budget: {selected.budget}</Text>
              ) : null}
              {selected.platform ? (
                <Text style={[styles.detailRow, { color: colors.text }]}>Platform: {selected.platform}</Text>
              ) : null}
              {selected.deliverables ? (
                <Text style={[styles.detailRow, { color: colors.text }]}>Deliverables: {selected.deliverables}</Text>
              ) : null}
              {selected.deadline ? (
                <Text style={[styles.detailRow, { color: colors.text }]}>
                  Deadline: {formatDate(selected.deadline)}
                </Text>
              ) : null}
              {selected.description ? (
                <Text style={[styles.detailDesc, { color: colors.textSecondary }]}>
                  {selected.description}
                </Text>
              ) : null}
            </Card>

            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Lead Status</Text>
            <View style={styles.statusGrid}>
              {STATUS_OPTIONS.map((opt) => {
                const active = status === opt;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => setStatus(opt)}
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor: active ? colors.primary : colors.surfaceInput,
                        borderColor: active ? colors.primary : colors.border
                      }
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: active ? colors.primaryText : colors.textSecondary }
                      ]}
                    >
                      {opt}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <FormField
              label="Internal Notes"
              value={notes}
              onChangeText={setNotes}
              placeholder="Rate quoted, negotiation history..."
              multiline
            />

            <View style={{ gap: 10 }}>
              <TactileButton title="Save Status & Notes" variant="accent" onPress={saveUpdate} loading={saving} />
              {!selected.converted_deal_id ? (
                <TactileButton
                  title="Convert to Brand Deal"
                  variant="emerald"
                  icon={<Sparkles size={16} color="#FFFFFF" />}
                  onPress={() => setConvertDealOpen(true)}
                />
              ) : (
                <TactileButton
                  title="Open Converted Deal"
                  variant="secondary"
                  onPress={() => {
                    const id = selected.converted_deal_id;
                    setSelected(null);
                    navigation.navigate("DealWorkspace", { dealId: id });
                  }}
                />
              )}
            </View>
          </>
        ) : null}
      </SheetModal>

      <DealFormModal
        visible={convertDealOpen}
        onClose={() => setConvertDealOpen(false)}
        initialData={
          selected
            ? {
                brand_name: selected.brand,
                platform: selected.platform || "Instagram",
                deliverables: selected.deliverables || "",
                notes: selected.description || "",
                amount: String(selected.budget || "").replace(/[^0-9.]/g, "")
              }
            : undefined
        }
        onSaved={async (createdDeal) => {
          if (selected?.id && createdDeal?.id) {
            await updateInboundInquiry(selected.id, {
              status: "accepted",
              converted_deal_id: createdDeal.id
            }).catch(() => {});
          }
          setConvertDealOpen(false);
          setSelected(null);
          showToast("Lead converted into a live deal", "success");
          load(filter);
        }}
        onError={(msg) => showToast(msg, "error")}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topSection: { paddingHorizontal: SPACING.base, gap: 10, marginBottom: 8 },
  linkCard: { gap: 8 },
  urlText: { fontSize: 13, fontWeight: "600" },
  linkBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
  list: { paddingHorizontal: SPACING.base, paddingBottom: 112, gap: 10 },
  inqCard: { gap: 6 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
  brand: { fontSize: 16, fontWeight: "700" },
  contact: { fontSize: 12, marginTop: 2 },
  meta: { fontSize: 13, marginTop: 4 },
  date: { fontSize: 11 },
  detailRow: { fontSize: 13 },
  detailDesc: { fontSize: 13, marginTop: 6, lineHeight: 19 },
  sectionLabel: { fontSize: 12, fontWeight: "600", marginBottom: 8 },
  statusGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  statusChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADII.sm, borderWidth: 1 },
  statusText: { fontSize: 12, fontWeight: "600", textTransform: "capitalize" }
});
