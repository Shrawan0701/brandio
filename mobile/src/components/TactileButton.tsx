import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useTheme } from "../context/ThemeContext";
import { RADII } from "../theme/tokens";

type Variant = "primary" | "accent" | "secondary" | "ghost" | "danger" | "emerald";

interface TactileButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

const SPRING = { damping: 15, stiffness: 280 };

export default function TactileButton({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  icon,
  style,
  compact = false
}: TactileButtonProps) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);
  const isDisabled = disabled || loading;

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }]
  }));

  const palette =
    variant === "primary"
      ? { bg: colors.primary, border: colors.primary, text: colors.primaryText }
      : variant === "accent"
        ? { bg: colors.accent, border: colors.accent, text: "#FFFFFF" }
        : variant === "emerald"
          ? { bg: colors.emerald, border: colors.emerald, text: "#FFFFFF" }
          : variant === "secondary"
            ? { bg: colors.surface, border: colors.borderStrong, text: colors.text }
            : variant === "danger"
              ? { bg: colors.dangerSoft, border: colors.danger, text: colors.dangerText }
              : { bg: "transparent", border: colors.border, text: colors.textSecondary };

  return (
    <Animated.View style={[animStyle, style]}>
      <Pressable
        disabled={isDisabled}
        onPressIn={() => {
          scale.value = withSpring(0.98, SPRING);
          translateY.value = withSpring(1, SPRING);
        }}
        onPressOut={() => {
          scale.value = withSpring(1, SPRING);
          translateY.value = withSpring(0, SPRING);
        }}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          onPress();
        }}
        style={[
          styles.base,
          compact && styles.compact,
          {
            backgroundColor: palette.bg,
            borderColor: palette.border,
            opacity: isDisabled ? 0.55 : 1
          }
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={palette.text} />
        ) : (
          <View style={styles.row}>
            {icon}
            <Text style={[styles.label, compact && styles.compactLabel, { color: palette.text }]}>
              {title}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 46,
    borderRadius: RADII.sm,
    borderWidth: 1,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center"
  },
  compact: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: RADII.sm
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: -0.2
  },
  compactLabel: {
    fontSize: 13
  }
});
