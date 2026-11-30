import React from "react";
import { StyleSheet, View } from "react-native";

export interface FlowSegment {
  value: number;
  color: string;
}

// Single proportional bar showing where the creator's money sits right now.
export default function MoneyFlowBar({
  segments,
  trackColor,
  height = 14
}: {
  segments: FlowSegment[];
  trackColor: string;
  height?: number;
}) {
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0);
  const visible = segments.filter((s) => s.value > 0);

  return (
    <View
      style={[
        styles.track,
        { height, borderRadius: height / 2, backgroundColor: trackColor }
      ]}
    >
      {total > 0
        ? visible.map((s, idx) => (
            <View
              key={idx}
              style={{
                flex: s.value,
                backgroundColor: s.color,
                marginLeft: idx === 0 ? 0 : 2
              }}
            />
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: "row", overflow: "hidden", width: "100%" }
});
