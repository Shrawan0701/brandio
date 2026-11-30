import React, { useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, Eye, EyeOff, KeyRound, RotateCw } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { FormField } from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import { requestPasswordReset, resetPasswordWithOtp } from "../lib/api";
import { useToast } from "../context/ToastContext";

export default function ResetPasswordScreen({ navigation, route }: any) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const [email, setEmail] = useState(route?.params?.email || "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const resendOtp = async () => {
    if (secondsLeft > 0 || resending) return;
    if (!email.trim()) {
      showToast("Enter your account email first", "error");
      return;
    }
    setResending(true);
    try {
      await requestPasswordReset(email.trim());
      setSecondsLeft(30);
      showToast("A new verification code has been sent to your email", "success");
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not resend OTP", "error");
    } finally {
      setResending(false);
    }
  };

  const submit = async () => {
    const cleanOtp = otp.replace(/\D/g, "").slice(0, 6);
    if (!email.trim() || cleanOtp.length !== 6 || newPassword.length < 8) {
      showToast("Enter email, 6-digit OTP, and 8+ character password", "error");
      return;
    }
    setLoading(true);
    try {
      await resetPasswordWithOtp({
        email: email.trim(),
        otp: cleanOtp,
        newPassword
      });
      showToast("Password updated. Sign in with your new password.", "success");
      navigation.navigate("Login");
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Invalid or expired OTP", "error");
    } finally {
      setLoading(false);
    }
  };

  const ink = "#17130D";

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: 42 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.stage, { backgroundColor: colors.highlight, paddingTop: insets.top + 8 }]}>
          <View style={styles.stageTop}>
            <View style={styles.brandRow}>
              <Image
                source={require("../../assets/brandio-logo.png")}
                style={styles.logo}
                resizeMode="contain"
              />
              <Text style={[styles.word, { color: ink }]}>Brandio</Text>
            </View>
            <Pressable onPress={() => navigation.goBack()} style={styles.backPill} hitSlop={8}>
              <ArrowLeft size={15} color={ink} />
              <Text style={[styles.backPillText, { color: ink }]}>Back</Text>
            </Pressable>
          </View>

          <View style={[styles.banner, { backgroundColor: ink }]}>
            <Text style={[styles.tMeta, { color: colors.highlight }]}>VERIFY & RESET</Text>
            <Text style={styles.tTitle}>Check your inbox</Text>
            <Text style={styles.tSub}>
              {email ? `Code sent to ${email}` : "Enter the 6-digit verification code from your email"}
            </Text>
          </View>
        </View>

        <View style={styles.formWrap}>
          <Text style={[styles.headline, { color: colors.text }]}>Set a new password.</Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>
            Enter the 6-digit code and choose a strong password (8+ characters).
          </Text>

          <View style={{ height: 20 }} />

          <FormField
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@gmail.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <FormField
            label="6-Digit OTP"
            value={otp}
            onChangeText={(val) => setOtp(val.replace(/\D/g, "").slice(0, 6))}
            placeholder="123456"
            keyboardType="number-pad"
          />
          <FormField
            label="New Password (8+ chars)"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Create a new password"
            secureTextEntry={!showPass}
            autoCapitalize="none"
            rightElement={
              <Pressable onPress={() => setShowPass((v) => !v)} hitSlop={8}>
                {showPass ? (
                  <EyeOff size={18} color={colors.textSecondary} />
                ) : (
                  <Eye size={18} color={colors.textSecondary} />
                )}
              </Pressable>
            }
          />

          <TactileButton
            title="Update password"
            variant="primary"
            onPress={submit}
            loading={loading}
            icon={<KeyRound size={16} color={colors.primaryText} />}
          />

          <View style={styles.resendWrap}>
            {secondsLeft > 0 ? (
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                Resend code in {secondsLeft}s
              </Text>
            ) : (
              <Pressable onPress={resendOtp} disabled={resending} style={styles.resendBtn} hitSlop={8}>
                <RotateCw size={14} color={colors.accentBright} />
                <Text style={[styles.resendText, { color: colors.accentBright }]}>
                  {resending ? "Sending..." : "Resend verification code"}
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  stage: {
    borderBottomLeftRadius: 38,
    borderBottomRightRadius: 38,
    paddingHorizontal: 20,
    paddingBottom: 24
  },
  stageTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 30, height: 30, borderRadius: 9 },
  word: { fontSize: 20, fontWeight: "800", letterSpacing: -0.6 },
  backPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "rgba(23,19,13,0.10)"
  },
  backPillText: { fontSize: 12, fontWeight: "700" },
  banner: {
    marginTop: 18,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 15
  },
  tMeta: { fontSize: 10, fontWeight: "800", letterSpacing: 1.1 },
  tTitle: { fontSize: 20, fontWeight: "800", color: "#FFFDF8", marginTop: 5 },
  tSub: { fontSize: 12, color: "#C5BEB0", marginTop: 3 },
  formWrap: { paddingHorizontal: 20, paddingTop: 24 },
  headline: { fontSize: 30, fontWeight: "800", letterSpacing: -1.2, lineHeight: 34 },
  sub: { fontSize: 14, lineHeight: 20, marginTop: 7 },
  resendWrap: { alignItems: "center", marginTop: 18 },
  resendBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  resendText: { fontSize: 13, fontWeight: "700" }
});
