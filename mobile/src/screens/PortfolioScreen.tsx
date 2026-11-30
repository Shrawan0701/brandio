import React, { useCallback, useEffect, useState } from "react";
import { FlatList, Image, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Award, ImagePlus, Plus, Star, Trash2 } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import {
  Card,
  EmptyState,
  FormField,
  LoadingBlock,
  ScreenContainer,
  ScreenHeader,
  SheetModal,
  ToggleRow
} from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import { useToast } from "../context/ToastContext";
import {
  createPortfolioItem,
  deletePortfolioItem,
  fetchPortfolio,
  fetchPortfolioCandidates,
  togglePortfolioFeatured,
  togglePortfolioVisibility,
  uploadPortfolioThumbnail
} from "../lib/api";

export default function PortfolioScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { showToast } = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [dealId, setDealId] = useState("");
  const [campaignTitle, setCampaignTitle] = useState("");
  const [contentUrl, setContentUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        fetchPortfolio(),
        fetchPortfolioCandidates().catch(() => ({ candidates: [] }))
      ]);
      setItems(pRes?.items || []);
      setCandidates(cRes?.candidates || []);
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not load portfolio", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const pickThumb = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.85 });
    if (res.canceled || !res.assets?.[0]) return;
    try {
      const url = await uploadPortfolioThumbnail({
        uri: res.assets[0].uri,
        name: res.assets[0].fileName || "thumb.jpg",
        mimeType: res.assets[0].mimeType || "image/jpeg"
      });
      setThumbnailUrl(url);
      showToast("Thumbnail uploaded", "success");
    } catch (err: any) {
      showToast(err?.message || "Thumbnail upload failed", "error");
    }
  };

  const handleCreate = async () => {
    if (!dealId) {
      showToast("Select a completed deal first", "error");
      return;
    }
    setSaving(true);
    try {
      await createPortfolioItem({
        deal_id: dealId,
        campaign_title: campaignTitle.trim() || null,
        content_url: contentUrl.trim() || null,
        thumbnail_url: thumbnailUrl || null,
        creator_notes: notes.trim() || null,
        is_public: isPublic
      });
      showToast("Portfolio item added", "success");
      setModalOpen(false);
      setDealId("");
      setCampaignTitle("");
      setContentUrl("");
      setThumbnailUrl("");
      setNotes("");
      load();
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not create item", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingBlock label="Loading proof-of-work portfolio..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Proof of Work"
        title="Portfolio"
        onBack={() => navigation.goBack()}
        rightSlot={
          <TactileButton
            title="Add"
            variant="accent"
            compact
            icon={<Plus size={14} color="#FFFFFF" />}
            onPress={() => setModalOpen(true)}
          />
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
            icon={<Award size={22} color={colors.accentBright} />}
            title="Build your case study wall"
            description="Turn completed deals into public proof-of-work items displayed on your Media Kit."
          />
        }
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <View style={styles.topRow}>
              {item.thumbnail_url ? (
                <Image
                  source={{ uri: item.thumbnail_url }}
                  style={[styles.thumb, { backgroundColor: colors.surfaceMuted }]}
                />
              ) : null}
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>
                  {item.campaign_title || item.brand_name}
                </Text>
                <Text style={[styles.meta, { color: colors.textSecondary }]}>
                  {item.brand_name} · {item.platform}
                </Text>
                {item.creator_notes ? (
                  <Text style={[styles.notes, { color: colors.textMuted }]} numberOfLines={2}>
                    {item.creator_notes}
                  </Text>
                ) : null}
              </View>
            </View>
            <View style={[styles.actions, { borderTopColor: colors.border }]}>
              <Pressable
                onPress={async () => {
                  await togglePortfolioVisibility(item.id, !item.is_public);
                  load();
                }}
                style={[
                  styles.togglePill,
                  { backgroundColor: item.is_public ? colors.emeraldSoft : colors.surfaceMuted }
                ]}
              >
                <Text
                  style={[
                    styles.toggleText,
                    { color: item.is_public ? colors.emeraldBright : colors.textSecondary }
                  ]}
                >
                  {item.is_public ? "Public" : "Private"}
                </Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  await togglePortfolioFeatured(item.id, !item.is_featured);
                  load();
                }}
                style={[
                  styles.togglePill,
                  { backgroundColor: item.is_featured ? colors.amberSoft : colors.surfaceMuted }
                ]}
              >
                <Star size={12} color={item.is_featured ? colors.amber : colors.textMuted} />
                <Text
                  style={[
                    styles.toggleText,
                    { color: item.is_featured ? colors.amber : colors.textSecondary }
                  ]}
                >
                  Featured
                </Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  await deletePortfolioItem(item.id);
                  load();
                }}
                style={{ marginLeft: "auto" }}
              >
                <Trash2 size={16} color={colors.dangerText} />
              </Pressable>
            </View>
          </Card>
        )}
      />

      <SheetModal visible={modalOpen} onClose={() => setModalOpen(false)} title="Add From Completed Deals">
        {candidates.length === 0 ? (
          <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
            Complete a brand deal first to feature it as a portfolio case study.
          </Text>
        ) : (
          <>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Completed Deal</Text>
            <View style={styles.chips}>
              {candidates.map((c) => {
                const active = dealId === c.id;
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => setDealId(c.id)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.surfaceInput,
                        borderColor: active ? colors.primary : colors.border
                      }
                    ]}
                  >
                    <Text style={[styles.chipText, { color: active ? colors.primaryText : colors.textSecondary }]}>
                      {c.brand_name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <FormField label="Campaign Title" value={campaignTitle} onChangeText={setCampaignTitle} placeholder="Summer Launch Campaign" />
            <FormField label="Live Content URL" value={contentUrl} onChangeText={setContentUrl} placeholder="https://instagram.com/reel/..." autoCapitalize="none" />
            <TactileButton
              title={thumbnailUrl ? "Change Thumbnail" : "Upload Thumbnail"}
              variant="secondary"
              icon={<ImagePlus size={15} color={colors.text} />}
              onPress={pickThumb}
              style={{ marginBottom: 14 }}
            />
            <FormField label="Case Study Notes" value={notes} onChangeText={setNotes} multiline placeholder="Results, creative approach, hook performance..." />
            <ToggleRow label="Show on Public Media Kit" value={isPublic} onValueChange={setIsPublic} />
            <TactileButton title="Publish Case Study" variant="accent" onPress={handleCreate} loading={saving} style={{ marginTop: 14 }} />
          </>
        )}
      </SheetModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: SPACING.base, paddingBottom: 40, gap: 10 },
  card: { gap: 12 },
  topRow: { flexDirection: "row", gap: 12 },
  thumb: { width: 68, height: 68, borderRadius: RADII.md },
  title: { fontSize: 16, fontWeight: "700" },
  meta: { fontSize: 12, marginTop: 2 },
  notes: { fontSize: 12, marginTop: 4 },
  actions: { flexDirection: "row", alignItems: "center", gap: 8, paddingTop: 10, borderTopWidth: 1 },
  togglePill: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 11, paddingVertical: 6, borderRadius: RADII.sm },
  toggleText: { fontSize: 11, fontWeight: "700" },
  label: { fontSize: 12, fontWeight: "600", marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADII.sm, borderWidth: 1 },
  chipText: { fontSize: 12, fontWeight: "600" }
});
