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
  free: "#A0637A",
  basic: "#2B6CB0",
  plus: "#6B46C1",
  premium: "#C4526A",
};

const TIER_LABELS: Record<string, string> = {
  free: "Free",
  basic: "Basic — $10/mo",
  plus: "Plus — $25/mo",
  premium: "Premium — $50/mo",
};

const SELFIE_CREDIT_COST = 5;
const ID_CREDIT_COST = 20;

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, updateUser, resetApp } = useApp();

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

  function handleVerifySelfie() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (user.verificationLevel !== "basic") {
      Alert.alert("Already verified", "Your selfie verification is complete.");
      return;
    }

    if (user.credits < SELFIE_CREDIT_COST) {
      Alert.alert(
        "Not enough credits",
        `Selfie verification costs ${SELFIE_CREDIT_COST} credits. You have ${user.credits}.\n\nPurchase credits to continue.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Buy credits",
            onPress: () => router.push("/subscription"),
          },
        ]
      );
      return;
    }

    Alert.alert(
      "Selfie Verification",
      `Verifying your selfie costs ${SELFIE_CREDIT_COST} credits (you have ${user.credits}).\n\nThis confirms:\n• Your appearance matches your profile\n• Your current location\n\nUnlocks 5 more daily requests.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: `Use ${SELFIE_CREDIT_COST} credits`,
          onPress: async () => {
            await updateUser({
              verificationLevel: "selfie",
              credits: user.credits - SELFIE_CREDIT_COST,
            });
            Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Success
            );
            Alert.alert(
              "Selfie Verified ✓",
              "Your selfie verification is complete. Your profile now shows the Selfie Verified badge."
            );
          },
        },
      ]
    );
  }

  function handleVerifyID() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (user.verificationLevel === "id") {
      Alert.alert(
        "Already verified",
        "Your government ID verification is complete."
      );
      return;
    }

    if (user.subscriptionTier === "free" || user.subscriptionTier === "basic") {
      Alert.alert(
        "Government ID Verification",
        "ID verification confirms:\n\n• Legal name and age\n• Gender accuracy\n• Registered address / location\n\nRequires Plus subscription ($25/mo) and credits.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Upgrade to Plus",
            onPress: () => router.push("/subscription"),
          },
        ]
      );
      return;
    }

    if (user.credits < ID_CREDIT_COST) {
      Alert.alert(
        "Not enough credits",
        `Government ID verification costs ${ID_CREDIT_COST} credits. You have ${user.credits}.\n\nPurchase credits to continue.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Buy credits",
            onPress: () => router.push("/subscription"),
          },
        ]
      );
      return;
    }

    Alert.alert(
      "Government ID Verification",
      `Upload a government-issued ID to verify your location and confirm your gender.\n\nCost: ${ID_CREDIT_COST} credits (you have ${user.credits})\n\nUnlocks the highest trust badge on your profile.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: `Use ${ID_CREDIT_COST} credits`,
          onPress: async () => {
            await updateUser({
              verificationLevel: "id",
              credits: user.credits - ID_CREDIT_COST,
            });
            Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Success
            );
            Alert.alert(
              "ID Verified ✓",
              "Your government ID verification is complete. You now have the highest trust badge."
            );
          },
        },
      ]
    );
  }

  const STATS = [
    { label: "Credits", value: user.credits, icon: "zap" as const },
    { label: "Requests", value: 4, icon: "send" as const },
    { label: "Matches", value: 1, icon: "heart" as const },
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
          style={[styles.creditBtn, { backgroundColor: colors.secondary }]}
        >
          <Feather name="zap" size={12} color="#D4A040" />
          <Text style={[styles.creditBtnText, { color: colors.foreground }]}>
            {user.credits} credits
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
        {/* Avatar + name */}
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
          <Text style={[styles.userSub, { color: colors.mutedForeground }]}>
            {user.location && user.country
              ? `${user.location}, ${user.country}`
              : "Add your location"}
          </Text>
          {user.occupation ? (
            <Text
              style={[styles.userSub, { color: colors.mutedForeground }]}
            >
              {user.occupation}
            </Text>
          ) : null}
          <View style={styles.profileBadges}>
            {user.intent && <IntentBadge intent={user.intent} />}
            <VerificationBadge level={user.verificationLevel} />
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {STATS.map((stat) => (
            <View
              key={stat.label}
              style={[
                styles.statCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Feather name={stat.icon} size={16} color={colors.primary} />
              <Text
                style={[styles.statValue, { color: colors.foreground }]}
              >
                {stat.value}
              </Text>
              <Text
                style={[
                  styles.statLabel,
                  { color: colors.mutedForeground },
                ]}
              >
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Bio */}
        {user.bio ? (
          <View
            style={[
              styles.section,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.mutedForeground },
              ]}
            >
              BIO
            </Text>
            <Text style={[styles.bioText, { color: colors.foreground }]}>
              {user.bio}
            </Text>
          </View>
        ) : null}

        {/* Verification */}
        <View
          style={[
            styles.section,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text
            style={[styles.sectionTitle, { color: colors.mutedForeground }]}
          >
            IDENTITY VERIFICATION
          </Text>

          <Text
            style={[styles.verifyDesc, { color: colors.mutedForeground }]}
          >
            Verification confirms your identity, location, and gender. Credits
            are required to complete each step.
          </Text>

          {/* Step 1: Phone */}
          <View style={[styles.verifyStep, { borderColor: colors.border }]}>
            <View
              style={[
                styles.verifyIcon,
                { backgroundColor: "#E6F4EA" },
              ]}
            >
              <Feather name="phone" size={15} color="#38A169" />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.verifyStepTitle,
                  { color: colors.foreground },
                ]}
              >
                Phone verified
              </Text>
              <Text
                style={[
                  styles.verifyStepDesc,
                  { color: colors.mutedForeground },
                ]}
              >
                Basic account confirmed · Free
              </Text>
            </View>
            <Feather name="check-circle" size={18} color="#38A169" />
          </View>

          {/* Step 2: Selfie */}
          <View style={[styles.verifyStep, { borderColor: colors.border }]}>
            <View
              style={[
                styles.verifyIcon,
                {
                  backgroundColor:
                    user.verificationLevel !== "basic"
                      ? "#E6F4EA"
                      : "#FDEEF1",
                },
              ]}
            >
              <Feather
                name="camera"
                size={15}
                color={
                  user.verificationLevel !== "basic" ? "#38A169" : colors.primary
                }
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.verifyStepTitle,
                  { color: colors.foreground },
                ]}
              >
                Selfie verification
              </Text>
              <Text
                style={[
                  styles.verifyStepDesc,
                  { color: colors.mutedForeground },
                ]}
              >
                Confirms appearance &amp; location ·{" "}
                <Text style={{ color: colors.accent, fontFamily: "Nunito_600SemiBold" }}>
                  {SELFIE_CREDIT_COST} credits
                </Text>
              </Text>
            </View>
            {user.verificationLevel !== "basic" ? (
              <Feather name="check-circle" size={18} color="#38A169" />
            ) : (
              <Pressable
                onPress={handleVerifySelfie}
                style={[
                  styles.verifyBtn,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.verifyBtnText,
                    { color: colors.primaryForeground },
                  ]}
                >
                  Verify
                </Text>
              </Pressable>
            )}
          </View>

          {/* Step 3: Gov ID */}
          <View style={[styles.verifyStep, { borderColor: colors.border }]}>
            <View
              style={[
                styles.verifyIcon,
                {
                  backgroundColor:
                    user.verificationLevel === "id" ? "#E6F4EA" : "#EBF4FF",
                },
              ]}
            >
              <Feather
                name="shield"
                size={15}
                color={
                  user.verificationLevel === "id" ? "#38A169" : "#2B6CB0"
                }
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.verifyStepTitle,
                  { color: colors.foreground },
                ]}
              >
                Government ID
              </Text>
              <Text
                style={[
                  styles.verifyStepDesc,
                  { color: colors.mutedForeground },
                ]}
              >
                Confirms gender &amp; address · Plus subscription +{" "}
                <Text style={{ color: colors.accent, fontFamily: "Nunito_600SemiBold" }}>
                  {ID_CREDIT_COST} credits
                </Text>
              </Text>
            </View>
            {user.verificationLevel === "id" ? (
              <Feather name="check-circle" size={18} color="#38A169" />
            ) : (
              <Pressable
                onPress={handleVerifyID}
                style={[
                  styles.verifyBtn,
                  { backgroundColor: "#EBF4FF" },
                ]}
              >
                <Text
                  style={[styles.verifyBtnText, { color: "#2B6CB0" }]}
                >
                  {user.subscriptionTier === "plus" ||
                  user.subscriptionTier === "premium"
                    ? "Verify"
                    : "Plus"}
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* Subscription */}
        <View
          style={[
            styles.section,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text
            style={[styles.sectionTitle, { color: colors.mutedForeground }]}
          >
            SUBSCRIPTION
          </Text>
          <View style={styles.tierRow}>
            <View
              style={[
                styles.tierDot,
                {
                  backgroundColor:
                    TIER_COLORS[user.subscriptionTier] || "#A0637A",
                },
              ]}
            />
            <Text style={[styles.tierText, { color: colors.foreground }]}>
              {TIER_LABELS[user.subscriptionTier]}
            </Text>
          </View>
          {user.subscriptionTier === "free" && (
            <Pressable
              onPress={() => router.push("/subscription")}
              style={[
                styles.upgradeRow,
                { backgroundColor: colors.secondary },
              ]}
            >
              <Text
                style={[
                  styles.upgradeRowText,
                  { color: colors.primary },
                ]}
              >
                Upgrade for more requests and advanced filters
              </Text>
              <Feather
                name="chevron-right"
                size={14}
                color={colors.primary}
              />
            </Pressable>
          )}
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
    fontSize: 28,
    fontFamily: "Nunito_700Bold",
    letterSpacing: -0.5,
  },
  creditBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  creditBtnText: { fontSize: 13, fontFamily: "Nunito_600SemiBold" },
  content: { paddingHorizontal: 16, gap: 14 },
  profileSection: {
    alignItems: "center",
    gap: 5,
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
    fontFamily: "Nunito_700Bold",
    color: "#FFFFFF",
  },
  userName: {
    fontSize: 22,
    fontFamily: "Nunito_700Bold",
    letterSpacing: -0.3,
  },
  userSub: { fontSize: 14, fontFamily: "Nunito_400Regular" },
  profileBadges: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 4,
  },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 1,
  },
  statValue: { fontSize: 20, fontFamily: "Nunito_700Bold" },
  statLabel: {
    fontSize: 11,
    fontFamily: "Nunito_500Medium",
    textAlign: "center",
  },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Nunito_700Bold",
    letterSpacing: 1,
  },
  bioText: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    lineHeight: 21,
  },
  verifyDesc: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    lineHeight: 18,
  },
  verifyStep: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  verifyIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  verifyStepTitle: {
    fontSize: 14,
    fontFamily: "Nunito_600SemiBold",
  },
  verifyStepDesc: {
    fontSize: 12,
    fontFamily: "Nunito_400Regular",
    lineHeight: 16,
    marginTop: 1,
  },
  verifyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    flexShrink: 0,
  },
  verifyBtnText: { fontSize: 12, fontFamily: "Nunito_600SemiBold" },
  tierRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  tierDot: { width: 10, height: 10, borderRadius: 5 },
  tierText: { fontSize: 15, fontFamily: "Nunito_600SemiBold" },
  upgradeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 10,
  },
  upgradeRowText: {
    fontSize: 13,
    fontFamily: "Nunito_500Medium",
    flex: 1,
    marginRight: 8,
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
  resetText: { fontSize: 14, fontFamily: "Nunito_500Medium" },
});
