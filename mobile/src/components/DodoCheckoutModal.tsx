import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import type { WebViewNavigation } from "react-native-webview";
import { CheckCircle2, Lock, ShieldCheck, X } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useTheme } from "../context/ThemeContext";
import { RADII } from "../theme/tokens";
import { confirmDodoPayment, fetchMe, getDodoSessionStatus } from "../lib/api";

interface DodoCheckoutModalProps {
  visible: boolean;
  checkoutUrl: string | null;
  sessionId: string | null;
  planType: string | null;
  returnUrl?: string | null;
  onClose: () => void;
  onSuccess: (updatedUser: any) => void;
  onError: (message: string) => void;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function DodoCheckoutModal({
  visible,
  checkoutUrl,
  sessionId,
  planType,
  returnUrl,
  onClose,
  onSuccess,
  onError
}: DodoCheckoutModalProps) {
  const { colors } = useTheme();
  const [webLoading, setWebLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const handledRef = useRef(false);

  const verifyAndFinish = async (paymentId?: string | null) => {
    if (handledRef.current || !sessionId) return;
    handledRef.current = true;
    setVerifying(true);

    try {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const res = paymentId
          ? await confirmDodoPayment({
              planType: planType || undefined,
              sessionId,
              paymentId
            })
          : await getDodoSessionStatus(sessionId, planType || undefined);

        if (res?.status === "succeeded" || res?.activated || res?.user?.plan === "pro") {
          const user = res?.user || (await fetchMe());
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          setVerifying(false);
          onSuccess(user);
          return;
        }
        if (res?.status === "failed" || res?.status === "cancelled") {
          throw new Error("Payment was cancelled or failed. No plan change was made.");
        }
        await wait(1200);
      }

      throw new Error("Payment is still confirming. Pull down on Billing in a moment to refresh.");
    } catch (err: any) {
      setVerifying(false);
      handledRef.current = false;
      onError(err?.response?.data?.message || err?.message || "Could not verify checkout");
    }
  };

  const inspectUrl = (url: string): boolean => {
    if (!url) return true;
    const isReturn =
      url.includes("dodo_mobile_return=1") ||
      url.includes("dodo_return=1") ||
      (returnUrl ? url.startsWith(returnUrl.split("?")[0]) : false);

    if (!isReturn) return true;

    let paymentId: string | null = null;
    let statusParam = "";
    try {
      const parsed = new URL(url);
      paymentId = parsed.searchParams.get("payment_id") || parsed.searchParams.get("paymentId");
      statusParam = (parsed.searchParams.get("status") || "").toLowerCase();
    } catch {
      // ignore URL parse error
    }

    if (statusParam === "failed" || statusParam === "cancelled") {
      onClose();
      onError("Checkout cancelled. No plan change was made.");
      return false;
    }

    verifyAndFinish(paymentId);
    return false;
  };

  const handleClose = async () => {
    if (verifying) return;
    if (sessionId && !handledRef.current) {
      try {
        const check = await getDodoSessionStatus(sessionId, planType || undefined);
        if (check?.status === "succeeded" || check?.activated) {
          const user = check?.user || (await fetchMe());
          onSuccess(user);
          return;
        }
      } catch {
        // ignore check failure on cancel
      }
    }
    handledRef.current = false;
    onClose();
  };

  if (!visible || !checkoutUrl) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]} edges={["top", "bottom"]}>
        <View style={[styles.topbar, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
          <View style={[styles.securityPill, { backgroundColor: colors.emeraldSoft }]}>
            <Lock size={14} color={colors.emeraldBright} />
            <Text style={[styles.securityText, { color: colors.emeraldBright }]}>In-App Secure Checkout</Text>
          </View>
          <Pressable
            onPress={handleClose}
            style={[styles.closeBtn, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}
            hitSlop={8}
          >
            <X size={18} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.webviewWrap}>
          <WebView
            source={{ uri: checkoutUrl }}
            onLoadStart={() => setWebLoading(true)}
            onLoadEnd={() => setWebLoading(false)}
            onNavigationStateChange={(nav: WebViewNavigation): void => {
              inspectUrl(nav.url);
            }}
            onShouldStartLoadWithRequest={(req: any): boolean => inspectUrl(req.url)}
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState
            style={styles.webview}
          />

          {(webLoading || verifying) && (
            <View style={[styles.overlay, { backgroundColor: colors.surfaceGlass }]}>
              <ActivityIndicator size="large" color={colors.accent} />
              <Text style={[styles.overlayTitle, { color: colors.text }]}>
                {verifying ? "Activating Brandio Pro..." : "Loading Secure Checkout..."}
              </Text>
              <Text style={[styles.overlaySub, { color: colors.textSecondary }]}>
                {verifying
                  ? "Confirming payment directly with Brandio servers"
                  : "Encrypted checkout stays inside Brandio"}
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.footerBar, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
          <View style={styles.footerLeft}>
            <ShieldCheck size={15} color={colors.textSecondary} />
            <Text style={[styles.footerNote, { color: colors.textSecondary }]}>Encrypted Brandio Billing</Text>
          </View>
          <Pressable
            onPress={() => verifyAndFinish(null)}
            style={[styles.verifyBtn, { backgroundColor: colors.surfaceMuted, borderColor: colors.borderStrong }]}
            disabled={verifying}
          >
            <CheckCircle2 size={14} color={colors.emeraldBright} />
            <Text style={[styles.verifyText, { color: colors.text }]}>Verify Payment</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1
  },
  securityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill
  },
  securityText: { fontSize: 12, fontWeight: "700" },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  webviewWrap: { flex: 1, position: "relative", backgroundColor: "#FFFFFF" },
  webview: { flex: 1 },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 10
  },
  overlayTitle: { fontSize: 17, fontWeight: "700", marginTop: 6 },
  overlaySub: { fontSize: 13, textAlign: "center" },
  footerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1
  },
  footerLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
  footerNote: { fontSize: 12 },
  verifyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1
  },
  verifyText: { fontSize: 12, fontWeight: "600" }
});
