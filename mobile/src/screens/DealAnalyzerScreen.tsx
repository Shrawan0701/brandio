import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { FileSearch, Upload } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { SPACING } from "../theme/tokens";
import {
  Card,
  FormField,
  ScreenContainer,
  ScreenHeader
} from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import { useToast } from "../context/ToastContext";
import { analyzeDealTerms, extractDealAnalyzerFile } from "../lib/api";

export default function DealAnalyzerScreen({ navigation }: any) {
  const { colors, typo } = useTheme();
  const { showToast } = useToast();
  const [text, setText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);

  const pickFile = async () => {
    const picked = await DocumentPicker.getDocumentAsync({
      type: [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain"
      ]
    });
    if (picked.canceled || !picked.assets?.[0]) return;
    const asset = picked.assets[0];
    setExtracting(true);
    try {
      const res = await extractDealAnalyzerFile({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType
      });
      setText(res?.text || "");
      showToast(`Extracted text from ${asset.name}`, "success");
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not read this file", "error");
    } finally {
      setExtracting(false);
    }
  };

  const runAnalysis = async () => {
    if (text.trim().length < 40) {
      showToast("Paste at least 40 characters of deal or contract text", "error");
      return;
    }
    setAnalyzing(true);
    try {
      const res = await analyzeDealTerms(text.trim());
      setAnalysis(res);
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not analyze deal terms", "error");
    } finally {
      setAnalyzing(false);
    }
  };

  const fields = analysis?.extracted_fields || {};
  const sections = analysis?.sections || {};

  return (
    <ScreenContainer>
      <ScreenHeader
        eyebrow="Contract Reader"
        title="AI Deal Analyzer"
        subtitle="Upload PDF / DOCX or paste campaign terms"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card style={styles.card}>
          <TactileButton
            title="Upload PDF, DOCX or TXT"
            variant="secondary"
            loading={extracting}
            icon={<Upload size={15} color={colors.text} />}
            onPress={pickFile}
            style={{ marginBottom: 14 }}
          />
          <FormField
            label="Deal / Contract Text"
            value={text}
            onChangeText={setText}
            multiline
            placeholder="Paste brand agreement clauses, payment terms, usage rights, exclusivity..."
          />
          <TactileButton
            title="Analyze Deal Terms"
            variant="accent"
            loading={analyzing}
            icon={<FileSearch size={16} color="#FFFFFF" />}
            onPress={runAnalysis}
          />
        </Card>

        {analysis ? (
          <>
            {analysis.deal_summary ? (
              <Card elevated style={styles.card}>
                <Text style={typo.eyebrow}>Executive Summary</Text>
                <Text style={[styles.summary, { color: colors.text }]}>{analysis.deal_summary}</Text>
              </Card>
            ) : null}

            <Card style={styles.card}>
              <Text style={[typo.h3, { marginBottom: 10 }]}>Extracted Key Terms</Text>
              {[
                ["Deal Value", `${fields.currency || ""} ${fields.deal_value || "Not stated"}`],
                ["Deliverables", fields.deliverables],
                ["Payment Terms", fields.payment_terms],
                ["Usage Rights", fields.usage_rights],
                ["Paid Ads / Whitelisting", fields.paid_advertising_rights || fields.whitelisting],
                ["Exclusivity", fields.exclusivity],
                ["Revisions", fields.revision_requirements],
                ["Cancellation", fields.cancellation_terms]
              ]
                .filter(([, val]) => val && String(val).trim())
                .map(([label, val]) => (
                  <View key={label} style={[styles.fieldRow, { borderTopColor: colors.border }]}>
                    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
                    <Text style={[styles.fieldVal, { color: colors.text }]}>{val}</Text>
                  </View>
                ))}
            </Card>

            {sections.potential_negotiation_points?.length ? (
              <Card style={styles.card}>
                <Text style={[typo.h3, { color: colors.amber, marginBottom: 8 }]}>
                  Potential Negotiation Points
                </Text>
                {sections.potential_negotiation_points.map((pt: string, idx: number) => (
                  <Text key={idx} style={[styles.bullet, { color: colors.textSecondary }]}>
                    • {pt}
                  </Text>
                ))}
              </Card>
            ) : null}

            {sections.missing_or_unclear_information?.length ? (
              <Card style={styles.card}>
                <Text style={[typo.h3, { color: colors.dangerText, marginBottom: 8 }]}>
                  Missing or Unclear Clauses
                </Text>
                {sections.missing_or_unclear_information.map((pt: string, idx: number) => (
                  <Text key={idx} style={[styles.bullet, { color: colors.textSecondary }]}>
                    • {pt}
                  </Text>
                ))}
              </Card>
            ) : null}

            {analysis.disclaimer ? (
              <Text style={[styles.disclaimer, { color: colors.textMuted }]}>{analysis.disclaimer}</Text>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: SPACING.base, paddingBottom: 48 },
  card: { marginBottom: 12 },
  summary: { fontSize: 14, lineHeight: 20, marginTop: 6 },
  fieldRow: { paddingVertical: 8, borderTopWidth: 1 },
  fieldLabel: { fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  fieldVal: { fontSize: 13, marginTop: 3, lineHeight: 18 },
  bullet: { fontSize: 13, lineHeight: 20, marginBottom: 4 },
  disclaimer: { fontSize: 11, textAlign: "center", marginTop: 4 }
});
