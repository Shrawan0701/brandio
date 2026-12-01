import React, { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Camera, Save, Shield } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { SPACING } from "../theme/tokens";
import {
  Card,
  FormField,
  ScreenContainer,
  ScreenHeader,
  StatusBadge
} from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  updateProfile,
  updatePublicSlug,
  updateSocialLinks,
  uploadProfilePhoto
} from "../lib/api";
import { isProActive } from "../utils/pricing";

export default function ProfileScreen({ navigation }: any) {
  const { colors, typo } = useTheme();
  const { user, setUser, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [username, setUsername] = useState(user?.username || "");
  const [slug, setSlug] = useState(user?.public_slug || user?.username || "");
  const socials = user?.social_links || {};
  const [instagram, setInstagram] = useState(socials.instagram || "");
  const [youtube, setYoutube] = useState(socials.youtube || "");
  const [tiktok, setTiktok] = useState(socials.tiktok || "");
  const [x, setX] = useState(socials.x || socials.twitter || "");
  const [linkedin, setLinkedin] = useState(socials.linkedin || "");
  const [website, setWebsite] = useState(socials.website || "");

  const [savingAccount, setSavingAccount] = useState(false);
  const [savingSocials, setSavingSocials] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const pickAvatar = async () => {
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
      setUser((prev: any) => (prev ? { ...prev, profile_image_url: url } : prev));
      showToast("Profile photo updated", "success");
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || "Upload failed", "error");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const saveAccount = async () => {
    setSavingAccount(true);
    try {
      if (username.trim() && username.trim() !== user?.username) {
        await updateProfile(username.trim());
      }
      if (slug.trim() && slug.trim() !== (user?.public_slug || user?.username)) {
        await updatePublicSlug(slug.trim());
      }
      await refreshUser();
      showToast("Account details saved", "success");
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not update profile", "error");
    } finally {
      setSavingAccount(false);
    }
  };

  const saveSocials = async () => {
    setSavingSocials(true);
    try {
      await updateSocialLinks({
        instagram: instagram.trim(),
        youtube: youtube.trim(),
        tiktok: tiktok.trim(),
        x: x.trim(),
        linkedin: linkedin.trim(),
        website: website.trim()
      });
      await refreshUser();
      showToast("Social links updated", "success");
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Invalid social link format", "error");
    } finally {
      setSavingSocials(false);
    }
  };

  const pro = isProActive(user);

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Account"
        title="Profile & Socials"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card elevated style={styles.heroCard}>
          <Pressable
            onPress={pickAvatar}
            style={[
              styles.avatarWrap,
              { backgroundColor: colors.accentSoft, borderColor: colors.borderWarm }
            ]}
          >
            {user?.profile_image_url ? (
              <Image source={{ uri: user.profile_image_url }} style={styles.avatarImg} />
            ) : (
              <Text style={[styles.avatarInitial, { color: colors.accentBright }]}>
                {(user?.username || "B").slice(0, 1).toUpperCase()}
              </Text>
            )}
            <View
              style={[
                styles.camBadge,
                { backgroundColor: colors.accent, borderColor: colors.surface }
              ]}
            >
              <Camera size={13} color="#FFFFFF" />
            </View>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroName, { color: colors.text }]}>{user?.username}</Text>
            <Text style={[styles.heroEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
            <View style={styles.badgeRow}>
              {pro ? <StatusBadge status="pro" /> : null}
              <Text style={[styles.countryTag, { color: colors.textMuted }]}>
                Region: {user?.country_code || "IN"}
              </Text>
            </View>
          </View>
        </Card>

        {uploadingPhoto ? (
          <Text style={[styles.uploadingText, { color: colors.accentBright }]}>
            Uploading photo...
          </Text>
        ) : null}

        <Card style={styles.sectionCard}>
          <Text style={[typo.h3, { marginBottom: 12 }]}>Identity & Public URL</Text>
          <FormField label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />
          <FormField label="Public Slug (brandio.space/:slug)" value={slug} onChangeText={setSlug} autoCapitalize="none" />
          <TactileButton
            title="Save Identity"
            variant="accent"
            onPress={saveAccount}
            loading={savingAccount}
            icon={<Save size={15} color="#FFFFFF" />}
          />
        </Card>

        <Card style={styles.sectionCard}>
          <Text style={[typo.h3, { marginBottom: 12 }]}>Social Profiles</Text>
          <FormField label="Instagram" value={instagram} onChangeText={setInstagram} placeholder="https://instagram.com/..." autoCapitalize="none" />
          <FormField label="YouTube" value={youtube} onChangeText={setYoutube} placeholder="https://youtube.com/..." autoCapitalize="none" />
          <FormField label="TikTok" value={tiktok} onChangeText={setTiktok} placeholder="https://tiktok.com/@..." autoCapitalize="none" />
          <FormField label="X / Twitter" value={x} onChangeText={setX} placeholder="https://x.com/..." autoCapitalize="none" />
          <FormField label="LinkedIn" value={linkedin} onChangeText={setLinkedin} placeholder="https://linkedin.com/in/..." autoCapitalize="none" />
          <FormField label="Website" value={website} onChangeText={setWebsite} placeholder="https://..." autoCapitalize="none" />
          <TactileButton
            title="Save Social Links"
            variant="secondary"
            onPress={saveSocials}
            loading={savingSocials}
          />
        </Card>

        <Card style={styles.sectionCard}>
          <Pressable onPress={() => navigation.navigate("Billing")} style={styles.planRow}>
            <Shield size={18} color={colors.emeraldBright} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.planTitle, { color: colors.text }]}>Subscription & Billing</Text>
              <Text style={[styles.planSub, { color: colors.textSecondary }]}>
                Manage your plan, auto-renew & billing
              </Text>
            </View>
          </Pressable>
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 48 },
  heroCard: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 14 },
  avatarWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    position: "relative"
  },
  avatarImg: { width: 64, height: 64, borderRadius: 32 },
  avatarInitial: { fontSize: 26, fontWeight: "700" },
  camBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2
  },
  heroName: { fontSize: 19, fontWeight: "700" },
  heroEmail: { fontSize: 12, marginTop: 2 },
  badgeRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8 },
  countryTag: { fontSize: 11, fontWeight: "600" },
  uploadingText: { fontSize: 12, marginBottom: 10, textAlign: "center" },
  sectionCard: { marginBottom: 14 },
  planRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  planTitle: { fontSize: 15, fontWeight: "700" },
  planSub: { fontSize: 12, marginTop: 2 }
});
