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

const TIER_LABELS: Record<string, string> = {
  free: "Free Plan",
  basic: "Basic — $10/mo",
  plus: "Plus — $25/mo",
  premium: "Premium — $50/mo",
};

const TIER_COLORS: Record<string, string> = {
  free: "#8E8E93",
  basic: "#2B6CB0",
  plus: "#6B46C1",
  premium: "#C4526A",
};

const SELFIE_CREDIT_COST = 5;
const ID_CREDIT_COST = 20;

function SectionHeader({ label }: { label: string }) {
  const colors = useColors();
  return (
    <Text style={[sectionHeaderStyle.text, { color: colors.mutedForeground }]}>{label}</Text>
  );
}

const sectionHeaderStyle = StyleSheet.create({
  text: { fontSize: 11, fontFamily: "Nunito_700Bold", letterSpacing: 1.1, paddingHorizontal: 4, marginBottom: 6, marginTop: 8 },
});

function SettingsRow({
  icon,
  iconBg,
  iconColor,
  label,
  sublabel,
  right,
  onPress,
  first,
  last,
}: {
  icon: React.ComponentProps<typeof Feather>["name"];
  iconBg: string;
  iconColor: string;
  label: string;
  sublabel?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  first?: boolean;
  last?: boolean;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.settingsRow,
        {
          backgroundColor: pressed ? colors.muted : colors.card,
          borderTopLeftRadius: first ? 14 : 0,
          borderTopRightRadius: first ? 14 : 0,
          borderBottomLeftRadius: last ? 14 : 0,
          borderBottomRightRadius: last ? 14 : 0,
          borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
        <Feather name={icon} size={15} color={iconColor} />
      </View>
      <View style={styles.rowBody}>
        <Text style={[styles.rowLabel, { color: colors.foreground }]}>{label}</Text>
        {sublabel ? (
          <Text style={[styles.rowSublabel, { color: colors.mutedForeground }]}>{sublabel}</Text>
        ) : null}
      </View>
      {right ?? <Feather name="chevron-right" size={16} color={colors.mutedForeground} />}
    </Pressable>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, updateUser, resetApp } = useApp();

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 84);

  const initials = user.name
    ? user.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()
    : "ME";

  const selfieVerified = user.verificationLevel === "selfie" || user.verificationLevel === "id";
  const idVerified = user.verificationLevel === "id";

  function handleReset() {
    Alert.alert("Reset profile", "This will clear all your data and restart onboarding.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reset",
        style: "destructive",
        onPress: async () => {
          await resetApp();
          router.replace("/");
        },
      },
    ]);
  }

  function handleVerifySelfie() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (selfieVerified) {
      Alert.alert("Already verified", "Your selfie verification is complete.");
      return;
    }
    if (user.credits < SELFIE_CREDIT_COST) {
      Alert.alert("Not enough credits", `Selfie verification costs ${SELFIE_CREDIT_COST} credits. You have ${user.credits}.`, [
        { text: "Cancel", style: "cancel" },
        { text: "Buy credits", onPress: () => router.push("/subscription") },
      ]);
      return;
    }
    Alert.alert("Selfie Verification", `This costs ${SELFIE_CREDIT_COST} credits (you have ${user.credits}).\n\nConfirms your appearance and current location.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: `Use ${SELFIE_CREDIT_COST} credits`,
        onPress: async () => {
          await updateUser({ verificationLevel: "selfie", credits: user.credits - SELFIE_CREDIT_COST });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert("Selfie Verified ✓", "Your profile now shows the Selfie Verified badge.");
        },
      },
    ]);
  }

  function handleVerifyID() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (idVerified) {
      Alert.alert("Already verified", "Your government ID verification is complete.");
      return;
    }
    if (user.subscriptionTier === "free" || user.subscriptionTier === "basic") {
      Alert.alert("Requires Plus", "Government ID verification requires a Plus subscription ($25/mo).", [
        { text: "Cancel", style: "cancel" },
        { text: "Upgrade to Plus", onPress: () => router.push("/subscription") },
      ]);
      return;
    }
    if (user.credits < ID_CREDIT_COST) {
      Alert.alert("Not enough credits", `ID verification costs ${ID_CREDIT_COST} credits.`, [
        { text: "Cancel", style: "cancel" },
        { text: "Buy credits", onPress: () => router.push("/subscription") },
      ]);
      return;
    }
    Alert.alert("Government ID Verification", `Confirms your legal name, age, and address.\n\nCost: ${ID_CREDIT_COST} credits`, [
      { text: "Cancel", style: "cancel" },
      {
        text: `Use ${ID_CREDIT_COST} credits`,
        onPress: async () => {
          await updateUser({ verificationLevel: "id", credits: user.credits - ID_CREDIT_COST });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert("ID Verified ✓", "You now have the highest trust badge.");
        },
      },
    ]);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Profile</Text>
        <Pressable
          onPress={() => router.push("/subscription")}
          style={[styles.creditChip, { backgroundColor: "#FDF6E3", borderColor: "#EDD98A" }]}
        >
          <Feather name="zap" size={12} color="#C79A10" />
          <Text style={[styles.creditChipText, { color: "#8A6B00" }]}>{user.credits} credits</Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={[styles.avatarRing, { borderColor: colors.primary }]}>
            <View style={[styles.bigAvatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.bigAvatarText}>{initials}</Text>
            </View>
          </View>
          <Text style={[styles.heroName, { color: colors.foreground }]}>
            {user.name || "Your name"}{user.age ? `, ${user.age}` : ""}
          </Text>
          {(user.location || user.country) && (
            <View style={styles.heroMeta}>
              <Feather name="map-pin" size={12} color={colors.mutedForeground} />
              <Text style={[styles.heroMetaText, { color: colors.mutedForeground }]}>
                {[user.location, user.country].filter(Boolean).join(", ")}
              </Text>
            </View>
          )}
          {user.occupation && (
            <Text style={[styles.heroOcc, { color: colors.mutedForeground }]}>{user.occupation}</Text>
          )}
          <View style={styles.heroBadges}>
            {user.intent && <IntentBadge intent={user.intent} />}
            <VerificationBadge level={user.verificationLevel} />
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: "Credits", value: user.credits, icon: "zap" as const, color: "#C79A10" },
            { label: "Sent", value: 4, icon: "send" as const, color: colors.primary },
            { label: "Matches", value: 1, icon: "heart" as const, color: colors.success },
          ].map((stat) => (
            <View key={stat.label} style={[styles.statCard, { backgroundColor: colors.card, shadowColor: "#000" }]}>
              <Feather name={stat.icon} size={16} color={stat.color} />
              <Text style={[styles.statValue, { color: colors.foreground }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Upgrade banner (free users only) */}
        {user.subscriptionTier === "free" && (
          <Pressable
            onPress={() => router.push("/subscription")}
            style={[styles.upgradeBanner, { backgroundColor: colors.primary }]}
          >
            <View style={styles.upgradeBannerLeft}>
              <Text style={styles.upgradeBannerTitle}>Upgrade to Plus</Text>
              <Text style={styles.upgradeBannerDesc}>More requests, ID verification & advanced filters</Text>
            </View>
            <View style={styles.upgradeBannerRight}>
              <Text style={styles.upgradeBannerPrice}>$25/mo</Text>
              <Feather name="arrow-right" size={16} color="rgba(255,255,255,0.8)" />
            </View>
          </Pressable>
        )}

        {/* Bio */}
        {user.bio && (
          <>
            <SectionHeader label="ABOUT" />
            <View style={[styles.bioCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.bioText, { color: colors.foreground }]}>{user.bio}</Text>
            </View>
          </>
        )}

        {/* Identity Verification */}
        <SectionHeader label="IDENTITY VERIFICATION" />
        <View style={[styles.settingsGroup, { shadowColor: "#000" }]}>
          <SettingsRow
            icon="phone"
            iconBg="#E6F4EA"
            iconColor="#34C759"
            label="Phone verified"
            sublabel="Basic account confirmed · Free"
            right={<Feather name="check-circle" size={18} color="#34C759" />}
            first
          />
          <SettingsRow
            icon="camera"
            iconBg={selfieVerified ? "#E6F4EA" : "#FDEEF1"}
            iconColor={selfieVerified ? "#34C759" : colors.primary}
            label="Selfie verification"
            sublabel={selfieVerified ? "Confirmed ✓" : `Confirms appearance & location · ${SELFIE_CREDIT_COST} credits`}
            onPress={handleVerifySelfie}
            right={
              selfieVerified
                ? <Feather name="check-circle" size={18} color="#34C759" />
                : (
                  <View style={[styles.verifyBtn, { backgroundColor: colors.primary }]}>
                    <Text style={styles.verifyBtnText}>Verify</Text>
                  </View>
                )
            }
          />
          <SettingsRow
            icon="shield"
            iconBg={idVerified ? "#E6F4EA" : "#EBF4FF"}
            iconColor={idVerified ? "#34C759" : "#2B6CB0"}
            label="Government ID"
            sublabel={idVerified ? "Confirmed ✓" : `Confirms name & address · Plus + ${ID_CREDIT_COST} credits`}
            onPress={handleVerifyID}
            last
            right={
              idVerified
                ? <Feather name="check-circle" size={18} color="#34C759" />
                : (
                  <View style={[styles.verifyBtn, { backgroundColor: "#EBF4FF" }]}>
                    <Text style={[styles.verifyBtnText, { color: "#2B6CB0" }]}>
                      {user.subscriptionTier === "plus" || user.subscriptionTier === "premium" ? "Verify" : "Plus"}
                    </Text>
                  </View>
                )
            }
          />
        </View>

        {/* Subscription */}
        <SectionHeader label="SUBSCRIPTION" />
        <View style={[styles.settingsGroup, { shadowColor: "#000" }]}>
          <SettingsRow
            icon="star"
            iconBg={TIER_COLORS[user.subscriptionTier] + "22"}
            iconColor={TIER_COLORS[user.subscriptionTier]}
            label={TIER_LABELS[user.subscriptionTier]}
            sublabel={user.subscriptionTier === "free" ? "Tap to upgrade" : "Active subscription"}
            onPress={() => router.push("/subscription")}
            first last
          />
        </View>

        {/* Account */}
        <SectionHeader label="ACCOUNT" />
        <View style={[styles.settingsGroup, { shadowColor: "#000" }]}>
          <SettingsRow
            icon="help-circle"
            iconBg="#F0F0F0"
            iconColor="#8E8E93"
            label="Help & Support"
            onPress={() => {}}
            first
          />
          <SettingsRow
            icon="log-out"
            iconBg="#FDEEF1"
            iconColor={colors.destructive}
            label="Reset & Sign out"
            onPress={handleReset}
            last
            right={<Feather name="chevron-right" size={16} color={colors.destructive} />}
          />
        </View>

        <View style={{ height: 16 }} />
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
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  title: { fontSize: 28, fontFamily: "Nunito_700Bold", letterSpacing: -0.5 },
  creditChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  creditChipText: { fontSize: 13, fontFamily: "Nunito_600SemiBold" },

  scroll: { paddingHorizontal: 16, gap: 0 },

  // Hero
  hero: { alignItems: "center", paddingTop: 8, paddingBottom: 24, gap: 6 },
  avatarRing: {
    width: 96, height: 96, borderRadius: 48,
    borderWidth: 3, alignItems: "center", justifyContent: "center",
    marginBottom: 4,
  },
  bigAvatar: {
    width: 84, height: 84, borderRadius: 42,
    alignItems: "center", justifyContent: "center",
  },
  bigAvatarText: { fontSize: 30, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },
  heroName: { fontSize: 24, fontFamily: "Nunito_700Bold", letterSpacing: -0.3 },
  heroMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
  heroMetaText: { fontSize: 13, fontFamily: "Nunito_400Regular" },
  heroOcc: { fontSize: 13, fontFamily: "Nunito_400Regular" },
  heroBadges: { flexDirection: "row", gap: 8, flexWrap: "wrap", justifyContent: "center", marginTop: 4 },

  // Stats
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  statCard: {
    flex: 1, alignItems: "center", gap: 4, paddingVertical: 16, borderRadius: 14,
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.07, shadowRadius: 6, elevation: 1,
  },
  statValue: { fontSize: 20, fontFamily: "Nunito_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Nunito_500Medium" },

  // Upgrade banner
  upgradeBanner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  upgradeBannerLeft: { flex: 1, gap: 2 },
  upgradeBannerTitle: { fontSize: 15, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },
  upgradeBannerDesc: { fontSize: 12, fontFamily: "Nunito_400Regular", color: "rgba(255,255,255,0.8)" },
  upgradeBannerRight: { alignItems: "center", gap: 2 },
  upgradeBannerPrice: { fontSize: 13, fontFamily: "Nunito_700Bold", color: "#FFFFFF" },

  // Bio
  bioCard: { borderRadius: 14, padding: 16, marginBottom: 4 },
  bioText: { fontSize: 14, fontFamily: "Nunito_400Regular", lineHeight: 22 },

  // Settings rows
  settingsGroup: {
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 4,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 13,
  },
  rowIcon: {
    width: 34, height: 34, borderRadius: 9,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  rowBody: { flex: 1, gap: 1 },
  rowLabel: { fontSize: 15, fontFamily: "Nunito_600SemiBold" },
  rowSublabel: { fontSize: 12, fontFamily: "Nunito_400Regular" },

  verifyBtn: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
  },
  verifyBtnText: { fontSize: 12, fontFamily: "Nunito_600SemiBold", color: "#FFFFFF" },
});
