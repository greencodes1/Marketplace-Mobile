import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IntentBadge } from "@/components/IntentBadge";
import { VerificationBadge } from "@/components/VerificationBadge";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const TIER_COLORS: Record<string, string> = {
  free: "#9B7B68",
  basic: "#2B6CB0",
  plus: "#6B46C1",
  premium: "#C4562F",
};

const TIER_LABELS: Record<string, string> = {
  free: "Free",
  basic: "Basic — $10/mo",
  plus: "Plus — $25/mo",
  premium: "Premium — $50/mo",
};

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, resetApp } = useApp();

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 84);

  const initials = user.name
    ? user.name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : "ME";

  function handleReset() {
    Alert.alert(
      "Reset profile",
      "This will clear all your data and restart onboarding.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await resetApp();
            router.replace("/");
          },
        },
      ]
    );
  }

  const STATS = [
    { label: "Credits", value: user.credits, icon: "zap" },
    { label: "Requests sent", value: 4, icon: "send" },
    { label: "Matches", value: 1, icon: "heart" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 16,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>
          Profile
        </Text>
        <Pressable
          onPress={() => router.push("/subscription")}
          style={[styles.upgradeBtn, { backgroundColor: colors.primary }]}
        >
          <Feather name="zap" size={12} color={colors.primaryForeground} />
          <Text style={[styles.upgradeBtnText, { color: colors.primaryForeground }]}>
            Get Credits
          </Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottomPad, paddingTop: 24 },
        ]}
      >
        <View style={styles.profileSection}>
          <View
            style={[styles.bigAvatar, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.bigAvatarText}>{initials}</Text>
          </View>
          <Text style={[styles.userName, { color: colors.foreground }]}>
            {user.name || "Your name"}
            {user.age ? `, ${user.age}` : ""}
          </Text>
          <Text style={[styles.userLocation, { color: colors.mutedForeground }]}>
            {user.location && user.country
              ? `${user.location}, ${user.country}`
              : "Add your location"}
          </Text>
          {user.occupation ? (
            <Text style={[styles.occupation, { color: colors.mutedForeground }]}>
              {user.occupation}
            </Text>
          ) : null}

          <View style={styles.badges}>
            {user.intent && <IntentBadge intent={user.intent} />}
            <VerificationBadge level={user.verificationLevel} />
          </View>
        </View>

        <View style={styles.statsRow}>
          {STATS.map((stat) => (
            <View
              key={stat.label}
              style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Feather
                name={stat.icon as keyof typeof Feather.glyphMap}
                size={16}
                color={colors.primary}
              />
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {stat.value}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        {user.bio ? (
          <View style={[styles.bioSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
              BIO
            </Text>
            <Text style={[styles.bioText, { color: colors.foreground }]}>
              {user.bio}
            </Text>
          </View>
        ) : null}

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
            SUBSCRIPTION
          </Text>
          <View style={styles.tierRow}>
            <View
              style={[
                styles.tierDot,
                { backgroundColor: TIER_COLORS[user.subscriptionTier] || "#9B7B68" },
              ]}
            />
            <Text style={[styles.tierText, { color: colors.foreground }]}>
              {TIER_LABELS[user.subscriptionTier]}
            </Text>
          </View>
          {user.subscriptionTier === "free" && (
            <Pressable
              onPress={() => router.push("/subscription")}
              style={[styles.upgradeInline, { backgroundColor: colors.secondary }]}
            >
              <Text style={[styles.upgradeInlineText, { color: colors.primary }]}>
                Upgrade for more daily requests and advanced filters
              </Text>
              <Feather name="chevron-right" size={14} color={colors.primary} />
            </Pressable>
          )}
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
            TRUST
          </Text>
          <View style={styles.trustItems}>
            <VerificationBadge level="basic" />
            <Text style={[styles.trustHint, { color: colors.mutedForeground }]}>
              Add a selfie verification to unlock more daily requests
            </Text>
          </View>
          <Pressable
            style={[styles.verifyBtn, { borderColor: colors.border }]}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <Feather name="camera" size={14} color={colors.primary} />
            <Text style={[styles.verifyBtnText, { color: colors.primary }]}>
              Verify with selfie
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={handleReset}
          style={[styles.resetBtn, { borderColor: colors.border }]}
        >
          <Feather name="log-out" size={14} color={colors.destructive} />
          <Text style={[styles.resetText, { color: colors.destructive }]}>
            Reset / Sign out
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  upgradeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  upgradeBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  content: {
    paddingHorizontal: 16,
    gap: 14,
  },
  profileSection: {
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
  },
  bigAvatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  bigAvatarText: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
  },
  userName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  userLocation: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  occupation: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  badges: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  statValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
  bioSection: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  bioText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 21,
  },
  tierRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tierDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  tierText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  upgradeInline: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 10,
  },
  upgradeInlineText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    flex: 1,
    marginRight: 8,
  },
  trustItems: {
    gap: 8,
  },
  trustHint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
  verifyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    alignSelf: "flex-start",
  },
  verifyBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
  },
  resetText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
});
