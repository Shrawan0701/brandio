import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, Bell, Check, Search, X } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII, SPACING } from "../theme/tokens";
import { COUNTRY_LIST, statusLabel } from "../utils/format";
import ArchitecturalCanvas from "./ArchitecturalCanvas";

export function ScreenContainer({ children, style }: { children: React.ReactNode; style?: any }) {
  return (
    <ArchitecturalCanvas>
      <SafeAreaView style={[styles.screen, style]} edges={["top"]}>
        {children}
      </SafeAreaView>
    </ArchitecturalCanvas>
  );
}

export function ScreenHeader({
  eyebrow,
  title,
  subtitle,
  onBack,
  onNotifications,
  unreadCount = 0,
  rightSlot
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  onNotifications?: () => void;
  unreadCount?: number;
  showThemeToggle?: boolean;
  rightSlot?: React.ReactNode;
}) {
  const { colors, typo } = useTheme();

  return (
    <View style={[styles.header, { borderBottomColor: colors.border }]}>
      <View style={styles.headerLeft}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surface, borderColor: colors.border }
            ]}
            hitSlop={8}
          >
            <ArrowLeft size={18} color={colors.text} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          {eyebrow ? <Text style={typo.eyebrow}>{eyebrow}</Text> : null}
          <Text style={typo.h1} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.headerSub, { color: colors.textSecondary }]} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.headerRight}>
        {rightSlot}
        {onNotifications ? (
          <Pressable
            onPress={onNotifications}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surface, borderColor: colors.border }
            ]}
            hitSlop={8}
          >
            <Bell size={18} color={colors.text} />
            {unreadCount > 0 ? (
              <View style={[styles.badgeDot, { borderColor: colors.bg }]}>
                <Text style={styles.badgeDotText}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            ) : null}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function Card({
  children,
  style,
  elevated = false
}: {
  children: React.ReactNode;
  style?: any;
  elevated?: boolean;
}) {
  const { colors, isDark } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: elevated ? colors.surfaceElevated : colors.surface,
          borderColor: elevated ? colors.borderStrong : colors.border,
          shadowOpacity: isDark ? 0.25 : 0.06
        },
        style
      ]}
    >
      {children}
    </View>
  );
}

export function MetricTile({
  label,
  value,
  hint,
  tone = "default",
  icon,
  style
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "accent" | "emerald" | "amber" | "danger" | "teal";
  icon?: React.ReactNode;
  style?: any;
}) {
  const { colors, isDark } = useTheme();
  const toneColor =
    tone === "accent"
      ? colors.accentBright
      : tone === "emerald"
        ? colors.emeraldBright
        : tone === "amber"
          ? colors.amber
          : tone === "danger"
            ? colors.dangerText
            : tone === "teal"
              ? colors.teal
              : colors.text;

  return (
    <View
      style={[
        styles.metricTile,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowOpacity: isDark ? 0.22 : 0.05
        },
        style
      ]}
    >
      <View style={styles.metricTop}>
        <Text style={[styles.metricLabel, { color: colors.textSecondary }]} numberOfLines={1}>
          {label}
        </Text>
        {icon}
      </View>
      <Text style={[styles.metricValue, { color: toneColor }]} numberOfLines={1}>
        {value}
      </Text>
      {hint ? (
        <Text style={[styles.metricHint, { color: colors.textMuted }]} numberOfLines={1}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

export function StatusBadge({ status }: { status?: string | null }) {
  const { colors } = useTheme();
  const s = String(status || "").toLowerCase();
  let bg = colors.silverSoft;
  let fg = colors.silver;

  if (["completed", "signed", "approved", "published", "accepted", "paid", "pro", "succeeded"].includes(s)) {
    bg = colors.emeraldSoft;
    fg = colors.emeraldBright;
  } else if (["active", "in_progress", "submitted", "reviewing", "negotiating", "new"].includes(s)) {
    bg = colors.tealSoft;
    fg = colors.teal;
  } else if (["pending", "awaiting_signature", "awaiting", "changes_requested"].includes(s)) {
    bg = colors.amberSoft;
    fg = colors.amber;
  } else if (["overdue", "expired", "rejected", "unsigned", "failed"].includes(s)) {
    bg = colors.dangerSoft;
    fg = colors.dangerText;
  }

  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={[styles.pillText, { color: fg }]}>{statusLabel(status)}</Text>
    </View>
  );
}

export function FilterChips({
  options,
  value,
  onChange
}: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (val: string) => void;
}) {
  const { colors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipsRow}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? colors.primary : colors.surface,
                borderColor: active ? colors.primary : colors.border
              }
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { color: active ? colors.primaryText : colors.textSecondary }
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  secureTextEntry,
  multiline,
  autoCapitalize = "sentences",
  editable = true,
  rightElement
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  keyboardType?: any;
  secureTextEntry?: boolean;
  multiline?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  editable?: boolean;
  rightElement?: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.fieldWrap}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: colors.surfaceInput,
            borderColor: colors.borderStrong
          },
          multiline && styles.inputBoxMulti,
          !editable && styles.inputDisabled
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          autoCapitalize={autoCapitalize}
          editable={editable}
          style={[styles.input, { color: colors.text }, multiline && styles.inputMulti]}
        />
        {rightElement}
      </View>
    </View>
  );
}

