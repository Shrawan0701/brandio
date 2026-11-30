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
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming
} from "react-native-reanimated";
import { ArrowLeft, Mail, ShieldCheck } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { FormField } from "../components/UIPrimitives";
import TactileButton from "../components/TactileButton";
import { requestPasswordReset } from "../lib/api";
import { useToast } from "../context/ToastContext";

export default function ForgotPasswordScreen({ navigation }: any) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const floatVal = useSharedValue(0);
  useEffect(() => {
    floatVal.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 2400, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
  }, [floatVal]);

  const cardAnim = useAnimatedStyle(() => ({
    transform: [
      { translateY: -5 + floatVal.value * 10 },
      { rotate: `${-3 + floatVal.value * 2}deg` }
    ]
  }));

  const sendOtp = async () => {
    if (!email.trim()) {
      showToast("Enter your account email", "error");
      return;
    }
    setLoading(true);
    try {
      await requestPasswordReset(email.trim());
      showToast("Verification code sent to your email", "success");
      navigation.navigate("ResetPassword", { email: email.trim() });
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not send code", "error");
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
        contentContainerStyle={{ paddingBottom: 40 }}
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

          <View style={styles.ticketCenter}>
            <Animated.View style={[styles.ticket, { backgroundColor: ink }, cardAnim]}>
              <View style={styles.row}>
                <ShieldCheck size={14} color={colors.highlight} />
                <Text style={[styles.tMeta, { color: colors.highlight }]}>ACCOUNT RECOVERY</Text>
              </View>
              <Text style={styles.tCode}>6-Digit Email OTP</Text>
              <Text style={styles.tSub}>Valid for 10 minutes · Encrypted reset</Text>
            </Animated.View>
          </View>
        </View>

        <View style={styles.formWrap}>
          <Text style={[styles.headline, { color: colors.text }]}>Forgot your password?</Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>
            Enter your account email and we will send a 6-digit verification code right away.
          </Text>

          <View style={{ height: 22 }} />

          <FormField
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@gmail.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TactileButton
            title="Send verification code"
            variant="primary"
            onPress={sendOtp}
            loading={loading}
            icon={<Mail size={16} color={colors.primaryText} />}
          />

          <View style={styles.newRow}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Remembered it?</Text>
            <Pressable onPress={() => navigation.navigate("Login")} hitSlop={8}>
              <Text style={[styles.newLink, { color: colors.text }]}>Back to sign in</Text>
            </Pressable>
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
    paddingBottom: 28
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
  ticketCenter: { alignItems: "center", marginTop: 24, marginBottom: 8 },
  ticket: {
    width: "90%",
    maxWidth: 290,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 16,
    shadowColor: "#17130D",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8
  },
  row: { flexDirection: "row", alignItems: "center", gap: 7 },
  tMeta: { fontSize: 10, fontWeight: "800", letterSpacing: 1.1 },
  tCode: { fontSize: 22, fontWeight: "800", letterSpacing: -0.6, color: "#FFFDF8", marginTop: 8 },
  tSub: { fontSize: 12, color: "#C5BEB0", marginTop: 4 },
  formWrap: { paddingHorizontal: 20, paddingTop: 26 },
  headline: { fontSize: 30, fontWeight: "800", letterSpacing: -1.2, lineHeight: 34 },
  sub: { fontSize: 14, lineHeight: 20, marginTop: 8 },
  newRow: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 20 },
  newLink: { fontSize: 14, fontWeight: "800", textDecorationLine: "underline" }
});
