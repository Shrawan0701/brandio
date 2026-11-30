import React, { useState } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useTheme } from "../context/ThemeContext";
import { RADII } from "../theme/tokens";

interface Tilt3DCardProps {
  children: React.ReactNode;
  backContent?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  gradientColors?: readonly [string, string, ...string[]];
  enableFlip?: boolean;
  maxTilt?: number;
}

const SPRING_CFG = { damping: 16, stiffness: 170, mass: 0.7 };

export default function Tilt3DCard({
  children,
  backContent,
  style,
  gradientColors,
  enableFlip = false,
  maxTilt = 9
}: Tilt3DCardProps) {
  const { colors, isDark } = useTheme();
  const rotateX = useSharedValue(0);
  const rotateY = useSharedValue(0);
  const sheenX = useSharedValue(0.5);
  const sheenY = useSharedValue(0.5);
  const scale = useSharedValue(1);
  const flipProgress = useSharedValue(0);
  const [flipped, setFlipped] = useState(false);

  const widthSV = useSharedValue(320);
  const heightSV = useSharedValue(180);

  const defaultFront: readonly [string, string, ...string[]] = isDark
    ? ["#1A1F29", "#131720", "#0E1117"]
    : ["#FFFFFF", "#F8FAFC", "#EFF3F8"];

  const defaultBack: readonly [string, string, ...string[]] = isDark
    ? ["#141922", "#10131A", "#0A0C10"]
    : ["#F8FAFC", "#EEF2F7", "#E6ECF4"];

  const triggerHaptic = () => {
    Haptics.selectionAsync().catch(() => {});
  };

  const toggleFlip = () => {
    if (!enableFlip || !backContent) return;
    const next = !flipped;
    setFlipped(next);
    flipProgress.value = withSpring(next ? 180 : 0, { damping: 15, stiffness: 130 });
    triggerHaptic();
  };

  const panGesture = Gesture.Pan()
    .minDistance(4)
    .onBegin(() => {
      scale.value = withSpring(0.985, SPRING_CFG);
    })
    .onUpdate((e) => {
      const w = Math.max(widthSV.value, 1);
      const h = Math.max(heightSV.value, 1);
      const nx = Math.max(-1, Math.min(1, (e.x - w / 2) / (w / 2)));
      const ny = Math.max(-1, Math.min(1, (e.y - h / 2) / (h / 2)));
      rotateY.value = nx * maxTilt;
      rotateX.value = -ny * maxTilt;
      sheenX.value = (nx + 1) / 2;
      sheenY.value = (ny + 1) / 2;
    })
    .onFinalize(() => {
      rotateX.value = withSpring(0, SPRING_CFG);
      rotateY.value = withSpring(0, SPRING_CFG);
      sheenX.value = withSpring(0.5, SPRING_CFG);
      sheenY.value = withSpring(0.5, SPRING_CFG);
      scale.value = withSpring(1, SPRING_CFG);
    });

  const tapGesture = Gesture.Tap()
    .enabled(Boolean(enableFlip && backContent))
    .onEnd(() => {
      runOnJS(toggleFlip)();
    });

  const composed = Gesture.Simultaneous(panGesture, tapGesture);

  const frontStyle = useAnimatedStyle(() => {
    const rotY = rotateY.value + flipProgress.value;
    return {
      transform: [
        { perspective: 950 },
        { scale: scale.value },
        { rotateX: `${rotateX.value}deg` },
        { rotateY: `${rotY}deg` }
      ],
      opacity: interpolate(flipProgress.value, [80, 100], [1, 0], Extrapolation.CLAMP)
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotY = rotateY.value + flipProgress.value + 180;
    return {
      transform: [
        { perspective: 950 },
        { scale: scale.value },
        { rotateX: `${rotateX.value}deg` },
        { rotateY: `${rotY}deg` }
      ],
      opacity: interpolate(flipProgress.value, [80, 100], [0, 1], Extrapolation.CLAMP)
    };
  });

  const sheenStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(sheenX.value, [0, 1], [-45, 45]) },
      { translateY: interpolate(sheenY.value, [0, 1], [-28, 28]) }
    ],
    opacity: interpolate(
      Math.abs(rotateX.value) + Math.abs(rotateY.value),
      [0, maxTilt],
      [0.14, 0.36],
      Extrapolation.CLAMP
    )
  }));

  return (
    <GestureDetector gesture={composed}>
      <View
        style={[styles.wrapper, style]}
        onLayout={(e) => {
          widthSV.value = e.nativeEvent.layout.width;
          heightSV.value = e.nativeEvent.layout.height;
        }}
      >
        <Animated.View
          style={[
            styles.face,
            { shadowOpacity: isDark ? 0.4 : 0.1 },
            frontStyle
          ]}
          pointerEvents={flipped ? "none" : "auto"}
        >
          <LinearGradient
            colors={gradientColors || defaultFront}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardSurface}
          >
            <Animated.View pointerEvents="none" style={[styles.sheenBlob, sheenStyle]}>
              <LinearGradient
                colors={
                  isDark
                    ? ["rgba(255,255,255,0.22)", "rgba(15,118,110,0.10)", "transparent"]
                    : ["rgba(255,255,255,0.9)", "rgba(15,118,110,0.08)", "transparent"]
                }
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
            <View
              style={[styles.innerBorder, { borderColor: colors.borderStrong }]}
              pointerEvents="none"
            />
            {children}
          </LinearGradient>
        </Animated.View>

        {backContent ? (
          <Animated.View
            style={[
              styles.face,
              styles.backFace,
              { shadowOpacity: isDark ? 0.4 : 0.1 },
              backStyle
            ]}
            pointerEvents={flipped ? "auto" : "none"}
          >
            <LinearGradient
              colors={defaultBack}
              start={{ x: 1, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.cardSurface}
            >
              <View
                style={[styles.innerBorder, { borderColor: colors.borderStrong }]}
                pointerEvents="none"
              />
              {backContent}
            </LinearGradient>
          </Animated.View>
        ) : null}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    minHeight: 165
  },
  face: {
    backfaceVisibility: "hidden",
    borderRadius: RADII.lg,
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 20,
    elevation: 8
  },
  backFace: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  },
  cardSurface: {
    padding: 20,
    borderRadius: RADII.lg,
    minHeight: 165,
    position: "relative",
    overflow: "hidden"
  },
  innerBorder: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: RADII.lg,
    borderWidth: 1
  },
  sheenBlob: {
    position: "absolute",
    top: -60,
    right: -40,
    width: 240,
    height: 240,
    borderRadius: 120
  }
});