export function ToggleRow({
  label,
  description,
  value,
  onValueChange
}: {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.toggleRow, { borderBottomColor: colors.border }]}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={[styles.toggleLabel, { color: colors.text }]}>{label}</Text>
        {description ? (
          <Text style={[styles.toggleDesc, { color: colors.textSecondary }]}>{description}</Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.borderStrong, true: colors.accentSoft }}
        thumbColor={value ? colors.accentBright : colors.textMuted}
      />
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.emptyWrap,
        { backgroundColor: colors.surface, borderColor: colors.border }
      ]}
    >
      {icon ? (
        <View style={[styles.emptyIcon, { backgroundColor: colors.accentSoft }]}>{icon}</View>
      ) : null}
      <Text style={[styles.emptyTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>{description}</Text>
      {action ? <View style={{ marginTop: 14 }}>{action}</View> : null}
    </View>
  );
}

export function LoadingBlock({ label = "Loading workspace..." }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.loadingWrap}>
      <ActivityIndicator size="large" color={colors.accent} />
      <Text style={[styles.loadingText, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

export function SheetModal({
  visible,
  onClose,
  title,
  children
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const { colors, typo } = useTheme();
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.modalBackdrop}
      >
        <View
          style={[
            styles.modalSheet,
            { backgroundColor: colors.surface, borderColor: colors.borderStrong }
          ]}
        >
          <View style={styles.modalHeader}>
            <Text style={typo.h2}>{title}</Text>
            <Pressable
              onPress={onClose}
              style={[
                styles.iconBtn,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.border }
              ]}
              hitSlop={8}
            >
              <X size={18} color={colors.text} />
            </Pressable>
          </View>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 28 }}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function CountryPickerModal({
  visible,
  selectedCode,
  onSelect,
  onClose
}: {
  visible: boolean;
  selectedCode: string;
  onSelect: (code: string) => void;
  onClose: () => void;
}) {
  const { colors, typo } = useTheme();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = COUNTRY_LIST.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q)
  );

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalBackdrop}
      >
        <View
          style={[
            styles.modalSheet,
            {
              height: "78%",
              maxHeight: "88%",
              paddingBottom: 18,
              backgroundColor: colors.surface,
              borderColor: colors.borderStrong
            }
          ]}
        >
          <View style={styles.modalHeader}>
            <Text style={typo.h2}>Select Country</Text>
            <Pressable
              onPress={handleClose}
              style={[
                styles.iconBtn,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.border }
              ]}
              hitSlop={8}
            >
              <X size={18} color={colors.text} />
            </Pressable>
          </View>
          <View
            style={[
              styles.inputBox,
              {
                marginBottom: 12,
                backgroundColor: colors.surfaceInput,
                borderColor: colors.borderStrong
              }
            ]}
          >
            <Search size={16} color={colors.textMuted} style={{ marginRight: 8 }} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search country or code (e.g. India, US)"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { color: colors.text }]}
              autoCorrect={false}
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery("")} hitSlop={8}>
                <X size={15} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>
          <FlatList
            data={filtered}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingBottom: 12 }}
            keyExtractor={(item) => item.code}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            ListEmptyComponent={
              <Text style={[styles.emptyDesc, { color: colors.textMuted, paddingVertical: 24 }]}>
                No matching countries
              </Text>
            }
            renderItem={({ item }) => {
              const active = item.code === selectedCode;
              return (
                <Pressable
                  onPress={() => {
                    setQuery("");
                    onSelect(item.code);
                    onClose();
                  }}
                  style={[
                    styles.countryRow,
                    active && { backgroundColor: colors.accentSoft }
                  ]}
                >
                  <Text style={[styles.countryName, { color: colors.text }]}>{item.name}</Text>
                  <View style={styles.countryRight}>
                    <Text style={[styles.countryCode, { color: colors.textMuted }]}>
                      {item.code}
                    </Text>
                    {active ? <Check size={16} color={colors.accentBright} /> : null}
                  </View>
                </Pressable>
              );
            }}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    gap: 12
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 10
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  headerSub: {
    fontSize: 12,
    marginTop: 2
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  badgeDot: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: "#D9531E",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2
  },
  badgeDotText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700"
  },
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.base,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 2
  },
  metricTile: {
    flex: 1,
    minWidth: "46%",
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: 14,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2
  },
  metricTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    flex: 1
  },
  metricValue: {
    fontSize: 21,
    fontWeight: "700",
    letterSpacing: -0.5,
    fontVariant: ["tabular-nums"]
  },
  metricHint: {
    marginTop: 4,
    fontSize: 11
  },
  pill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.xs
  },
  pillText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.2
  },
  chipsRow: {
    gap: 8,
    paddingVertical: 4
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADII.sm,
    borderWidth: 1
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600"
  },
  fieldWrap: {
    marginBottom: 14
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 6
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 46,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 14
  },
  inputBoxMulti: {
    minHeight: 96,
    alignItems: "flex-start",
    paddingVertical: 10
  },
  inputDisabled: {
    opacity: 0.65
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8
  },
  inputMulti: {
    minHeight: 74,
    textAlignVertical: "top"
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: "600"
  },
  toggleDesc: {
    fontSize: 12,
    marginTop: 2
  },
  emptyWrap: {
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    borderRadius: RADII.lg,
    borderWidth: 1
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center"
  },
  emptyDesc: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19
  },
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 32
  },
  loadingText: {
    fontSize: 13
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(10, 14, 22, 0.55)",
    justifyContent: "flex-end"
  },
  modalSheet: {
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    borderTopWidth: 1,
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.base,
    maxHeight: "90%"
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14
  },
  countryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: RADII.sm
  },
  countryName: {
    fontSize: 14,
    fontWeight: "500"
  },
  countryRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  countryCode: {
    fontSize: 12,
    fontWeight: "700"
  }
});
