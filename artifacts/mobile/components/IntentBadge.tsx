import React from "react";
import { StyleSheet, Text, View, useColorScheme } from "react-native";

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

const LIGHT: Record<Intent, { bg: string; text: string }> = {
  marriage:    { bg: "#FDEEF1", text: "#A8364F" },
  "long-term": { bg: "#EBF4F0", text: "#1E6644" },
  dating:      { bg: "#EBF0FF", text: "#2D4CC0" },
  friendship:  { bg: "#FFF3EB", text: "#A0520A" },
};

const DARK: Record<Intent, { bg: string; text: string }> = {
  marriage:    { bg: "rgba(196,82,106,0.18)", text: "#E8899E" },
  "long-term": { bg: "rgba(39,103,73,0.20)",  text: "#5DC48A" },
  dating:      { bg: "rgba(51,85,204,0.18)",  text: "#899DE8" },
  friendship:  { bg: "rgba(180,100,30,0.18)", text: "#D4924A" },
};

export function IntentBadge({ intent }: Props) {
  const scheme = useColorScheme();
  const { bg, text } = scheme === "dark" ? DARK[intent] : LIGHT[intent];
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
