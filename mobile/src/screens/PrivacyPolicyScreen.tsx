import React from "react";
import { Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { ShieldCheck } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { SPACING } from "../theme/tokens";
import { Card, ScreenContainer, ScreenHeader } from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";

const SECTIONS = [
  {
    title: "Information We Collect",
    body: "We collect only the information necessary to provide and improve our services:",
    bullets: [
      "Email address, username, and authentication details",
      "Brand deals, deliverables, contracts, and media kit content you enter",
      "Notification device tokens when you opt into mobile alerts"
    ]
  },
  {
    title: "How We Use Your Information",
    bullets: [
      "To operate and maintain your Brandio creator workspace",
      "To send deal, payment, and deliverable alerts across email and mobile",
      "To respond to support inquiries and improve product reliability"
    ]
  },
  {
    title: "What We Never Do",
    bullets: [
      "We do not sell your personal or financial deal data",
      "We do not share your information with third-party advertisers",
      "We do not access your private workspace without permission"
    ]
  },
  {
    title: "Data Security & Account Deletion",
    body: "We use encrypted connections and industry-standard security controls to safeguard your records. You can permanently delete your account and all associated creator data at any time from Studio → Delete Account."
  },
  {
    title: "Contact",
    body: "Questions about privacy? Write to us at support@brandio.world (Mon - Sat, 09:00 - 18:00 UTC)."
  }
];

export default function PrivacyPolicyScreen({ navigation }: any) {
  const { colors, typo } = useTheme();

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Legal"
        title="Privacy Policy"
        subtitle="How your creator data is handled"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Card elevated style={styles.introCard}>
          <View style={styles.introRow}>
            <ShieldCheck size={18} color={colors.emeraldBright} />
            <Text style={typo.eyebrow}>Privacy Commitment</Text>
          </View>
          <Text style={[styles.introText, { color: colors.text }]}>
            At Brandio, your privacy comes first. This policy outlines what we collect, how it powers your workspace, and how you stay in full control.
          </Text>
        </Card>

        {SECTIONS.map((sec) => (
          <Card key={sec.title} style={styles.secCard}>
            <Text style={[styles.secTitle, { color: colors.text }]}>{sec.title}</Text>
            {sec.body ? (
              <Text style={[styles.secBody, { color: colors.textSecondary }]}>{sec.body}</Text>
            ) : null}
            {sec.bullets ? (
              <View style={styles.bulletList}>
                {sec.bullets.map((b) => (
                  <View key={b} style={styles.bulletRow}>
                    <View style={[styles.dot, { backgroundColor: colors.emeraldBright }]} />
                    <Text style={[styles.secBody, { color: colors.textSecondary, flex: 1 }]}>{b}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </Card>
        ))}

        <TactileButton
          title="Contact Privacy Team"
          variant="secondary"
          onPress={() => Linking.openURL("mailto:support@brandio.world?subject=Privacy%20Inquiry").catch(() => {})}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 48 },
  introCard: { gap: 8, marginBottom: 14 },
  introRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  introText: { fontSize: 14, lineHeight: 20, fontWeight: "500" },
  secCard: { gap: 8, marginBottom: 12 },
  secTitle: { fontSize: 16, fontWeight: "800" },
  secBody: { fontSize: 13, lineHeight: 19 },
  bulletList: { gap: 6, marginTop: 2 },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 7 }
});
