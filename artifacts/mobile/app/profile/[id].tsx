import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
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
import { EXT_PROFILES, MOCK_PROFILES } from "@/data/mockProfiles";
import { useColors } from "@/hooks/useColors";

const INTENT_LABELS: Record<string, string> = {
  marriage: "Seeking marriage",
  "long-term": "Long-term relationship",
  dating: "Open to dating",
  friendship: "Starting with friendship",
};

const TIMELINE_LABELS: Record<string, string> = {
  "0-3months": "Ready within 3 months",
  "3-12months": "3 – 12 months",
  "12months+": "No rush, 12+ months",
};

const RELOCATE_LABELS: Record<string, string> = {
  yes: "Open to relocation",
  maybe: "Possibly open to relocation",
  no: "Not planning to relocate",
};

export default function ProfileDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const profile = [...MOCK_PROFILES, ...EXT_PROFILES].find((p) => p.id === id);

  if (!profile) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.background,
            alignItems: "center",
            justifyContent: "center",
          },
        ]}
      >
        <Text style={{ color: colors.mutedForeground }}>
          Profile not found
        </Text>
      </View>
    );
  }

  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 16);
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  const [originCity] = profile.corridor.split("→");
  const destCity = profile.corridor.split("→")[1]?.trim() ?? "";

  function handleLike() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      "Liked!",
      `You liked ${profile.name}'s profile. If they like you back, you'll be matched.`,
      [{ text: "OK", onPress: () => router.back() }]
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Hero ── */}
        <View style={[styles.hero, { backgroundColor: profile.avatarColor }]}>
          <Pressable
            onPress={() => router.back()}
            style={[styles.backBtn, { top: topPad + 14 }]}
          >
            <Feather name="arrow-left" size={20} color="#FFFFFF" />
          </Pressable>

          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.65)"]}
            style={styles.heroGradient}
          />

          <View style={styles.heroAvatar}>
            <Text style={styles.heroAvatarText}>{profile.initials}</Text>
          </View>

          <View style={styles.heroOverlay}>
            <View style={styles.heroNameRow}>
              <Text style={styles.heroName}>
                {profile.name}, {profile.age}
              </Text>
              <VerificationBadge level={profile.verificationLevel} compact />
            </View>
            <Text style={styles.heroSub}>
              {profile.location}, {profile.country} · {profile.occupation}
            </Text>
          </View>
        </View>

        {/* ── Corridor banner ── */}
        <View
          style={[
            styles.corridorBanner,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.corridorInner}>
            <View style={styles.corridorSide}>
              <Text
                style={[
                  styles.corridorLabel,
                  { color: colors.mutedForeground },
                ]}
              >
                FROM
              </Text>
              <Text
                style={[styles.corridorCity, { color: colors.foreground }]}
              >
                {originCity.trim()}
              </Text>
            </View>
            <View style={styles.corridorMid}>
              <View
                style={[
                  styles.corridorDot,
                  { backgroundColor: colors.primary },
                ]}
              />
              <View
                style={[
                  styles.corridorLine,
                  { backgroundColor: colors.border },
                ]}
              />
              <Feather name="navigation" size={14} color={colors.primary} />
            </View>
            <View style={[styles.corridorSide, { alignItems: "flex-end" }]}>
              <Text
                style={[
                  styles.corridorLabel,
                  { color: colors.mutedForeground },
                ]}
              >
                TO
              </Text>
              <Text
                style={[styles.corridorCity, { color: colors.foreground }]}
                numberOfLines={1}
              >
                {destCity}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.content, { paddingBottom: bottomPad + 110 }]}>
          {/* Intent */}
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
              INTENT
            </Text>
            <View style={styles.intentRow}>
              <IntentBadge intent={profile.intent} />
              <Text
                style={[styles.intentLabel, { color: colors.foreground }]}
              >
                {INTENT_LABELS[profile.intent]}
              </Text>
            </View>
            <View
              style={[styles.detailRow, { borderTopColor: colors.border }]}
            >
              <Feather
                name="clock"
                size={14}
                color={colors.mutedForeground}
              />
              <Text
                style={[styles.detailText, { color: colors.foreground }]}
              >
                {TIMELINE_LABELS[profile.timeline] ?? profile.timeline}
              </Text>
            </View>
            <View
              style={[styles.detailRow, { borderTopColor: colors.border }]}
            >
              <Feather
                name="map-pin"
                size={14}
                color={colors.mutedForeground}
              />
              <Text
                style={[styles.detailText, { color: colors.foreground }]}
              >
                {RELOCATE_LABELS[profile.willingToRelocate] ??
                  profile.willingToRelocate}
              </Text>
            </View>
          </View>

          {/* Bio */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.mutedForeground },
              ]}
            >
              ABOUT
            </Text>
            <Text
              style={[styles.bioText, { color: colors.foreground }]}
            >
              {profile.bio}
            </Text>
          </View>

          {/* Background */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.mutedForeground },
              ]}
            >
              BACKGROUND
            </Text>
            {[
              {
                icon: "globe" as const,
                label: "Languages",
                value: profile.languages.join(", "),
              },
              ...(profile.religion
                ? [
                    {
                      icon: "star" as const,
                      label: "Faith",
                      value: profile.religion,
                    },
                  ]
                : []),
              {
                icon: "user" as const,
                label: "Gender",
                value: profile.gender === "woman" ? "Woman" : "Man",
              },
            ].map((item, i) => (
              <View
                key={item.label}
                style={[
                  styles.detailRow,
                  {
                    borderTopColor: colors.border,
                    borderTopWidth: i === 0 ? 0 : 1,
                    paddingTop: i === 0 ? 0 : 10,
                  },
                ]}
              >
                <Feather
                  name={item.icon}
                  size={14}
                  color={colors.mutedForeground}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.detailLabel,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    {item.label}
                  </Text>
                  <Text
                    style={[
                      styles.detailText,
                      { color: colors.foreground },
                    ]}
                  >
                    {item.value}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Verification */}
          <View
            style={[
              styles.section,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.mutedForeground },
              ]}
            >
              VERIFICATION
            </Text>
            <View style={styles.verifyRow}>
              <Feather name="phone" size={14} color="#38A169" />
              <Text
                style={[styles.verifyText, { color: colors.foreground }]}
              >
                Phone verified
              </Text>
              <Feather name="check-circle" size={14} color="#38A169" />
            </View>
            {profile.verificationLevel !== "basic" && (
              <View
                style={[
                  styles.verifyRow,
                  {
                    borderTopColor: colors.border,
                    borderTopWidth: 1,
                    paddingTop: 10,
                  },
                ]}
              >
                <Feather name="camera" size={14} color="#38A169" />
                <Text
                  style={[styles.verifyText, { color: colors.foreground }]}
                >
                  Selfie verified — appearance confirmed
                </Text>
                <Feather name="check-circle" size={14} color="#38A169" />
              </View>
            )}
            {profile.verificationLevel === "id" && (
              <View
                style={[
                  styles.verifyRow,
                  {
                    borderTopColor: colors.border,
                    borderTopWidth: 1,
                    paddingTop: 10,
                  },
                ]}
              >
                <Feather name="shield" size={14} color="#38A169" />
                <Text
                  style={[styles.verifyText, { color: colors.foreground }]}
                >
                  Government ID — location &amp; gender confirmed
                </Text>
                <Feather name="check-circle" size={14} color="#38A169" />
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* ── Sticky action bar ── */}
      <View
        style={[
          styles.actionBar,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: Math.max(bottomPad, 16),
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.actionRound,
            {
              backgroundColor: colors.secondary,
              borderColor: colors.border,
            },
          ]}
        >
          <Feather name="x" size={20} color="#999" />
        </Pressable>
        <Pressable
          onPress={handleLike}
          style={[
            styles.actionWide,
            { backgroundColor: colors.primary },
          ]}
        >
          <Feather name="heart" size={18} color="#FFFFFF" />
          <Text style={styles.actionWideText}>Like — Free</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push(`/request/${profile.id}`)}
          style={[styles.actionRound, { backgroundColor: "#D4A040" }]}
        >
          <Feather name="zap" size={20} color="#FFFFFF" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: {
    height: 290,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  backBtn: {
    position: "absolute",
    left: 16,
    zIndex: 20,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 140,
  },
  heroAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroAvatarText: {
    fontSize: 36,
    fontFamily: "Nunito_700Bold",
    color: "#FFFFFF",
  },
  heroOverlay: {
    position: "absolute",
    bottom: 18,
    left: 18,
    right: 18,
    gap: 4,
  },
  heroNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  heroName: {
    fontSize: 26,
    fontFamily: "Nunito_700Bold",
    color: "#FFFFFF",
  },
  heroSub: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: "rgba(255,255,255,0.85)",
  },
  corridorBanner: {
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  corridorInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  corridorSide: { flex: 1, gap: 2 },
  corridorLabel: {
    fontSize: 9,
    fontFamily: "Nunito_700Bold",
    letterSpacing: 1,
  },
  corridorCity: {
    fontSize: 15,
    fontFamily: "Nunito_700Bold",
    letterSpacing: -0.2,
  },
  corridorMid: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  corridorDot: { width: 6, height: 6, borderRadius: 3 },
  corridorLine: { flex: 1, height: 1.5, minWidth: 20 },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 12,
  },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Nunito_700Bold",
    letterSpacing: 1,
  },
  intentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  intentLabel: {
    fontSize: 14,
    fontFamily: "Nunito_500Medium",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  detailLabel: {
    fontSize: 10,
    fontFamily: "Nunito_500Medium",
    marginBottom: 1,
  },
  detailText: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
  },
  bioText: {
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    lineHeight: 23,
  },
  verifyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  verifyText: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    flex: 1,
  },
  actionBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  actionRound: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionWide: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    borderRadius: 26,
  },
  actionWideText: {
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
    color: "#FFFFFF",
  },
});
