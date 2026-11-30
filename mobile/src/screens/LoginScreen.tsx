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
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  Easing
} from "react-native-reanimated";
import { ArrowRight, CheckCircle2, Eye, EyeOff } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import TactileButton from "../components/TactileButton";
import { FormField } from "../components/UIPrimitives";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function Floaty({
  children,
  delay = 0,
  rotate = 0,
  style
}: {
  children: React.ReactNode;
  delay?: number;
  rotate?: number;
  style?: any;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 2600, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        false
      )
    );
  }, [delay, t]);
  const anim = useAnimatedStyle(() => ({
    transform: [
      { translateY: -7 + t.value * 14 },
      { rotate: `${rotate + (t.value - 0.5) * 1.6}deg` }
    ]
  }));
  return <Animated.View style={[styles.floaty, style, anim]}>{children}</Animated.View>;
}

export default function LoginScreen({ navigation }: any) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      showToast("Enter your email and password", "error");
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      showToast("Welcome back to Brandio", "success");
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || "Invalid credentials", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const ink = "#17130D";

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 36 }}
      >
        {/* Stage: lime panel with floating deal tickets */}
        <View style={[styles.stage, { backgroundColor: colors.highlight, paddingTop: insets.top + 8 }]}>
          <View style={styles.stageTop}>
            <View style={styles.brandRow}>
              <Image source={require("../../assets/brandio-logo.png")} style={styles.logo} resizeMode="contain" />
              <Text style={[styles.word, { color: ink }]}>Brandio</Text>
            </View>
          </View>

          <View style={styles.ticketArea}>
            {/* Back ticket: paid brand deal */}
            <Floaty rotate={-7} delay={0} style={{ left: 6, top: 6 }}>
              <View style={[styles.ticket, { backgroundColor: "#FFFDF8" }]}>
                <Text style={styles.tMeta}>NIKE  /  2 REELS</Text>
                <Text style={styles.tAmount}>$1500</Text>
                <View style={styles.stamp}>
                  <Text style={styles.stampText}>PAID</Text>
                </View>
              </View>
            </Floaty>

            {/* Mid ticket: contract */}
            <Floaty rotate={5} delay={500} style={{ right: 0, top: 70 }}>
              <View style={[styles.ticket, { backgroundColor: ink }]}>
                <View style={styles.row}>
                  <CheckCircle2 size={16} color="#D4F24A" />
                  <Text style={[styles.tMeta, { color: "#D4F24A" }]}>CONTRACT SIGNED</Text>
                </View>
                <Text style={[styles.tTitle, { color: "#FFFDF8" }]}>Notion agreement</Text>
                <Text style={[styles.tSub, { color: "#A39B86" }]}>Usage rights: 90 days paid</Text>
              </View>
            </Floaty>

            {/* Front ticket: deliverable due */}
            <Floaty rotate={-2} delay={900} style={{ left: 22, top: 142 }}>
              <View style={[styles.ticket, { backgroundColor: "#FFFFFF" }]}>
                <Text style={styles.tMeta}>DELIVERABLE  /  DUE FRIDAY</Text>
                <Text style={styles.tTitle}>Unboxing reel, 60s</Text>
                <View style={styles.progressTrack}>
                  <View style={styles.progressFill} />
                </View>
                <Text style={styles.tSub}>Draft submitted, awaiting approval</Text>
              </View>
            </Floaty>
          </View>
        </View>

        {/* Sign in */}
        <View style={styles.formWrap}>
          <Text style={[styles.headline, { color: colors.text }]}>
            Get paid for the work you already do.
          </Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>
            Deals, deliverables, contracts and cashflow, in one place built for creators.
          </Text>

          <View style={{ height: 18 }} />

          <FormField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@gmail.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <FormField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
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

          <Pressable
            onPress={() => navigation.navigate("ForgotPassword")}
            style={{ alignSelf: "flex-end", marginBottom: 16 }}
            hitSlop={8}
          >
            <Text style={[styles.forgot, { color: colors.accentBright }]}>Forgot password?</Text>
          </Pressable>

          <TactileButton
            title="Sign in"
            variant="primary"
            onPress={handleLogin}
            loading={submitting}
            icon={<ArrowRight size={17} color={colors.primaryText} />}
          />

          <View style={styles.newRow}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>New to Brandio?</Text>
            <Pressable onPress={() => navigation.navigate("Register")} hitSlop={8}>
              <Text style={[styles.newLink, { color: colors.text }]}>Create an account</Text>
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
    paddingBottom: 26
  },
  stageTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 30, height: 30, borderRadius: 9 },
  word: { fontSize: 20, fontWeight: "800", letterSpacing: -0.6 },
  themeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(23,19,13,0.10)",
    alignItems: "center",
    justifyContent: "center"
  },
  ticketArea: { height: 258, marginTop: 14 },
  floaty: { position: "absolute" },
  ticket: {
    width: 232,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: "#17130D",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8
  },
  row: { flexDirection: "row", alignItems: "center", gap: 7 },
  tMeta: { fontSize: 10, fontWeight: "800", letterSpacing: 1.1, color: "#5C5546" },
  tAmount: { fontSize: 32, fontWeight: "800", letterSpacing: -1.2, color: "#17130D", marginTop: 6, fontVariant: ["tabular-nums"] },
  tTitle: { fontSize: 17, fontWeight: "800", letterSpacing: -0.4, color: "#17130D", marginTop: 6 },
  tSub: { fontSize: 12, color: "#5C5546", marginTop: 4 },
  stamp: {
    position: "absolute",
    right: 14,
    bottom: 14,
    borderWidth: 2,
    borderColor: "#1F9D55",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    transform: [{ rotate: "-9deg" }]
  },
  stampText: { color: "#1F9D55", fontSize: 14, fontWeight: "900", letterSpacing: 1.6 },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: "#E3DAC6", marginTop: 10, overflow: "hidden" },
  progressFill: { width: "72%", height: 6, borderRadius: 3, backgroundColor: "#0F3D2E" },
  formWrap: { paddingHorizontal: 20, paddingTop: 26 },
  headline: { fontSize: 31, fontWeight: "800", letterSpacing: -1.3, lineHeight: 35 },
  sub: { fontSize: 14, lineHeight: 20, marginTop: 8 },
  forgot: { fontSize: 13, fontWeight: "700" },
  newRow: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 20 },
  newLink: { fontSize: 14, fontWeight: "800", textDecorationLine: "underline" }
});
