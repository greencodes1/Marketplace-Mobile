import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface Props {
  initials: string;
  color: string;
  size?: number;
}

export function AvatarPlaceholder({ initials, color, size = 56 }: Props) {
  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
      ]}
    >
      <Text style={[styles.text, { fontSize: size * 0.35 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    color: "#FFFFFF",
    fontFamily: "Nunito_600SemiBold",
    letterSpacing: 1,
  },
});
