import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Linking,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { ExternalLink, FileText, Plus, Upload } from "lucide-react-native";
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
import { useToast } from "../context/ToastContext";
import {
  attachContract,
  fetchContracts,
  fetchDeals,
  setContractSignature,
  setContractStatus,
  uploadContractFile
} from "../lib/api";
import { formatDate } from "../utils/format";

const FILTERS = [
  { label: "All", value: "all" },
  { label: "Awaiting Signature", value: "awaiting_signature" },
  { label: "Signed", value: "signed" },
  { label: "Expired", value: "expired" }
];

export default function ContractsScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { showToast } = useToast();
  const [contracts, setContracts] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [attachOpen, setAttachOpen] = useState(false);
  const [selectedDealId, setSelectedDealId] = useState("");
  const [title, setTitle] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = useCallback(
    async (f = filter) => {
      try {
        const [cRes, dRes] = await Promise.all([
          fetchContracts(f),
          fetchDeals().catch(() => ({ deals: [] }))
        ]);
        setContracts(cRes?.contracts || []);
        setDeals(dRes?.deals || []);
      } catch (err: any) {
        showToast(err?.response?.data?.message || "Could not load contracts", "error");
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

  const pickAndUpload = async () => {
    if (!selectedDealId) {
      showToast("Choose a deal first", "error");
      return;
    }
    const picked = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/*", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
    });
    if (picked.canceled || !picked.assets?.[0]) return;
    const file = picked.assets[0];
    setUploading(true);
    try {
      const uploaded = await uploadContractFile({
        uri: file.uri,
        name: file.name,
        mimeType: file.mimeType
      });
      await attachContract(selectedDealId, {
        title: title.trim() || file.name || "Brand Agreement",
        file_url: uploaded.url,
        file_name: uploaded.name,
        expires_at: expiresAt.trim() || null
      });
      showToast("Contract uploaded", "success");
      setAttachOpen(false);
      setTitle("");
      setExpiresAt("");
      load(filter);
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || "Upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingBlock label="Loading contracts..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Legal Vault"
        title="Contracts"
        onBack={() => navigation.goBack()}
        rightSlot={
          <TactileButton
            title="Attach"
            variant="accent"
            compact
            icon={<Plus size={14} color="#FFFFFF" />}
            onPress={() => setAttachOpen(true)}
          />
        }
      />

      <View style={{ paddingHorizontal: SPACING.base, marginBottom: 8 }}>
        <FilterChips options={FILTERS} value={filter} onChange={setFilter} />
      </View>

      <FlatList
        data={contracts}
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
            icon={<FileText size={22} color={colors.accentBright} />}
            title="No contracts uploaded"
            description="Attach PDFs, DOCX files, or scans to any brand deal to track signature and expiry."
          />
        }
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.meta, { color: colors.textSecondary }]}>
                  {item.brand_name || "Deal"} · Signature: {item.signature_status} · Expires{" "}
                  {formatDate(item.expires_at)}
                </Text>
              </View>
              <StatusBadge status={item.status} />
            </View>
            <View style={styles.actions}>
              {item.file_url ? (
                <TactileButton
                  title="Open File"
                  compact
                  variant="secondary"
                  icon={<ExternalLink size={13} color={colors.text} />}
                  onPress={() => Linking.openURL(item.file_url)}
                  style={{ flex: 1 }}
                />
              ) : null}
              {item.status !== "signed" ? (
                <TactileButton
                  title="Mark Signed"
                  compact
                  variant="emerald"
                  style={{ flex: 1 }}
                  onPress={async () => {
                    await setContractStatus(item.id, "signed");
                    await setContractSignature(item.id, "signed");
                    load(filter);
                  }}
                />
              ) : null}
            </View>
          </Card>
        )}
      />

      <SheetModal visible={attachOpen} onClose={() => setAttachOpen(false)} title="Attach Contract to Deal">
        <Text style={[styles.label, { color: colors.textSecondary }]}>Select Deal</Text>
        <View style={styles.dealChips}>
          {deals.map((d) => {
            const active = selectedDealId === d.id;
            return (
              <Pressable
                key={d.id}
                onPress={() => setSelectedDealId(d.id)}
                style={[
                  styles.dealChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceInput,
                    borderColor: active ? colors.primary : colors.border
                  }
                ]}
              >
                <Text style={[styles.dealChipText, { color: active ? colors.primaryText : colors.textSecondary }]}>
                  {d.brand_name}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <FormField label="Contract Title" value={title} onChangeText={setTitle} placeholder="Campaign Agreement" />
        <FormField label="Expiry Date (YYYY-MM-DD)" value={expiresAt} onChangeText={setExpiresAt} placeholder="Optional" />
        <TactileButton
          title="Select File & Upload"
          variant="accent"
          loading={uploading}
          icon={<Upload size={15} color="#FFFFFF" />}
          onPress={pickAndUpload}
        />
      </SheetModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: SPACING.base, paddingBottom: 40, gap: 10 },
  card: { gap: 10 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
  title: { fontSize: 16, fontWeight: "700" },
  meta: { fontSize: 12, marginTop: 3 },
  actions: { flexDirection: "row", gap: 8 },
  label: { fontSize: 12, fontWeight: "600", marginBottom: 8 },
  dealChips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  dealChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADII.sm, borderWidth: 1 },
  dealChipText: { fontSize: 12, fontWeight: "600" }
});
