import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileText,
  ImagePlus,
  Plus,
  Trash2,
  Upload
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import {
  Card,
  EmptyState,
  FormField,
  LoadingBlock,
  MetricTile,
  ScreenContainer,
  ScreenHeader,
  SheetModal,
  StatusBadge
} from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import DealFormModal from "../components/DealFormModal";
import { useToast } from "../context/ToastContext";
import {
  attachContract,
  createDeliverable,
  deleteDeal,
  deleteDeliverable,
  fetchDeal,
  fetchDealContract,
  fetchDealDeliverables,
  setContractSignature,
  setContractStatus,
  updateDeal,
  updateDeliverable,
  uploadContractFile,
  uploadDealImage
} from "../lib/api";
import { dealTotalRevenue, formatDate, formatMoney, toIsoDateInput } from "../utils/format";

type Tab = "overview" | "deliverables" | "contract" | "roi";

const DELIV_STATUSES = [
  "not_started",
  "in_progress",
  "submitted",
  "changes_requested",
  "approved",
  "published",
  "completed"
];

export default function DealWorkspaceScreen({ navigation, route }: any) {
  const { dealId } = route.params;
  const { colors, typo } = useTheme();
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>("overview");
  const [deal, setDeal] = useState<any>(null);
  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [editOpen, setEditOpen] = useState(false);
  const [delivModal, setDelivModal] = useState(false);
  const [delivTitle, setDelivTitle] = useState("");
  const [delivDue, setDelivDue] = useState("");
  const [delivNotes, setDelivNotes] = useState("");
  const [savingDeliv, setSavingDeliv] = useState(false);

  const [contractTitle, setContractTitle] = useState("");
  const [contractExpires, setContractExpires] = useState("");
  const [uploadingContract, setUploadingContract] = useState(false);

  const [hoursSpent, setHoursSpent] = useState("");
  const [expenses, setExpenses] = useState("");
  const [revisions, setRevisions] = useState("");
  const [delivCount, setDelivCount] = useState("");
  const [paidDate, setPaidDate] = useState("");
  const [roiNotes, setRoiNotes] = useState("");
  const [savingRoi, setSavingRoi] = useState(false);

  const load = useCallback(async () => {
    try {
      const [dRes, dvRes, ctRes] = await Promise.all([
        fetchDeal(dealId),
        fetchDealDeliverables(dealId).catch(() => ({ deliverables: [] })),
        fetchDealContract(dealId).catch(() => ({ contract: null }))
      ]);
      const d = dRes?.deal || dRes;
      setDeal(d);
      setDeliverables(dvRes?.deliverables || []);
      setContract(ctRes?.contract || null);
      setHoursSpent(d?.hours_spent != null ? String(d.hours_spent) : "");
      setExpenses(d?.expenses != null ? String(d.expenses) : "");
      setRevisions(d?.revision_count != null ? String(d.revision_count) : "");
      setDelivCount(d?.deliverable_count != null ? String(d.deliverable_count) : "");
      setPaidDate(toIsoDateInput(d?.paid_date));
      setRoiNotes(d?.roi_notes || "");
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not load deal workspace", "error");
    } finally {
      setLoading(false);
    }
  }, [dealId, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = () => {
    Alert.alert("Delete Deal", `Delete ${deal?.brand_name}? This cannot be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDeal(dealId);
            showToast("Deal deleted", "success");
            navigation.goBack();
          } catch (err: any) {
            showToast(err?.response?.data?.message || "Failed to delete deal", "error");
          }
        }
      }
    ]);
  };

  const addProofImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.85
    });
    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];
    try {
      await uploadDealImage(dealId, {
        uri: asset.uri,
        name: asset.fileName || "proof.jpg",
        mimeType: asset.mimeType || "image/jpeg"
      });
      showToast("Proof image uploaded", "success");
      load();
    } catch (err: any) {
      showToast(err?.message || "Could not upload image", "error");
    }
  };

  const addDeliverable = async () => {
    if (!delivTitle.trim()) {
      showToast("Enter a deliverable title", "error");
      return;
    }
    setSavingDeliv(true);
    try {
      await createDeliverable(dealId, {
        title: delivTitle.trim(),
        platform: deal?.platform || "Instagram",
        due_date: delivDue.trim() || null,
        notes: delivNotes.trim() || null
      });
      setDelivTitle("");
      setDelivDue("");
      setDelivNotes("");
      setDelivModal(false);
      showToast("Deliverable added", "success");
      load();
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to add deliverable", "error");
    } finally {
      setSavingDeliv(false);
    }
  };

  const cycleDeliverableStatus = async (item: any) => {
    const idx = DELIV_STATUSES.indexOf(item.status);
    const next = DELIV_STATUSES[(idx + 1) % DELIV_STATUSES.length];
    try {
      await updateDeliverable(item.id, { status: next });
      load();
    } catch {
      showToast("Could not update status", "error");
    }
  };

  const pickAndAttachContract = async () => {
    const picked = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/*", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
    });
    if (picked.canceled || !picked.assets?.[0]) return;
    const file = picked.assets[0];
    setUploadingContract(true);
    try {
      const uploaded = await uploadContractFile({
        uri: file.uri,
        name: file.name,
        mimeType: file.mimeType
      });
      await attachContract(dealId, {
        title: contractTitle.trim() || `${deal?.brand_name} Agreement`,
        file_url: uploaded.url,
        file_name: uploaded.name,
        expires_at: contractExpires.trim() || null
      });
      showToast("Contract uploaded and attached", "success");
      load();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || "Contract upload failed", "error");
    } finally {
      setUploadingContract(false);
    }
  };

  const saveRoi = async () => {
    setSavingRoi(true);
    try {
      await updateDeal(dealId, {
        hours_spent: hoursSpent ? Number(hoursSpent) : null,
        expenses: expenses ? Number(expenses) : 0,
        revision_count: revisions ? Number(revisions) : 0,
        deliverable_count: delivCount ? Number(delivCount) : 0,
        paid_date: paidDate.trim() || null,
        roi_notes: roiNotes.trim() || null
      });
      showToast("Deal ROI metrics saved", "success");
      load();
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to save ROI", "error");
    } finally {
      setSavingRoi(false);
    }
  };

  if (loading || !deal) {
    return (
      <ScreenContainer>
        <LoadingBlock label="Opening deal workspace..." />
      </ScreenContainer>
    );
  }

  const rev = dealTotalRevenue(deal);
  const exp = Number(expenses || deal.expenses || 0);
  const hrs = Number(hoursSpent || deal.hours_spent || 0);
  const net = rev - exp;
  const hourly = hrs > 0 ? net / hrs : null;

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow={deal.platform_custom || deal.platform}
        title={deal.brand_name}
        subtitle={`${(deal.deal_type || "paid").toUpperCase()} · ${formatMoney(rev, deal.currency)}`}
        onBack={() => navigation.goBack()}
        rightSlot={
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable
              onPress={() => setEditOpen(true)}
              style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Edit3 size={16} color={colors.text} />
            </Pressable>
            <Pressable
              onPress={confirmDelete}
              style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Trash2 size={16} color={colors.dangerText} />
            </Pressable>
          </View>
        }
      />

      <View style={styles.tabRow}>
        {(["overview", "deliverables", "contract", "roi"] as Tab[]).map((t) => {
          const active = tab === t;
          return (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              style={[
                styles.tabPill,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border
                }
              ]}
            >
              <Text style={[styles.tabText, { color: active ? colors.primaryText : colors.textSecondary }]}>
                {t}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {tab === "overview" ? (
          <>
            <Card elevated style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={typo.h3}>Deal Status</Text>
                <StatusBadge status={deal.status} />
              </View>
              <View style={styles.detailGrid}>
                <Text style={[styles.detailItem, { color: colors.text }]}>Posting Date: {formatDate(deal.posting_date)}</Text>
                <Text style={[styles.detailItem, { color: colors.text }]}>Payment Due: {formatDate(deal.payment_due_date)}</Text>
                <Text style={[styles.detailItem, { color: colors.text }]}>Paid Date: {formatDate(deal.paid_date)}</Text>
                {deal.product_name ? (
                  <Text style={[styles.detailItem, { color: colors.text }]}>Product: {deal.product_name}</Text>
                ) : null}
                {deal.deliverables ? (
                  <Text style={[styles.detailItem, { color: colors.text }]}>Scope: {deal.deliverables}</Text>
                ) : null}
                {deal.notes ? (
                  <Text style={[styles.detailNotes, { color: colors.textSecondary }]}>{deal.notes}</Text>
                ) : null}
              </View>

              {deal.status !== "completed" ? (
                <TactileButton
                  title="Mark Deal Completed"
                  variant="emerald"
                  icon={<CheckCircle2 size={16} color="#FFFFFF" />}
                  onPress={async () => {
                    await updateDeal(dealId, {
                      status: "completed",
                      paid_date: deal.paid_date || new Date().toISOString().slice(0, 10)
                    });
                    showToast("Deal marked completed", "success");
                    load();
                  }}
                />
              ) : null}
            </Card>

            <Card style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={typo.h3}>Proof Images</Text>
                <TactileButton
                  title="Upload"
                  compact
                  variant="secondary"
                  icon={<ImagePlus size={14} color={colors.text} />}
                  onPress={addProofImage}
                />
              </View>
              {Array.isArray(deal.images) && deal.images.length > 0 ? (
                <View style={styles.imagesGrid}>
                  {deal.images.map((img: string, idx: number) => (
                    <Image
                      key={`${img}-${idx}`}
                      source={{ uri: img }}
                      style={[styles.proofImg, { backgroundColor: colors.surfaceMuted }]}
                    />
                  ))}
                </View>
              ) : (
                <Text style={typo.bodyMuted}>No proof screenshots attached yet.</Text>
              )}
            </Card>
          </>
        ) : null}

        {tab === "deliverables" ? (
          <>
            <View style={[styles.rowBetween, { marginBottom: 12 }]}>
              <Text style={typo.h3}>Deliverables ({deliverables.length})</Text>
              <TactileButton
                title="Add Task"
                variant="accent"
                compact
                icon={<Plus size={14} color="#FFFFFF" />}
                onPress={() => setDelivModal(true)}
              />
            </View>
            {deliverables.length === 0 ? (
              <EmptyState
                title="No deliverables yet"
                description="Break down reels, stories, or YouTube integrations with due dates."
              />
            ) : (
              deliverables.map((dv) => (
                <Card key={dv.id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.delivTitle, { color: colors.text }]}>{dv.title}</Text>
                      <Text style={[styles.delivMeta, { color: colors.textSecondary }]}>
                        Due {formatDate(dv.due_date)} · Revisions: {dv.revision_count || 0}
                      </Text>
                    </View>
                    <Pressable onPress={() => cycleDeliverableStatus(dv)}>
                      <StatusBadge status={dv.status} />
                    </Pressable>
                  </View>
                  <View style={[styles.delivActions, { borderTopColor: colors.border }]}>
                    <Text style={[styles.tapTip, { color: colors.textMuted }]}>Tap badge to advance status</Text>
                    <Pressable
                      onPress={async () => {
                        await deleteDeliverable(dv.id);
                        load();
                      }}
                    >
                      <Text style={[styles.deleteLink, { color: colors.dangerText }]}>Remove</Text>
                    </Pressable>
                  </View>
                </Card>
              ))
            )}
          </>
        ) : null}

        {tab === "contract" ? (
          <Card style={styles.card}>
            {contract ? (
              <View style={{ gap: 12 }}>
                <View style={styles.rowBetween}>
                  <Text style={typo.h3}>{contract.title}</Text>
                  <StatusBadge status={contract.status} />
                </View>
                <Text style={typo.bodyMuted}>
                  Signature: {contract.signature_status} · Expires: {formatDate(contract.expires_at)}
                </Text>
                {contract.file_url ? (
                  <TactileButton
                    title={`Open ${contract.file_name || "Contract File"}`}
                    variant="secondary"
                    icon={<ExternalLink size={15} color={colors.text} />}
                    onPress={() => Linking.openURL(contract.file_url)}
                  />
                ) : null}
                <View style={styles.twoBtn}>
                  <TactileButton
                    title="Mark Signed"
                    variant="emerald"
                    compact
                    style={{ flex: 1 }}
                    onPress={async () => {
                      await setContractStatus(contract.id, "signed");
                      await setContractSignature(contract.id, "signed");
                      showToast("Contract marked signed", "success");
                      load();
                    }}
                  />
                  <TactileButton
                    title="Replace File"
                    variant="secondary"
                    compact
                    loading={uploadingContract}
                    style={{ flex: 1 }}
                    onPress={pickAndAttachContract}
                  />
                </View>
              </View>
            ) : (
              <View style={{ gap: 10 }}>
                <FileText size={24} color={colors.accentBright} />
                <Text style={typo.h3}>Attach Deal Contract</Text>
                <Text style={typo.bodyMuted}>
                  Upload PDF, DOCX, or image agreements directly to your deal record.
                </Text>
                <FormField label="Contract Title" value={contractTitle} onChangeText={setContractTitle} placeholder={`${deal.brand_name} Agreement`} />
                <FormField label="Expiry Date (YYYY-MM-DD)" value={contractExpires} onChangeText={setContractExpires} placeholder="Optional" />
                <TactileButton
                  title="Pick & Upload Contract"
                  variant="accent"
                  loading={uploadingContract}
                  icon={<Upload size={15} color="#FFFFFF" />}
                  onPress={pickAndAttachContract}
                />
              </View>
            )}
          </Card>
        ) : null}

        {tab === "roi" ? (
          <>
            <View style={styles.roiTiles}>
              <MetricTile label="Net Profit" value={formatMoney(net, deal.currency)} tone="emerald" />
              <MetricTile
                label="Effective Hourly"
                value={hourly !== null ? `${formatMoney(hourly, deal.currency)}/hr` : "Not enough data"}
                tone="accent"
              />
            </View>
            <Card style={styles.card}>
              <FormField label="Hours Spent" value={hoursSpent} onChangeText={setHoursSpent} keyboardType="numeric" placeholder="e.g. 12" />
              <FormField label="Production Expenses" value={expenses} onChangeText={setExpenses} keyboardType="numeric" placeholder="0" />
              <FormField label="Revision Rounds" value={revisions} onChangeText={setRevisions} keyboardType="numeric" placeholder="0" />
              <FormField label="Deliverable Count" value={delivCount} onChangeText={setDelivCount} keyboardType="numeric" placeholder="1" />
              <FormField label="Paid Date (YYYY-MM-DD)" value={paidDate} onChangeText={setPaidDate} placeholder="2026-12-20" />
              <FormField label="ROI Notes" value={roiNotes} onChangeText={setRoiNotes} multiline placeholder="Time breakdown or learnings" />
              <TactileButton title="Save ROI Data" variant="accent" onPress={saveRoi} loading={savingRoi} />
            </Card>
          </>
        ) : null}
      </ScrollView>

      <DealFormModal
        visible={editOpen}
        editingDeal={deal}
        onClose={() => setEditOpen(false)}
        onSaved={() => {
          showToast("Deal updated", "success");
          load();
        }}
        onError={(msg) => showToast(msg, "error")}
      />

      <SheetModal visible={delivModal} onClose={() => setDelivModal(false)} title="Add Deliverable">
        <FormField label="Deliverable Title" value={delivTitle} onChangeText={setDelivTitle} placeholder="e.g. 60s Product Review Reel" />
        <FormField label="Due Date (YYYY-MM-DD)" value={delivDue} onChangeText={setDelivDue} placeholder="2026-12-18" />
        <FormField label="Notes" value={delivNotes} onChangeText={setDelivNotes} multiline placeholder="Talking points, CTA, hashtag requirements" />
        <TactileButton title="Save Deliverable" variant="accent" onPress={addDeliverable} loading={savingDeliv} />
      </SheetModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  iconBtn: { width: 38, height: 38, borderRadius: RADII.md, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  tabRow: { flexDirection: "row", paddingHorizontal: SPACING.base, gap: 8, marginBottom: 12 },
  tabPill: { flex: 1, paddingVertical: 9, borderRadius: RADII.sm, borderWidth: 1, alignItems: "center" },
  tabText: { fontSize: 12, fontWeight: "600", textTransform: "capitalize" },
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 48 },
  card: { marginBottom: 12, gap: 10 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 },
  detailGrid: { gap: 6 },
  detailItem: { fontSize: 13 },
  detailNotes: { fontSize: 13, marginTop: 4, lineHeight: 19 },
  imagesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  proofImg: { width: 92, height: 92, borderRadius: RADII.md },
  delivTitle: { fontSize: 15, fontWeight: "700" },
  delivMeta: { fontSize: 12, marginTop: 3 },
  delivActions: { flexDirection: "row", justifyContent: "space-between", paddingTop: 8, borderTopWidth: 1 },
  tapTip: { fontSize: 11 },
  deleteLink: { fontSize: 12, fontWeight: "600" },
  twoBtn: { flexDirection: "row", gap: 10 },
  roiTiles: { flexDirection: "row", gap: 10, marginBottom: 12 }
});
