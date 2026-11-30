import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../context/ThemeContext";

// Plain warm-paper canvas behind every screen.
export default function ArchitecturalCanvas({
  children,
  style
}: {
  children: React.ReactNode;
  style?: any;
}) {
  const { colors } = useTheme();
  return <View style={[styles.root, { backgroundColor: colors.bg }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  root: { flex: 1 }
});
