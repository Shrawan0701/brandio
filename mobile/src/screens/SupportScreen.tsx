import React from "react";
import { Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Clock, Copy, HelpCircle, Mail } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import { Card, ScreenContainer, ScreenHeader } from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import { useToast } from "../context/ToastContext";

const SUPPORT_EMAIL = "support@brandio.world";

const FAQS = [
  {
    q: "How do Pro plans and auto-renew work?",
    a: "You can turn auto-renew on or off or cancel your subscription anytime inside Studio → Billing & Pro. Cancelling keeps Pro access until your paid period ends."
  },
  {
    q: "How do I delete my account and data?",
    a: "Open Studio and tap Delete Account at the bottom. Confirming permanently removes your profile, deals, contracts, deliverables, and inquiries."
  },
  {
    q: "Are my analytics reports exportable?",
    a: "Yes. Open Analytics inside Studio to download a detailed executive PDF report or a full CSV spreadsheet of your deals."
  }
];

export default function SupportScreen({ navigation }: any) {
  const { colors, typo } = useTheme();
  const { showToast } = useToast();

  const openMailer = async () => {
    const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Brandio Support")}`;
    try {
      await Linking.openURL(mailto);
    } catch {
      await Clipboard.setStringAsync(SUPPORT_EMAIL);
      showToast("Email copied to clipboard", "info");
    }
  };

  const copyEmail = async () => {
    await Clipboard.setStringAsync(SUPPORT_EMAIL);
    showToast("Support email copied", "success");
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Help Center"
        title="Support"
        subtitle="Direct creator assistance"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Card elevated style={[styles.heroCard, { borderColor: colors.borderWarm }]}>
          <View style={styles.topRow}>
            <View style={[styles.iconWrap, { backgroundColor: colors.emeraldSoft }]}>
              <Mail size={20} color={colors.emeraldBright} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={typo.eyebrow}>Email Support</Text>
              <Text style={[styles.emailText, { color: colors.text }]}>{SUPPORT_EMAIL}</Text>
            </View>
          </View>

          <View style={[styles.hoursBox, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
            <Clock size={15} color={colors.textSecondary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.hoursTitle, { color: colors.text }]}>
                Mon - Sat · 09:00 - 18:00 UTC
              </Text>
              <Text style={[styles.hoursSub, { color: colors.textSecondary }]}>
                Typical response within 24 hours on active support days.
              </Text>
            </View>
          </View>

          <View style={styles.btnRow}>
            <TactileButton
              title="Mail Support"
              variant="primary"
              icon={<Mail size={15} color={colors.primaryText} />}
              onPress={openMailer}
              style={{ flex: 1 }}
            />
            <TactileButton
              title="Copy Email"
              variant="secondary"
              icon={<Copy size={15} color={colors.text} />}
              onPress={copyEmail}
              style={{ flex: 1 }}
            />
          </View>
        </Card>

        <Text style={[typo.h3, styles.faqHeading]}>Quick Answers</Text>
        <Card style={{ paddingVertical: 6 }}>
          {FAQS.map((item, idx) => (
            <View
              key={item.q}
              style={[
                styles.faqItem,
                idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border }
              ]}
            >
              <View style={styles.faqQRow}>
                <HelpCircle size={15} color={colors.accentBright} />
                <Text style={[styles.faqQ, { color: colors.text }]}>{item.q}</Text>
              </View>
              <Text style={[styles.faqA, { color: colors.textSecondary }]}>{item.a}</Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 48 },
  heroCard: { gap: 14, marginBottom: 22 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    alignItems: "center",
    justifyContent: "center"
  },
  emailText: { fontSize: 18, fontWeight: "800", letterSpacing: -0.3, marginTop: 2 },
  hoursBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1
  },
  hoursTitle: { fontSize: 13, fontWeight: "700" },
  hoursSub: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  btnRow: { flexDirection: "row", gap: 10 },
  faqHeading: { marginBottom: 10 },
  faqItem: { paddingVertical: 14, gap: 6 },
  faqQRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  faqQ: { flex: 1, fontSize: 14, fontWeight: "700" },
  faqA: { fontSize: 13, lineHeight: 19, paddingLeft: 23 }
});
