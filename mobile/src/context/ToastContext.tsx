import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { AlertCircle, CheckCircle2, Info } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII } from "../theme/tokens";

type ToastType = "success" | "error" | "info";

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (message: string, type: ToastType = "info") => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast({ message, type });

      if (type === "success") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      } else if (type === "error") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      }

      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true
      }).start();

      timerRef.current = setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true
        }).start(() => setToast(null));
      }, 3200);
    },
    [opacity]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast ? (
        <Animated.View style={[styles.container, { opacity }]} pointerEvents="none">
          <View
            style={[
              styles.pill,
              {
                backgroundColor: colors.pillBarBg,
                borderColor:
                  toast.type === "error"
                    ? colors.danger
                    : toast.type === "success"
                      ? colors.emerald
                      : colors.pillBarBorder
              }
            ]}
          >
            {toast.type === "success" ? (
              <CheckCircle2 size={18} color="#22C55E" />
            ) : toast.type === "error" ? (
              <AlertCircle size={18} color="#FCA5A5" />
            ) : (
              <Info size={18} color="#2DD4BF" />
            )}
            <Text style={styles.text} numberOfLines={3}>
              {toast.message}
            </Text>
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 56,
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: "center"
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 10
  },
  text: {
    flex: 1,
    color: "#F8FAFC",
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18
  }
});
