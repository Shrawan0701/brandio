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
  withDelay,
  withRepeat,
  withSequence,
  withTiming
} from "react-native-reanimated";
import { ArrowLeft, ChevronDown, Eye, EyeOff, Sparkles, UserPlus } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { RADII } from "../theme/tokens";
import TactileButton from "../components/TactileButton";
import { CountryPickerModal, FormField } from "../components/UIPrimitives";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getCountryName } from "../utils/format";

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
      { translateY: -6 + t.value * 12 },
      { rotate: `${rotate + (t.value - 0.5) * 1.4}deg` }
    ]
  }));

  return <Animated.View style={[styles.floaty, style, anim]}>{children}</Animated.View>;
}

export default function RegisterScreen({ navigation }: any) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { register } = useAuth();
  const { showToast } = useToast();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("IN");
  const [showPass, setShowPass] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    if (!username.trim() || !email.trim() || password.length < 8) {
      showToast("Enter username, valid email, and 8+ character password", "error");
      return;
    }
    setSubmitting(true);
    try {
      await register({
        username: username.trim(),
        email: email.trim(),
        password,
        country
      });
      showToast("Account created. Welcome to Brandio!", "success");
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || "Could not register", "error");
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
            <Pressable
              onPress={() => navigation.goBack()}
              style={styles.backPill}
              hitSlop={8}
            >
              <ArrowLeft size={15} color={ink} />
              <Text style={[styles.backPillText, { color: ink }]}>Sign in</Text>
            </Pressable>
          </View>

          <View style={styles.ticketArea}>
            <Floaty rotate={-5} delay={0} style={{ left: 4, top: 8 }}>
              <View style={[styles.ticket, { backgroundColor: "#FFFDF8" }]}>
                <Text style={styles.tMeta}>PUBLIC MEDIA KIT</Text>
                <Text style={styles.tTitle}>brandio.space/you</Text>
                <Text style={styles.tSub}>Verified metrics & direct brand briefs</Text>
              </View>
            </Floaty>

            <Floaty rotate={5} delay={650} style={{ right: 2, top: 88 }}>
              <View style={[styles.ticket, { backgroundColor: ink }]}>
                <View style={styles.row}>
                  <Sparkles size={13} color={colors.highlight} />
                  <Text style={[styles.tMeta, { color: colors.highlight }]}>RATE ENGINE</Text>
                </View>
                <Text style={[styles.tTitle, { color: "#FFFDF8" }]}>$2,400 Target Quote</Text>
                <Text style={[styles.tSub, { color: "#C5BEB0" }]}>Contracts, ROI & payouts synced</Text>
              </View>
            </Floaty>
          </View>
        </View>

        <View style={styles.formWrap}>
          <Text style={[styles.headline, { color: colors.text }]}>Create your creator studio.</Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>
            Deals, contracts, deliverables, and your media kit ready in under a minute.
          </Text>

          <View style={{ height: 20 }} />

          <FormField
            label="Creator Username"
            value={username}
            onChangeText={setUsername}
            placeholder="yourhandle"
            autoCapitalize="none"
          />
          <FormField
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@gmail.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <FormField
            label="Password (8+ chars)"
            value={password}
            onChangeText={setPassword}
            placeholder="Create a strong password"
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

          <Text style={[styles.countryLabel, { color: colors.textSecondary }]}>
            Country
          </Text>
          <Pressable
            onPress={() => setPickerOpen(true)}
            style={[
              styles.countryTrigger,
              { backgroundColor: colors.surfaceInput, borderColor: colors.borderStrong }
            ]}
          >
            <Text style={[styles.countryText, { color: colors.text }]}>
              {getCountryName(country)}
            </Text>
            <ChevronDown size={17} color={colors.textSecondary} />
          </Pressable>

          <TactileButton
            title="Create account"
            variant="primary"
            onPress={handleRegister}
            loading={submitting}
            icon={<UserPlus size={17} color={colors.primaryText} />}
          />

          <View style={styles.newRow}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Already have an account?</Text>
            <Pressable onPress={() => navigation.navigate("Login")} hitSlop={8}>
              <Text style={[styles.newLink, { color: colors.text }]}>Sign in</Text>
            </Pressable>
          </View>

          <CountryPickerModal
            visible={pickerOpen}
            selectedCode={country}
            onSelect={setCountry}
            onClose={() => setPickerOpen(false)}
          />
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
    paddingBottom: 22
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
  ticketArea: { height: 192, marginTop: 14 },
  floaty: { position: "absolute" },
  ticket: {
    width: 228,
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 13,
    shadowColor: "#17130D",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 7
  },
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
  tMeta: { fontSize: 10, fontWeight: "800", letterSpacing: 1.1, color: "#5C5546" },
  tTitle: { fontSize: 16, fontWeight: "800", letterSpacing: -0.4, color: "#17130D", marginTop: 5 },
  tSub: { fontSize: 12, color: "#5C5546", marginTop: 3 },
  formWrap: { paddingHorizontal: 20, paddingTop: 24 },
  headline: { fontSize: 30, fontWeight: "800", letterSpacing: -1.2, lineHeight: 34 },
  sub: { fontSize: 14, lineHeight: 20, marginTop: 7 },
  countryLabel: { fontSize: 12, fontWeight: "600", marginBottom: 6 },
  countryTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: RADII.md,
    borderWidth: 1,
    marginBottom: 20
  },
  countryText: { fontSize: 14, fontWeight: "500" },
  newRow: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 18 },
  newLink: { fontSize: 14, fontWeight: "800", textDecorationLine: "underline" }
});
