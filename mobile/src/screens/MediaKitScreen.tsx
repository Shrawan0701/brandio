import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View
} from "react-native";
import * as Clipboard from "expo-clipboard";
import * as ImagePicker from "expo-image-picker";
import {
  Camera,
  Check,
  Copy,
  ExternalLink,
  Plus,
  Save,
  Share2,
  Trash2
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import {
  Card,
  FormField,
  LoadingBlock,
  ScreenContainer,
  ScreenHeader,
  StatusBadge,
  ToggleRow
} from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { fetchMediaKit, updateMediaKit, uploadProfilePhoto } from "../lib/api";

const EMPTY_KIT = {
  enabled: false,
  display_name: "",
  headline: "",
  bio: "",
  niche: "",
  location: "",
  languages: "",
  categories: "",
  show_cta: true,
  social_profiles: {} as Record<string, string>,
  audience_public: true,
  audience_metrics: [] as any[],
  collaboration_options: [] as any[],
  selected_portfolio_ids: [] as number[],
  brand_experience_public: true,
  collaboration_preferences_public: true,
  collaboration_preferences: { work_types: [] as string[], categories: "" },
  visibility: {
    about: true,
    audience: true,
    services: true,
    selected_work: true,
    brand_experience: true,
    testimonials: false,
    collaboration_preferences: true
  } as Record<string, boolean>
};

const SECTIONS = [
  { id: "profile", label: "Your profile" },
  { id: "socials", label: "Socials" },
  { id: "audience", label: "Audience" },
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "preferences", label: "Preferences" },
  { id: "publish", label: "Publish & share" }
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const SOCIAL_KEYS = [
  { key: "instagram", label: "Instagram" },
  { key: "youtube", label: "YouTube" },
  { key: "tiktok", label: "TikTok" },
  { key: "x", label: "X / Twitter" },
  { key: "other", label: "Other link" }
];

const PLATFORMS = ["Instagram", "YouTube", "TikTok", "X"];
const CURRENCIES = ["₹", "$", "₦"];
const WORK_TYPES = [
  "Paid collaborations",
  "UGC",
  "Affiliate partnerships",
  "Product campaigns",
  "Long-term partnerships",
  "Event appearances",
  "Content licensing"
];

const VISIBILITY_ITEMS: [string, string][] = [
  ["about", "About"],
  ["audience", "Audience & performance"],
  ["services", "Services"],
  ["selected_work", "Selected work"],
  ["brand_experience", "Brand experience"],
  ["collaboration_preferences", "Collaboration preferences"]
];

export default function MediaKitScreen({ navigation }: any) {
  const { colors, typo } = useTheme();
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [section, setSection] = useState<SectionId>("profile");
  const [kit, setKit] = useState<any>(EMPTY_KIT);
  const [creator, setCreator] = useState<any>(null);
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [brandExperience, setBrandExperience] = useState<any>(null);
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await fetchMediaKit();
      const merged = {
        ...EMPTY_KIT,
        ...(data?.media_kit || {}),
        social_profiles: { ...(data?.media_kit?.social_profiles || {}) },
        collaboration_preferences: {
          ...EMPTY_KIT.collaboration_preferences,
          ...(data?.media_kit?.collaboration_preferences || {})
        },
        visibility: {
          ...EMPTY_KIT.visibility,
          ...(data?.media_kit?.visibility || {})
        }
      };
      setCreator(data?.creator || null);
      setKit(merged);
      setPortfolio(data?.portfolio || []);
      setBrandExperience(data?.brandExperience || null);
      setSavedSnapshot(JSON.stringify(merged));
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not load Media Kit", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const update = (key: string, value: any) =>
    setKit((prev: any) => ({ ...prev, [key]: value }));

  const updateNested = (key: string, patch: Record<string, any>) =>
    setKit((prev: any) => ({ ...prev, [key]: { ...(prev[key] || {}), ...patch } }));

  const hasChanges = savedSnapshot !== null && savedSnapshot !== JSON.stringify(kit);

  const publicHandle =
    creator?.public_slug || creator?.username || user?.public_slug || user?.username || "";
  const publicUrl = publicHandle ? `https://www.brandio.space/${publicHandle}` : "";

  const selectedIds = useMemo(
    () => new Set((kit.selected_portfolio_ids || []).map(Number)),
    [kit.selected_portfolio_ids]
  );
  const selectedWork = portfolio.filter((item) => selectedIds.has(Number(item.id)));

  const save = async () => {
    setSaving(true);
    try {
      await updateMediaKit(kit);
      setSavedSnapshot(JSON.stringify(kit));
      await refreshUser();
      showToast("Media kit saved", "success");
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not save media kit", "error");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoPick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
      base64: true
    });
    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];
    setUploadingPhoto(true);
    try {
      const url = await uploadProfilePhoto({
        uri: asset.uri,
        name: asset.fileName || "avatar.jpg",
        mimeType: asset.mimeType || "image/jpeg",
        base64: asset.base64 || undefined
      });
      const refreshed = await refreshUser();
      setCreator((prev: any) => ({
        ...(prev || {}),
        ...(refreshed || {}),
        profile_image_url: refreshed?.profile_image_url || url
      }));
      showToast("Profile photo updated", "success");
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || "Photo upload failed", "error");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const updateMetric = (index: number, patch: Record<string, any>) => {
    const next = (kit.audience_metrics || []).map((item: any, i: number) =>
      i === index ? { ...item, ...patch } : item
    );
    update("audience_metrics", next);
  };

  const updateService = (index: number, patch: Record<string, any>) => {
    const next = (kit.collaboration_options || []).map((item: any, i: number) =>
      i === index ? { ...item, ...patch } : item
    );
    update("collaboration_options", next);
  };

  const togglePortfolioWork = (id: number) => {
    const next = new Set(selectedIds);
    const numId = Number(id);
    if (next.has(numId)) next.delete(numId);
    else next.add(numId);
    update("selected_portfolio_ids", Array.from(next));
  };

  const toggleWorkType = (type: string) => {
    const prefs = kit.collaboration_preferences || { work_types: [], categories: "" };
    const set = new Set<string>(prefs.work_types || []);
    if (set.has(type)) set.delete(type);
    else set.add(type);
    update("collaboration_preferences", { ...prefs, work_types: Array.from(set) });
  };

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingBlock label="Loading Media Kit..." />
      </ScreenContainer>
    );
  }

  const avatarUri = creator?.profile_image_url || user?.profile_image_url;

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Workspace"
        title="Media kit"
        subtitle={hasChanges ? "Unsaved changes" : "All changes saved"}
        onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        rightSlot={
          <StatusBadge status={kit.enabled ? "published" : "pending"} />
        }
      />

      {/* Section navigation tabs - wrapped so all 7 tabs are visible at once */}
      <View style={styles.tabsWrap}>
        <View style={styles.tabsRow}>
          {SECTIONS.map((s) => {
            const active = section === s.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => setSection(s.id)}
                style={[
                  styles.tabChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border
                  }
                ]}
              >
                <Text
                  style={[
                    styles.tabLabel,
                    { color: active ? colors.primaryText : colors.textSecondary }
                  ]}
                >
                  {s.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {section === "profile" ? (
          <Card style={styles.card}>
            <Text style={typo.eyebrow}>About you</Text>
            <Text style={[typo.bodyMuted, { marginBottom: 14 }]}>
              Tell brands who you are, what you create, and where you're based.
            </Text>

            <View style={styles.photoRow}>
              <View
                style={[
                  styles.photoBox,
                  { backgroundColor: colors.accentSoft, borderColor: colors.border }
                ]}
              >
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={styles.photoImg} />
                ) : (
                  <Text style={[styles.photoFallback, { color: colors.accentBright }]}>
                    {(kit.display_name || creator?.username || "C").slice(0, 1).toUpperCase()}
                  </Text>
                )}
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <TactileButton
                  title={uploadingPhoto ? "Uploading..." : "Upload photo"}
                  variant="secondary"
                  compact
                  loading={uploadingPhoto}
                  icon={<Camera size={14} color={colors.text} />}
                  onPress={handlePhotoPick}
                />
                <Text style={[styles.hint, { color: colors.textMuted }]}>
                  Choose a photo brands will recognize.
                </Text>
              </View>
            </View>

            <FormField
              label="Display / creator name"
              value={kit.display_name || ""}
              onChangeText={(v) => update("display_name", v)}
              placeholder={creator?.username}
            />
            <FormField
              label="Headline"
              value={kit.headline || ""}
              onChangeText={(v) => update("headline", v)}
              placeholder="Digital Creator"
            />
            <FormField
              label="Short bio"
              value={kit.bio || ""}
              onChangeText={(v) => update("bio", v)}
              multiline
              placeholder="Tell brands about your content, style, and audience..."
            />
            <FormField
              label="Location"
              value={kit.location || ""}
              onChangeText={(v) => update("location", v)}
              placeholder="Pune / Remote"
            />
            <FormField
              label="Primary niche"
              value={kit.niche || ""}
              onChangeText={(v) => update("niche", v)}
              placeholder="Video Editing, Tech, Lifestyle"
            />
            <FormField
              label="Additional categories"
              value={kit.categories || ""}
              onChangeText={(v) => update("categories", v)}
              placeholder="Reels, YouTube Integrations, UGC"
            />
            <FormField
              label="Languages"
              value={kit.languages || ""}
              onChangeText={(v) => update("languages", v)}
              placeholder="English, Hindi"
            />
          </Card>
        ) : null}

        {section === "socials" ? (
          <Card style={styles.card}>
            <Text style={typo.eyebrow}>Social profiles</Text>
            <Text style={[typo.bodyMuted, { marginBottom: 14 }]}>
              Add the places brands can verify your creator presence.
            </Text>
            {SOCIAL_KEYS.map(({ key, label }) => (
              <FormField
                key={key}
                label={label}
                value={kit.social_profiles?.[key] || ""}
                onChangeText={(v) => updateNested("social_profiles", { [key]: v })}
                placeholder={`Your ${label} URL or handle`}
                autoCapitalize="none"
              />
            ))}
          </Card>
        ) : null}

        {section === "audience" ? (
          <Card style={styles.card}>
            <Text style={typo.eyebrow}>Audience & performance</Text>
            <Text style={[typo.bodyMuted, { marginBottom: 10 }]}>
              Show platform-specific numbers brands actually understand.
            </Text>
            <ToggleRow
              label="Show audience & performance publicly"
              value={kit.audience_public !== false}
              onValueChange={(v) => update("audience_public", v)}
            />

            <View style={{ marginTop: 14, gap: 12 }}>
              {(kit.audience_metrics || []).map((metric: any, index: number) => {
                const isYt = metric.platform === "YouTube";
                return (
                  <View
                    key={index}
                    style={[
                      styles.repeatBox,
                      { backgroundColor: colors.surfaceMuted, borderColor: colors.border }
                    ]}
                  >
                    <View style={styles.rowBetween}>
                      <Text style={typo.h3}>Platform {index + 1}</Text>
                      <Pressable
                        onPress={() =>
                          update(
                            "audience_metrics",
                            (kit.audience_metrics || []).filter((_: any, i: number) => i !== index)
                          )
                        }
                        hitSlop={8}
                      >
                        <Trash2 size={16} color={colors.dangerText} />
                      </Pressable>
                    </View>

                    <View style={styles.chipWrap}>
                      {PLATFORMS.map((p) => {
                        const active = (metric.platform || "Instagram") === p;
                        return (
                          <Pressable
                            key={p}
                            onPress={() => updateMetric(index, { platform: p })}
                            style={[
                              styles.miniChip,
                              {
                                backgroundColor: active ? colors.primary : colors.surface,
                                borderColor: active ? colors.primary : colors.border
                              }
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniChipText,
                                { color: active ? colors.primaryText : colors.textSecondary }
                              ]}
                            >
                              {p}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    <FormField
                      label={isYt ? "Subscribers" : "Followers"}
                      value={String((isYt ? metric.subscribers : metric.followers) ?? "")}
                      onChangeText={(v) =>
                        updateMetric(index, isYt ? { subscribers: v } : { followers: v })
                      }
                      keyboardType="numeric"
                      placeholder="e.g. 25000"
                    />
                    <FormField
                      label="Average views"
                      value={String(metric.average_views ?? "")}
                      onChangeText={(v) => updateMetric(index, { average_views: v })}
                      keyboardType="numeric"
                      placeholder="e.g. 10000"
                    />
                    <FormField
                      label="Average Reel views"
                      value={String(metric.average_reel_views ?? "")}
                      onChangeText={(v) => updateMetric(index, { average_reel_views: v })}
                      keyboardType="numeric"
                      placeholder="e.g. 15000"
                    />
                    <FormField
                      label="Average Story views"
                      value={String(metric.average_story_views ?? "")}
                      onChangeText={(v) => updateMetric(index, { average_story_views: v })}
                      keyboardType="numeric"
                      placeholder="e.g. 3500"
                    />
                    <FormField
                      label="Engagement rate (%)"
                      value={String(metric.engagement_rate ?? "")}
                      onChangeText={(v) => updateMetric(index, { engagement_rate: v })}
                      keyboardType="decimal-pad"
                      placeholder="e.g. 4.5"
                    />
                    <FormField
                      label="Monthly reach"
                      value={String(metric.monthly_reach ?? "")}
                      onChangeText={(v) => updateMetric(index, { monthly_reach: v })}
                      keyboardType="numeric"
                      placeholder="e.g. 120000"
                    />
                  </View>
                );
              })}

              <TactileButton
                title="Add platform metrics"
                variant="secondary"
                icon={<Plus size={15} color={colors.text} />}
                onPress={() =>
                  update("audience_metrics", [
                    ...(kit.audience_metrics || []),
                    { platform: "Instagram" }
                  ])
                }
              />
            </View>
          </Card>
        ) : null}

        {section === "services" ? (
          <Card style={styles.card}>
            <Text style={typo.eyebrow}>Collaboration options</Text>
            <Text style={[typo.bodyMuted, { marginBottom: 12 }]}>
              Tell brands what they can hire you for.
            </Text>

            <View style={{ gap: 12 }}>
              {(kit.collaboration_options || []).map((service: any, index: number) => (
                <View
                  key={index}
                  style={[
                    styles.repeatBox,
                    { backgroundColor: colors.surfaceMuted, borderColor: colors.border }
                  ]}
                >
                  <View style={styles.rowBetween}>
                    <Text style={typo.h3}>Service {index + 1}</Text>
                    <Pressable
                      onPress={() =>
                        update(
                          "collaboration_options",
                          (kit.collaboration_options || []).filter((_: any, i: number) => i !== index)
                        )
                      }
                      hitSlop={8}
                    >
                      <Trash2 size={16} color={colors.dangerText} />
                    </Pressable>
                  </View>

                  <FormField
                    label="Service name"
                    value={service.name || ""}
                    onChangeText={(v) => updateService(index, { name: v })}
                    placeholder="e.g. Instagram Reel"
                  />
                  <FormField
                    label="Short description"
                    value={service.description || ""}
                    onChangeText={(v) => updateService(index, { description: v })}
                    placeholder="What does this include?"
                  />
                  <FormField
                    label="Starting price"
                    value={String(service.starting_price ?? "")}
                    onChangeText={(v) => updateService(index, { starting_price: v })}
                    keyboardType="numeric"
                    placeholder="e.g. 5000"
                  />
                  <Text style={[styles.fieldSubLabel, { color: colors.textSecondary }]}>Currency</Text>
                  <View style={styles.chipWrap}>
                    {CURRENCIES.map((cur) => {
                      const active = (service.currency || "₹") === cur;
                      return (
                        <Pressable
                          key={cur}
                          onPress={() => updateService(index, { currency: cur })}
                          style={[
                            styles.miniChip,
                            {
                              backgroundColor: active ? colors.primary : colors.surface,
                              borderColor: active ? colors.primary : colors.border
                            }
                          ]}
                        >
                          <Text
                            style={[
                              styles.miniChipText,
                              { color: active ? colors.primaryText : colors.textSecondary }
                            ]}
                          >
                            {cur}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <ToggleRow
                    label="Show price publicly"
                    value={service.show_price === true}
                    onValueChange={(v) => updateService(index, { show_price: v })}
                  />
                </View>
              ))}

              <TactileButton
                title="Add service"
                variant="secondary"
                icon={<Plus size={15} color={colors.text} />}
                onPress={() =>
                  update("collaboration_options", [
                    ...(kit.collaboration_options || []),
                    { name: "", description: "", starting_price: "", currency: "₹", show_price: true }
                  ])
                }
              />
            </View>
          </Card>
        ) : null}

        {section === "work" ? (
          <>
            <Card style={styles.card}>
              <Text style={typo.eyebrow}>Selected work</Text>
              <Text style={[typo.bodyMuted, { marginBottom: 12 }]}>
                Choose existing portfolio work to feature on your public media kit.
              </Text>
              {!portfolio.length ? (
                <View style={{ gap: 10 }}>
                  <Text style={typo.bodyMuted}>
                    No portfolio items yet. Add completed deals in Portfolio first.
                  </Text>
                  <TactileButton
                    title="Open Portfolio"
                    variant="secondary"
                    compact
                    onPress={() => navigation.navigate("Portfolio")}
                  />
                </View>
              ) : (
                <View style={{ gap: 8 }}>
                  {portfolio.map((item) => {
                    const checked = selectedIds.has(Number(item.id));
                    return (
                      <Pressable
                        key={item.id}
                        onPress={() => togglePortfolioWork(item.id)}
                        style={[
                          styles.workRow,
                          {
                            backgroundColor: checked ? colors.accentSoft : colors.surfaceMuted,
                            borderColor: checked ? colors.borderWarm : colors.border
                          }
                        ]}
                      >
                        {item.thumbnail_url ? (
                          <Image source={{ uri: item.thumbnail_url }} style={styles.workThumb} />
                        ) : null}
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.workTitle, { color: colors.text }]}>
                            {item.campaign_title || item.brand_name}
                          </Text>
                          <Text style={[styles.workMeta, { color: colors.textSecondary }]}>
                            {item.brand_name} · {item.platform}
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.checkBox,
                            {
                              backgroundColor: checked ? colors.accent : "transparent",
                              borderColor: checked ? colors.accent : colors.borderStrong
                            }
                          ]}
                        >
                          {checked ? <Check size={13} color="#FFFFFF" /> : null}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </Card>

            <Card style={styles.card}>
              <Text style={typo.eyebrow}>Brand experience</Text>
              <Text style={[typo.bodyMuted, { marginBottom: 8 }]}>
                Built from your existing deals. Revenue and private details are never shown.
              </Text>
              <ToggleRow
                label="Show brand experience publicly"
                value={kit.brand_experience_public !== false}
                onValueChange={(v) => update("brand_experience_public", v)}
              />
              {brandExperience ? (
                <View style={{ marginTop: 12 }}>
                  <View style={styles.expRow}>
                    <View style={styles.expStat}>
                      <Text style={[styles.expNum, { color: colors.text }]}>
                        {brandExperience.total_collaborations || 0}
                      </Text>
                      <Text style={[styles.expLab, { color: colors.textSecondary }]}>
                        Collaborations
                      </Text>
                    </View>
                    <View style={styles.expStat}>
                      <Text style={[styles.expNum, { color: colors.text }]}>
                        {brandExperience.unique_brands || 0}
                      </Text>
                      <Text style={[styles.expLab, { color: colors.textSecondary }]}>
                        Unique brands
                      </Text>
                    </View>
                    <View style={styles.expStat}>
                      <Text style={[styles.expNum, { color: colors.text }]}>
                        {brandExperience.repeat_brands || 0}
                      </Text>
                      <Text style={[styles.expLab, { color: colors.textSecondary }]}>
                        Repeat brands
                      </Text>
                    </View>
                  </View>
                  <Text style={[typo.bodyMuted, { marginTop: 10 }]}>
                    Worked with{" "}
                    {(brandExperience.brands || []).map((b: any) => b.brand_name).join(" · ") ||
                      "No recorded brands yet"}
                  </Text>
                </View>
              ) : null}
            </Card>
          </>
        ) : null}

        {section === "preferences" ? (
          <Card style={styles.card}>
            <Text style={typo.eyebrow}>Collaboration preferences</Text>
            <Text style={[typo.bodyMuted, { marginBottom: 10 }]}>
              Let brands know what kinds of work you're open to.
            </Text>
            <ToggleRow
              label="Show collaboration preferences publicly"
              value={kit.collaboration_preferences_public !== false}
              onValueChange={(v) => update("collaboration_preferences_public", v)}
            />

            <View style={[styles.chipWrap, { marginTop: 14, marginBottom: 16 }]}>
              {WORK_TYPES.map((type) => {
                const active = (kit.collaboration_preferences?.work_types || []).includes(type);
                return (
                  <Pressable
                    key={type}
                    onPress={() => toggleWorkType(type)}
                    style={[
                      styles.miniChip,
                      {
                        backgroundColor: active ? colors.primary : colors.surfaceMuted,
                        borderColor: active ? colors.primary : colors.border
                      }
                    ]}
                  >
                    <Text
                      style={[
                        styles.miniChipText,
                        { color: active ? colors.primaryText : colors.textSecondary }
                      ]}
                    >
                      {active ? `✓ ${type}` : type}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <FormField
              label="Categories / industries"
              value={kit.collaboration_preferences?.categories || ""}
              onChangeText={(v) => updateNested("collaboration_preferences", { categories: v })}
              placeholder="Consumer Tech, SaaS, Lifestyle, Apparel"
            />
          </Card>
        ) : null}

        {section === "publish" ? (
          <>
            <Card elevated style={styles.card}>
              <Text style={typo.eyebrow}>At a glance</Text>
              <View style={styles.glanceRow}>
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={styles.glanceImg} />
                ) : (
                  <View style={[styles.glanceImg, { backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center" }]}>
                    <Text style={[styles.photoFallback, { color: colors.accentBright }]}>
                      {(kit.display_name || creator?.username || "C").slice(0, 1).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={[typo.h2]}>{kit.display_name || creator?.username}</Text>
                  <Text style={typo.bodyMuted}>{kit.headline || "Creator media kit"}</Text>
                  {kit.location ? (
                    <Text style={[styles.hint, { color: colors.textMuted, marginTop: 2 }]}>
                      {kit.location}
                    </Text>
                  ) : null}
                </View>
              </View>
              {kit.bio ? (
                <Text style={[typo.bodyMuted, { marginTop: 10 }]}>{kit.bio}</Text>
              ) : null}
              <View style={[styles.expRow, { marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border }]}>
                <View style={styles.expStat}>
                  <Text style={[styles.expNum, { color: colors.text }]}>{selectedWork.length}</Text>
                  <Text style={[styles.expLab, { color: colors.textSecondary }]}>Selected works</Text>
                </View>
                <View style={styles.expStat}>
                  <Text style={[styles.expNum, { color: colors.text }]}>
                    {brandExperience?.total_collaborations || 0}
                  </Text>
                  <Text style={[styles.expLab, { color: colors.textSecondary }]}>Collaborations</Text>
                </View>
              </View>
            </Card>

            <Card style={styles.card}>
              <Text style={[typo.eyebrow, { marginBottom: 4 }]}>Public visibility</Text>
              <Text style={[typo.bodyMuted, { marginBottom: 8 }]}>
                Choose what brands see on your media kit.
              </Text>
              {VISIBILITY_ITEMS.map(([key, label]) => (
                <ToggleRow
                  key={key}
                  label={label}
                  value={kit.visibility?.[key] !== false}
                  onValueChange={(v) => updateNested("visibility", { [key]: v })}
                />
              ))}
            </Card>

            <Card style={styles.card}>
              <Text style={typo.eyebrow}>Publish & share</Text>
              <ToggleRow
                label={kit.enabled ? "Published (Live)" : "Draft (Private)"}
                description="Control whether brands can open your public media kit"
                value={Boolean(kit.enabled)}
                onValueChange={(v) => update("enabled", v)}
              />
              <ToggleRow
                label="Show Work With Me button"
                value={kit.show_cta !== false}
                onValueChange={(v) => update("show_cta", v)}
              />

              <Text style={[styles.publicUrl, { color: colors.accentBright }]} numberOfLines={2}>
                {publicUrl || "Set your public handle in Profile to create a public link."}
              </Text>

              <View style={styles.shareRow}>
                <TactileButton
                  title="Copy link"
                  compact
                  variant="secondary"
                  disabled={!publicUrl}
                  icon={<Copy size={13} color={colors.text} />}
                  onPress={async () => {
                    await Clipboard.setStringAsync(publicUrl);
                    showToast("Media kit link copied", "success");
                  }}
                  style={{ flex: 1 }}
                />
                <TactileButton
                  title="Share"
                  compact
                  variant="secondary"
                  disabled={!publicUrl}
                  icon={<Share2 size={13} color={colors.text} />}
                  onPress={() =>
                    Share.share({ message: `View my Brandio Media Kit: ${publicUrl}`, url: publicUrl })
                  }
                  style={{ flex: 1 }}
                />
                <TactileButton
                  title="View"
                  compact
                  variant="primary"
                  disabled={!publicUrl}
                  icon={<ExternalLink size={13} color={colors.primaryText} />}
                  onPress={() => Linking.openURL(publicUrl)}
                  style={{ flex: 1 }}
                />
              </View>
            </Card>
          </>
        ) : null}

        <TactileButton
          title={saving ? "Saving..." : "Save media kit"}
          variant="accent"
          loading={saving}
          disabled={saving || uploadingPhoto}
          icon={<Save size={16} color="#FFFFFF" />}
          onPress={save}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  tabsWrap: { marginBottom: 10 },
  tabsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: SPACING.base,
    gap: 6
  },
  tabChip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: RADII.sm, borderWidth: 1 },
  tabLabel: { fontSize: 12, fontWeight: "700" },
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 48 },
  card: { marginBottom: 14 },
  photoRow: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 16 },
  photoBox: {
    width: 64,
    height: 64,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden"
  },
  photoImg: { width: 64, height: 64 },
  photoFallback: { fontSize: 24, fontWeight: "800" },
  hint: { fontSize: 12 },
  repeatBox: { borderRadius: RADII.md, borderWidth: 1, padding: 14, gap: 6 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  miniChip: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: RADII.sm, borderWidth: 1 },
  miniChipText: { fontSize: 12, fontWeight: "600" },
  fieldSubLabel: { fontSize: 12, fontWeight: "600", marginBottom: 6 },
  workRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 10, borderRadius: RADII.md, borderWidth: 1 },
  workThumb: { width: 48, height: 48, borderRadius: 10 },
  workTitle: { fontSize: 14, fontWeight: "700" },
  workMeta: { fontSize: 12, marginTop: 2 },
  checkBox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  expRow: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  expStat: { flex: 1 },
  expNum: { fontSize: 20, fontWeight: "800", fontVariant: ["tabular-nums"] },
  expLab: { fontSize: 11, marginTop: 2 },
  glanceRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 10 },
  glanceImg: { width: 52, height: 52, borderRadius: 14 },
  publicUrl: { fontSize: 12, fontWeight: "600", marginTop: 12, marginBottom: 12 },
  shareRow: { flexDirection: "row", gap: 8 }
});
