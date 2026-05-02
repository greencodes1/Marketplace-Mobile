import React from "react";
import { StyleSheet, Text, View } from "react-native";

type Intent = "marriage" | "long-term" | "dating" | "friendship";

interface Props {
  intent: Intent;
}

const LABELS: Record<Intent, string> = {
  marriage: "Marriage",
  "long-term": "Long-term",
  dating: "Dating",
  friendship: "Friendship",
};

const COLORS: Record<Intent, { bg: string; text: string }> = {
  marriage: { bg: "#FDEEF1", text: "#C4526A" },
  "long-term": { bg: "#EBF4F0", text: "#276749" },
  dating: { bg: "#EBF0FF", text: "#3355CC" },
  friendship: { bg: "#FFF3F6", text: "#A0486A" },
};

export function IntentBadge({ intent }: Props) {
  const { bg, text } = COLORS[intent];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: text }]}>{LABELS[intent]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  label: {
    fontSize: 12,
    fontFamily: "Nunito_600SemiBold",
  },
});
