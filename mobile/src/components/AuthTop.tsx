import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";

// Quiet top row for auth screens: wordmark only (back control lives inside screen header).
export default function AuthTop({ onBack: _onBack }: { onBack?: () => void }) {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={["top"]}>
      <View style={styles.row}>
        <View style={styles.left}>
          <Image source={require("../../assets/brandio-logo.png")} style={styles.logo} resizeMode="contain" />
          <Text style={[styles.word, { color: colors.text }]}>Brandio</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingTop: 6, paddingBottom: 10 },
  left: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 28, height: 28, borderRadius: 8 },
  word: { fontSize: 18, fontWeight: "800", letterSpacing: -0.5 }
});
