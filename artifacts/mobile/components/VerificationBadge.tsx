import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

type Level = "basic" | "selfie" | "id";

interface Props {
  level: Level;
  compact?: boolean;
}

const LABELS: Record<Level, string> = {
  basic: "Phone Verified",
  selfie: "Selfie Verified",
  id: "ID Verified",
};

const ICONS: Record<Level, keyof typeof Feather.glyphMap> = {
  basic: "phone",
  selfie: "camera",
  id: "shield",
};

export function VerificationBadge({ level, compact = false }: Props) {
  const colors = useColors();

  const bgColor =
    level === "id"
      ? "#1A4A8A"
      : level === "selfie"
        ? "#2D6A4F"
        : colors.muted;
  const textColor =
    level === "id" || level === "selfie" ? "#FFFFFF" : colors.mutedForeground;

  if (compact) {
    return (
      <View style={[styles.compact, { backgroundColor: bgColor }]}>
        <Feather name={ICONS[level]} size={10} color={textColor} />
      </View>
    );
  }

  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Feather name={ICONS[level]} size={11} color={textColor} />
      <Text style={[styles.label, { color: textColor }]}>
        {LABELS[level]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  label: {
    fontSize: 11,
    fontFamily: "Nunito_600SemiBold",
  },
  compact: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
