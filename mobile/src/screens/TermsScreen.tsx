import React from "react";
import { Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { FileCheck2 } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { SPACING } from "../theme/tokens";
import { Card, ScreenContainer, ScreenHeader } from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";

const SECTIONS = [
  {
    title: "Use of Service",
    bullets: [
      "Brandio is provided on an as-is and as-available basis for creator business workflows",
      "You are responsible for verifying deal terms, contracts, and invoice details you enter",
      "You must not attempt unauthorized access, scraping, or misuse of the service"
    ]
  },
  {
    title: "Accounts, Renewals & Cancellation",
    bullets: [
      "You are responsible for safeguarding your login credentials",
      "Free accounts include 1 lifetime deal slot with full feature access; deleting deals does not restore the slot",
      "Paid plans grant unlimited deals. Auto-renew can be turned off and subscriptions can be cancelled anytime in Billing while retaining access through the end of your paid period"
    ]
  },
  {
    title: "Limitation of Liability",
    body: "Brandio provides analytical tools, calculators, and reminders to assist your workflow, and is not responsible for losses resulting from inaccurate inputs, missed client payments, or third-party actions."
  },
  {
    title: "Changes to Terms",
    body: "We may update these Terms from time to time. Continued use of Brandio after updates take effect means you accept the revised terms."
  },
  {
    title: "Contact",
    body: "For questions regarding these terms, contact support@brandio.space (Mon - Sat, 09:00 - 18:00 UTC)."
  }
];

export default function TermsScreen({ navigation }: any) {
  const { colors, typo } = useTheme();

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Legal"
        title="Terms & Conditions"
        subtitle="Service terms and subscription rules"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Card elevated style={styles.introCard}>
          <View style={styles.introRow}>
            <FileCheck2 size={18} color={colors.accentBright} />
            <Text style={typo.eyebrow}>Agreement</Text>
          </View>
          <Text style={[styles.introText, { color: colors.text }]}>
            By accessing or using Brandio, you agree to these Terms and Conditions. Review how your workspace, subscriptions, and data are governed.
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
                    <View style={[styles.dot, { backgroundColor: colors.accentBright }]} />
                    <Text style={[styles.secBody, { color: colors.textSecondary, flex: 1 }]}>{b}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </Card>
        ))}

        <TactileButton
          title="Contact Support"
          variant="secondary"
          onPress={() => Linking.openURL("mailto:support@brandio.space?subject=Terms%20Inquiry").catch(() => {})}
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
